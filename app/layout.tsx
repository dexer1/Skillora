import type { Metadata } from "next";
import { cookies } from "next/headers";
import { AppShell } from "@/components/layout/app-shell";
import { getCatalog } from "@/lib/catalog";
import { getViewer } from "@/lib/auth/session";
import { getMode } from "@/lib/config";
import { previewLesson } from "@/lib/course";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Skillora — Discover courses", template: "%s · Skillora" },
  description: "Explore practical courses from independent instructors on Skillora.",
  robots: { index: false, follow: false },
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [prefs, courses, viewer] = await Promise.all([cookies(), getCatalog(), getViewer()]);
  const theme = prefs.get("theme")?.value === "light" ? "light" : "dark";
  const instructors = [...new Map(courses.map(c => [c.instructor.name, c.instructor])).values()];
  return (
    <html lang="en" data-theme={theme}>
      <body>
        <AppShell
          mode={getMode()}
          displayName={viewer?.displayName}
          initialTheme={theme}
          initialCompact={prefs.get("sidebar")?.value === "compact"}
          instructors={instructors}
          previewSlug={courses.find(previewLesson)?.slug}
          titles={Object.fromEntries(courses.map(c => [c.slug, c.title]))}
        >
          {children}
        </AppShell>
      </body>
    </html>
  );
}
