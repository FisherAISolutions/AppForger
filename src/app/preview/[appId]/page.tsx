// File: src/app/preview/[appId]/page.tsx

import Link from "next/link";
import { supabaseAdmin } from "@/lib/supabase/admin";

type Params = Promise<{ appId: string }>;

function safeText(v: unknown, fallback = ""): string {
  return typeof v === "string" && v.trim() ? v.trim() : fallback;
}

export default async function PreviewPage({ params }: { params: Params }) {
  const { appId } = await params;
  const id = safeText(appId, "");

  const admin = supabaseAdmin();

  const { data, error } = await admin
    .from("app_previews")
    .select("preview_url, updated_at")
    .eq("app_id", id)
    .maybeSingle();

  const previewUrl = data?.preview_url ?? null;

  return (
    <main className="min-h-screen bg-slate-950 text-slate-50">
      <div className="mx-auto max-w-6xl px-4 py-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="text-xs text-slate-400">App Preview</div>
            <h1 className="text-xl font-semibold">Preview: {id}</h1>
            <div className="mt-1 text-xs text-slate-400">
              {data?.updated_at ? `Last updated: ${new Date(data.updated_at).toLocaleString()}` : "No deployment found yet."}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/builder"
              className="rounded-full border border-white/15 bg-white/[0.06] px-3 py-1.5 text-xs text-white/85 hover:bg-white/[0.12]"
              prefetch={false}
            >
              Back to Builder
            </Link>

            {previewUrl ? (
              <a
                href={previewUrl}
                target="_blank"
                rel="noreferrer"
                className="rounded-full border border-white/15 bg-white/[0.06] px-3 py-1.5 text-xs text-white/85 hover:bg-white/[0.12]"
              >
                Open in new tab
              </a>
            ) : null}
          </div>
        </div>

        <div className="mt-5 rounded-3xl border border-white/10 bg-black overflow-hidden">
          {!previewUrl ? (
            <div className="p-6">
              <div className="text-sm font-medium text-slate-100">No preview URL yet</div>

              <p className="mt-2 text-sm text-slate-300/80">
                This link expects your Step 2 pipeline to deploy the generated repo to Vercel and then save the preview URL for this appId.
              </p>

              <div className="mt-4 rounded-2xl border border-white/10 bg-white/[0.04] p-4">
                <div className="text-xs text-slate-300/80">Debug</div>
                {error ? (
                  <div className="mt-2 text-xs text-red-300">
                    Supabase error: {error.message}
                  </div>
                ) : (
                  <div className="mt-2 text-xs text-slate-300/80">
                    Missing row in <code className="text-slate-100">app_previews</code> for{" "}
                    <code className="text-slate-100">{id}</code>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <iframe
              src={previewUrl}
              className="h-[82vh] w-full border-none"
              allow="clipboard-write; clipboard-read"
            />
          )}
        </div>
      </div>
    </main>
  );
}
