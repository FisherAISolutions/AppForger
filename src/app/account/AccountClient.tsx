// File: src/app/account/AccountClient.tsx

"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { supabaseClient } from "@/lib/supabase/client";

type Profile = {
  id: string;
  stripe_status: string | null;
  current_period_end: string | null;
};

export default function AccountClient() {
  const sp = useSearchParams();

  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState<string | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

  const nextPath = useMemo(() => {
    const n = sp?.get("next") || "";
    return n.startsWith("/") ? n : "/builder";
  }, [sp]);

  const success = useMemo(() => sp?.get("success") === "1", [sp]);

  async function load() {
    setLoading(true);
    setMsg(null);

    try {
      const { data: userData, error: userErr } = await supabaseClient.auth.getUser();
      if (userErr) throw userErr;

      const user = userData.user;
      setEmail(user?.email ?? null);

      if (!user) {
        setProfile(null);
        return;
      }

      const { data, error } = await supabaseClient
        .from("profiles")
        .select("id, stripe_status, current_period_end")
        .eq("id", user.id)
        .maybeSingle();

      if (error) throw error;
      setProfile((data as any) ?? null);
    } catch (e: any) {
      setMsg(e?.message || "Failed to load account.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  // If they just paid, bounce them to next (builder) once profile says active/trialing
  useEffect(() => {
    if (!success) return;
    const status = profile?.stripe_status ?? "none";
    const active = status === "active" || status === "trialing";
    if (!active) return;

    const t = setTimeout(() => {
      window.location.href = nextPath;
    }, 500);

    return () => clearTimeout(t);
  }, [success, profile, nextPath]);

  async function signOut() {
    await supabaseClient.auth.signOut();
    window.location.href = "/";
  }

  async function startCheckout() {
    setMsg(null);

    try {
      const res = await fetch("/api/stripe/create-checkout-session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ next: nextPath }),
      });

      const json = await res.json();
      if (!json.ok) throw new Error(json.error || "Checkout failed");
      if (json.url) window.location.href = json.url;
    } catch (e: any) {
      setMsg(e?.message || "Checkout failed.");
    }
  }

  const status = profile?.stripe_status ?? "none";
  const active = status === "active" || status === "trialing";

  return (
    <main className="min-h-screen bg-slate-950 text-slate-50">
      <div className="mx-auto max-w-3xl px-4 py-10">
        <div className="flex items-center justify-between">
          <Link href="/" className="text-sm text-slate-300 hover:text-white">
            ← Home
          </Link>
          <Link href="/builder" className="text-sm text-slate-300 hover:text-white">
            Builder →
          </Link>
        </div>

        <div className="mt-6 rounded-3xl border border-white/10 bg-white/[0.03] p-6">
          <div className="text-xs tracking-widest text-emerald-300/80">ACCOUNT</div>
          <h1 className="mt-2 text-2xl font-semibold">Subscription</h1>

          {loading ? (
            <p className="mt-4 text-sm text-slate-300/80">Loading…</p>
          ) : (
            <>
              <div className="mt-4 rounded-2xl border border-white/10 bg-black/20 p-4">
                <div className="text-xs text-slate-400">Signed in as</div>
                <div className="mt-1 text-sm text-slate-100">{email ?? "Unknown"}</div>
              </div>

              <div className="mt-4 grid gap-3 md:grid-cols-2">
                <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
                  <div className="text-xs text-slate-400">Status</div>
                  <div className="mt-1 text-sm text-slate-100">{status}</div>
                </div>

                <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
                  <div className="text-xs text-slate-400">Renews</div>
                  <div className="mt-1 text-sm text-slate-100">
                    {profile?.current_period_end ? new Date(profile.current_period_end).toLocaleString() : "—"}
                  </div>
                </div>
              </div>

              {msg ? (
                <div className="mt-4 rounded-2xl border border-white/10 bg-black/20 p-3 text-xs text-slate-200/90">
                  {msg}
                </div>
              ) : null}

              <div className="mt-6 flex flex-wrap gap-2">
                {!active ? (
                  <>
                    <button
                      type="button"
                      onClick={startCheckout}
                      className="rounded-full bg-emerald-300 px-4 py-2 text-xs font-semibold text-black"
                    >
                      Subscribe
                    </button>
                    <Link
                      href={`/billing?next=${encodeURIComponent(nextPath)}`}
                      className="rounded-full border border-white/15 bg-white/[0.06] px-4 py-2 text-xs text-white/85 hover:bg-white/[0.12]"
                    >
                      View Billing
                    </Link>
                  </>
                ) : (
                  <span className="rounded-full border border-emerald-400/20 bg-emerald-500/10 px-4 py-2 text-xs text-emerald-100">
                    ✅ Active
                  </span>
                )}

                <button
                  type="button"
                  onClick={signOut}
                  className="rounded-full border border-white/15 bg-white/[0.06] px-4 py-2 text-xs text-white/85 hover:bg-white/[0.12]"
                >
                  Sign out
                </button>
              </div>

              {success ? (
                <p className="mt-3 text-[11px] text-slate-400">
                  Payment received. If your subscription is active, we’ll send you to{" "}
                  <span className="text-slate-200">{nextPath}</span>.
                </p>
              ) : null}
            </>
          )}
        </div>
      </div>
    </main>
  );
}
