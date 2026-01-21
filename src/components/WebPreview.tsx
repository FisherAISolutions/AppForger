// File: src/components/WebPreview.tsx

"use client";

import { useMemo, useState } from "react";
import ForgingAnimation from "./ForgingAnimation";
import type { PreviewStatus } from "@/app/builder/page";

type WebPreviewProps = {
  status: PreviewStatus;
  previewUrl: string | null;
  onForgingDone?: () => void;
  onIframeLoaded?: () => void;
};

export default function WebPreview({ status, previewUrl, onForgingDone, onIframeLoaded }: WebPreviewProps) {
  const [loaded, setLoaded] = useState(false);
  const [copied, setCopied] = useState(false);

  const resolvedUrl = useMemo(() => {
    if (!previewUrl) return null;
    return previewUrl;
  }, [previewUrl]);

  const absoluteUrl = useMemo(() => {
    if (!resolvedUrl) return null;
    if (typeof window === "undefined") return resolvedUrl;
    try {
      return new URL(resolvedUrl, window.location.origin).href;
    } catch {
      return resolvedUrl;
    }
  }, [resolvedUrl]);

  const showForge = status === "forging";
  const showReady = status === "ready";
  const hasUrl = !!resolvedUrl;

  async function handleCopyLink() {
    if (!absoluteUrl) return;
    try {
      await navigator.clipboard.writeText(absoluteUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 1200);
    } catch {
      // ignore
    }
  }

  return (
    <div className="relative h-full w-full rounded-3xl border border-slate-700 bg-black overflow-hidden">
      {/* Keep iframe mounted so it can load while forging */}
      {hasUrl && (
        <iframe
          key={resolvedUrl ?? "no-url"}
          src={resolvedUrl ?? undefined}
          className={[
            "absolute inset-0 h-full w-full border-none transition-opacity duration-300",
            // While forging, keep hidden but loading
            showForge && !showReady ? "opacity-0" : "opacity-100",
          ].join(" ")}
          allow="clipboard-write; clipboard-read"
          onLoad={() => {
            if (!loaded) setLoaded(true);
            onIframeLoaded?.();
          }}
        />
      )}

      {/* Forge overlay stays up while forging */}
      {showForge && (
        <div className="absolute inset-0 z-10">
          <ForgingAnimation
            durationMs={3200}
            onDone={() => {
              onForgingDone?.();
            }}
          />
        </div>
      )}

      {/* Empty state */}
      {status === "idle" && !hasUrl && (
        <div className="flex h-full w-full items-center justify-center text-xs text-slate-400">
          Preview will appear here after forging
        </div>
      )}

      {/* Top-right controls when ready */}
      {showReady && resolvedUrl && (
        <div className="absolute top-3 right-3 z-20 flex items-center gap-2">
          <button
            type="button"
            onClick={handleCopyLink}
            className="rounded-full border border-white/15 bg-white/[0.06] px-3 py-1.5 text-xs text-white/85 hover:bg-white/[0.12]"
            title={absoluteUrl ?? resolvedUrl}
          >
            {copied ? "Copied ✅" : "Copy Link"}
          </button>

          <a
            href={resolvedUrl}
            target="_blank"
            rel="noreferrer"
            className="rounded-full border border-white/15 bg-white/[0.06] px-3 py-1.5 text-xs text-white/85 hover:bg-white/[0.12]"
          >
            Open
          </a>
        </div>
      )}
    </div>
  );
}
