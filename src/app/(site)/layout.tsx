import TopBar from "@/components/TopBar";
import Sidebar from "@/components/Sidebar";
import { sessionInfo } from "@/lib/auth";
import { unreadCount } from "@/lib/db";

// Chrome layout for the product app. TopBar/Sidebar are rendered directly here
// (no passing components across a client boundary), so there is no RSC
// serialization fragility. The marketing landing lives outside this group.
export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const session = await sessionInfo();
  const unread = session ? unreadCount(session.userId) : 0;

  return (
    <>
      <TopBar session={session} unread={unread} />
      <div className="flex flex-1">
        <Sidebar session={session} />
        <main className="flex-1 min-w-0">{children}</main>
      </div>
    </>
  );
}
