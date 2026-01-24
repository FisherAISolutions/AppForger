// File: src/lib/stripe.ts
import Stripe from "stripe";

let stripeSingleton: Stripe | null = null;

export function getStripe() {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) {
    throw new Error("Missing STRIPE_SECRET_KEY");
  }

  if (!stripeSingleton) {
    stripeSingleton = new Stripe(key, {
      // omit apiVersion to avoid TS drift issues
    });
  }

  return stripeSingleton;
}
