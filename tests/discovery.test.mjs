import assert from "node:assert/strict";
import test from "node:test";
import { discover, exploreHref, readFilters } from "../lib/discovery.ts";

const base = {
  title: "Light and shadow", subtitle: "Sunset photography", category: "Photography",
  subcategory: "Travel", instructor: { name: "Renée Bell" }, language: "English",
  level: "Beginner", rating: 4.8, ratingCount: 17, priceCents: 1999,
  durationSeconds: 3600, popularity: 8, trending: 1, published: "2026-03-19",
};
const courses = [
  { ...base, slug: "first" },
  { ...base, slug: "second", title: "Portrait lighting", subcategory: "Portraits",
    level: "Advanced", language: "French", ratingCount: 80, durationSeconds: 10800,
    priceCents: 2000, popularity: 10, trending: 3, published: "2026-01-01" },
  { ...base, slug: "third", title: "Plants", rating: null, priceCents: 0,
    durationSeconds: 3599, popularity: 3, trending: 5, published: "2026-02-01" },
];
const results = params => discover(courses, readFilters(params)).map(course => course.slug);

test("search supports words in any order across title, topic and instructor", () => {
  assert.deepEqual(results({ q: "  renEE  shadow TRAVEL " }), ["first"]);
  assert.deepEqual(results({ q: "unknown" }), []);
  assert.deepEqual(discover([], {}), []);
});

test("URL filters combine, including exact instructor and duration boundaries", () => {
  assert.deepEqual(results({
    instructor: "Renee Bell", level: "advanced", language: "French", category: "photography",
    subcategory: "Portraits", price: "paid", rating: "4.8", duration: "medium",
  }), ["second"]);
  assert.deepEqual(results({ instructor: "Renee" }), []);
  assert.deepEqual(results({ duration: "medium" }), ["second", "first"]);
  assert.deepEqual(results({ duration: "short" }), ["third"]);
  assert.deepEqual(discover([{ ...base, durationSeconds: 10801 }], { duration: "long" }).length, 1);
});

test("price filters compare inclusive integer cents, and free clears conflicting ranges", () => {
  assert.deepEqual(results({ min: "19.99", max: "19.99" }), ["first"]);
  assert.deepEqual(results({ min: "20" }), ["second"]);
  assert.deepEqual(results({ max: "0" }), ["third"]);
  assert.deepEqual(results({ price: "free", min: "20" }), ["third"]);
  assert.deepEqual(results({ price: "free", rating: "4" }), []);
});

test("sorting is stable, breaks rating ties by review count and preserves input order", () => {
  for (const [sort, expected] of Object.entries({
    popular: ["second", "first", "third"], trending: ["third", "second", "first"],
    rated: ["second", "first", "third"], newest: ["first", "third", "second"],
    low: ["third", "first", "second"], high: ["second", "first", "third"],
  })) assert.deepEqual(results({ sort }), expected);
  assert.deepEqual(courses.map(course => course.slug), ["first", "second", "third"]);
});

test("only known parameters are used and navigation resets pagination", () => {
  const params = readFilters({
    q: ["A & B", "other"], page: "3", sort: "constructor", max: "1.999", min: "-2",
    level: "unknown", rating: "999", duration: "invalid", price: "paid", extra: "invalid",
  });
  assert.deepEqual(params, { q: "A & B", price: "paid", page: "3" });
  assert.equal(exploreHref(params, { sort: "newest", price: "" }), "/explore?q=A+%26+B&sort=newest");
  assert.equal(exploreHref(params, { page: "4" }), "/explore?q=A+%26+B&price=paid&page=4");
  assert.equal(exploreHref({}, { q: "" }), "/explore");
});
