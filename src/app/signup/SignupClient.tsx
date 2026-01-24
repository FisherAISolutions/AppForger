// File: src/app/signup/SignupClient.tsx
"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { supabaseClient } from "@/lib/supabase/client";

function safeNextPath(v: string | null | undefined) {
  const n = (v || "").trim();
  if (!n) return "/builder";
  return n.startsWith("/") ? n : "/builder";
}

export default function SignupClient() {
  const sp = useSearchParams();
  const nextPath = useMemo(() => safeNextPath(sp?.get("next")), [sp]);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  async function signUp(e: React.FormEvent) {
    e.preventDefault();
    if (loading) return;

    const eMail = email.trim();
    if (!eMail || !password) {
      setMsg("Please enter email + password.");
      return;
    }

    setLoading(true);
    setMsg(null);

    try {
      // NOTE: If Supabase email confirmation is ON, this will email them a confirmation link.
      // They will NOT be able to sign in until they confirm.
      const { error } = await supabaseClient.auth.signUp({
        email: eMail,
        password,
      });

      if (error) throw error;

      setMsg("✅ Account created. Check your email to confirm, then sign in.");
      setLoading(false);
    } catch (err: any) {
      setMsg(err?.message || "Failed to create account.");
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-950 text-slate-50">
      <div className="mx-auto max-w-md px-4 py-10">
        <div className="mb-6">
          <Link href="/" className="text-sm text-slate-300 hover:text-white">
            ← Back to home
          </Link>
        </div>

        <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-6">
          <div className="text-xs tracking-widest text-emerald-300/80">APPFORGER</div>
          <h1 className="mt-2 text-2xl font-semibold">Create your account</h1>
          <p className="mt-2 text-sm text-slate-300/80">
            Create an account to access the Builder and subscriptions.
          </p>

          {msg ? (
            <div className="mt-4 rounded-2xl border border-white/10 bg-black/20 p-3 text-xs text-slate-200/90">
              {msg}
            </div>
          ) : null}

          <form onSubmit={signUp} className="mt-6 space-y-3">
            <div>
              <label className="block text-xs text-slate-300 mb-1">Email</label>
              <input
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                type="email"
                autoComplete="email"
                className="w-full rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-slate-100 placeholder:text-slate-500 outline-none"
                placeholder="you@example.com"
              />
            </div>

            <div>
              <label className="block text-xs text-slate-300 mb-1">Password</label>
              <input
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                type="password"
                autoComplete="new-password"
                className="w-full rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-slate-100 placeholder:text-slate-500 outline-none"
                placeholder="••••••••"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-2xl bg-emerald-300 px-4 py-3 text-sm font-semibold text-black disabled:opacity-50"
            >
              {loading ? "Creating..." : "Create account"}
            </button>
          </form>

          <p className="mt-4 text-[11px] text-slate-400">
            After confirming your email, sign in and you’ll be sent to{" "}
            <span className="text-slate-200">{nextPath}</span>.
          </p>

          <div className="mt-6">
            <Link
              href={`/login?next=${encodeURIComponent(nextPath)}`}
              className="text-xs text-slate-300 hover:text-white"
            >
              Already have an account? Sign in →
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
