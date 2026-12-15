import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ChartNoAxesColumnIncreasing, Check, ChevronDown, ChevronRight,
  CirclePlay, Clock3, Globe2, ListVideo, LockKeyhole, Play, Star,
} from "lucide-react";
import { CourseCard } from "@/components/courses/course-card";
import { CatalogUnavailable } from "@/components/courses/catalog-unavailable";
import { CourseCover } from "@/components/courses/course-cover";
import { Avatar } from "@/components/ui/avatar";
import { ShareButton } from "@/components/ui/share-button";
import { getCatalogState, getCourse } from "@/lib/catalog";
import { duration, lessonCountLabel, price, timestamp, type Course, type Lesson } from "@/lib/course";
import { exploreHref } from "@/lib/discovery";
import styles from "./detail.module.css";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  if ((await getCatalogState()).unavailable) return { title: "Catalog unavailable" };
  const course = await getCourse((await params).slug);
  if (!course) notFound();
  return {
    title: course.title,
    description: course.subtitle,
    openGraph: { title: course.title, description: course.subtitle, type: "website" },
  };
}

function Introduction({ course, demo }: { course: Course; demo: boolean }) {
  const { category, subcategory, instructor } = course;
  return (
    <header className={styles.intro}>
      <div className="flex flex-wrap items-center gap-2 text-[13px] font-medium text-secondary">
        <Link className={styles.category} href={exploreHref({ category })}>{category}</Link>
        {subcategory && <>
          <ChevronRight size={14} aria-hidden />
          <Link className="hover:text-accent-text" href={exploreHref({ category, subcategory })}>
            {subcategory}
          </Link>
        </>}
      </div>
      <h1>{course.title}</h1>
      {course.subtitle && <p className="text-secondary">{course.subtitle}</p>}
      <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3">
        <Link href={exploreHref({ instructor: instructor.name })}
          className="flex items-center gap-2.5 font-semibold hover:text-accent-text">
          <Avatar instructor={instructor} size={36} />
          {instructor.name}
        </Link>
        {course.rating !== null && (
          <span className="flex items-center gap-1.5 text-[13px]">
            <Star aria-hidden fill="currentColor" className="text-(--star)" size={16} />
            <strong>{course.rating.toFixed(1)}</strong>
            <span className="text-secondary">({course.ratingCount.toLocaleString("en-US")} {demo ? "demo ratings" : "ratings"})</span>
          </span>
        )}
      </div>
    </header>
  );
}

function PreviewPanel({ course, preview, demo }: { course: Course; preview?: string; demo: boolean }) {
  return (
    <aside className={styles.panel} aria-label="Course summary">
      <div className="relative aspect-video overflow-hidden">
        <CourseCover src={course.image} preload className="object-cover object-[70%_center]" />
      </div>
      <div className="p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-baseline gap-2">
            <strong className="text-[26px] font-semibold tracking-tight">{price(course.priceCents)}</strong>
            {demo && <span className="text-[13px] text-secondary">Demo price</span>}
          </div>
          <ShareButton />
        </div>
        {preview ? (
          <Link href={preview} className="btn btn-primary w-full">
            <Play aria-hidden size={16} fill="currentColor" /> Preview course
          </Link>
        ) : course.lessonCount > 0 && (
          <a href="#curriculum" className="btn btn-primary w-full">
            <ListVideo aria-hidden size={18} /> View curriculum
          </a>
        )}
        <ul className={styles.facts}>
          {course.lessonCount > 0 && <>
            <li><Clock3 aria-hidden size={17} />{duration(course.durationSeconds)}</li>
            <li><ListVideo aria-hidden size={17} />{lessonCountLabel(course.lessonCount)}</li>
          </>}
          <li><ChartNoAxesColumnIncreasing aria-hidden size={17} />{course.level}</li>
          <li><Globe2 aria-hidden size={17} />{course.language}</li>
        </ul>
        <p className="mt-4 border-t border-(--line) pt-4 text-center text-xs text-secondary">
          {demo ? "Enrollment is unavailable in this demo." : "Enrollment isn’t open yet."}
        </p>
      </div>
    </aside>
  );
}

function Curriculum({ course, lessonHref }: { course: Course; lessonHref: (lesson: Lesson) => string }) {
  return (
    <section id="curriculum" tabIndex={-1} className={styles.curriculum}>
      <h2>Course curriculum</h2>
      <p className="mt-1 mb-4 text-[13px] text-secondary">
        {course.sections.length} {course.sections.length === 1 ? "section" : "sections"} · {lessonCountLabel(course.lessonCount)} · {duration(course.durationSeconds)}
      </p>
      {course.sections.map(({ title, lessons }, index) => (
        <details key={index} open={index === 0}>
          <summary>
            <ChevronDown size={18} aria-hidden />
            <span className="flex-1">{title}</span>
            <span className="text-xs font-normal text-secondary">{lessonCountLabel(lessons.length)}</span>
          </summary>
          <ol>
            {lessons.map((lesson, lessonIndex) => (
              <li key={lessonIndex}>
                {lesson.preview ? (
                  <Link href={lessonHref(lesson)} className={styles.lesson}>
                    <CirclePlay aria-hidden size={16} />
                    <span className="flex-1">{lesson.title}</span>
                    <span className="text-xs font-semibold">Preview</span>
                    <span className="tabular-nums">{timestamp(lesson.seconds)}</span>
                  </Link>
                ) : (
                  <div className={styles.lesson}>
                    <LockKeyhole aria-hidden size={15} />
                    <span className="flex-1">{lesson.title}<span className="sr-only"> (locked)</span></span>
                    <span className="tabular-nums">{timestamp(lesson.seconds)}</span>
                  </div>
                )}
              </li>
            ))}
          </ol>
        </details>
      ))}
    </section>
  );
}

export default async function CoursePage({ params }: Props) {
  const { courses, demo, unavailable } = await getCatalogState();
  if (unavailable) return <CatalogUnavailable />;
  const course = await getCourse((await params).slug);
  if (!course) notFound();

  const lessons = course.sections.flatMap(section => section.lessons);
  const firstPreview = lessons.find(lesson => lesson.preview);
  const lessonHref = (lesson: Lesson) => `/learn/${course.slug}?lesson=${lessons.indexOf(lesson) + 1}`;
  const relevance = (other: Course) =>
    Number(other.category === course.category) * 4 +
    Number(other.instructor.name === course.instructor.name) * 2 +
    Number(other.level === course.level);
  const related = courses
    .filter(other => other.slug !== course.slug)
    .sort((a, b) => relevance(b) - relevance(a))
    .slice(0, 4);

  return (
    <div className="page-wrap">
      <article className={styles.layout}>
        <Introduction course={course} demo={demo} />
        <PreviewPanel course={course} demo={demo} preview={firstPreview && lessonHref(firstPreview)} />
        <div className={styles.body}>
          {course.description && <section>
            <h2>About this course</h2>
            <p className="mt-3 leading-relaxed text-secondary">{course.description}</p>
          </section>}
          {course.objectives.length > 0 && <section>
            <h2>What you’ll learn</h2>
            <ul className={styles.objectives}>
              {course.objectives.map((goal, index) => (
                <li key={index} className="flex gap-2.5">
                  <Check aria-hidden size={18} className="mt-0.5 text-accent-text" />{goal}
                </li>
              ))}
            </ul>
          </section>}
          {course.lessonCount > 0 && <Curriculum course={course} lessonHref={lessonHref} />}
          {course.requirement && <section>
            <h2>Requirements</h2>
            <p className="mt-3 text-secondary">{course.requirement}</p>
          </section>}
          {course.audience && <section>
            <h2>Who this course is for</h2>
            <p className="mt-3 text-secondary">{course.audience}</p>
          </section>}
          <p className="text-[13px] text-muted">
            Published <time dateTime={course.published}>{new Date(course.published).toLocaleDateString("en-US", {
              dateStyle: "long", timeZone: "UTC",
            })}</time>
          </p>
        </div>
      </article>
      {related.length > 0 && (
        <section className="mt-10 border-t border-border pt-8">
          <h2 className="mb-5">Related courses</h2>
          <div className="course-grid">
            {related.map(other => <CourseCard key={other.slug} course={other} />)}
          </div>
        </section>
      )}
    </div>
  );
}
