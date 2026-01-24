"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import MessageList, { ChatMessage } from "./MessageList";
import type { PreviewStatus, SavedProject } from "@/lib/builder/types";

type ChatPanelProps = {
  status: PreviewStatus;
  messages: ChatMessage[];
  onSendMessage: (text: string) => Promise<void> | void;
  onForge: () => Promise<void> | void;

  // local “My Projects”
  appId: string | null;
  projects: SavedProject[];
  onSelectProject: (appId: string) => void;
  onRemoveProject: (appId: string) => void;
  onCopyProjectLink: (appId: string) => void;
};

export default function ChatPanel({
  status,
  messages,
  onSendMessage,
  onForge,
  appId,
  projects,
  onSelectProject,
  onRemoveProject,
  onCopyProjectLink,
}: ChatPanelProps) {
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const canForge = useMemo(() => messages.some((m) => m.role === "assistant"), [messages]);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  async function handleSend() {
    const trimmed = input.trim();
    if (!trimmed || sending) return;

    setSending(true);
    setInput("");

    try {
      await onSendMessage(trimmed);
    } finally {
      setSending(false);
      queueMicrotask(() => inputRef.current?.focus());
    }
  }

  return (
    <div className="h-full flex flex-col">
      <header className="p-4 border-b border-slate-800 flex items-center justify-between">
        <div>
          <div className="text-xs tracking-widest text-emerald-300/80">APPFORGER</div>
          <div className="text-sm font-semibold">Builder</div>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/account"
            className="rounded-full border border-white/15 bg-white/[0.06] px-3 py-1.5 text-xs text-white/85 hover:bg-white/[0.12]"
          >
            Account
          </Link>

          <button
            type="button"
            onClick={() => void onForge()}
            disabled={!canForge || status === "forging"}
            className="rounded-full bg-emerald-300 px-3 py-1.5 text-xs font-semibold text-black disabled:opacity-50"
          >
            {status === "forging" ? "Forging..." : "Forge Preview"}
          </button>
        </div>
      </header>

      <div className="flex-1 overflow-hidden">
        <MessageList messages={messages} />
      </div>

      <div className="border-t border-slate-800 p-4 space-y-3">
        {projects.length ? (
          <div className="rounded-2xl border border-white/10 bg-black/20 p-3">
            <div className="text-xs text-slate-300/80 mb-2">My Projects</div>
            <div className="space-y-2 max-h-40 overflow-auto pr-1">
              {projects.map((p) => (
                <div
                  key={p.appId}
                  className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2"
                >
                  <button
                    type="button"
                    onClick={() => onSelectProject(p.appId)}
                    className="text-left flex-1 min-w-0"
                    title={p.appId}
                  >
                    <div className="text-xs text-slate-100 truncate">
                      {p.appName || "Untitled App"} {appId === p.appId ? "•" : ""}
                    </div>
                    <div className="text-[11px] text-slate-400 truncate">{p.appId}</div>
                  </button>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onCopyProjectLink(p.appId)}
                      className="rounded-lg border border-white/10 bg-white/[0.03] px-2 py-1 text-[11px] text-slate-200 hover:bg-white/[0.06]"
                    >
                      Copy
                    </button>
                    <button
                      type="button"
                      onClick={() => onRemoveProject(p.appId)}
                      className="rounded-lg border border-white/10 bg-white/[0.03] px-2 py-1 text-[11px] text-slate-200 hover:bg-white/[0.06]"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : null}

        <div className="flex gap-2">
          <input
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") void handleSend();
            }}
            placeholder="Describe an app idea…"
            className="flex-1 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-slate-100 placeholder:text-slate-500 outline-none"
          />
          <button
            type="button"
            onClick={() => void handleSend()}
            disabled={sending}
            className="rounded-2xl bg-emerald-300 px-4 py-3 text-sm font-semibold text-black disabled:opacity-50"
          >
            {sending ? "Sending..." : "Send"}
          </button>
        </div>
      </div>
    </div>
  );
}
