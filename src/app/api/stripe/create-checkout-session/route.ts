// File: src/app/api/stripe/create-checkout-session/route.ts
import { NextResponse } from "next/server";
import { stripe } from "@/lib/stripe";
import { supabaseServer } from "@/lib/supabase/server";
import { supabaseAdmin } from "@/lib/supabase/admin";

function getSiteUrl() {
  // Prefer explicit
  const explicit = process.env.NEXT_PUBLIC_SITE_URL;
  if (explicit && explicit.startsWith("http")) return explicit;

  // Vercel provides VERCEL_URL as host (no scheme)
  const vercel = process.env.VERCEL_URL;
  if (vercel) {
    if (vercel.startsWith("http")) return vercel;
    return `https://${vercel}`;
  }

  return "http://localhost:3000";
}

export async function POST(req: Request) {
  try {
    const supabase = await supabaseServer();
    const { data } = await supabase.auth.getUser();
    const user = data?.user;

    if (!user) {
      return NextResponse.json({ ok: false, error: "Not signed in" }, { status: 401 });
    }

    const PRICE_ID = process.env.STRIPE_PRICE_ID;
    if (!PRICE_ID) {
      return NextResponse.json({ ok: false, error: "Missing STRIPE_PRICE_ID" }, { status: 500 });
    }

    // Optional: where to send the user after checkout
    const body = await req.json().catch(() => ({} as any));
    const nextPath = typeof body?.next === "string" && body.next.startsWith("/") ? body.next : "/account";

    const admin = supabaseAdmin();

    // Load existing profile
    const { data: profile, error: profileErr } = await admin
      .from("profiles")
      .select("id, stripe_customer_id")
      .eq("id", user.id)
      .maybeSingle();

    if (profileErr) {
      return NextResponse.json({ ok: false, error: profileErr.message }, { status: 500 });
    }

    // Ensure Stripe customer exists
    let stripeCustomerId = profile?.stripe_customer_id || null;

    if (!stripeCustomerId) {
      const customer = await stripe.customers.create({
        email: user.email || undefined,
        metadata: { supabase_user_id: user.id },
      });

      stripeCustomerId = customer.id;

      await admin
        .from("profiles")
        .upsert({ id: user.id, stripe_customer_id: stripeCustomerId }, { onConflict: "id" });
    }

    const base = getSiteUrl();

    // After success, go to account then bounce to next if needed (simple + reliable)
    const successUrl = `${base}/account?success=1&next=${encodeURIComponent(nextPath)}`;
    const cancelUrl = `${base}/billing?canceled=1&next=${encodeURIComponent(nextPath)}`;

    const session = await stripe.checkout.sessions.create({
      mode: "subscription",
      customer: stripeCustomerId,
      line_items: [{ price: PRICE_ID, quantity: 1 }],
      success_url: successUrl,
      cancel_url: cancelUrl,
      allow_promotion_codes: true,
      metadata: {
        supabase_user_id: user.id,
      },
    });

    return NextResponse.json({ ok: true, url: session.url });
  } catch (err: any) {
    console.error("create-checkout-session error:", err);
    return NextResponse.json({ ok: false, error: err?.message || "Unknown error" }, { status: 500 });
  }
}
