export const categories = [
  "Design", "Development", "Photography", "Business", "Artificial Intelligence",
  "Music", "Marketing", "Cooking", "Finance", "Languages", "Personal Development",
  "Technology", "Professional Skills", "Health and Fitness",
] as const;

export const levels = ["Beginner", "Intermediate", "Advanced"] as const;
export type Category = typeof categories[number];
export type Level = typeof levels[number];

export type Instructor = { name: string; avatar: string | null; specialty: string };
export type Lesson = {
  title: string;
  seconds: number;
  thumbnail?: string;
  preview?: { video: string; summary: string };
};
export type Section = { title: string; lessons: Lesson[] };
export type Course = {
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  instructor: Instructor;
  image: string;
  category: Category;
  subcategory: string;
  language: string;
  level: Level;
  priceCents: number;
  rating: number | null;
  ratingCount: number;
  published: string;
  popularity: number | null;
  trending: number | null;
  featured?: number;
  objectives: string[];
  requirement: string;
  audience: string;
  sections: Section[];
  durationSeconds: number;
  lessonCount: number;
};

export const previewLesson = (course: Course) =>
  course.sections.flatMap(section => section.lessons).find(lesson => lesson.preview);

export const fallbackCover = "/icon.svg";

export function lessonCountLabel(count: number) {
  return `${count} ${count === 1 ? "lesson" : "lessons"}`;
}

export function duration(seconds: number) {
  const totalMinutes = Math.ceil(seconds / 60);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return [hours && `${hours}h`, minutes && `${minutes}m`].filter(Boolean).join(" ") || "0m";
}

export function timestamp(seconds: number) {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

export function price(cents: number) {
  if (!cents) return "Free";
  return new Intl.NumberFormat("en-US", {
    style: "currency", currency: "USD", minimumFractionDigits: cents % 100 ? 2 : 0,
  }).format(cents / 100);
}
