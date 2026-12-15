"use client";

import { useRef, useState } from "react";
import { Play, RefreshCcw } from "lucide-react";
import styles from "./learning.module.css";

export function Player({ video, poster, title }: { video: string; poster: string; title: string }) {
  const media = useRef<HTMLVideoElement>(null);
  const [started, setStarted] = useState(false);
  const [failed, setFailed] = useState(false);

  return (
    <div className={styles.player}>
      <video ref={media} src={video} poster={poster} playsInline controls preload="metadata"
        aria-label={`${title}, silent preview`} aria-describedby="lesson-notes"
        onPlay={() => setStarted(true)} onEnded={() => setStarted(false)} onError={() => setFailed(true)} />
      {failed ? (
        <div role="alert" className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-surface">
          <p>Couldn’t load this preview.</p>
          <button className="btn" onClick={() => { setFailed(false); media.current?.load(); }}>
            <RefreshCcw size={16} /> Try again
          </button>
        </div>
      ) : !started && (
        <button className={styles.play} onClick={() => media.current?.play().catch(() => setFailed(true))} aria-label="Play lesson">
          <Play size={27} fill="currentColor" />
        </button>
      )}
    </div>
  );
}
