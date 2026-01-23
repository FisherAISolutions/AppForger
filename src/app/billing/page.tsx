// File: src/app/billing/page.tsx
"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

export default function BillingPage() {
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const canSubscribe = useMemo(() => !loading, [loading]);

  async function startCheckout() {
    setLoading(true);
    setMsg(null);

    try {
      const res = await fetch("/api/stripe/create-checkout-session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ next: "/builder" }),
      });

      const json = await res.json();
      if (!json.ok || !json.url) {
        setMsg(json?.error || "Failed to start checkout.");
        setLoading(false);
        return;
      }

      window.location.href = json.url as string;
    } catch (err: any) {
      setMsg(err?.message || "Something went wrong.");
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-950 text-slate-50">
      <div className="mx-auto max-w-xl px-4 py-10">
        <div className="mb-6">
          <Link href="/" className="text-sm text-slate-300 hover:text-white">
            ← Back to home
          </Link>
        </div>

        <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-6">
          <div className="text-xs tracking-widest text-emerald-300/80">APPFORGER</div>
          <h1 className="mt-2 text-2xl font-semibold">Unlock the Builder</h1>
          <p className="mt-2 text-sm text-slate-300/80">
            AppForger is free to browse previews — but generating new apps in the Builder requires an active subscription.
          </p>

          <div className="mt-6 rounded-2xl border border-white/10 bg-black/20 p-4">
            <div className="text-sm font-semibold text-slate-100">AppForger Pro</div>
            <ul className="mt-2 space-y-2 text-sm text-slate-300/90">
              <li>• Create unlimited app specs</li>
              <li>• Forge live previews</li>
              <li>• Save projects to your account (auth-required)</li>
            </ul>
          </div>

          {msg ? (
            <div className="mt-4 rounded-2xl border border-white/10 bg-black/20 p-3 text-xs text-slate-200/90">
              {msg}
            </div>
          ) : null}

          <div className="mt-6 flex gap-2">
            <button
              type="button"
              onClick={startCheckout}
              disabled={!canSubscribe}
              className="flex-1 rounded-2xl bg-emerald-300 px-4 py-3 text-sm font-semibold text-black disabled:opacity-50"
            >
              {loading ? "Redirecting..." : "Subscribe"}
            </button>

            <Link
              href="/login?next=/billing"
              className="rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-slate-100 hover:bg-white/[0.06]"
            >
              Sign in
            </Link>
          </div>

          <p className="mt-3 text-[11px] text-slate-400">
            After payment, you’ll be sent back to the Builder automatically.
          </p>
        </div>
      </div>
    </main>
  );
}
