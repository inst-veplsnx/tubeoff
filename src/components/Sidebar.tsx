import Link from "next/link";
import { Clapperboard, Flame, History, Home, Library, Rss, Tv, type LucideIcon } from "lucide-react";
import { listChannels, subscribedChannels } from "@/lib/db";
import { avatarLetter } from "@/lib/format";
import type { SessionInfo } from "@/lib/auth";

export default function Sidebar({ session }: { session: SessionInfo | null }) {
  const subs = session ? subscribedChannels(session.userId) : [];
  const channels = session ? subs : listChannels();

  return (
    <aside className="hidden md:block w-56 shrink-0 p-3 border-r border-white/10 overflow-y-auto">
      <nav className="flex flex-col gap-1 text-sm">
        <NavLink href="/" icon={Home}>Home</NavLink>
        <NavLink href="/trending" icon={Flame}>Trending</NavLink>
        {session && <NavLink href="/subscriptions" icon={Rss}>Subscriptions</NavLink>}
      </nav>

      {session && (
        <>
          <hr className="my-3 border-white/10" />
          <p className="px-3 mb-1 text-xs uppercase tracking-wide text-white/50">You</p>
          <nav className="flex flex-col gap-1 text-sm">
            <NavLink href="/library" icon={Library}>Library</NavLink>
            <NavLink href="/history" icon={History}>History</NavLink>
            <NavLink href={`/channel/${session.channelId}`} icon={Tv}>Your channel</NavLink>
            <NavLink href="/studio" icon={Clapperboard}>Studio</NavLink>
          </nav>
        </>
      )}

      <hr className="my-3 border-white/10" />
      <p className="px-3 mb-1 text-xs uppercase tracking-wide text-white/50">
        {session ? "Subscriptions" : "Channels"}
      </p>
      <nav className="flex flex-col gap-1 text-sm">
        {channels.length === 0 ? (
          <p className="px-3 text-xs text-white/40">{session ? "Subscribe to channels to see them here." : "—"}</p>
        ) : (
          channels.map((c) => (
            <Link
              key={c.id}
              href={`/channel/${c.id}`}
              className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-white/10"
            >
              <span
                className="flex items-center justify-center w-7 h-7 rounded-full text-xs font-bold text-black"
                style={{ background: c.avatar_color }}
              >
                {avatarLetter(c.name)}
              </span>
              <span className="truncate">{c.name}</span>
            </Link>
          ))
        )}
      </nav>

      {!session && (
        <p className="px-3 mt-4 text-xs text-white/40">
          <Link href="/login" className="text-blue-400 hover:underline">
            Sign in
          </Link>{" "}
          to upload, subscribe, and comment.
        </p>
      )}
    </aside>
  );
}

function NavLink({ href, icon: Icon, children }: { href: string; icon: LucideIcon; children: React.ReactNode }) {
  return (
    <Link href={href} className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-white/10">
      <Icon className="w-5 h-5 shrink-0" />
      <span>{children}</span>
    </Link>
  );
}
