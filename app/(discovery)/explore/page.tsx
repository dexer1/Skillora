import Link from "next/link";
import { ChevronDown, SearchX, X } from "lucide-react";
import { CourseCard } from "@/components/courses/course-card";
import { CatalogUnavailable } from "@/components/courses/catalog-unavailable";
import { CategoryRail } from "@/components/courses/category-rail";
import { getCatalogState } from "@/lib/catalog";
import { catalogFilters, discover, durations, exploreHref, type SearchParams } from "@/lib/discovery";
import { ExploreControls } from "./controls";
import styles from "./explore.module.css";

export const metadata = { title: "Explore courses" };
const pageSize = 8;

function filterLabel(key: string, value: string) {
  switch (key) {
    case "q": return `“${value}”`;
    case "min": return `From $${value}`;
    case "max": return `Up to $${value}`;
    case "rating": return `${value}+ stars`;
    case "duration": return durations[value as keyof typeof durations];
    case "price": return value === "free" ? "Free" : "Paid";
    default: return value;
  }
}

export default async function ExplorePage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const [{ courses, demo, unavailable }, raw] = await Promise.all([getCatalogState(), searchParams]);
  if (unavailable) return <CatalogUnavailable />;
  const params = catalogFilters(raw, demo);
  const matches = discover(courses, params);
  const page = Number(params.page ?? 1);
  const visible = matches.slice(0, page * pageSize);
  const active = Object.entries(params).filter(([key]) => !["category", "page", "sort"].includes(key));
  const count = active.filter(([key]) => key !== "q").length + Number(!!params.category);

  return (
    <div className="page-wrap">
      <div className={styles.heading}>
        <div className="flex items-baseline gap-3">
          <h1>Explore courses</h1>
          <span role="status" className="text-secondary">
            {matches.length} {matches.length === 1 ? "result" : "results"}
          </span>
        </div>
        {courses.length > 0 && (
          <ExploreControls
            demo={demo}
            params={params}
            filterCount={count}
            topics={courses.map(({ category, subcategory }) => ({ category, subcategory }))}
            languages={[...new Set(courses.map(course => course.language))].sort()}
            instructors={[...new Set(courses.map(course => course.instructor.name))].sort()}
          />
        )}
      </div>

      {courses.length > 0 && <CategoryRail value={params.category} basePath="/explore" params={params} />}
      {active.length > 0 && (
        <nav className={styles.active} aria-label="Active filters">
          {active.map(([key, value]) => {
            const label = filterLabel(key, value);
            return (
              <Link
                key={key}
                href={exploreHref(params, { [key]: "" })}
                scroll={false}
                aria-label={`Remove ${label}`}
                className={styles.chip}
              >
                <span className="truncate">{label}</span>
                <X size={15} aria-hidden />
              </Link>
            );
          })}
          <Link className={styles.reset} href="/explore">Clear all</Link>
        </nav>
      )}

      {visible.length ? (
        <>
          <h2 className="sr-only">Course results</h2>
          <div className="course-grid mt-6">
            {visible.map((course, index) => <CourseCard key={course.slug} eager={index < 4} variant="detailed" course={course} />)}
          </div>
          {visible.length < matches.length && (
            <div className="mt-8 flex justify-center">
              <Link className="btn" href={exploreHref(params, { page: String(page + 1) })} scroll={false}>
                Show more courses <ChevronDown size={17} aria-hidden />
              </Link>
            </div>
          )}
        </>
      ) : (
        <div className="flex flex-col items-center gap-3 px-3 py-20 text-center">
          <SearchX size={36} aria-hidden className="text-muted mb-1" />
          <h2>{courses.length ? "No matching courses" : "No courses yet"}</h2>
          <p className="text-secondary">
            {courses.length ? "Try another search or remove a filter." : "Published courses will appear here."}
          </p>
          {courses.length > 0 && <Link href="/explore" className="btn btn-primary mt-2">View all courses</Link>}
        </div>
      )}
    </div>
  );
}
