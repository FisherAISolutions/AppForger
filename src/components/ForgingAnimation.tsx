"use client";

import { useEffect, useState } from "react";

type ForgingAnimationProps = {
  onDone?: () => void;
  durationMs?: number;
};

const steps = [
  "Heating components…",
  "Hammering app structure…",
  "Tempering codebase…",
  "Sharpening performance…",
  "Polishing UI…",
  "Finalizing your build…",
];

export default function ForgingAnimation({
  onDone,
  durationMs = 2600,
}: ForgingAnimationProps) {
  const [stepIndex, setStepIndex] = useState(0);

  useEffect(() => {
    const stepInterval = setInterval(() => {
      setStepIndex((prev) => (prev + 1) % steps.length);
    }, 400);

    const doneTimeout = setTimeout(() => {
      if (onDone) onDone();
    }, durationMs);

    return () => {
      clearInterval(stepInterval);
      clearTimeout(doneTimeout);
    };
  }, [onDone, durationMs]);

  return (
    <div className="relative h-full w-full rounded-3xl border border-slate-700 bg-gradient-to-b from-slate-950 via-slate-950 to-slate-900 overflow-hidden flex items-center justify-center">
      {/* Base orange fire glow */}
      <div className="pointer-events-none absolute bottom-[-4rem] left-1/2 h-64 w-[160%] -translate-x-1/2 bg-gradient-to-t from-orange-500 via-orange-400/80 to-transparent blur-3xl opacity-80" />

      {/* Cyan energy layer */}
      <div className="pointer-events-none absolute bottom-[-6rem] left-1/2 h-64 w-[140%] -translate-x-1/2 bg-gradient-to-t from-cyan-400/70 via-cyan-300/40 to-transparent blur-3xl opacity-60 mix-blend-screen" />

      {/* Ambient top glow */}
      <div className="pointer-events-none absolute top-[-8rem] left-1/2 h-64 w-[120%] -translate-x-1/2 bg-gradient-to-b from-slate-200/10 via-transparent to-transparent blur-3xl opacity-70" />

      {/* Sparks */}
      {Array.from({ length: 9 }).map((_, i) => (
        <div
          key={i}
          className="pointer-events-none absolute h-1 w-1 rounded-full bg-amber-300 shadow-[0_0_12px_rgba(252,211,77,1)] animate-bounce"
          style={{
            left: `${10 + i * 9}%`,
            bottom: `${8 + (i % 3) * 10}%`,
            animationDuration: `${1.2 + (i % 4) * 0.25}s`,
            animationDelay: `${(i % 5) * 0.15}s`,
          }}
        />
      ))}

      {/* Central content */}
      <div className="relative flex flex-col items-center gap-4 px-4 text-center">
        {/* Anvil-ish bar & block (minimalist) */}
        <div className="relative flex flex-col items-center gap-2">
          <div className="w-40 h-5 rounded-full bg-gradient-to-r from-slate-900 via-slate-700 to-slate-900 shadow-[0_8px_22px_rgba(0,0,0,0.9)]" />
          <div className="w-28 h-10 rounded-md bg-gradient-to-br from-slate-500 via-slate-300 to-slate-700 shadow-[0_14px_28px_rgba(0,0,0,1)]" />
          <div className="absolute inset-x-4 bottom-[-4px] h-2 bg-gradient-to-r from-orange-400/60 via-amber-300/80 to-orange-500/60 blur-sm opacity-90" />
        </div>

        {/* Title: FORGED IN FIRE */}
        <div className="space-y-1">
          <p className="text-[11px] uppercase tracking-[0.28em] text-amber-100/80">
            AppForger
          </p>
          <p className="text-lg sm:text-xl font-semibold tracking-[0.22em] uppercase text-amber-50 drop-shadow-[0_0_18px_rgba(251,191,36,0.9)]">
            FORGED IN FIRE
          </p>
        </div>

        {/* Step text */}
        <p className="text-[12px] text-amber-50/95 px-3">
          {steps[stepIndex]}
        </p>

        {/* Hint */}
        <p className="text-[11px] text-slate-200/75">
          Your app preview will rise from the forge in just a moment…
        </p>
      </div>
    </div>
  );
}
