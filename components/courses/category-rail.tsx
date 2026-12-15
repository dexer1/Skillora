"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  AudioLines, BookOpenText, BrainCircuit, BriefcaseBusiness, Camera, ChefHat,
  ChevronLeft, ChevronRight, CodeXml, Cpu, Dumbbell, Languages, Megaphone, PenTool, TrendingUp, Users,
} from "lucide-react";
import { categories, type Category } from "@/lib/course";
import styles from "./rail.module.css";

const icons = {
  Design: PenTool, Development: CodeXml, Photography: Camera, Business: BriefcaseBusiness,
  "Artificial Intelligence": BrainCircuit, Music: AudioLines, Marketing: Megaphone, Cooking: ChefHat,
  Finance: TrendingUp, Languages, "Personal Development": BookOpenText, Technology: Cpu,
  "Professional Skills": Users, "Health and Fitness": Dumbbell,
};

export function CategoryRail({ value, basePath, params = {} }: {
  value?: string; basePath: "/" | "/explore"; params?: Record<string, string>;
}) {
  const rail = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ left: false, right: true });

  useEffect(() => {
    const row = rail.current!;
    function update() {
      setEdges({ left: row.scrollLeft > 2, right: row.scrollLeft + row.clientWidth < row.scrollWidth - 2 });
    }
    const selected = row.querySelector<HTMLElement>("[aria-current]");
    if (selected) {
      const start = selected.offsetLeft - row.scrollLeft;
      if (start < 24 || start + selected.offsetWidth > row.clientWidth - 30) {
        row.scrollLeft = selected.offsetLeft + (selected.offsetWidth - row.clientWidth) / 2;
      }
    }
    const observer = new ResizeObserver(update);
    observer.observe(row);
    row.addEventListener("scroll", update);
    return () => { observer.disconnect(); row.removeEventListener("scroll", update); };
  }, [value]);

  function url(category?: Category) {
    const query = new URLSearchParams(params);
    query.delete("page");
    query.delete("subcategory");
    if (category) query.set("category", category);
    else query.delete("category");
    return query.size ? `${basePath}?${query}` : basePath;
  }

  function scroll(direction: number) {
    const row = rail.current!;
    row.scrollBy({ left: row.clientWidth * .7 * direction, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  }

  return (
    <nav aria-label="Filter by category" className={styles.rail}>
      {edges.left && <button className={styles.previous} aria-label="Earlier categories" onClick={() => scroll(-1)}><ChevronLeft size={18} /></button>}
      <div ref={rail} className={styles.pills}>
        <Link scroll={false} href={url()} aria-current={!value ? "true" : undefined}>All</Link>
        {categories.map(category => {
          const Icon = icons[category];
          return (
            <Link scroll={false} key={category} href={url(category)} aria-current={value === category ? "true" : undefined}>
              <Icon size={16} />{category}
            </Link>
          );
        })}
      </div>
      {edges.right && <button className={styles.next} aria-label="More categories" onClick={() => scroll(1)}><ChevronRight size={18} /></button>}
    </nav>
  );
}
