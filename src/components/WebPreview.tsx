// File: src/components/WebPreview.tsx

"use client";

import { useMemo, useState } from "react";
import ForgingAnimation from "./ForgingAnimation";
import type { PreviewStatus } from "@/lib/builder/types";

type WebPreviewProps = {
  status: PreviewStatus;
  previewUrl: string | null;
  onForgingDone: () => void;
  onIframeLoaded: () => void;
};

export default function WebPreview({ status, previewUrl, onForgingDone, onIframeLoaded }: WebPreviewProps) {
  const [hasShownDone, setHasShownDone] = useState(false);

  const src = useMemo(() => {
    if (!previewUrl) return null;
    return previewUrl;
  }, [previewUrl]);

  // When we enter forging, allow the animation to mark done again
  useMemo(() => {
    if (status === "forging") setHasShownDone(false);
    return null;
  }, [status]);

  return (
    <div className="h-full w-full rounded-3xl border border-white/10 bg-black/20 overflow-hidden relative">
      {status === "forging" ? (
        <div className="absolute inset-0">
          <ForgingAnimation
            onDone={() => {
              if (hasShownDone) return;
              setHasShownDone(true);
              onForgingDone();
            }}
          />
        </div>
      ) : null}

      <div className="absolute inset-0">
        {src ? (
          <iframe
            src={src}
            className="h-full w-full"
            onLoad={() => onIframeLoaded()}
            title="Preview"
          />
        ) : (
          <div className="h-full w-full flex items-center justify-center">
            <div className="text-sm text-slate-400">Preview will appear here after forging.</div>
          </div>
        )}
      </div>
    </div>
  );
}
