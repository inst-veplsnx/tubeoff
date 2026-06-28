"use client";

import Link from "next/link";
import { useState } from "react";
import { Play } from "@phosphor-icons/react";
import IslandButton from "./IslandButton";

const EASE = "cubic-bezier(0.32,0.72,0,1)";
const MOBILE_LINKS: [string, string][] = [
  ["Browse", "/"],
  ["Sign in", "/login"],
  ["Start watching", "/login"],
];

export default function FloatingNav() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <header className="fixed top-0 inset-x-0 z-40 flex justify-center pt-6 px-4 pointer-events-none">
        <nav className="pointer-events-auto flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.04] backdrop-blur-xl pl-5 pr-2 py-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]">
          <Link href="/welcome" className="flex items-center gap-2 font-semibold mr-2" style={{ fontFamily: "var(--font-display)" }}>
            <span className="flex items-center justify-center w-7 h-7 rounded-lg bg-red-600">
              <Play weight="fill" size={15} className="text-white" />
            </span>
            Tubeoff
          </Link>

          <div className="hidden md:flex items-center gap-1">
            <Link href="/" className="px-3 py-2 text-sm text-zinc-300 hover:text-white transition-colors duration-300">
              Browse
            </Link>
            <Link href="/login" className="px-3 py-2 text-sm text-zinc-300 hover:text-white transition-colors duration-300">
              Sign in
            </Link>
            <IslandButton href="/login" className="ml-1 text-sm">
              Start watching
            </IslandButton>
          </div>

          <button
            onClick={() => setOpen((o) => !o)}
            aria-label="Toggle menu"
            aria-expanded={open}
            className="md:hidden relative w-10 h-10 flex items-center justify-center"
          >
            <span
              className={`absolute h-[1.5px] w-5 bg-white transition-all duration-500 ${open ? "rotate-45" : "-translate-y-[5px]"}`}
              style={{ transitionTimingFunction: EASE }}
            />
            <span
              className={`absolute h-[1.5px] w-5 bg-white transition-all duration-500 ${open ? "-rotate-45" : "translate-y-[5px]"}`}
              style={{ transitionTimingFunction: EASE }}
            />
          </button>
        </nav>
      </header>

      <div
        className={`fixed inset-0 z-30 md:hidden backdrop-blur-3xl bg-black/85 transition-opacity duration-500 ${open ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"}`}
        style={{ transitionTimingFunction: EASE }}
      >
        <div className="flex flex-col items-center justify-center h-full gap-3">
          {MOBILE_LINKS.map(([label, href], i) => (
            <Link
              key={label}
              href={href}
              onClick={() => setOpen(false)}
              className={`text-4xl font-semibold text-white transition-all duration-700 ${open ? "translate-y-0 opacity-100 blur-0" : "translate-y-12 opacity-0 blur-md"}`}
              style={{ fontFamily: "var(--font-display)", transitionTimingFunction: EASE, transitionDelay: open ? `${120 + i * 80}ms` : "0ms" }}
            >
              {label}
            </Link>
          ))}
        </div>
      </div>
    </>
  );
}
