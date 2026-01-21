import Link from "next/link";

const demoProjects = [
  {
    name: "HabitForge Tracker",
    type: "Mobile app · Productivity",
    status: "Draft",
    updated: "Edited 3 min ago",
    badge: "Android · Supabase",
  },
  {
    name: "Creator Course Hub",
    type: "Mobile app · Education",
    status: "Ready to build",
    updated: "Edited yesterday",
    badge: "Subscriptions",
  },
  {
    name: "Local Food Finder",
    type: "Mobile app · Marketplace",
    status: "Planning",
    updated: "Edited 2 days ago",
    badge: "Maps · Auth",
  },
];

export default function HomePage() {
  return (
    <>
      {/* NAV */}
      <header className="sticky top-0 z-20 backdrop-blur-xl bg-slate-950/80 border-b border-slate-800">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 font-semibold">
            <span className="w-8 h-8 rounded-xl bg-gradient-to-br from-cyan-400 via-indigo-500 to-slate-900 flex items-center justify-center text-xs tracking-wide">
              AF
            </span>
            <span className="tracking-wide text-sm sm:text-base">AppForger</span>
          </div>
          <nav className="hidden md:flex gap-6 text-xs sm:text-sm text-slate-300">
            <a href="#projects" className="hover:text-white transition-colors">
              Your apps
            </a>
            <a href="#how-it-works" className="hover:text-white transition-colors">
              How it works
            </a>
            <a href="#features" className="hover:text-white transition-colors">
              Features
            </a>
          </nav>
          <div className="flex items-center gap-2">
            <Link
              href="/builder"
              className="hidden sm:inline-flex text-xs sm:text-sm rounded-full px-3 py-1.5 bg-gradient-to-r from-indigo-500 to-cyan-400 text-slate-900 font-medium shadow-lg shadow-indigo-500/40"
            >
              Enter App Builder
            </Link>
            <a
              href="mailto:appforger@fisheraisolutions.online"
              className="text-xs sm:text-sm rounded-full border border-slate-500/80 px-3 py-1.5 text-slate-100"
            >
              Contact
            </a>
          </div>
        </div>
      </header>

      <main className="min-h-screen bg-slate-950 text-slate-50 flex flex-col">
        {/* HERO with Electric Cyan Blaze gradient */}
        <section className="relative overflow-hidden">
          {/* Background gradient */}
          <div className="absolute inset-0 bg-gradient-to-b from-slate-950 via-cyan-900 to-teal-900" />
          {/* Extra glow layers */}
          <div className="pointer-events-none absolute -top-32 left-1/2 h-80 w-[40rem] -translate-x-1/2 rounded-full bg-cyan-400/40 blur-3xl opacity-70" />
          <div className="pointer-events-none absolute bottom-[-8rem] left-1/2 h-72 w-[50rem] -translate-x-1/2 rounded-full bg-teal-500/40 blur-3xl opacity-70" />

          <div className="relative max-w-5xl mx-auto px-4 pt-16 pb-24 flex flex-col items-center text-center gap-6">
            {/* LIVE badge */}
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/70 bg-emerald-500/15 px-3 py-1 shadow-[0_0_22px_rgba(16,185,129,0.9)]">
              <span className="inline-flex h-2.5 w-2.5 rounded-full bg-emerald-400 shadow-[0_0_15px_rgba(52,211,153,1)] animate-pulse" />
              <span className="text-[11px] uppercase tracking-[0.20em] text-emerald-100">
                AppForger is{" "}
                <span className="font-semibold text-emerald-50">LIVE</span>
              </span>
            </div>

            {/* Main headline */}
            <h1 className="text-3xl sm:text-4xl md:text-[2.7rem] font-semibold leading-tight">
              <span className="block bg-gradient-to-r from-cyan-100 via-cyan-50 to-teal-100 bg-clip-text text-transparent">
                Forge the apps of the future
              </span>
              <span className="block mt-1 text-cyan-200">
                with <span className="font-semibold">AppForger</span> today.
              </span>
            </h1>

            <p className="max-w-2xl text-sm sm:text-base text-slate-100/90">
              Describe what you want, drop in assets, and let AppForger plan, generate,
              and wire up a real mobile app for you. No terminals. No build scripts.
              Just you, your idea, and an AI that ships.
            </p>

            {/* Floating prompt card (Lovable-style) */}
            <div className="mt-6 w-full max-w-3xl rounded-3xl bg-slate-950/90 border border-cyan-400/40 shadow-[0_26px_70px_rgba(8,47,73,0.9)]">
              {/* Example prompt text */}
              <div className="px-5 pt-4 pb-3 text-left">
                <p className="text-[11px] text-slate-400 mb-1">Example prompt</p>
                <div className="rounded-2xl bg-slate-900/90 border border-slate-700/80 px-3 py-2 text-sm text-slate-100">
                  I want to build an Android app where users can track their habits with
                  Supabase auth, streaks, and simple stats.
                </div>
              </div>

              {/* Input row */}
              <div className="border-t border-slate-800 px-4 py-3 flex flex-col gap-2">
                <div className="flex items-center gap-2">
                  {/* Plus button */}
                  <button
                    type="button"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-slate-700/80 bg-slate-900/90 text-slate-200 text-lg"
                  >
                    +
                  </button>

                  {/* Fake chips like Lovable */}
                  <button
                    type="button"
                    className="inline-flex items-center gap-1 rounded-full border border-slate-700 bg-slate-900 px-3 py-1 text-[11px] text-slate-200"
                  >
                    <span className="text-xs">📎</span>
                    Attach
                  </button>
                  <button
                    type="button"
                    className="inline-flex items-center gap-1 rounded-full border border-slate-700 bg-slate-900 px-3 py-1 text-[11px] text-slate-200"
                  >
                    🎨 Theme
                  </button>
                  <button
                    type="button"
                    className="inline-flex items-center gap-1 rounded-full border border-emerald-500/70 bg-emerald-500/10 px-3 py-1 text-[11px] text-emerald-100"
                  >
                    ⚡ Supabase
                  </button>

                  <div className="ml-auto flex items-center gap-2">
                    {/* tiny waveform icon placeholder */}
                    <button
                      type="button"
                      className="h-8 w-8 rounded-full border border-slate-700 bg-slate-900 text-[11px] text-slate-200 flex items-center justify-center"
                    >
                      ⋮
                    </button>
                    {/* Send button */}
                    <button
                      type="button"
                      className="h-8 w-8 rounded-full bg-gradient-to-br from-cyan-400 to-teal-400 text-slate-950 flex items-center justify-center shadow-md shadow-cyan-400/50"
                    >
                      ↑
                    </button>
                  </div>
                </div>

                {/* Input field */}
                <div className="rounded-2xl border border-slate-700 bg-slate-950/95 px-3 py-2 text-left">
                  <p className="text-[12px] text-slate-400">
                    Start typing your own idea…{" "}
                    <span className="text-slate-300">
                      “Help me build an app that…”
                    </span>
                  </p>
                </div>
              </div>
            </div>

            <p className="mt-3 text-[11px] text-slate-200/80">
              AppForger connects your ideas to a real AI-powered build pipeline – powered
              by the backend you’re running on Linode.
            </p>
          </div>
        </section>

        {/* YOUR PROJECTS */}
        <section
          id="projects"
          className="max-w-6xl mx-auto px-4 pt-10 pb-10 bg-slate-950"
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-4">
            <div>
              <h2 className="text-lg sm:text-xl font-semibold text-cyan-300">
                Your AppForger projects
              </h2>
              <p className="text-sm text-slate-400">
                Once you start forging, your apps will show up here for quick access.
              </p>
            </div>
            <div className="flex gap-2 text-xs">
              <div className="relative">
                <input
                  className="rounded-full border border-slate-700 bg-slate-900/90 px-3 py-1.5 text-[11px] text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-1 focus:ring-cyan-500"
                  placeholder="Search projects..."
                />
              </div>
              <select className="rounded-full border border-slate-700 bg-slate-900/90 px-2 py-1.5 text-[11px] text-slate-100 focus:outline-none">
                <option>Last edited</option>
                <option>Newest</option>
                <option>Oldest</option>
              </select>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {demoProjects.map((p) => (
              <div
                key={p.name}
                className="rounded-2xl border border-slate-700 bg-slate-900/95 p-3 flex flex-col gap-2"
              >
                <div className="rounded-xl bg-gradient-to-br from-slate-800 to-slate-900 h-28 mb-2 flex items-center justify-center text-[11px] text-slate-400">
                  Preview coming soon
                </div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold text-slate-50">{p.name}</h3>
                  <span className="text-[10px] rounded-full border border-slate-700 px-2 py-0.5 text-slate-300">
                    {p.status}
                  </span>
                </div>
                <p className="text-[11px] text-slate-400">{p.type}</p>
                <div className="flex items-center justify-between text-[11px] text-slate-500">
                  <span>{p.updated}</span>
                  <span className="text-cyan-300">{p.badge}</span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* HOW IT WORKS */}
        <section
          id="how-it-works"
          className="border-t border-slate-800 bg-slate-950/95 py-8"
        >
          <div className="max-w-6xl mx-auto px-4">
            <div className="max-w-2xl mb-4">
              <h2 className="text-lg sm:text-xl font-semibold text-cyan-300 mb-1">
                How AppForger works
              </h2>
              <p className="text-sm text-slate-300">
                AppForger connects a no-code front end to a serious backend workflow:
                AI planning, code generation, EAS builds, and Play Store submission. You
                stay in the browser; the heavy lifting happens behind the scenes.
              </p>
            </div>
            <div className="grid gap-3 md:grid-cols-4 text-sm">
              {[
                {
                  title: "Describe your app idea",
                  body: "Use natural language prompts to explain what you want: target users, features, auth, payments, and more.",
                },
                {
                  title: "AI drafts your product spec",
                  body: "AppForger’s planner agent turns your idea into screens, navigation, data models, and API calls – ready for build.",
                },
                {
                  title: "Code is generated & wired up",
                  body: "The builder agent outputs a real Expo + Supabase codebase and connects it to your backend workflows.",
                },
                {
                  title: "Preview, tweak, and ship",
                  body: "Preview the app, adjust copy or colors, then trigger an EAS build and Play Store submission.",
                },
              ].map((step, idx) => (
                <div
                  key={step.title}
                  className="relative rounded-2xl border border-slate-700 bg-gradient-to-br from-slate-950 via-slate-950 to-slate-900 p-3"
                >
                  <span className="absolute top-2 right-3 text-[10px] px-2 py-0.5 rounded-full border border-slate-600 bg-slate-950 text-slate-400">
                    {idx + 1}
                  </span>
                  <h3 className="text-sm font-semibold mb-1 text-slate-50">
                    {step.title}
                  </h3>
                  <p className="text-[12px] text-slate-300">{step.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* FEATURES */}
        <section
          id="features"
          className="border-t border-slate-800 bg-slate-950 py-8"
        >
          <div className="max-w-6xl mx-auto px-4">
            <div className="max-w-2xl mb-4">
              <h2 className="text-lg sm:text-xl font-semibold text-cyan-300 mb-1">
                Why AppForger feels different
              </h2>
              <p className="text-sm text-slate-300">
                This isn&apos;t just another toy AI demo. It&apos;s designed to help you
                ship real apps, connected to a real backend, as fast as possible.
              </p>
            </div>
            <div className="grid gap-3 md:grid-cols-3 text-sm">
              {[
                {
                  title: "No-code control panel",
                  body: "Launch and manage your AI app builds from one dashboard, with saved ideas, templates, and presets.",
                },
                {
                  title: "Real, ownable code",
                  body: "Export full project codebases (Expo + Supabase) to GitHub so you can keep ownership and extend however you like.",
                },
                {
                  title: "Backend-ready from day one",
                  body: "Designed to plug into the backend you’re running on Linode, so your front-end flows can trigger complex AI workflows.",
                },
                {
                  title: "Launch-focused workflow",
                  body: "From idea to store submission – AppForger is opinionated about shipping, not just generating prototypes.",
                },
                {
                  title: "Multi-app workspace",
                  body: "Manage multiple app ideas, environments, and builds in a single account – perfect for agencies and power users.",
                },
                {
                  title: "Human in the loop",
                  body: "You stay in control. Review plans, edit text, and confirm builds before anything goes live.",
                },
              ].map((feature) => (
                <article
                  key={feature.title}
                  className="rounded-2xl border border-slate-700 bg-gradient-to-br from-slate-950 via-slate-950 to-slate-900 p-3"
                >
                  <h3 className="text-sm font-semibold mb-1 text-slate-50">
                    {feature.title}
                  </h3>
                  <p className="text-[12px] text-slate-300">{feature.body}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="border-t border-slate-800 bg-slate-950 py-4">
        <div className="max-w-6xl mx-auto px-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-slate-400">
          <div>
            <div className="flex items-center gap-2">
              <span className="w-7 h-7 rounded-xl bg-gradient-to-br from-cyan-400 via-indigo-500 to-slate-900 flex items-center justify-center text-[11px]">
                AF
              </span>
              <span className="text-sm text-slate-100">AppForger</span>
            </div>
            <p className="mt-1">
              Built by Fisher AI Solutions. Your one-stop shop for AI-powered tools.
            </p>
          </div>
          <div className="text-right space-y-1 sm:text-right">
            <p>© {new Date().getFullYear()} Fisher AI Solutions. All rights reserved.</p>
            <p>
              Contact:{" "}
              <a
                href="mailto:appforger@fisheraisolutions.online"
                className="underline decoration-dotted underline-offset-2"
              >
                appforger@fisheraisolutions.online
              </a>
            </p>
          </div>
        </div>
      </footer>
    </>
  );
}
