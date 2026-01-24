// File: src/proxy.ts
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";

function isPublicPath(pathname: string) {
  if (pathname === "/") return true;

  // Auth pages you actually have
  if (pathname.startsWith("/login")) return true;
  if (pathname.startsWith("/signup")) return true;
  if (pathname.startsWith("/signin")) return true;

  // Billing page can be public (it shows "Sign in" if logged out)
  if (pathname.startsWith("/billing")) return true;

  // Keep previews shareable
  if (pathname.startsWith("/preview")) return true;

  // Stripe webhook must be publicly reachable
  if (pathname.startsWith("/api/stripe/webhook")) return true;

  // Next internals
  if (pathname.startsWith("/_next")) return true;
  if (pathname === "/favicon.ico") return true;
  if (pathname === "/robots.txt") return true;
  if (pathname === "/sitemap.xml") return true;

  return false;
}

function isPaidStripeStatus(v: unknown) {
  return v === "active" || v === "trialing";
}

export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  // Always create a response we can attach cookies to
  const response = NextResponse.next();

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => {
            response.cookies.set(name, value, options);
          });
        },
      },
    }
  );

  // Populate user session from cookies
  const { data } = await supabase.auth.getUser();
  const user = data?.user ?? null;

  // ---------- Protect Builder APIs ----------
  if (pathname.startsWith("/api/app-builder")) {
    if (!user) {
      return NextResponse.json({ ok: false, error: "AUTH_REQUIRED" }, { status: 401 });
    }

    const { data: prof, error } = await supabase
      .from("profiles")
      .select("stripe_status")
      .eq("id", user.id)
      .maybeSingle();

    if (error) {
      return NextResponse.json({ ok: false, error: "PROFILE_LOOKUP_FAILED" }, { status: 500 });
    }

    if (!isPaidStripeStatus(prof?.stripe_status)) {
      return NextResponse.json({ ok: false, error: "SUBSCRIPTION_REQUIRED" }, { status: 402 });
    }

    return response;
  }

  // ---------- Protect Builder Page ----------
  if (pathname.startsWith("/builder")) {
    if (!user) {
      const next = `${pathname}${search || ""}`;
      const url = request.nextUrl.clone();
      url.pathname = "/login";
      url.searchParams.set("next", next);
      return NextResponse.redirect(url);
    }

    const { data: prof, error } = await supabase
      .from("profiles")
      .select("stripe_status")
      .eq("id", user.id)
      .maybeSingle();

    if (error) {
      const url = request.nextUrl.clone();
      url.pathname = "/account";
      url.searchParams.set("error", "profile_lookup_failed");
      return NextResponse.redirect(url);
    }

    if (!isPaidStripeStatus(prof?.stripe_status)) {
      const next = `${pathname}${search || ""}`;
      const url = request.nextUrl.clone();
      url.pathname = "/billing";
      url.searchParams.set("next", next);
      return NextResponse.redirect(url);
    }

    return response;
  }

  // ---------- Protect Account Page (login required, but not necessarily paid) ----------
  if (pathname.startsWith("/account")) {
    if (!user) {
      const next = `${pathname}${search || ""}`;
      const url = request.nextUrl.clone();
      url.pathname = "/login";
      url.searchParams.set("next", next);
      return NextResponse.redirect(url);
    }
    return response;
  }

  // ---------- Protect checkout session endpoint (login required) ----------
  if (pathname.startsWith("/api/stripe/create-checkout-session")) {
    if (!user) {
      return NextResponse.json({ ok: false, error: "AUTH_REQUIRED" }, { status: 401 });
    }
    return response;
  }

  // Public pages
  if (isPublicPath(pathname)) return response;

  // Everything else public for now
  return response;
}

// ✅ Helps Next detect the proxy handler reliably
export default proxy;

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
