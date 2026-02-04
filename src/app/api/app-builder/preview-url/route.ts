// File: src/app/api/app-builder/preview-url/route.ts
import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/admin";

function isNonEmptyString(v: unknown): v is string {
  return typeof v === "string" && v.trim().length > 0;
}

function isProbablyUrl(v: string): boolean {
  try {
    const u = new URL(v);
    return u.protocol === "https:" || u.protocol === "http:";
  } catch {
    return false;
  }
}

/**
 * Security:
 * - This endpoint is intended to be called by your server-side Step 2 pipeline.
 * - Require a shared internal key header so random users cannot set URLs.
 *
 * Set env:
 *   APPFORGER_INTERNAL_KEY="some-long-random-string"
 *
 * Send header:
 *   x-appforger-internal-key: <APPFORGER_INTERNAL_KEY>
 */
export async function POST(req: Request) {
  const expected = process.env.APPFORGER_INTERNAL_KEY;
  if (!expected) {
    return NextResponse.json(
      { ok: false, error: "Server misconfigured: APPFORGER_INTERNAL_KEY missing" },
      { status: 500 }
    );
  }

  const got = req.headers.get("x-appforger-internal-key");
  if (!got || got !== expected) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json().catch(() => ({} as any));
  const appId = body?.appId;
  const previewUrl = body?.previewUrl;

  if (!isNonEmptyString(appId)) {
    return NextResponse.json({ ok: false, error: "Missing appId" }, { status: 400 });
  }
  if (!isNonEmptyString(previewUrl) || !isProbablyUrl(previewUrl)) {
    return NextResponse.json({ ok: false, error: "Invalid previewUrl" }, { status: 400 });
  }

  const admin = supabaseAdmin();

  const { error } = await admin
    .from("app_previews")
    .upsert(
      {
        app_id: appId.trim(),
        preview_url: previewUrl.trim(),
        updated_at: new Date().toISOString(),
      },
      { onConflict: "app_id" }
    );

  if (error) {
    return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}

/**
 * Optional GET:
 * - Useful for debugging or if you want client-side fetching later.
 * - Example: /api/app-builder/preview-url?appId=abc123
 */
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const appId = searchParams.get("appId");

  if (!appId || !appId.trim()) {
    return NextResponse.json({ ok: false, error: "Missing appId" }, { status: 400 });
  }

  const admin = supabaseAdmin();
  const { data, error } = await admin
    .from("app_previews")
    .select("preview_url, updated_at")
    .eq("app_id", appId.trim())
    .maybeSingle();

  if (error) {
    return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
  }

  return NextResponse.json({
    ok: true,
    previewUrl: data?.preview_url ?? null,
    updatedAt: data?.updated_at ?? null,
  });
}
