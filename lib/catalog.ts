import { connection } from "next/server";
import { cache } from "react";
import type { Course } from "./course";
import { demoEnabled } from "./demo/config";

export const getCatalog = cache(async (): Promise<Course[]> => {
  await connection();
  if (!demoEnabled(process.env.NODE_ENV, process.env.SKILLORA_DEMO)) return [];
  const { demoCourses } = await import("./demo/courses");
  return demoCourses;
});

export async function getCourse(slug: string) {
  return (await getCatalog()).find(course => course.slug === slug);
}
