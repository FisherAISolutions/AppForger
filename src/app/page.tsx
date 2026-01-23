"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { supabaseClient } from "@/lib/supabase/client";

const demoProjects = [
  { name: "HabitForge Tracker", type: "Mobile app · Productivity", status: "Draft", updated: "Edited 3 min ago", badge: "Android · Supabase" },
  { name: "Creator Course Hub", type: "Mobile app · Education", status: "Ready to build", updated: "Edited yesterday", badge: "Subscriptions" },
  { name: "Local Food Finder", type: "Mobile app · Marketplace", status: "Planning", updated: "Edited 2 days ago", badge: "Maps · Auth" },
];

export default function HomePage() {
  const router = useRouter();
  const [prompt, setPrompt] = useState("");
  const [authed, setAuthed] = useState(false);
  const [busySignOut, setBusySignOut] = useState(false);

  const canSend = useMemo(() => prompt.trim().length > 0, [prompt]);

  useEffect(() => {
    let mounted = true;

    async function load() {
      const { data } = await supabaseClient.auth.getSession();
      if (!mounted) return;
      setAuthed(!!data.session);
    }

    load();

    const { data: sub } = supabaseClient.auth.onAuthStateChange((_event, session) => {
      setAuthed(!!session);
    });

    return () => {
      mounted = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  function goToBuilderWithPrompt() {
    const p = prompt.trim();
    if (!p) return;
    router.push(`/builder?prompt=${encodeURIComponent(p)}`);
  }

  async function handleSignOut() {
    if (busySignOut) return;
    setBusySignOut(true);
    await supabaseClient.auth.signOut();
    setBusySignOut(false);
    router.refresh();
  }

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
            <a href="#projects" className="hover:text-white transition-colors">Your apps</a>
            <a href="#how-it-works" className="hover:text-white transition-colors">How it works</a>
            <a href="#features" className="hover:text-white transition-colors">Features</a>
          </nav>

          <div className="flex items-center gap-2">
            {authed ? (
              <>
                <Link
                  href="/builder"
                  className="hidden sm:inline-flex text-xs sm:text-sm rounded-full px-3 py-1.5 bg-gradient-to-r from-indigo-500 to-cyan-400 text-slate-900 font-medium shadow-lg shadow-indigo-500/40"
                >
                  Open Builder
                </Link>
                <button
                  type="button"
                  onClick={handleSignOut}
                  disabled={busySignOut}
                  className="text-xs sm:text-sm rounded-full border border-slate-500/80 px-3 py-1.5 text-slate-100 disabled:opacity-60"
                >
                  {busySignOut ? "Signing out..." : "Sign out"}
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/signin?next=%2Fbuilder"
                  className="text-xs sm:text-sm rounded-full border border-slate-500/80 px-3 py-1.5 text-slate-100"
                >
                  Sign in
                </Link>
                <Link
                  href="/signup?next=%2Fbuilder"
                  className="hidden sm:inline-flex text-xs sm:text-sm rounded-full px-3 py-1.5 bg-gradient-to-r from-indigo-500 to-cyan-400 text-slate-900 font-medium shadow-lg shadow-indigo-500/40"
                >
                  Sign up
                </Link>
              </>
            )}

            <a
              href="mailto:appforger@fisheraisolutions.online"
              className="hidden sm:inline-flex text-xs sm:text-sm rounded-full border border-slate-500/80 px-3 py-1.5 text-slate-100"
            >
              Contact
            </a>
          </div>
        </div>
      </header>

      <main className="min-h-screen bg-slate-950 text-slate-50 flex flex-col">
        {/* HERO */}
        <section className="relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-b from-slate-950 via-cyan-900 to-teal-900" />
          <div className="pointer-events-none absolute -top-32 left-1/2 h-80 w-[40rem] -translate-x-1/2 rounded-full bg-cyan-400/40 blur-3xl opacity-70" />
          <div className="pointer-events-none absolute bottom-[-8rem] left-1/2 h-72 w-[50rem] -translate-x-1/2 rounded-full bg-teal-500/40 blur-3xl opacity-70" />

          <div className="relative max-w-5xl mx-auto px-4 pt-16 pb-24 flex flex-col items-center text-center gap-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/70 bg-emerald-500/15 px-3 py-1 shadow-[0_0_22px_rgba(16,185,129,0.9)]">
              <span className="inline-flex h-2.5 w-2.5 rounded-full bg-emerald-400 shadow-[0_0_15px_rgba(52,211,153,1)] animate-pulse" />
              <span className="text-[11px] uppercase tracking-[0.20em] text-emerald-100">
                AppForger is <span className="font-semibold text-emerald-50">LIVE</span>
              </span>
            </div>

            <h1 className="text-3xl sm:text-4xl md:text-[2.7rem] font-semibold leading-tight">
              <span className="block bg-gradient-to-r from-cyan-100 via-cyan-50 to-teal-100 bg-clip-text text-transparent">
                Forge the apps of the future
              </span>
              <span className="block mt-1 text-cyan-200">
                with <span className="font-semibold">AppForger</span> today.
              </span>
            </h1>

            <p className="max-w-2xl text-sm sm:text-base text-slate-100/90">
              Type what you want to build — AppForger generates a spec, saves it, and instantly creates a shareable live
              preview link.
            </p>

            {/* Prompt card */}
            <div className="mt-6 w-full max-w-3xl rounded-3xl bg-slate-950/90 border border-cyan-400/40 shadow-[0_26px_70px_rgba(8,47,73,0.9)]">
              <div className="px-5 pt-4 pb-3 text-left">
                <p className="text-[11px] text-slate-400 mb-1">Try a prompt</p>
                <div className="rounded-2xl bg-slate-900/90 border border-slate-700/80 px-3 py-2 text-sm text-slate-100">
                  Build me a simple CRM with contacts, a pipeline, and notes.
                </div>
              </div>

              <form
                className="border-t border-slate-800 px-4 py-3 flex flex-col gap-2"
                onSubmit={(e) => {
                  e.preventDefault();
                  // If they’re not logged in, send them to sign in first, then back to builder with prompt
                  const p = prompt.trim();
                  if (!p) return;

                  if (!authed) {
                    router.push(`/signin?next=${encodeURIComponent(`/builder?prompt=${encodeURIComponent(p)}`)}`);
                    return;
                  }

                  goToBuilderWithPrompt();
                }}
              >
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-slate-700/80 bg-slate-900/90 text-slate-200 text-lg"
                    title="(Coming soon) Attach"
                  >
                    +
                  </button>

                  <div className="flex-1">
                    <input
                      value={prompt}
                      onChange={(e) => setPrompt(e.target.value)}
                      placeholder='Start typing… “Help me build an app that…”'
                      className="w-full rounded-2xl border border-slate-700 bg-slate-950/95 px-3 py-2 text-[12px] text-slate-100 placeholder:text-slate-400 outline-none focus:ring-1 focus:ring-cyan-500"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={!canSend}
                    className="h-8 w-8 rounded-full bg-gradient-to-br from-cyan-400 to-teal-400 text-slate-950 flex items-center justify-center shadow-md shadow-cyan-400/50 disabled:opacity-40"
                    title="Forge in Builder"
                  >
                    ↑
                  </button>
                </div>

                <p className="text-[11px] text-slate-200/80">
                  {authed
                    ? "This will open the Builder and auto-run your prompt."
                    : "Sign in is required to use the Builder (paywall)."}
                </p>
              </form>
            </div>
          </div>
        </section>

        {/* YOUR PROJECTS */}
        <section id="projects" className="max-w-6xl mx-auto px-4 pt-10 pb-10 bg-slate-950">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-4">
            <div>
              <h2 className="text-lg sm:text-xl font-semibold text-cyan-300">Your AppForger projects</h2>
              <p className="text-sm text-slate-400">Once you start forging, your apps will show up here for quick access.</p>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {demoProjects.map((p) => (
              <div key={p.name} className="rounded-2xl border border-slate-700 bg-slate-900/95 p-3 flex flex-col gap-2">
                <div className="rounded-xl bg-gradient-to-br from-slate-800 to-slate-900 h-28 mb-2 flex items-center justify-center text-[11px] text-slate-400">
                  Preview coming soon
                </div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold text-slate-50">{p.name}</h3>
                  <span className="text-[10px] rounded-full border border-slate-700 px-2 py-0.5 text-slate-300">{p.status}</span>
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

        <section id="how-it-works" className="border-t border-slate-800 bg-slate-950/95 py-8">
          <div className="max-w-6xl mx-auto px-4">
            <div className="max-w-2xl mb-4">
              <h2 className="text-lg sm:text-xl font-semibold text-cyan-300 mb-1">How AppForger works</h2>
              <p className="text-sm text-slate-300">
                Prompt → spec saved → instant live preview link. Next: subscriptions + real project dashboard.
              </p>
            </div>
          </div>
        </section>

        <section id="features" className="border-t border-slate-800 bg-slate-950 py-8">
          <div className="max-w-6xl mx-auto px-4">
            <div className="max-w-2xl mb-4">
              <h2 className="text-lg sm:text-xl font-semibold text-cyan-300 mb-1">Why AppForger feels different</h2>
              <p className="text-sm text-slate-300">Launch first. Improve weekly. Add billing, then keep forging.</p>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-800 bg-slate-950 py-4">
        <div className="max-w-6xl mx-auto px-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-slate-400">
          <div>
            <div className="flex items-center gap-2">
              <span className="w-7 h-7 rounded-xl bg-gradient-to-br from-cyan-400 via-indigo-500 to-slate-900 flex items-center justify-center text-[11px]">
                AF
              </span>
              <span className="text-sm text-slate-100">AppForger</span>
            </div>
            <p className="mt-1">Built by Fisher AI Solutions.</p>
          </div>
          <div className="text-right space-y-1 sm:text-right">
            <p>© {new Date().getFullYear()} Fisher AI Solutions. All rights reserved.</p>
            <p>
              Contact:{" "}
              <a href="mailto:appforger@fisheraisolutions.online" className="underline decoration-dotted underline-offset-2">
                appforger@fisheraisolutions.online
              </a>
            </p>
          </div>
        </div>
      </footer>
    </>
  );
}
