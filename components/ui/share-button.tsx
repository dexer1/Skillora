"use client";

import { useState } from "react";
import { Check, Copy, Share2 } from "lucide-react";
import { Dialog } from "./dialog";

export function ShareButton() {
  const [url, setUrl] = useState("");
  const [status, setStatus] = useState<"idle" | "copied" | "manual">("idle");
  return (
    <>
      <button className="btn" onClick={() => { setStatus("idle"); setUrl(location.href); }}>
        <Share2 size={17} /> Share
      </button>
      {url && (
        <Dialog close={() => setUrl("")} title="Share link">
          <input aria-label="Share link" readOnly value={url} onFocus={e => e.target.select()}
            className="w-full rounded-xl border border-border bg-elevated px-3 py-3" />
          <button className="btn btn-primary mt-4" onClick={async () => {
            try { await navigator.clipboard.writeText(url); setStatus("copied"); }
            catch { setStatus("manual"); }
          }}>
            {status === "copied" ? <Check size={18} /> : <Copy size={18} />}
            {status === "copied" ? "Copied" : "Copy link"}
          </button>
          <span role="status" className="ml-3 text-secondary">
            {status === "manual" && "Select and copy the link above."}
          </span>
        </Dialog>
      )}
    </>
  );
}
