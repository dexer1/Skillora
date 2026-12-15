"use client";

import { useEffect, useId, useRef } from "react";
import { X } from "lucide-react";

export function Dialog({ title, close, children, className = "" }: {
  title: string; close: () => void; children: React.ReactNode; className?: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const heading = useId();
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog ref={ref} className={`dialog w-[min(92vw,480px)] ${className}`}
      aria-labelledby={heading} onCancel={close}
      onClick={event => { if (event.target === event.currentTarget) close(); }}>
      <div className="p-5">
        <div className="mb-4 flex items-center justify-between">
          <h2 id={heading}>{title}</h2>
          <button className="icon-btn" aria-label="Close dialog" onClick={close}><X size={20} /></button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
