import type { SupabaseClient } from "@supabase/supabase-js";
import { categories, fallbackCover, type Course } from "../course.ts";

// The public projection intentionally excludes private profile fields and media access.
const projection = `
  slug, title, subtitle, description, subcategory, language, level, price_cents,
  published_at, featured, image_path, objectives, requirement, audience,
  categories!inner(name),
  instructor_profiles!inner(display_name, avatar_path, specialty),
  course_sections(title, position, lessons(title, seconds, position))
`;

type CourseRow = Pick<Course,
  "slug" | "title" | "subtitle" | "description" | "subcategory" | "language" |
  "level" | "objectives" | "requirement" | "audience"
> & {
  price_cents: number;
  image_path: string | null;
  published_at: string;
  featured: number | null;
  categories: { name: string };
  instructor_profiles: { display_name: string; avatar_path: string | null; specialty: string };
  course_sections: {
    title: string;
    position: number;
    lessons: { title: string; seconds: number; position: number }[];
  }[];
};

function publicImage(client: SupabaseClient, path: string | null) {
  if (!path || path.length > 512 || !/^([\w-]+\/)*[\w-]+\.(avif|jpe?g|png|webp)$/i.test(path)) return null;
  return client.storage.from("course-assets").getPublicUrl(path).data.publicUrl;
}

const byPosition = (a: { position: number }, b: { position: number }) => a.position - b.position;

function toCourse(client: SupabaseClient, row: CourseRow): Course {
  const category = categories.find(name => name === row.categories.name);
  if (!category || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(row.slug) || !row.published_at) {
    throw new Error("Invalid published course");
  }
  const instructor = row.instructor_profiles;
  const sections = row.course_sections.sort(byPosition).map(({ title, lessons }) => ({
    title, lessons: lessons.sort(byPosition).map(({ title, seconds }) => ({ title, seconds })),
  }));
  const lessons = sections.flatMap(section => section.lessons);
  return {
    slug: row.slug, title: row.title, subtitle: row.subtitle, description: row.description,
    category, subcategory: row.subcategory, language: row.language, level: row.level,
    image: publicImage(client, row.image_path) ?? fallbackCover,
    instructor: {
      name: instructor.display_name, specialty: instructor.specialty,
      avatar: publicImage(client, instructor.avatar_path),
    },
    priceCents: row.price_cents, published: new Date(row.published_at).toISOString(),
    featured: row.featured ?? undefined, rating: null, ratingCount: 0, popularity: null, trending: null,
    objectives: row.objectives, requirement: row.requirement, audience: row.audience,
    sections, lessonCount: lessons.length,
    durationSeconds: lessons.reduce((sum, lesson) => sum + lesson.seconds, 0),
  };
}

export async function readPublishedCourses(client: SupabaseClient) {
  const courses: Course[] = [];
  // Page past the project's PostgREST row limit without silently dropping older courses.
  do {
    const { data, count, error } = await client.from("courses")
      .select(projection, { count: "exact" })
      .eq("status", "published")
      .order("published_at", { ascending: false }).order("slug")
      .range(courses.length, courses.length + 249)
      .abortSignal(AbortSignal.timeout(8000))
      .overrideTypes<CourseRow[], { merge: false }>();
    if (error) throw new Error("Public catalog query failed");
    for (const row of data) courses.push(toCourse(client, row));
    if (!data.length || count === null || courses.length >= count) return courses;
  } while (true);
}
