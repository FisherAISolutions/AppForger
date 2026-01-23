// File: src/app/builder/page.tsx

"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import ChatPanel from "../../components/ChatPanel";
import WebPreview from "../../components/WebPreview";
import type { ChatMessage } from "../../components/MessageList";

export type PreviewStatus = "idle" | "forging" | "ready";

export type AppSpec = {
  appName: string;
  shortDescription: string;
  mainFeatures: string[];
};

export type SavedProject = {
  appId: string;
  appName: string;
  savedAt: string; // ISO
};

const STORAGE_KEY = "appforger:projects";

function safeParseProjects(raw: string | null): SavedProject[] {
  if (!raw) return [];
  try {
    const v = JSON.parse(raw);
    if (!Array.isArray(v)) return [];
    return v
      .map((x: any) => ({
        appId: typeof x?.appId === "string" ? x.appId : "",
        appName: typeof x?.appName === "string" ? x.appName : "Untitled App",
        savedAt: typeof x?.savedAt === "string" ? x.savedAt : new Date().toISOString(),
      }))
      .filter((p: SavedProject) => !!p.appId);
  } catch {
    return [];
  }
}

function upsertProject(list: SavedProject[], next: SavedProject): SavedProject[] {
  const existingIdx = list.findIndex((p) => p.appId === next.appId);
  const merged = existingIdx >= 0 ? [next, ...list.filter((p) => p.appId !== next.appId)] : [next, ...list];
  return merged.slice(0, 25);
}

export default function BuilderPage() {
  const sp = useSearchParams();

  const [status, setStatus] = useState<PreviewStatus>("idle");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [appId, setAppId] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  // local “My Projects”
  const [projects, setProjects] = useState<SavedProject[]>([]);

  // gating flags
  const [forgeDone, setForgeDone] = useState(false);
  const [iframeLoaded, setIframeLoaded] = useState(false);

  // auto-prompt gate (so it runs exactly once per page load)
  const [autoPromptRan, setAutoPromptRan] = useState(false);

  const canFlipReady = useMemo(() => forgeDone && iframeLoaded, [forgeDone, iframeLoaded]);

  useEffect(() => {
    const list = safeParseProjects(typeof window !== "undefined" ? window.localStorage.getItem(STORAGE_KEY) : null);
    setProjects(list);
  }, []);

  function persistProjects(next: SavedProject[]) {
    setProjects(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  }

  function rememberProject(next: SavedProject) {
    const updated = upsertProject(projects, next);
    persistProjects(updated);
  }

  function removeProject(id: string) {
    const updated = projects.filter((p) => p.appId !== id);
    persistProjects(updated);
    if (appId === id) {
      setAppId(null);
      setPreviewUrl(null);
      setStatus("idle");
      setForgeDone(false);
      setIframeLoaded(false);
    }
  }

  if (status === "forging" && canFlipReady) {
    queueMicrotask(() => {
      setStatus("ready");
      setMessages((prev) => [...prev, { role: "assistant", content: "🔥 Preview ready on the right." }]);
    });
  }

  async function sendIdeaToBackend(userMessage: string) {
    setStatus("idle");
    setPreviewUrl(null);
    setForgeDone(false);
    setIframeLoaded(false);

    setMessages((prev) => [...prev, { role: "user", content: userMessage }]);

    const res = await fetch("/api/app-builder/run", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ appId, message: userMessage }),
    });

    const json = await res.json();

    if (!json.ok) {
      const extra =
        json?.status === "none" || json?.status
          ? ` (${String(json.status)})`
          : "";
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: `⚠️ Failed to generate app spec.${extra}` },
      ]);
      return;
    }

    const spec: AppSpec | undefined = json.data?.spec;
    const newAppId: string | undefined = json.data?.appId;

    if (newAppId) setAppId(newAppId);

    if (spec && newAppId) {
      rememberProject({
        appId: newAppId,
        appName: spec.appName || "Untitled App",
        savedAt: new Date().toISOString(),
      });

      const reply = `
✨ **${spec.appName}**

${spec.shortDescription || "A generated web app."}

**Main features**
${(spec.mainFeatures || []).map((f) => `• ${f}`).join("\n")}
      `.trim();

      setMessages((prev) => [...prev, { role: "assistant", content: reply }]);
    }
  }

  // ✅ Auto-run prompt passed from Home: /builder?prompt=...
  useEffect(() => {
    if (autoPromptRan) return;

    const p = sp?.get("prompt") || "";
    const trimmed = p.trim();
    if (!trimmed) return;

    setAutoPromptRan(true);
    // fire and forget
    void sendIdeaToBackend(trimmed);
  }, [sp, autoPromptRan]);

  async function handleForge() {
    if (!appId) {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "⚠️ Send a message first (generate spec) before forging a preview." },
      ]);
      return;
    }

    setStatus("forging");
    setForgeDone(false);
    setIframeLoaded(false);

    const res = await fetch("/api/app-builder/build-preview", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ appId, platform: "web" }),
    });

    const json = await res.json();

    if (json.ok && json.previewUrl) {
      setPreviewUrl(json.previewUrl);
    } else {
      setStatus("idle");
      const extra =
        json?.status === "none" || json?.status
          ? ` (${String(json.status)})`
          : "";
      setMessages((prev) => [...prev, { role: "assistant", content: `⚠️ Preview build failed.${extra}` }]);
    }
  }

  function handleSelectProject(id: string) {
    setAppId(id);

    const url = `/preview/${encodeURIComponent(id)}`;
    setPreviewUrl(url);
    setStatus("ready");
    setForgeDone(true);
    setIframeLoaded(false);

    setMessages((prev) => [
      ...prev,
      { role: "assistant", content: `📌 Loaded saved project: **${id}** (preview ready)` },
    ]);
  }

  function handleCopyProjectLink(id: string) {
    const rel = `/preview/${encodeURIComponent(id)}`;
    const abs = typeof window !== "undefined" ? new URL(rel, window.location.origin).href : rel;

    navigator.clipboard
      .writeText(abs)
      .then(() => {
        setMessages((prev) => [...prev, { role: "assistant", content: "🔗 Link copied to clipboard." }]);
      })
      .catch(() => {
        setMessages((prev) => [
          ...prev,
          { role: "assistant", content: "⚠️ Couldn’t copy link. (Browser blocked clipboard)" },
        ]);
      });
  }

  return (
    <main className="h-screen w-full grid grid-cols-1 md:grid-cols-5 bg-slate-950 text-slate-50 overflow-hidden">
      <section className="col-span-5 md:col-span-2 flex flex-col border-r border-slate-800">
        <ChatPanel
          status={status}
          messages={messages}
          onSendMessage={sendIdeaToBackend}
          onForge={handleForge}
          appId={appId}
          projects={projects}
          onSelectProject={handleSelectProject}
          onRemoveProject={removeProject}
          onCopyProjectLink={handleCopyProjectLink}
        />
      </section>

      <section className="col-span-5 md:col-span-3 flex flex-col p-4">
        <WebPreview
          status={status}
          previewUrl={previewUrl}
          onForgingDone={() => setForgeDone(true)}
          onIframeLoaded={() => setIframeLoaded(true)}
        />
      </section>
    </main>
  );
}
