import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import test from "node:test";
import { categories, duration, price, timestamp } from "../lib/course.ts";
import { demoEnabled } from "../lib/demo/config.ts";
import { demoCourses } from "../lib/demo/courses.ts";

test("demo content is opt-in outside development and fails closed for unexpected flags", () => {
  assert.equal(demoEnabled("development"), true);
  assert.equal(demoEnabled("development", "false"), false);
  assert.equal(demoEnabled("production"), false);
  assert.equal(demoEnabled("production", "1"), false);
  assert.equal(demoEnabled("production", "true"), true);
  assert.equal(demoEnabled("test"), false);
});

test("catalog slugs are unique, curriculum totals agree and media resolve locally", () => {
  assert.equal(new Set(demoCourses.map(c => c.slug)).size, demoCourses.length);
  for (const course of demoCourses) {
    assert.match(course.slug, /^[a-z0-9-]+$/);
    assert.ok(categories.includes(course.category));
    assert.ok(Number.isSafeInteger(course.priceCents) && course.priceCents >= 0);
    const lessons = course.sections.flatMap(section => section.lessons);
    assert.equal(lessons.length, course.lessonCount);
    assert.equal(lessons.reduce((sum, lesson) => sum + lesson.seconds, 0), course.durationSeconds);
    const media = [course.image, course.instructor.avatar, ...lessons.flatMap(l => [l.preview?.video, l.thumbnail])];
    for (const src of media.filter(Boolean)) {
      assert.match(src, /^\/demo\/[\w-]+\.(mp4|webp)$/);
      assert.ok(existsSync(new URL(`../public${src}`, import.meta.url)), src);
    }
  }
});

test("display durations and minor USD units correctly", () => {
  assert.equal(duration(3599), "1h");
  assert.equal(duration(3660), "1h 1m");
  assert.equal(duration(3), "1m");
  assert.equal(timestamp(603), "10:03");
  assert.equal(price(0), "Free");
  assert.equal(price(3900), "$39");
  assert.equal(price(1999), "$19.99");
});
