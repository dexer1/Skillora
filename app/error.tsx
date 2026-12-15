"use client";

import { RefreshCcw } from "lucide-react";

export default function ErrorBoundary({ reset }: { reset: () => void }) {
  return (
    <div role="alert" className="page-wrap my-24 flex flex-col items-center gap-4 text-center">
      <h1 className="text-2xl font-semibold">We couldn’t load this page</h1>
      <p className="text-secondary">Check your connection and try again.</p>
      <button className="btn btn-primary" onClick={reset}><RefreshCcw size={17} /> Try again</button>
    </div>
  );
}
