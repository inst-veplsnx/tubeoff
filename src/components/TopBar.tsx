"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { SessionInfo } from "@/lib/auth";
import { avatarLetter } from "@/lib/format";

export default function TopBar({ session, unread = 0 }: { session: SessionInfo | null; unread?: number }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false);
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  async function signOut() {
    await fetch("/api/auth/signout", { method: "POST" });
    setMenuOpen(false);
    router.push("/");
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-30 flex items-center gap-4 h-14 px-4 bg-[#0f0f0f] border-b border-white/10">
      <Link href="/" className="flex items-center gap-1 text-xl font-bold shrink-0">
        <span className="text-red-600 text-2xl leading-none">▶</span>
        <span className="hidden sm:inline">Tubeoff</span>
      </Link>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          router.push(`/results?q=${encodeURIComponent(q.trim())}`);
        }}
        className="flex flex-1 max-w-xl mx-auto"
      >
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search"
          className="flex-1 px-4 h-10 rounded-l-full bg-[#121212] border border-white/20 outline-none focus:border-blue-500"
        />
        <button
          type="submit"
          aria-label="Search"
          className="px-5 h-10 rounded-r-full bg-white/10 border border-l-0 border-white/20 hover:bg-white/20"
        >
          🔍
        </button>
      </form>

      {session ? (
        <div className="flex items-center gap-2 shrink-0">
          <Link
            href="/upload"
            className="flex items-center gap-2 px-4 h-10 rounded-full bg-white/10 hover:bg-white/20"
          >
            <span className="text-lg leading-none">↑</span>
            <span className="hidden sm:inline">Upload</span>
          </Link>

          <Link
            href="/notifications"
            aria-label="Notifications"
            className="relative flex items-center justify-center w-10 h-10 rounded-full hover:bg-white/10"
          >
            <span className="text-lg">🔔</span>
            {unread > 0 && (
              <span className="absolute top-1 right-1 min-w-4 h-4 px-1 flex items-center justify-center text-[10px] font-bold bg-red-600 rounded-full">
                {unread > 9 ? "9+" : unread}
              </span>
            )}
          </Link>

          <div className="relative" ref={menuRef}>
            <button
              onClick={() => setMenuOpen((o) => !o)}
              aria-label="Account menu"
              className="flex items-center justify-center w-9 h-9 rounded-full text-sm font-bold text-black"
              style={{ background: session.avatarColor }}
            >
              {avatarLetter(session.channelName)}
            </button>
            {menuOpen && (
              <div className="absolute right-0 mt-2 w-56 bg-[#212121] border border-white/10 rounded-xl overflow-hidden shadow-xl text-sm">
                <div className="px-4 py-3 border-b border-white/10">
                  <p className="font-medium truncate">{session.channelName}</p>
                  <p className="text-white/50 text-xs">@{session.channelHandle}</p>
                </div>
                <MenuLink href={`/channel/${session.channelId}`} onNav={() => setMenuOpen(false)}>
                  📺 Your channel
                </MenuLink>
                <MenuLink href="/studio" onNav={() => setMenuOpen(false)}>
                  🎬 Creator Studio
                </MenuLink>
                <MenuLink href="/library" onNav={() => setMenuOpen(false)}>
                  📚 Library
                </MenuLink>
                <MenuLink href="/notifications" onNav={() => setMenuOpen(false)}>
                  🔔 Notifications
                </MenuLink>
                <button onClick={signOut} className="w-full text-left px-4 py-2.5 hover:bg-white/10 border-t border-white/10">
                  ↩ Sign out
                </button>
              </div>
            )}
          </div>
        </div>
      ) : (
        <Link
          href="/login"
          className="flex items-center gap-2 px-4 h-10 rounded-full border border-blue-500/60 text-blue-400 hover:bg-blue-500/10 shrink-0"
        >
          <span>Sign in</span>
        </Link>
      )}
    </header>
  );
}

function MenuLink({ href, children, onNav }: { href: string; children: React.ReactNode; onNav: () => void }) {
  return (
    <Link href={href} onClick={onNav} className="block px-4 py-2.5 hover:bg-white/10">
      {children}
    </Link>
  );
}
