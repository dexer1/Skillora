import Link from "next/link";
import { Star } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { duration, lessonCountLabel, price, type Course } from "@/lib/course";
import { CourseCover } from "./course-cover";
import styles from "./course-card.module.css";

type CardProps = {
  course: Course;
  variant?: "standard" | "compact" | "detailed";
  eager?: boolean;
};

export function CourseCard({ course, variant = "standard", eager = false }: CardProps) {
  const compact = variant === "compact";
  const detailed = variant === "detailed";
  const { image, title, instructor, rating, ratingCount, priceCents } = course;
  return (
    <Link className={`${styles.card} ${compact ? styles.compact : ""}`}
      href={`/courses/${course.slug}`}>
      <div className={styles.cover}>
        <CourseCover src={image} className="object-cover object-[78%_center]" eager={eager} />
        {course.lessonCount > 0 && (
          <span className={styles.time}>
            {detailed && `${lessonCountLabel(course.lessonCount)} · `}{duration(course.durationSeconds)}
          </span>
        )}
      </div>
      <div className={styles.body}>
        {detailed && <p className="mb-1.5 text-xs text-secondary">{course.category} · {course.level}</p>}
        <h3>{title}</h3>
        <p className={styles.byline}>
          {!compact && <Avatar instructor={instructor} size={22} />}
          {instructor.name}
        </p>
        <div className={styles.facts}>
          {rating !== null && (
            <span className={styles.rating}>
              <Star aria-hidden size={15} fill="currentColor" className="text-(--star)" />
              {rating.toFixed(1)}
              {!compact && <span className="font-normal text-muted">({ratingCount.toLocaleString("en-US")})</span>}
            </span>
          )}
          <strong className={priceCents === 0 ? "text-(--success)" : ""}>{price(priceCents)}</strong>
        </div>
        {!detailed && <span className="sr-only">{course.category}, {course.level}, {lessonCountLabel(course.lessonCount)}</span>}
      </div>
    </Link>
  );
}
