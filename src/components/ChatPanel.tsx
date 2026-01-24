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
    const text = input.trim();
    if (!text || sending) return;

    setSending(true);
    try {
      await onSendMessage(text);
      setInput("");
      inputRef.current?.focus();
    } finally {
      setSending(false);
    }
  }

  async function handleForge() {
    if (!canForge || status === "forging") return;
    await onForge();
  }

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-slate-800 px-4 py-3">
        <div>
          <div className="text-sm font-semibold text-slate-100">AppForger Builder</div>
          <div className="mt-0.5 text-[11px] text-slate-400">
            {appId ? (
              <>
                Active appId: <span className="text-slate-200">{appId}</span>
              </>
            ) : (
              "No app selected yet"
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/"
            className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-2 text-xs text-slate-200 hover:bg-white/[0.08]"
          >
            Home
          </Link>

          <button
            onClick={handleForge}
            disabled={!canForge || status === "forging"}
            className="rounded-full bg-emerald-300 px-4 py-2 text-xs font-semibold text-black disabled:opacity-40"
          >
            {status === "forging" ? "Forging..." : "Forge Preview"}
          </button>
        </div>
      </div>

      {/* My Projects (local storage) */}
      <div className="border-b border-slate-800 px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="text-xs font-semibold text-slate-200">My Projects (this browser)</div>
          <div className="text-[11px] text-slate-400">{projects.length ? `${projects.length}` : "0"}</div>
        </div>

        {projects.length === 0 ? (
          <div className="mt-2 text-[11px] text-slate-500">
            Forge a spec to “save” it here automatically (no login yet).
          </div>
        ) : (
          <div className="mt-2 space-y-2">
            {projects.slice(0, 6).map((p) => {
              const active = appId === p.appId;
              return (
                <div
                  key={p.appId}
                  className={[
                    "flex items-center justify-between gap-2 rounded-2xl border px-3 py-2",
                    active
                      ? "border-emerald-400/20 bg-emerald-500/10"
                      : "border-white/10 bg-white/[0.03] hover:bg-white/[0.06]",
                  ].join(" ")}
                >
                  <button
                    type="button"
                    onClick={() => onSelectProject(p.appId)}
                    className="min-w-0 flex-1 text-left"
                    title={p.appId}
                  >
                    <div className="truncate text-xs font-semibold text-slate-100">{p.appName}</div>
                    <div className="truncate text-[11px] text-slate-400">/{p.appId}</div>
                  </button>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onCopyProjectLink(p.appId)}
                      className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[11px] text-slate-200/90 hover:bg-white/[0.08]"
                      title="Copy preview link"
                    >
                      Copy
                    </button>

                    <button
                      type="button"
                      onClick={() => onRemoveProject(p.appId)}
                      className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[11px] text-slate-200/70 hover:bg-white/[0.08]"
                      title="Remove from this list"
                    >
                      ✕
                    </button>
                  </div>
                </div>
              );
            })}
            {projects.length > 6 ? (
              <div className="text-[11px] text-slate-500">
                Showing 6 of {projects.length}. (We can add “View all” later.)
              </div>
            ) : null}
          </div>
        )}
      </div>

      <div className="flex-1 overflow-auto p-4">
        <MessageList messages={messages} />
      </div>

      <div className="border-t border-slate-800 p-4">
        <div className="flex gap-2">
          <input
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleSend();
            }}
            placeholder='Try: "Build me a simple web dashboard for invoices"'
            className="flex-1 rounded-full border border-slate-700 bg-slate-900 px-4 py-2 text-sm text-slate-100 placeholder:text-slate-400 outline-none"
          />
          <button
            onClick={handleSend}
            disabled={sending || !input.trim()}
            className="rounded-full bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-900 disabled:opacity-40"
          >
            Send
          </button>
        </div>

        <div className="mt-2 text-xs text-slate-400">
          Status:{" "}
          <span className="text-slate-200">
            {status === "idle" ? "Idle" : status === "forging" ? "Forging preview" : "Preview ready"}
          </span>
        </div>
      </div>
    </div>
  );
}
