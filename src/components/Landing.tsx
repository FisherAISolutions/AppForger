"use client";

import React, { useMemo, useState } from "react";

function LivePill() {
  return (
    <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-[11px] font-semibold tracking-wide text-white/85 backdrop-blur">
      <span className="h-2 w-2 rounded-full bg-emerald-300 shadow-[0_0_18px_rgba(110,231,183,0.9)]" />
      APPFORGER IS LIVE
    </div>
  );
}

function IconPlus(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" {...props}>
      <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
function IconPaperclip(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" {...props}>
      <path
        d="M21 11.5l-8.7 8.7a6 6 0 01-8.5-8.5l9.2-9.2a4.5 4.5 0 016.4 6.4l-9.4 9.4a3 3 0 01-4.2-4.2l8.8-8.8"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
function IconSpark(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" {...props}>
      <path
        d="M12 2l1.4 5.1L18 9l-4.6 1.9L12 16l-1.4-5.1L6 9l4.6-1.9L12 2z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </svg>
  );
}
function IconBolt(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" {...props}>
      <path d="M13 2L3 14h7l-1 8 12-14h-8l0-6z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
    </svg>
  );
}
function IconInfo(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" {...props}>
      <path
        d="M12 17v-6m0-3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}
function IconArrowUp(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" {...props}>
      <path
        d="M12 19V5m0 0l-6 6m6-6l6 6"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function Chip({
  icon,
  children,
}: {
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.07] px-3 py-1.5 text-xs font-medium text-white/80 backdrop-blur">
      <span className="text-white/75">{icon}</span>
      {children}
    </span>
  );
}

function FloatingComposer({ prompt, setPrompt }: { prompt: string; setPrompt: (v: string) => void }) {
  return (
    <div className="relative mx-auto w-full max-w-3xl">
      {/* big soft glow like the photo */}
      <div className="absolute -inset-6 rounded-[42px] bg-[radial-gradient(closest-side,rgba(255,255,255,0.16),transparent_70%)] blur-2xl" />
      <div className="absolute -inset-3 rounded-[36px] bg-gradient-to-r from-cyan-300/25 via-emerald-300/15 to-cyan-300/25 blur-3xl" />

      <div className="relative overflow-hidden rounded-[32px] border border-white/15 bg-black/40 shadow-[0_55px_160px_rgba(0,0,0,0.65)] backdrop-blur-2xl">
        <div className="px-6 pt-5 text-xs font-medium text-white/70">Example prompt</div>

        <div className="px-6 pb-6 pt-4">
          <div className="rounded-2xl border border-white/15 bg-black/55 px-4 py-3">
            <input
              className="w-full bg-transparent text-sm text-white/90 placeholder:text-white/50 outline-none"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
            />
          </div>

          <div className="mt-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/[0.07] text-white/85 hover:bg-white/[0.1]"
                aria-label="Add"
              >
                <IconPlus className="h-4 w-4" />
              </button>

              <Chip icon={<IconPaperclip className="h-4 w-4" />}>Attach</Chip>
              <Chip icon={<IconSpark className="h-4 w-4" />}>Theme</Chip>
              <Chip icon={<IconBolt className="h-4 w-4" />}>Supabase</Chip>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/[0.07] text-white/85 hover:bg-white/[0.1]"
                aria-label="Info"
              >
                <IconInfo className="h-4 w-4" />
              </button>

              <button
                type="button"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-emerald-300 text-black shadow-[0_0_24px_rgba(110,231,183,0.6)] hover:bg-emerald-200"
                aria-label="Send"
              >
                <IconArrowUp className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="mt-4 text-center text-xs text-white/70">
            Start typing your own idea… “Help me build an app that…”
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Landing() {
  const [prompt, setPrompt] = useState(
    "I want to build an Android app where users can track their habits with Supabase auth, streaks, and simple stats."
  );

  const cards = useMemo(
    () => [
      { title: "Preview coming soon", sub: "Your forged apps show up here." },
      { title: "Preview coming soon", sub: "Your forged apps show up here." },
      { title: "Preview coming soon", sub: "Your forged apps show up here." },
    ],
    []
  );

  return (
    <main className="min-h-screen text-white">
      {/* Background — smoother, no dot grid, strong vignette like reference */}
      <div className="pointer-events-none fixed inset-0 -z-10">
        {/* base gradient wash */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#0b6f7d] via-[#0c6a79] to-[#0ea66c] opacity-90" />
        {/* bright top-center + bright lower */}
        <div className="absolute inset-0 bg-[radial-gradient(1200px_720px_at_50%_18%,rgba(56,189,248,0.55),transparent_62%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(1200px_720px_at_50%_92%,rgba(34,197,94,0.55),transparent_60%)]" />
        {/* dark top vignette (gives the “photo” feel) */}
        <div className="absolute inset-0 bg-[radial-gradient(closest-side_at_50%_0%,rgba(0,0,0,0.60),transparent_70%)]" />
        {/* edge vignette */}
        <div className="absolute inset-0 bg-[radial-gradient(closest-side_at_50%_55%,transparent_52%,rgba(0,0,0,0.65)_100%)]" />
      </div>

      {/* HERO */}
      <section className="mx-auto w-full max-w-6xl px-6 pb-10 pt-12">
        <div className="flex flex-col items-center">
          <LivePill />

          <h1 className="mt-6 text-center text-4xl font-extrabold tracking-tight text-white md:text-6xl">
            Forge the apps of the future
            <br />
            <span className="text-white/95">with AppForger today.</span>
          </h1>

          <p className="mt-5 max-w-2xl text-center text-sm leading-6 text-white/85 md:text-base">
            Describe what you want, drop in assets, and let AppForger plan, generate, and wire up a real
            mobile app for you. No terminals. No build scripts. Just you, your idea, and an AI that ships.
          </p>

          <div className="mt-10 w-full">
            <FloatingComposer prompt={prompt} setPrompt={setPrompt} />

            <div className="mt-6 text-center text-xs text-white/75">
              AppForger connects your ideas to a real AI-powered build pipeline — powered by the backend you’re running.
            </div>
          </div>
        </div>
      </section>

      {/* Lower dark band like reference */}
      <div className="relative">
        <div className="pointer-events-none absolute inset-0 bg-black/35" />
        <section className="relative mx-auto w-full max-w-6xl px-6 pb-16 pt-10">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <h2 className="text-lg font-semibold text-white/95">Your AppForger projects</h2>
              <p className="mt-1 text-sm text-white/80">
                Once you start forging, your apps will show up here for quick access.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <input
                placeholder="Search projects..."
                className="w-full rounded-full border border-white/15 bg-black/25 px-4 py-2 text-sm text-white/90 placeholder:text-white/60 outline-none backdrop-blur md:w-[260px]"
              />
              <button className="rounded-full border border-white/15 bg-black/25 px-4 py-2 text-sm text-white/90 backdrop-blur hover:bg-black/35">
                Last edited ▾
              </button>
            </div>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {cards.map((c, i) => (
              <div
                key={i}
                className="relative overflow-hidden rounded-2xl border border-white/15 bg-black/25 p-5 backdrop-blur shadow-[0_20px_60px_rgba(0,0,0,0.35)]"
              >
                <div className="absolute -left-24 -top-24 h-48 w-48 rounded-full bg-cyan-300/12 blur-2xl" />
                <div className="absolute -bottom-24 -right-24 h-48 w-48 rounded-full bg-emerald-300/10 blur-2xl" />
                <div className="relative">
                  <div className="text-sm font-semibold text-white/95">{c.title}</div>
                  <div className="mt-1 text-xs text-white/75">{c.sub}</div>
                  <div className="mt-4 h-[120px] rounded-xl border border-white/15 bg-black/35" />
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
