"use client";

import Link from "next/link";
import { CATEGORIES } from "@/lib/types";

export default function CategoryChips({ active }: { active: string }) {
  const chips = ["All", ...CATEGORIES];
  return (
    <div className="sticky top-14 z-10 bg-[#0f0f0f] flex gap-3 px-6 py-3 overflow-x-auto border-b border-white/5">
      {chips.map((c) => {
        const href = c === "All" ? "/" : `/?category=${encodeURIComponent(c)}`;
        const isActive = active === c;
        return (
          <Link
            key={c}
            href={href}
            className={`shrink-0 px-3 h-8 flex items-center rounded-lg text-sm whitespace-nowrap ${
              isActive ? "bg-white text-black" : "bg-white/10 hover:bg-white/20"
            }`}
          >
            {c}
          </Link>
        );
      })}
    </div>
  );
}
