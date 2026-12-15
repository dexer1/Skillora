"use client";

import { useState } from "react";
import Image from "next/image";
import { fallbackCover } from "@/lib/course";

type Props = { src: string; className: string; eager?: boolean; preload?: boolean };

export function CourseCover({ src, className, eager, preload }: Props) {
  const [failed, setFailed] = useState<string>();
  const fallback = src === fallbackCover || src === failed;
  return (
    <Image src={fallback ? fallbackCover : src} alt="" fill unoptimized className={className}
      preload={preload} loading={eager ? "eager" : undefined}
      onError={() => setFailed(src)}
      style={fallback ? { objectFit: "contain", objectPosition: "center", padding: "min(10%, 5rem)", opacity: 0.55 } : undefined} />
  );
}
