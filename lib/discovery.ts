import { categories, levels, type Course } from "./course.ts";

export const publicSorts = {
  newest: "Newest",
  low: "Price low to high",
  high: "Price high to low",
};

export const sorts = {
  popular: "Most popular",
  trending: "Trending",
  rated: "Highest rated",
  ...publicSorts,
};

export const durations = {
  short: "Under 1 hour",
  medium: "1 to 3 hours",
  long: "Over 3 hours",
};

export const ratings = ["4", "4.5", "4.8", "4.9"];
export type SearchParams = Record<string, string | string[] | undefined>;

export function readFilters(raw: SearchParams) {
  const read = (key: string) => {
    const value = raw[key];
    return (Array.isArray(value) ? value[0] : value)?.trim().slice(0, 120) ?? "";
  };
  const choice = <T extends string>(key: string, options: readonly T[]) =>
    options.find(value => value.toLowerCase() === read(key).toLowerCase());
  const filters: Record<string, string> = {
    q: read("q"),
    category: choice("category", categories) ?? "",
    subcategory: read("subcategory"),
    instructor: read("instructor"),
    level: choice("level", levels) ?? "",
    language: read("language"),
    price: choice("price", ["paid", "free"]) ?? "",
    rating: choice("rating", ratings) ?? "",
    duration: choice("duration", Object.keys(durations)) ?? "",
    sort: choice("sort", Object.keys(sorts)) ?? "",
  };
  for (const key of ["min", "max"]) {
    const value = read(key);
    if (filters.price !== "free" && /^\d{1,6}(\.\d{1,2})?$/.test(value)) filters[key] = value;
  }
  const page = Number(read("page"));
  if (Number.isSafeInteger(page) && page > 1) filters.page = String(page);
  return Object.fromEntries(Object.entries(filters).filter(([, value]) => value));
}

// Ignore old demo URLs that depend on ratings or activity we don't have yet.
export function catalogFilters(raw: SearchParams, demo: boolean) {
  const filters = readFilters(raw);
  if (!demo) {
    if (!Object.hasOwn(publicSorts, filters.sort)) filters.sort = "newest";
    delete filters.rating;
  }
  return filters;
}

export function exploreHref(params: Record<string, string>, updates: Record<string, string> = {}) {
  const query = new URLSearchParams(params);
  query.delete("page");
  for (const [key, value] of Object.entries(updates)) {
    if (value) query.set(key, value);
    else query.delete(key);
  }
  return query.size ? `/explore?${query}` : "/explore";
}

const normalize = (value: string) => value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

const compare: Record<keyof typeof sorts, (a: Course, b: Course) => number> = {
  popular: (a, b) => (b.popularity ?? 0) - (a.popularity ?? 0),
  trending: (a, b) => (b.trending ?? 0) - (a.trending ?? 0),
  rated: (a, b) => (b.rating ?? 0) - (a.rating ?? 0) || b.ratingCount - a.ratingCount,
  newest: (a, b) => b.published.localeCompare(a.published),
  low: (a, b) => a.priceCents - b.priceCents,
  high: (a, b) => b.priceCents - a.priceCents,
};

export function discover(courses: Course[], filters: Record<string, string>) {
  const terms = filters.q ? normalize(filters.q).split(/\s+/) : [];
  const min = filters.min ? Math.round(Number(filters.min) * 100) : 0;
  const max = filters.max ? Math.round(Number(filters.max) * 100) : Infinity;
  const matches = courses.filter(course => {
    for (const key of ["category", "subcategory", "level", "language"] as const) {
      if (filters[key] && normalize(course[key]) !== normalize(filters[key])) return false;
    }
    if (filters.instructor && normalize(course.instructor.name) !== normalize(filters.instructor)) return false;
    if (filters.price === "free" && course.priceCents !== 0) return false;
    if (filters.price === "paid" && course.priceCents === 0) return false;
    if (course.priceCents < min || course.priceCents > max) return false;
    if (filters.rating && (course.rating ?? 0) < Number(filters.rating)) return false;
    const hours = course.durationSeconds / 3600;
    if (filters.duration === "short" && hours >= 1) return false;
    if (filters.duration === "medium" && (hours < 1 || hours > 3)) return false;
    if (filters.duration === "long" && hours <= 3) return false;
    const text = normalize([course.title, course.subtitle, course.category, course.subcategory, course.instructor.name].join(" "));
    return terms.every(term => text.includes(term));
  });
  return matches.sort(compare[filters.sort as keyof typeof sorts] ?? compare.popular);
}
