import Image from "next/image";
import Link from "next/link";
import { AudioLines, ChevronDown, LockKeyhole, Play } from "lucide-react";
import { timestamp, type Course, type Lesson } from "@/lib/course";
import styles from "./learning.module.css";

export function Curriculum({ course, current }: { course: Course; current: Lesson }) {
  const lessons = course.sections.flatMap(section => section.lessons);
  const previews = lessons.filter(lesson => lesson.preview);
  const position = previews.indexOf(current) + 1;
  return (
    <section className={styles.curriculum} aria-label="Course curriculum">
      <div className={styles.intro}>
        <div className="flex items-center justify-between">
          <h2>Course content</h2>
          <span className="text-xs font-medium text-secondary">{course.lessonCount} lessons</span>
        </div>
        <div className="mt-3 flex items-center justify-between text-xs">
          <p className="text-secondary">Preview lesson {position} of {previews.length}</p>
          <span className="text-accent-text">Preview only</span>
        </div>
        <div className={styles.progress}><div style={{ width: `${position * 100 / previews.length}%` }} /></div>
      </div>
      {course.sections.map((section, index) => (
        <details key={section.title} open={section.lessons.includes(current)}>
          <summary>
            <span className="text-muted tabular-nums">{String(index + 1).padStart(2, "0")}</span>
            {section.title}
            <ChevronDown size={16} className="ml-auto" />
          </summary>
          <ol>
            {section.lessons.map(lesson => {
              const number = lessons.indexOf(lesson) + 1;
              const active = lesson === current;
              const label = (
                <>
                  <span className={styles.thumbnail}>
                    <Image src={lesson.thumbnail ?? course.image} fill alt="" unoptimized
                      className="object-cover object-[77%_center]" />
                    {active && <AudioLines size={20} />}
                  </span>
                  <span className="flex flex-1 flex-col gap-1">
                    {lesson.title}
                    <span className="text-xs font-normal text-secondary tabular-nums">{timestamp(lesson.seconds)}</span>
                  </span>
                  {!lesson.preview ? <LockKeyhole size={15} className="text-muted" /> : !active && <Play size={15} />}
                </>
              );
              return (
                <li key={lesson.title}>
                  {lesson.preview ? (
                    <Link className={styles.lesson} aria-current={active ? "step" : undefined}
                      href={`/learn/${course.slug}?lesson=${number}#lesson`}>{label}</Link>
                  ) : (
                    <div className={styles.lesson}>{label}<span className="sr-only">Locked</span></div>
                  )}
                </li>
              );
            })}
          </ol>
        </details>
      ))}
    </section>
  );
}
