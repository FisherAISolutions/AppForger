// File: src/lib/stripe.ts
import Stripe from "stripe";

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  // Stripe's TS types are strict about the apiVersion string.
  // Easiest + safest: omit apiVersion and let the library default.
  // If you *want* to pin it, set it to the exact string your Stripe SDK expects.
  // apiVersion: "2025-12-15.clover",
  typescript: true,
});
