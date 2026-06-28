import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import TopBar from "@/components/TopBar";
import Sidebar from "@/components/Sidebar";
import { sessionInfo } from "@/lib/auth";
import { unreadCount } from "@/lib/db";

const inter = Inter({ subsets: ["latin"], display: "swap" });

export const metadata: Metadata = {
  title: "Tubeoff",
  description: "A YouTube-style video platform.",
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const session = await sessionInfo();
  const unread = session ? unreadCount(session.userId) : 0;

  return (
    <html lang="en" className={`${inter.className} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        <TopBar session={session} unread={unread} />
        <div className="flex flex-1">
          <Sidebar session={session} />
          <main className="flex-1 min-w-0">{children}</main>
        </div>
      </body>
    </html>
  );
}
