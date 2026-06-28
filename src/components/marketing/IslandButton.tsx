"use client";

import Link from "next/link";
import { ArrowUpRight } from "@phosphor-icons/react";

const EASE = "cubic-bezier(0.32,0.72,0,1)";

export default function IslandButton({
  href,
  children,
  variant = "primary",
  className = "",
}: {
  href: string;
  children: React.ReactNode;
  variant?: "primary" | "ghost";
  className?: string;
}) {
  const tone = variant === "primary" ? "bg-red-600 text-white" : "bg-white/[0.06] text-white border border-white/10";
  const inner = variant === "primary" ? "bg-black/25" : "bg-white/10";

  return (
    <Link
      href={href}
      className={`group inline-flex items-center gap-3 rounded-full pl-6 pr-2 py-2.5 font-medium active:scale-[0.98] transition-transform duration-500 ${tone} ${className}`}
      style={{ transitionTimingFunction: EASE, fontFamily: "var(--font-display)" }}
    >
      {children}
      <span
        className={`flex items-center justify-center w-9 h-9 rounded-full transition-transform duration-500 group-hover:translate-x-1 group-hover:-translate-y-[1px] group-hover:scale-105 ${inner}`}
        style={{ transitionTimingFunction: EASE }}
      >
        <ArrowUpRight size={16} weight="bold" />
      </span>
    </Link>
  );
}
