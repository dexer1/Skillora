import { notFound } from "next/navigation";
import Link from "next/link";
import { ChevronLeft, ChevronRight, MessageSquareText, MoveUpRight } from "lucide-react";
import { CourseCard } from "@/components/courses/course-card";
import { Curriculum } from "@/components/learning/curriculum";
import { Player } from "@/components/learning/player";
import { Avatar } from "@/components/ui/avatar";
import { ShareButton } from "@/components/ui/share-button";
import { getCatalog, getCourse } from "@/lib/catalog";
import { exploreHref } from "@/lib/discovery";
import styles from "@/components/learning/learning.module.css";

export const metadata = { title: "Learning preview" };

export default async function LearningPreview({ params, searchParams }: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ lesson?: string | string[] }>;
}) {
  const [{ slug }, { lesson }] = await Promise.all([params, searchParams]);
  const course = await getCourse(slug);
  if (!course) notFound();
  const lessons = course.sections.flatMap(section => section.lessons);
  const previews = lessons.filter(item => item.preview);
  const current = lesson === undefined ? previews[0] : lessons[Number(lesson) - 1];
  if (Array.isArray(lesson) || !current?.preview) notFound();

  const position = previews.indexOf(current);
  const previous = previews[position - 1];
  const next = previews[position + 1];
  const link = (item: typeof current) => `/learn/${slug}?lesson=${lessons.indexOf(item) + 1}#lesson`;
  const suggestions = (await getCatalog()).filter(item => item !== course)
    .sort((a, b) => Number(b.category === course.category) - Number(a.category === course.category))
    .slice(0, 3);

  return (
    <div className="page-wrap">
      <div className={styles.layout}>
        <div className={styles.primary}>
          <article className={styles.main} id="lesson">
            <Player key={current.preview.video} video={current.preview.video} poster={current.thumbnail ?? course.image} title={current.title} />
            <div className={styles.tags}>
              <Link href={exploreHref({ category: course.category })}>{course.category}</Link>
              <Link href={exploreHref({ category: course.category, subcategory: course.subcategory })}>{course.subcategory}</Link>
            </div>
            <h1><Link href={`/courses/${slug}`}>{course.title}<MoveUpRight size={20} /></Link></h1>
            <p className={styles.subtitle}>Lesson {lessons.indexOf(current) + 1} · {current.title}</p>
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
              <Link href={exploreHref({ instructor: course.instructor.name })}
                className="flex items-center gap-3 font-semibold hover:text-accent-text">
                <Avatar instructor={course.instructor} size={42} />
                <span>{course.instructor.name}<span className="mt-0.5 block text-xs font-normal text-muted">Instructor</span></span>
              </Link>
              <ShareButton />
            </div>
            <div className={styles.notes}>
              <p id="lesson-notes">{current.preview.summary}</p>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs text-muted">Silent preview · Progress isn’t saved</span>
                {previous && <Link className="btn" href={link(previous)}><ChevronLeft size={16} />Previous lesson</Link>}
                {next && <Link className="btn" href={link(next)}>Next lesson<ChevronRight size={16} /></Link>}
              </div>
            </div>
          </article>
          <section className={styles.discussion}>
            <h2><MessageSquareText size={20} />Discussion</h2>
            <p className="mt-3 text-secondary">Lesson discussions are unavailable in this preview.</p>
          </section>
        </div>
        <div className={styles.secondary}>
          <Curriculum course={course} current={current} />
          <aside className={styles.suggestions} aria-label="Suggested courses">
            <h2>Suggested courses</h2>
            {suggestions.map(item => <CourseCard key={item.slug} course={item} variant="compact" />)}
          </aside>
        </div>
      </div>
    </div>
  );
}
