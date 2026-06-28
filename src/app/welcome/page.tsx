import { Plus_Jakarta_Sans, Space_Grotesk } from "next/font/google";
import Landing from "@/components/marketing/Landing";

// Scoped to the landing only — the product app keeps Inter.
const body = Plus_Jakarta_Sans({ subsets: ["latin"], display: "swap" });
const display = Space_Grotesk({ subsets: ["latin"], display: "swap", variable: "--font-display", weight: ["500", "600", "700"] });

export const metadata = {
  title: "Tubeoff - watch, upload, and follow the creators you love",
  description: "Browse trending clips, follow creators, build playlists, and join the conversation.",
};

export default function Welcome() {
  return <Landing rootClass={`${body.className} ${display.variable}`} />;
}
