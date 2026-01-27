// File: apps/appforger-web/src/app/api/github/commit-generated/route.ts

import { NextResponse } from "next/server";
import { commitGeneratedAppToGitHub, type GeneratedFile } from "@/lib/github";

export const runtime = "nodejs";

type Body = {
  appId: string;
  files: GeneratedFile[];
  message?: string;
};

function safeString(v: unknown) {
  return typeof v === "string" ? v : "";
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as Body;

    const appId = safeString(body?.appId).trim();
    const files = Array.isArray(body?.files) ? body.files : [];
    const message =
      safeString(body?.message).trim() ||
      `AppForger: generate app ${appId || ""}`.trim();

    if (!appId) {
      return NextResponse.json({ ok: false, error: "Missing appId" }, { status: 400 });
    }
    if (files.length === 0) {
      return NextResponse.json({ ok: false, error: "Missing files" }, { status: 400 });
    }

    const owner = process.env.GITHUB_OWNER || "";
    const repo = process.env.GITHUB_REPO || "";
    const branch = process.env.GITHUB_BRANCH || "master";
    const token = process.env.GITHUB_TOKEN || "";

    if (!owner || !repo || !token) {
      return NextResponse.json(
        {
          ok: false,
          error: "Missing GitHub env vars (GITHUB_OWNER, GITHUB_REPO, GITHUB_TOKEN)",
        },
        { status: 500 }
      );
    }

    // Monorepo target folder:
    // apps/generated/<appId>/...
    const baseDir = `apps/generated/${appId}`;

    const result = await commitGeneratedAppToGitHub({
      owner,
      repo,
      branch,
      baseDir,
      message,
      files,
      token,
    });

    return NextResponse.json({
      ok: true,
      ...result,
    });
  } catch (err: any) {
    console.error("commit-generated error:", err);
    return NextResponse.json(
      { ok: false, error: err?.message || "Unknown error" },
      { status: 500 }
    );
  }
}
