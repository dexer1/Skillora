"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowDownWideNarrow, ChevronDown, SlidersHorizontal, X } from "lucide-react";
import { categories, levels } from "@/lib/course";
import { durations, exploreHref, publicSorts, ratings, sorts } from "@/lib/discovery";
import styles from "./explore.module.css";

type ControlsProps = {
  demo: boolean;
  params: Record<string, string>;
  topics: { category: string; subcategory: string }[];
  languages: string[];
  instructors: string[];
  filterCount: number;
};

function choices(values: readonly string[]) {
  return Object.fromEntries(values.map(value => [value, value]));
}

export function ExploreControls({ demo, params, topics, languages, instructors, filterCount }: ControlsProps) {
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const [draft, setDraft] = useState(params);
  const subcategories = topics
    .filter(topic => topic.subcategory && (!draft.category || topic.category === draft.category))
    .map(topic => topic.subcategory)
    .sort();

  function select(key: string, label: string, options: Record<string, string>) {
    return (
      <label>
        {label}
        <select
          name={key}
          value={draft[key] ?? ""}
          onChange={event => {
            const next = { ...draft, [key]: event.target.value };
            if (key === "category") delete next.subcategory;
            if (next.price === "free") {
              delete next.min;
              delete next.max;
            }
            setDraft(next);
          }}
        >
          <option value="">Any</option>
          {draft[key] && !Object.hasOwn(options, draft[key]) && <option value={draft[key]}>{draft[key]}</option>}
          {Object.entries(options).map(([value, name]) => <option key={value} value={value}>{name}</option>)}
        </select>
      </label>
    );
  }

  return (
    <div className={styles.controls}>
      <label className={styles.sort}>
        <ArrowDownWideNarrow aria-hidden size={17} />
        <select
          aria-label="Sort courses"
          value={params.sort ?? "popular"}
          onChange={event => router.push(exploreHref(params, { sort: event.target.value }), { scroll: false })}
        >
          {Object.entries(demo ? sorts : publicSorts).map(([value, name]) => <option key={value} value={value}>{name}</option>)}
        </select>
        <ChevronDown aria-hidden size={16} />
      </label>
      <button
        type="button"
        className={styles.open}
        aria-haspopup="dialog"
        onClick={() => {
          setDraft(params);
          dialog.current?.showModal();
        }}
      >
        <SlidersHorizontal aria-hidden size={16} />
        Filters{filterCount ? ` (${filterCount})` : ""}
      </button>

      <dialog
        ref={dialog}
        aria-labelledby="filters-title"
        className={`dialog ${styles.dialog}`}
        onClick={event => {
          if (event.target === event.currentTarget) dialog.current?.close();
        }}
      >
        <form
          onSubmit={event => {
            event.preventDefault();
            dialog.current?.close();
            const next = { ...draft };
            for (const key of ["min", "max"]) {
              if (next[key]) next[key] = String(Number(next[key]));
            }
            router.push(exploreHref({}, { ...next, page: "" }), { scroll: false });
          }}
        >
          <header>
            <h2 id="filters-title">Course filters</h2>
            <button type="button" className="icon-btn" aria-label="Close filters" onClick={() => dialog.current?.close()}>
              <X aria-hidden size={20} />
            </button>
          </header>
          <div className={styles.fields}>
            {select("category", "Category", choices(categories))}
            {subcategories.length > 0 && select("subcategory", "Subcategory", choices(subcategories))}
            {select("level", "Difficulty", choices(levels))}
            {select("language", "Language", choices(languages))}
            {select("duration", "Duration", durations)}
            {demo && select("rating", "Rating", Object.fromEntries(ratings.map(n => [n, `${n}+ stars`])))}
            {select("instructor", "Instructor", choices(instructors))}
            {select("price", "Price", { free: "Free", paid: "Paid" })}
            {draft.price !== "free" && ["min", "max"].map(key => (
              <label key={key}>
                {key === "min" ? "Min" : "Max"} price ($)
                <input
                  name={key}
                  type="number"
                  min={key === "max" && draft.min ? draft.min : "0"}
                  max="999999.99"
                  step="0.01"
                  inputMode="decimal"
                  placeholder={key === "min" ? "0" : "No limit"}
                  value={draft[key] ?? ""}
                  onChange={event => setDraft({ ...draft, [key]: event.target.value })}
                />
              </label>
            ))}
          </div>
          <footer>
            <button
              className={styles.reset}
              type="button"
              onClick={() => setDraft({ q: params.q ?? "", sort: params.sort ?? "" })}
            >
              Reset filters
            </button>
            <button className="btn btn-primary" type="submit">Apply filters</button>
          </footer>
        </form>
      </dialog>
    </div>
  );
}
