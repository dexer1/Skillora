"use client";

import { RefreshCcw } from "lucide-react";

export function CatalogUnavailable() {
  return (
    <div className="page-wrap my-24 flex flex-col items-center gap-4 text-center" role="alert">
      <h1 className="text-2xl font-semibold">The course catalog is temporarily unavailable</h1>
      <p className="text-secondary">We couldn’t load the courses. Please try again in a moment.</p>
      <button className="btn btn-primary" onClick={() => window.location.reload()}>
        <RefreshCcw size={17} aria-hidden /> Try again
      </button>
    </div>
  );
}
