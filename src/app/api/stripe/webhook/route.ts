// File: src/app/api/stripe/webhook/route.ts
import { NextResponse } from "next/server";
import Stripe from "stripe";
import { stripe } from "@/lib/stripe";
import { supabaseAdmin } from "@/lib/supabase/admin";

export const runtime = "nodejs";

function toIsoFromUnixSeconds(sec: number | null | undefined) {
  if (!sec || typeof sec !== "number") return null;
  return new Date(sec * 1000).toISOString();
}

// Stripe type drift fix: safely read fields that may not exist in current TS defs
function getCurrentPeriodEndSeconds(sub: Stripe.Subscription): number | null {
  const anySub = sub as any;
  const v = anySub?.current_period_end;
  return typeof v === "number" ? v : null;
}

function getCustomerId(sub: Stripe.Subscription): string | null {
  const c = (sub as any)?.customer;
  if (typeof c === "string") return c;
  if (c && typeof c === "object" && typeof c.id === "string") return c.id;
  return null;
}

async function upsertProfileByUserId(userId: string, patch: Record<string, any>) {
  const admin = supabaseAdmin();
  const { error } = await admin.from("profiles").upsert({ id: userId, ...patch }, { onConflict: "id" });
  if (error) throw new Error(error.message);
}

async function updateProfileFromSubscription(sub: Stripe.Subscription, userId?: string | null) {
  const patch = {
    stripe_subscription_id: typeof sub.id === "string" ? sub.id : null,
    stripe_status: typeof sub.status === "string" ? sub.status : null,
    current_period_end: toIsoFromUnixSeconds(getCurrentPeriodEndSeconds(sub)),
    stripe_customer_id: getCustomerId(sub),
  };

  if (userId) {
    await upsertProfileByUserId(userId, patch);
    return;
  }

  // Fallback: update by customer id if we don't have userId
  const customerId = getCustomerId(sub);
  if (!customerId) return;

  const admin = supabaseAdmin();
  const { data: prof, error } = await admin
    .from("profiles")
    .select("id")
    .eq("stripe_customer_id", customerId)
    .maybeSingle();

  if (error) throw new Error(error.message);
  if (!prof?.id) return;

  await upsertProfileByUserId(prof.id, patch);
}

export async function POST(req: Request) {
  try {
    const sig = req.headers.get("stripe-signature");
    const secret = process.env.STRIPE_WEBHOOK_SECRET;

    if (!sig || !secret) {
      return NextResponse.json({ ok: false, error: "Missing Stripe signature or webhook secret" }, { status: 400 });
    }

    const rawBody = await req.text();
    const event = stripe.webhooks.constructEvent(rawBody, sig, secret);

    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session;

        const userId = (session.metadata?.supabase_user_id as string | undefined) || null;

        const subscriptionId = typeof session.subscription === "string" ? session.subscription : null;
        if (subscriptionId) {
          const sub = await stripe.subscriptions.retrieve(subscriptionId);
          await updateProfileFromSubscription(sub as unknown as Stripe.Subscription, userId);
        } else if (userId) {
          const customerId = typeof session.customer === "string" ? session.customer : null;
          if (customerId) {
            await upsertProfileByUserId(userId, { stripe_customer_id: customerId });
          }
        }
        break;
      }

      case "customer.subscription.created":
      case "customer.subscription.updated":
      case "customer.subscription.deleted": {
        const sub = event.data.object as Stripe.Subscription;
        await updateProfileFromSubscription(sub, null);
        break;
      }

      default:
        break;
    }

    return NextResponse.json({ ok: true });
  } catch (err: any) {
    console.error("stripe webhook error:", err);
    return NextResponse.json({ ok: false, error: err?.message || "Webhook error" }, { status: 400 });
  }
}
