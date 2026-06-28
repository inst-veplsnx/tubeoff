"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Clapperboard, Flame, History, Home, Library, Rss, Tv } from "lucide-react";

// Everything that touches a component/element is built INSIDE this client
// component so the server Sidebar only passes plain strings across the boundary.
const ICONS = {
  home: Home,
  trending: Flame,
  subscriptions: Rss,
  library: Library,
  history: History,
  channel: Tv,
  studio: Clapperboard,
} as const;

export type SidebarIcon = keyof typeof ICONS;

export default function SidebarLink({
  href,
  icon,
  avatarColor,
  avatarLetter,
  children,
}: {
  href: string;
  icon?: SidebarIcon;
  avatarColor?: string;
  avatarLetter?: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname() || "/";
  const base = href.split("?")[0];
  const active = base === "/" ? pathname === "/" : pathname.startsWith(base);
  const Icon = icon ? ICONS[icon] : null;

  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-colors duration-200 ${
        active ? "bg-white/10 font-medium text-white" : "text-zinc-200 hover:bg-white/10"
      }`}
    >
      {Icon ? (
        <Icon className="w-5 h-5 shrink-0" />
      ) : avatarColor ? (
        <span
          className="flex items-center justify-center w-7 h-7 shrink-0 rounded-full text-xs font-bold text-black"
          style={{ background: avatarColor }}
        >
          {avatarLetter}
        </span>
      ) : null}
      <span className="truncate">{children}</span>
    </Link>
  );
}
