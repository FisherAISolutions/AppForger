// File: src/app/login/page.tsx

"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { supabaseClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const router = useRouter();
  const sp = useSearchParams();

  const nextPath = useMemo(() => sp?.get("next") || "/builder", [sp]);

  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  async function handleSubmit() {
    const e = email.trim();
    const p = password.trim();
    if (!e || !p) {
      setMsg("Please enter email + password.");
      return;
    }

    setLoading(true);
    setMsg(null);

    try {
      if (mode === "signup") {
        const { error } = await supabaseClient.auth.signUp({ email: e, password: p });
        if (error) throw error;

        setMsg("✅ Account created. You can now log in.");
        setMode("login");
        return;
      } else {
        const { error } = await supabaseClient.auth.signInWithPassword({ email: e, password: p });
        if (error) throw error;

        router.push(nextPath);
      }
    } catch (err: any) {
      setMsg(err?.message || "Something went wrong.");
    } finally {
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
          <h1 className="mt-2 text-2xl font-semibold">
            {mode === "login" ? "Sign in" : "Create your account"}
          </h1>
          <p className="mt-2 text-sm text-slate-300/80">
            Login enables saving your projects to your account and unlocking subscriptions.
          </p>

          <div className="mt-6 space-y-3">
            <div>
              <label className="text-xs text-slate-400">Email</label>
              <input
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-2 w-full rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-sm outline-none"
                placeholder="you@domain.com"
                autoComplete="email"
              />
            </div>

            <div>
              <label className="text-xs text-slate-400">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-2 w-full rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-sm outline-none"
                placeholder="••••••••"
                autoComplete={mode === "login" ? "current-password" : "new-password"}
              />
            </div>

            {msg ? (
              <div className="rounded-2xl border border-white/10 bg-black/20 p-3 text-xs text-slate-200/90">
                {msg}
              </div>
            ) : null}

            <button
              type="button"
              onClick={handleSubmit}
              disabled={loading}
              className="w-full rounded-2xl bg-emerald-300 px-4 py-3 text-sm font-semibold text-black disabled:opacity-50"
            >
              {loading ? "Working..." : mode === "login" ? "Sign in" : "Create account"}
            </button>

            <div className="flex items-center justify-between text-xs text-slate-400">
              <button
                type="button"
                className="hover:text-slate-200"
                onClick={() => {
                  setMsg(null);
                  setMode(mode === "login" ? "signup" : "login");
                }}
              >
                {mode === "login" ? "Need an account? Sign up" : "Already have an account? Sign in"}
              </button>

              <Link className="hover:text-slate-200" href="/builder">
                Builder
              </Link>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
