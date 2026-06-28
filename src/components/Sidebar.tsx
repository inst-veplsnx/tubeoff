import Link from "next/link";
import { listChannels, subscribedChannels } from "@/lib/db";
import { avatarLetter } from "@/lib/format";
import type { SessionInfo } from "@/lib/auth";
import SidebarLink from "@/components/SidebarLink";

export default function Sidebar({ session }: { session: SessionInfo | null }) {
  const subs = session ? subscribedChannels(session.userId) : [];
  const channels = session ? subs : listChannels();

  return (
    <aside className="hidden md:block w-56 shrink-0 p-3 border-r border-white/10 overflow-y-auto">
      <nav className="flex flex-col gap-1 text-sm">
        <SidebarLink href="/" icon="home">Home</SidebarLink>
        <SidebarLink href="/trending" icon="trending">Trending</SidebarLink>
        {session && <SidebarLink href="/subscriptions" icon="subscriptions">Subscriptions</SidebarLink>}
      </nav>

      {session && (
        <>
          <hr className="my-3 border-white/10" />
          <p className="px-3 mb-1 text-xs uppercase tracking-wide text-white/50">You</p>
          <nav className="flex flex-col gap-1 text-sm">
            <SidebarLink href="/library" icon="library">Library</SidebarLink>
            <SidebarLink href="/history" icon="history">History</SidebarLink>
            <SidebarLink href={`/channel/${session.channelId}`} icon="channel">Your channel</SidebarLink>
            <SidebarLink href="/studio" icon="studio">Studio</SidebarLink>
          </nav>
        </>
      )}

      <hr className="my-3 border-white/10" />
      <p className="px-3 mb-1 text-xs uppercase tracking-wide text-white/50">
        {session ? "Subscriptions" : "Channels"}
      </p>
      <nav className="flex flex-col gap-1 text-sm">
        {channels.length === 0 ? (
          <p className="px-3 text-xs text-white/40">{session ? "Subscribe to channels to see them here." : "Nothing here yet."}</p>
        ) : (
          channels.map((c) => (
            <SidebarLink key={c.id} href={`/channel/${c.id}`} avatarColor={c.avatar_color} avatarLetter={avatarLetter(c.name)}>
              {c.name}
            </SidebarLink>
          ))
        )}
      </nav>

      {!session && (
        <p className="px-3 mt-4 text-xs text-white/40">
          <Link href="/login" className="text-zinc-400 hover:text-white">
            Sign in
          </Link>{" "}
          to upload, subscribe, and comment.
        </p>
      )}
    </aside>
  );
}
