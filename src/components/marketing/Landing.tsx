"use client";

import Link from "next/link";
import { ChatCircle, Check, Playlist, Play, UploadSimple, UsersThree } from "@phosphor-icons/react";
import Reveal from "./Reveal";
import FloatingNav from "./FloatingNav";
import IslandButton from "./IslandButton";

const MUX = [
  "VZtzUzGRv02OhRnZCxcNg49OilvolTqdnFLEqBsTwaxU",
  "DS00Spx1CV902MCtPj5WknGlR102V5HFkDe",
  "qxb01i6T202018GFS02vp9RIe01icTcDCjVzQpmaB00CUisJ4",
];
const muxThumb = (pb: number, t: number) =>
  `https://image.mux.com/${MUX[pb]}/thumbnail.jpg?width=640&height=360&fit_mode=smartcrop&time=${t}`;
const CATEGORIES = ["Music", "Gaming", "Film", "Tech", "Education", "Comedy", "Sports", "News", "Animation"];
const display = { fontFamily: "var(--font-display)" } as const;

export default function Landing({ rootClass }: { rootClass: string }) {
  return (
    <div className={`relative min-h-[100dvh] overflow-x-hidden bg-[#050505] text-zinc-100 ${rootClass}`}>
      {/* Ethereal Glass ambient mesh — brand red, not AI-purple */}
      <div className="fixed inset-0 -z-10 pointer-events-none">
        <div
          className="absolute -top-48 -left-40 w-[44rem] h-[44rem] rounded-full opacity-30 blur-[130px]"
          style={{ background: "radial-gradient(circle, rgba(225,29,72,0.55), transparent 60%)" }}
        />
        <div
          className="absolute top-1/3 -right-48 w-[40rem] h-[40rem] rounded-full opacity-20 blur-[130px]"
          style={{ background: "radial-gradient(circle, rgba(244,63,94,0.45), transparent 60%)" }}
        />
      </div>

      <FloatingNav />

      {/* HERO — editorial split */}
      <section className="relative mx-auto max-w-7xl px-5 pt-40 pb-28 lg:min-h-[100dvh] grid lg:grid-cols-2 gap-14 items-center">
        <div className="tf-rise">
          <Eyebrow>Now streaming</Eyebrow>
          <h1 className="mt-5 text-5xl md:text-6xl lg:text-7xl font-semibold tracking-tight leading-[0.98]" style={display}>
            The home for everything you watch.
          </h1>
          <p className="mt-7 text-lg text-zinc-400 max-w-[46ch] leading-relaxed">
            Browse what is trending, follow the creators you love, and build playlists you will actually finish. Free to
            start.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-3">
            <IslandButton href="/login">Start watching</IslandButton>
            <IslandButton href="/" variant="ghost">
              Browse videos
            </IslandButton>
          </div>
        </div>

        {/* Real thumbnails framed in a Double-Bezel, with a slight Z-axis tilt */}
        <div className="tf-rise lg:rotate-[1.5deg]" style={{ animationDelay: "140ms" }}>
          <Bezel className="rounded-[2.25rem]">
            <div className="grid grid-cols-2 gap-3 p-3">
              <div className="space-y-3">
                <Thumb pb={2} t={6} eager />
                <Thumb pb={1} t={10} />
              </div>
              <div className="space-y-3 pt-8">
                <Thumb pb={0} t={5} eager badge />
                <Thumb pb={0} t={60} />
                <Thumb pb={1} t={75} ratio="aspect-[16/10]" />
              </div>
            </div>
          </Bezel>
        </div>
      </section>

      {/* FEATURES — asymmetrical bento, all Double-Bezel */}
      <section className="mx-auto max-w-7xl px-5 py-28">
        <Reveal>
          <Eyebrow>Everything in one place</Eyebrow>
          <h2 className="mt-5 text-4xl md:text-5xl font-semibold tracking-tight max-w-[18ch]" style={display}>
            Every part of a video site, done right.
          </h2>
        </Reveal>

        <div className="mt-12 grid md:grid-cols-3 gap-4">
          <Reveal className="md:col-span-2">
            <Feature icon={<UploadSimple weight="light" size={26} />} title="Upload in a tap" body="Drop in a file or paste a link. We handle transcoding and adaptive playback so your video just works." glow />
          </Reveal>
          <Reveal delay={80}>
            <Feature icon={<UsersThree weight="light" size={26} />} title="Your channel, your audience" body="Subscribers hear about it the moment you publish." image={muxThumb(1, 40)} />
          </Reveal>
          <Reveal delay={80}>
            <Feature icon={<Playlist weight="light" size={26} />} title="Playlists & Watch Later" body="Save anything, organize it your way, resume where you left off." />
          </Reveal>
          <Reveal className="md:col-span-2" delay={160}>
            <Feature icon={<ChatCircle weight="light" size={26} />} title="Live in the comments" body="Reply in threads, like the takes you agree with, and keep the conversation going under every video." glow />
          </Reveal>
        </div>
      </section>

      {/* CREATOR — editorial split */}
      <section className="mx-auto max-w-7xl px-5 py-28 grid lg:grid-cols-2 gap-14 items-center">
        <Reveal>
          <Bezel className="rounded-[2.25rem]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="https://picsum.photos/seed/tubeoff-creator-desk/1100/860"
              alt="A creator editing video at their desk"
              loading="lazy"
              className="w-full object-cover aspect-[5/4]"
            />
          </Bezel>
        </Reveal>
        <Reveal delay={80}>
          <Eyebrow>For creators</Eyebrow>
          <h2 className="mt-5 text-4xl md:text-5xl font-semibold tracking-tight" style={display}>
            Built for the people who hit upload.
          </h2>
          <p className="mt-5 text-zinc-400 max-w-[52ch] leading-relaxed">
            The Creator Studio gives you the controls that matter, without the clutter you do not need.
          </p>
          <ul className="mt-7 space-y-4">
            <Point>Edit titles, descriptions, tags, and visibility any time.</Point>
            <Point>Customize your channel banner and about page.</Point>
            <Point>See views and likes on every video at a glance.</Point>
          </ul>
        </Reveal>
      </section>

      {/* MARQUEE — the single marquee */}
      <section className="py-14 border-y border-white/5 overflow-hidden" aria-hidden>
        <div className="flex w-max tf-marquee gap-3">
          {[...CATEGORIES, ...CATEGORIES].map((c, i) => (
            <span
              key={i}
              className="shrink-0 px-6 h-12 flex items-center rounded-full border border-white/10 bg-white/[0.02] text-zinc-300 text-lg"
              style={display}
            >
              {c}
            </span>
          ))}
        </div>
      </section>

      {/* TESTIMONIALS — Double-Bezel cards */}
      <section className="mx-auto max-w-7xl px-5 py-28">
        <Reveal>
          <h2 className="text-4xl md:text-5xl font-semibold tracking-tight" style={display}>
            Loved by viewers and creators.
          </h2>
        </Reveal>
        <div className="mt-12 grid md:grid-cols-2 gap-5">
          <Reveal>
            <Quote body="I uploaded my first short on a lunch break and had comments by dinner. The studio is genuinely simple." name="Mara Velasquez" role="Documentary editor" />
          </Reveal>
          <Reveal delay={80}>
            <Quote body="Playlists plus subscriptions is all I wanted. No noise, just the channels I actually follow." name="Davit Okonkwo" role="Music producer" />
          </Reveal>
        </div>
      </section>

      {/* FINAL CTA — Double-Bezel band */}
      <section className="mx-auto max-w-7xl px-5 pb-28">
        <Reveal>
          <Bezel className="rounded-[2.5rem]">
            <div className="relative px-6 py-24 text-center overflow-hidden">
              <div
                className="absolute inset-0 opacity-60"
                style={{ background: "radial-gradient(60% 120% at 50% 0%, rgba(225,29,72,0.22), transparent 70%)" }}
              />
              <div className="relative">
                <h2 className="text-4xl md:text-6xl font-semibold tracking-tight" style={display}>
                  Start watching in seconds.
                </h2>
                <p className="mt-5 text-zinc-400 max-w-[44ch] mx-auto leading-relaxed">
                  Create a free account and your channel is ready the moment you sign up.
                </p>
                <div className="mt-9 flex flex-wrap justify-center gap-3">
                  <IslandButton href="/login">Start watching</IslandButton>
                  <IslandButton href="/" variant="ghost">
                    Browse videos
                  </IslandButton>
                </div>
              </div>
            </div>
          </Bezel>
        </Reveal>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-white/5">
        <div className="mx-auto max-w-7xl px-5 py-14 grid grid-cols-2 md:grid-cols-4 gap-8 text-sm">
          <div className="col-span-2 md:col-span-1">
            <Link href="/welcome" className="flex items-center gap-2 font-semibold" style={display}>
              <span className="flex items-center justify-center w-6 h-6 rounded-md bg-red-600">
                <Play weight="fill" size={13} className="text-white" />
              </span>
              Tubeoff
            </Link>
            <p className="mt-3 text-zinc-500 max-w-[28ch] leading-relaxed">A YouTube-style video platform, built as a demo project.</p>
          </div>
          <FooterCol title="Watch" links={[["Browse", "/"], ["Trending", "/trending"], ["Upload", "/upload"]]} />
          <FooterCol title="Account" links={[["Sign in", "/login"], ["Library", "/library"], ["Studio", "/studio"]]} />
          <FooterCol title="More" links={[["Notifications", "/notifications"], ["History", "/history"]]} />
        </div>
        <div className="border-t border-white/5">
          <p className="mx-auto max-w-7xl px-5 py-5 text-xs text-zinc-600">Tubeoff. Sample content courtesy of Google sample videos.</p>
        </div>
      </footer>
    </div>
  );
}

/* ---------- pieces ---------- */

function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-[10px] uppercase tracking-[0.22em] text-zinc-400">
      {children}
    </span>
  );
}

function Bezel({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`border border-white/10 bg-white/[0.03] p-1.5 ${className || "rounded-[2rem]"}`}>
      <div className="h-full rounded-[1.4rem] bg-white/[0.02] shadow-[inset_0_1px_1px_rgba(255,255,255,0.08)] overflow-hidden">
        {children}
      </div>
    </div>
  );
}

function Thumb({ pb, t, eager = false, badge = false, ratio = "aspect-video" }: { pb: number; t: number; eager?: boolean; badge?: boolean; ratio?: string }) {
  return (
    <div className={`relative ${ratio} rounded-xl overflow-hidden border border-white/10 group`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={muxThumb(pb, t)}
        alt=""
        loading={eager ? "eager" : "lazy"}
        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
        style={{ transitionTimingFunction: "cubic-bezier(0.32,0.72,0,1)" }}
      />
      {badge && (
        <span className="absolute inset-0 flex items-center justify-center">
          <span className="flex items-center justify-center w-12 h-12 rounded-full bg-black/50 backdrop-blur border border-white/15">
            <Play weight="fill" size={18} className="text-white" />
          </span>
        </span>
      )}
    </div>
  );
}

function Feature({ icon, title, body, glow, image }: { icon: React.ReactNode; title: string; body: string; glow?: boolean; image?: string }) {
  return (
    <Bezel className="h-full rounded-[1.75rem]">
      <div className="relative h-full min-h-48 p-6">
        {glow && <div className="absolute inset-0 opacity-70" style={{ background: "radial-gradient(80% 120% at 0% 0%, rgba(225,29,72,0.16), transparent 60%)" }} />}
        {image && (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={image} alt="" loading="lazy" className="absolute inset-0 w-full h-full object-cover opacity-20" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-[#050505]/80 to-transparent" />
          </>
        )}
        <div className="relative">
          <span className="flex items-center justify-center w-12 h-12 rounded-2xl bg-white/[0.06] border border-white/10 text-red-400">{icon}</span>
          <h3 className="mt-5 text-xl font-semibold" style={display}>
            {title}
          </h3>
          <p className="mt-2.5 text-sm text-zinc-400 max-w-[42ch] leading-relaxed">{body}</p>
        </div>
      </div>
    </Bezel>
  );
}

function Point({ children }: { children: React.ReactNode }) {
  return (
    <li className="flex items-start gap-3 text-zinc-300">
      <span className="flex items-center justify-center w-6 h-6 rounded-full bg-red-600/15 text-red-400 shrink-0 mt-0.5">
        <Check weight="bold" size={13} />
      </span>
      <span>{children}</span>
    </li>
  );
}

function Quote({ body, name, role }: { body: string; name: string; role: string }) {
  return (
    <Bezel className="h-full rounded-[1.75rem]">
      <figure className="h-full p-7">
        <blockquote className="text-lg leading-relaxed">&ldquo;{body}&rdquo;</blockquote>
        <figcaption className="mt-5 text-sm text-zinc-400">
          <span className="text-white font-medium">{name}</span>, {role}
        </figcaption>
      </figure>
    </Bezel>
  );
}

function FooterCol({ title, links }: { title: string; links: [string, string][] }) {
  return (
    <div>
      <h3 className="font-semibold mb-3" style={display}>
        {title}
      </h3>
      <ul className="space-y-2 text-zinc-400">
        {links.map(([label, href]) => (
          <li key={href}>
            <Link href={href} className="hover:text-white transition-colors duration-300">
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
