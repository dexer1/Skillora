import "server-only";
import { connection } from "next/server";
import { cache } from "react";
import type { Course } from "./course";
import { getMode } from "./config";
import { readPublishedCourses } from "./database/catalog";
import { getPublicClient } from "./supabase/public";

type CatalogState = { courses: Course[]; demo: boolean; unavailable: boolean };

export const getCatalogState = cache(async (): Promise<CatalogState> => {
  await connection();
  const mode = getMode();
  if (mode === "demo") {
    const { demoCourses } = await import("./demo/courses");
    return { courses: demoCourses, demo: true, unavailable: false };
  }
  if (mode === "unconfigured") return { courses: [], demo: false, unavailable: false };
  try {
    const courses = await readPublishedCourses(getPublicClient());
    return { courses, demo: false, unavailable: false };
  } catch {
    console.error("Unable to load the public course catalog.");
    return { courses: [], demo: false, unavailable: true };
  }
});

export async function getCatalog() {
  return (await getCatalogState()).courses;
}

export async function getCourse(slug: string) {
  return (await getCatalog()).find(course => course.slug === slug);
}
