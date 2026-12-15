import Image from "next/image";
import type { Instructor } from "@/lib/course";

export function Avatar({ instructor, size = 24 }: { instructor: Instructor; size?: number }) {
  return (
    <Image unoptimized src={instructor.avatar} width={size} height={size}
      className="shrink-0 rounded-full object-cover" alt="" />
  );
}
