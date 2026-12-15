import Link from "next/link";
import { ArrowRight, Clock3, Flame, Gift, LibraryBig, TrendingUp, Users } from "lucide-react";
import { getCatalog } from "@/lib/catalog";
import { previewLesson } from "@/lib/course";
import { discover, readFilters, type SearchParams } from "@/lib/discovery";
import { CourseCard } from "@/components/courses/course-card";
import { CategoryRail } from "@/components/courses/category-rail";
import { Featured } from "@/components/courses/featured";
import { Avatar } from "@/components/ui/avatar";
import styles from "./home.module.css";

const sections = [
  { title: "Trending now", icon: Flame, sort: "trending" },
  { title: "Popular courses", icon: TrendingUp, sort: "popular" },
  { title: "New releases", icon: Clock3, sort: "newest" },
  { title: "Free courses", icon: Gift, sort: "free" },
];

export default async function Home({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const [courses, raw] = await Promise.all([getCatalog(), searchParams]);
  const { category } = readFilters(raw);
  if (!courses.length) return (
    <div className="page-wrap">
      <div className="my-28 flex flex-col items-center gap-4 text-center">
        <LibraryBig size={40} className="text-muted" />
        <h1 className="text-2xl font-semibold tracking-tight">No courses yet</h1>
        <p className="text-secondary">Published courses will appear here.</p>
      </div>
    </div>
  );
  const slides = courses.filter(c => c.featured).sort((a, b) => a.featured! - b.featured!)
    .map(course => {
      const { slug, image, title, rating, instructor, durationSeconds } = course;
      return { slug, image, title, rating, instructor, durationSeconds, playable: !!previewLesson(course) };
    });
  const instructors = [...new Map(courses.map(course => [course.instructor.name, course.instructor])).values()];
  const groups = category ? [{ title: category, icon: null, sort: "popular" }] : sections;
  return (
    <div className="page-wrap">
      {slides.length > 0 && <Featured slides={slides} />}
      <div className={styles.categories}><CategoryRail value={category} basePath="/" /></div>
      {groups.map(({ title, icon: Icon, sort }) => {
        const params = new URLSearchParams(category ? { category } : sort === "free" ? { price: "free" } : { sort });
        const matches = discover(courses, Object.fromEntries(params));
        return (
          <section className={styles.collection} key={title}>
            <div className={styles.heading}>
              <h2>{Icon && <Icon size={23} className="text-accent" />}{title}</h2>
              {matches.length > 0 && <Link href={`/explore?${params}`}>View all <ArrowRight size={16} /></Link>}
            </div>
            {matches.length > 0 ? (
              <div className={`course-grid ${!category ? styles.row : ""}`}>
                {matches.slice(0, 4).map(course => <CourseCard key={course.slug} course={course} eager={sort === "trending" || !!category} />)}
              </div>
            ) : (
              <div className="flex flex-col items-center gap-3 rounded-2xl bg-surface px-4 py-12 text-center">
                <p className="text-secondary">There are no courses in this category yet.</p>
                <Link className="btn" href="/" scroll={false}>Browse all categories</Link>
              </div>
            )}
          </section>
        );
      })}
      {!category && (
        <section className={styles.collection}>
          <div className={styles.heading}><h2><Users size={23} className="text-accent" />Featured instructors</h2></div>
          <div className="course-grid">
            {instructors.slice(0, 4).map(instructor => (
              <Link key={instructor.name} href={`/explore?instructor=${encodeURIComponent(instructor.name)}`}
                className="flex items-center gap-3 rounded-2xl border border-border bg-surface p-4 hover:bg-elevated">
                <Avatar instructor={instructor} size={48} />
                <div><h3 className="font-semibold">{instructor.name}</h3>
                  <p className="text-[13px] text-muted">{instructor.specialty}</p></div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
