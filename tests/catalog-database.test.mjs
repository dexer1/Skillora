import assert from "node:assert/strict";
import test from "node:test";
import { createClient } from "@supabase/supabase-js";
import { fallbackCover, previewLesson } from "../lib/course.ts";
import { readPublishedCourses } from "../lib/database/catalog.ts";
import { catalogFilters } from "../lib/discovery.ts";

const origin = "https://catalog.test";
const client = fetch => createClient(origin, "test", {
  global: { fetch },
  auth: { persistSession: false, autoRefreshToken: false },
});

const row = {
  slug: "test-course", title: "Test", subtitle: "", description: "", categories: { name: "Design" },
  subcategory: "", language: "English", level: "Beginner", price_cents: 1299, featured: null,
  instructor_profiles: { display_name: "Instructor", avatar_path: null, specialty: "Design" },
  image_path: "courses/cover-01.webp", published_at: "2026-01-01T12:00:00Z", objectives: [],
  requirement: "", audience: "", course_sections: [
    { title: "Practice", position: 2, lessons: [{ title: "Project", seconds: 15, position: 0 }] },
    { title: "Start", position: 1, lessons: [
      { title: "Setup", seconds: 40, position: 2 },
      { title: "Welcome", seconds: 10, position: 1, preview: { video: "private" } },
    ] },
  ],
};

test("public query requests published catalog fields and orders nested curriculum without granting playback", async () => {
  const requests = [];
  const courses = await readPublishedCourses(client(async url => {
    const { searchParams } = new URL(url);
    requests.push(searchParams);
    const offset = Number(searchParams.get("offset"));
    return Response.json([{ ...row, slug: `course-${offset}` }], {
      headers: { "Content-Range": `${offset}-${offset}/2` },
    });
  }));
  assert.equal(requests[0].get("status"), "eq.published");
  assert.match(requests[0].get("select"), /course_sections\(title,position,lessons\(title,seconds,position\)\)/);
  assert.doesNotMatch(requests[0].get("select"), /\*|email|video|preview/);
  assert.deepEqual(courses.map(c => c.slug), ["course-0", "course-1"]);
  const [course] = courses;
  assert.equal(course.image, `${origin}/storage/v1/object/public/course-assets/courses/cover-01.webp`);
  assert.equal(course.priceCents, 1299);
  assert.equal(course.rating, null);
  assert.equal(course.popularity, null);
  assert.equal(course.trending, null);
  assert.equal(course.lessonCount, 3);
  assert.equal(course.durationSeconds, 65);
  assert.equal(previewLesson(course), undefined);
  assert.deepEqual(course.sections.flatMap(s => s.lessons.map(l => l.title)), ["Welcome", "Setup", "Project"]);
});

test("invalid storage paths cannot supply arbitrary image URLs", async () => {
  const paths = [null, "https://other.test/a.jpg", "/x.png", "../x.png", "image.svg", "abc%2Ffile.jpg", "a.webp?x"];
  const courses = await readPublishedCourses(client(async () => Response.json(paths.map(path => ({
    ...row, image_path: path, instructor_profiles: { ...row.instructor_profiles, avatar_path: path },
  })))));
  assert.equal(courses.length, paths.length);
  for (const course of courses) {
    assert.equal(course.image, fallbackCover);
    assert.equal(course.instructor.avatar, null);
  }
});

test("catalog distinguishes no published courses from a database error", async () => {
  assert.deepEqual(await readPublishedCourses(client(async () => Response.json([]))), []);
  const denied = client(async () => Response.json({ message: "private error" }, { status: 403 }));
  await assert.rejects(readPublishedCourses(denied), { message: "Public catalog query failed" });
});

test("public discovery ignores demo-only rankings and preserves price sorting", () => {
  const filters = { sort: "popular", rating: "4.5" };
  assert.deepEqual(catalogFilters(filters, true), filters);
  assert.deepEqual(catalogFilters(filters, false), { sort: "newest" });
  assert.deepEqual(catalogFilters({ sort: "low" }, false), { sort: "low" });
});
