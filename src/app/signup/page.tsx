// File: src/app/signup/page.tsx
"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { supabaseClient } from "@/lib/supabase/client";

export default function SignUpPage() {
  const router = useRouter();
  const sp = useSearchParams();
  const nextUrl = sp.get("next") || "/builder";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const canSubmit = useMemo(() => email.trim().length > 0 && password.trim().length >= 6, [email, password]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!canSubmit || busy) return;

    setBusy(true);
    setError(null);

    const { error } = await supabaseClient.auth.signUp({
      email: email.trim(),
      password,
    });

    setBusy(false);

    if (error) {
      setError(error.message);
      return;
    }

    // After signup: send to login (handles email confirmation setups too)
    router.push(`/login?next=${encodeURIComponent(nextUrl)}`);
    router.refresh();
  }

  return (
    <main className="min-h-screen bg-slate-950 text-slate-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-3xl border border-slate-800 bg-slate-900/60 p-6">
        <h1 className="text-xl font-semibold">Create account</h1>
        <p className="mt-1 text-sm text-slate-400">Sign up to unlock the Builder.</p>

        <form onSubmit={onSubmit} className="mt-6 space-y-3">
          <div>
            <label className="text-xs text-slate-300">Email</label>
            <input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm outline-none focus:ring-1 focus:ring-cyan-500"
              placeholder="you@email.com"
              autoComplete="email"
            />
          </div>

          <div>
            <label className="text-xs text-slate-300">Password</label>
            <input
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm outline-none focus:ring-1 focus:ring-cyan-500"
              placeholder="min 6 characters"
              type="password"
              autoComplete="new-password"
            />
            <div className="mt-1 text-[11px] text-slate-500">Minimum 6 characters.</div>
          </div>

          {error && (
            <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-100">
              {error}
            </div>
          )}

          <button
            disabled={!canSubmit || busy}
            className="w-full rounded-xl bg-cyan-400 text-slate-950 py-2 text-sm font-semibold disabled:opacity-40"
          >
            {busy ? "Creating..." : "Sign up"}
          </button>
        </form>

        <div className="mt-4 text-sm text-slate-400">
          Already have an account?{" "}
          <Link className="text-cyan-300 hover:text-cyan-200" href={`/login?next=${encodeURIComponent(nextUrl)}`}>
            Sign in
          </Link>
        </div>

        <div className="mt-6">
          <Link href="/" className="text-xs text-slate-400 hover:text-slate-200">
            ← Back to home
          </Link>
        </div>
      </div>
    </main>
  );
}
