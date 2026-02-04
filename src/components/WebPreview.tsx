// File: src/components/WebPreview.tsx
"use client";

import { useEffect } from "react";
import type { PreviewStatus } from "@/lib/builder/types";

type WebPreviewProps = {
  status: PreviewStatus;
  previewUrl: string | null;
  onForgingDone: () => void;
  onIframeLoaded: () => void;
};

export default function WebPreview({
  status,
  previewUrl,
  onForgingDone,
  onIframeLoaded,
}: WebPreviewProps) {
  useEffect(() => {
    if (status === "forging") {
      // backend already triggered build
      onForgingDone();
    }
  }, [status, onForgingDone]);

  if (!previewUrl) {
    return (
      <div className="flex h-full items-center justify-center rounded-2xl border border-slate-800 bg-black/30 text-sm text-slate-400">
        No preview yet
      </div>
    );
  }

  return (
    <div className="h-full w-full overflow-hidden rounded-2xl border border-slate-800 bg-black">
      <iframe
        src={previewUrl}
        className="h-full w-full"
        onLoad={onIframeLoaded}
        allow="clipboard-write; fullscreen"
      />
    </div>
  );
}
