// File: src/app/api/app-builder/build-preview/route.ts

import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({} as any));
  const appId = body?.appId as string | undefined;

  if (!appId) {
    return NextResponse.json({ ok: false, error: "Missing appId" }, { status: 400 });
  }

  // Local dark preview page (so it always looks good until we wire real previews)
  const previewUrl = `/preview/${encodeURIComponent(appId)}`;

  return NextResponse.json({ ok: true, previewUrl });
}
