"use client";

import { useState } from "react";
import Image from "next/image";
import { UserRound } from "lucide-react";
import type { Instructor } from "@/lib/course";

export function Avatar({ instructor, size = 24 }: { instructor: Instructor; size?: number }) {
  const [failed, setFailed] = useState<string | null>();
  if (!instructor.avatar || failed === instructor.avatar) {
    return <UserRound aria-hidden size={size} className="rounded-full bg-elevated text-muted" style={{ padding: size / 6 }} />;
  }
  return (
    <Image unoptimized src={instructor.avatar} width={size} height={size}
      onError={() => setFailed(instructor.avatar)}
      className="shrink-0 rounded-full object-cover" alt="" />
  );
}
