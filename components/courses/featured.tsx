"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight, Clock3, Play, Sparkles, Star } from "lucide-react";
import { duration, type Course } from "@/lib/course";
import { Avatar } from "@/components/ui/avatar";
import { CourseCover } from "./course-cover";
import styles from "./featured.module.css";

type Slide = Pick<Course, "title" | "image" | "instructor" | "slug" | "rating" | "durationSeconds"> & { playable: boolean };

export function Featured({ slides }: { slides: Slide[] }) {
  const [index, setIndex] = useState(0);
  const course = slides[index] ?? slides[0];
  const { title, image, instructor, slug, rating, durationSeconds, playable } = course;

  return (
    <section className={styles.banner} aria-roledescription="carousel" aria-label="Featured courses">
      <CourseCover src={image} preload={index === 0} className={styles.photo} key={image} />
      <div className={styles.copy} aria-live="polite" aria-atomic="true">
        <div className={styles.eyebrow}><Sparkles size={16} fill="currentColor" /> Featured course</div>
        <h1>{title}</h1>
        <div className={styles.meta}>
          <Link href={`/explore?instructor=${encodeURIComponent(instructor.name)}`}>
            <Avatar instructor={instructor} size={26} />{instructor.name}
          </Link>
          {rating !== null && <span><Star fill="currentColor" size={15} className="text-(--star)" />{rating.toFixed(1)}</span>}
          {durationSeconds > 0 && <span><Clock3 size={15} />{duration(durationSeconds)}</span>}
        </div>
        <div className={styles.actions}>
          <Link href={`/courses/${slug}`} className="btn btn-primary">View course <ArrowRight size={17} /></Link>
          {playable && <Link href={`/learn/${slug}`} className={`btn ${styles.preview}`}><Play size={15} fill="currentColor" /> Preview</Link>}
        </div>
      </div>
      {slides.length > 1 && (
        <>
          <div className={styles.dots}>
            {slides.map((course, i) => (
              <button key={course.slug} aria-label={`Feature ${course.title}`} aria-pressed={index === i}
                onClick={() => setIndex(i)} />
            ))}
          </div>
          <div className={styles.controls}>
            <button aria-label="Previous featured course" onClick={() => setIndex((index + slides.length - 1) % slides.length)}><ChevronLeft size={20} /></button>
            <button aria-label="Next featured course" onClick={() => setIndex((index + 1) % slides.length)}><ChevronRight size={20} /></button>
          </div>
        </>
      )}
    </section>
  );
}
