// File: src/app/api/app-builder/run/route.ts

import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { supabaseServer } from "@/lib/supabase/server";

function makeId() {
  return Math.random().toString(36).slice(2, 10);
}

function normalize(s: string) {
  return (s || "").toLowerCase().trim();
}

type AppSpec = {
  appName: string;
  shortDescription: string;
  mainFeatures: string[];
  sampleScreens: string[];
  domain?: string;
};

function uniqueStrings(items: string[]) {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const it of items) {
    const v = (it || "").trim();
    if (!v) continue;
    const key = v.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(v);
  }
  return out;
}

function pickTemplate(messageRaw: string): AppSpec {
  const message = normalize(messageRaw);
  const hasAny = (words: string[]) => words.some((w) => message.includes(w));

  const templates: Array<{ match: () => boolean; spec: () => AppSpec }> = [
    {
      match: () => hasAny(["todo", "to-do", "task", "tasks", "checklist"]),
      spec: () => ({
        appName: "Todo Tracker",
        domain: "productivity",
        shortDescription: `Generated from: "${messageRaw}"`,
        mainFeatures: uniqueStrings([
          "Task list with status (todo / in progress / done)",
          "Add, edit, complete, and delete tasks",
          "Filters (all / active / completed)",
          "Due dates + priority (coming next)",
          "Auth (coming next)",
        ]),
        sampleScreens: ["Dashboard", "Tasks", "Completed", "Settings"],
      }),
    },
    {
      match: () => hasAny(["calorie", "nutrition", "food", "macros", "diet"]),
      spec: () => ({
        appName: "Calorie Tracker",
        domain: "health",
        shortDescription: `Generated from: "${messageRaw}"`,
        mainFeatures: uniqueStrings([
          "Log meals and calories",
          "Daily dashboard with totals + streak",
          "Weekly summary table",
          "Goals & progress tracking",
          "Auth (coming next)",
        ]),
        sampleScreens: ["Dashboard", "Entries", "Goals", "Settings"],
      }),
    },
    {
      match: () => hasAny(["invoice", "invoicing", "billing", "payments", "quote", "estimates"]),
      spec: () => ({
        appName: "Invoice Manager",
        // ✅ IMPORTANT: specific domain so preview becomes invoice-specific
        domain: "invoicing",
        shortDescription: `Generated from: "${messageRaw}"`,
        mainFeatures: uniqueStrings([
          "Create and send invoices",
          "Customer list + invoice history",
          "Invoice statuses (draft/sent/paid/overdue)",
          "PDF export (coming next)",
          "Auth (coming next)",
        ]),
        sampleScreens: ["Dashboard", "Invoices", "Customers", "Settings"],
      }),
    },
    {
      match: () => hasAny(["crm", "leads", "pipeline", "contacts", "sales"]),
      spec: () => ({
        appName: "Simple CRM",
        // ✅ IMPORTANT: specific domain
        domain: "crm",
        shortDescription: `Generated from: "${messageRaw}"`,
        mainFeatures: uniqueStrings([
          "Contacts & companies",
          "Lead pipeline board",
          "Notes + activity timeline",
          "Search and filters",
          "Auth (coming next)",
        ]),
        sampleScreens: ["Dashboard", "Pipeline", "Contacts", "Settings"],
      }),
    },
    {
      match: () => hasAny(["budget", "expense", "expenses", "finance", "money", "spending"]),
      spec: () => ({
        appName: "Budget Tracker",
        domain: "finance",
        shortDescription: `Generated from: "${messageRaw}"`,
        mainFeatures: uniqueStrings([
          "Track expenses by category",
          "Monthly budget overview",
          "Spending insights (mock charts coming next)",
          "Recurring expenses (coming next)",
          "Auth (coming next)",
        ]),
        sampleScreens: ["Dashboard", "Transactions", "Categories", "Settings"],
      }),
    },
    {
      match: () => hasAny(["habit", "habits", "routine", "streak"]),
      spec: () => ({
        appName: "Habit Builder",
        domain: "health",
        shortDescription: `Generated from: "${messageRaw}"`,
        mainFeatures: uniqueStrings([
          "Create habits with schedules",
          "Daily check-in + streaks",
          "Weekly progress summary",
          "Reminders (coming next)",
          "Auth (coming next)",
        ]),
        sampleScreens: ["Dashboard", "Habits", "History", "Settings"],
      }),
    },
  ];

  const matched = templates.find((t) => t.match());
  if (matched) return matched.spec();

  const raw =
    messageRaw
      ?.trim()
      ?.slice(0, 48)
      ?.replace(/["']/g, "")
      ?.replace(/\s+/g, " ")
      ?.trim() || "Generated Web App";

  const niceName = raw.length < 6 ? "Generated Web App" : raw[0].toUpperCase() + raw.slice(1);

  return {
    appName: niceName,
    domain: "unknown",
    shortDescription: `Generated from: "${messageRaw}"`,
    mainFeatures: uniqueStrings([
      "Dashboard page",
      "Database integration",
      "Entries / records screen",
      "Settings page",
      "Auth (coming next)",
    ]),
    sampleScreens: ["Dashboard", "Entries", "Settings"],
  };
}

async function requireActiveSubscription(userId: string) {
  const admin = supabaseAdmin();
  const { data, error } = await admin
    .from("profiles")
    .select("stripe_status")
    .eq("id", userId)
    .maybeSingle();

  if (error) throw error;

  const status = (data as any)?.stripe_status as string | null;
  const active = status === "active" || status === "trialing";
  return { active, status: status ?? "none" };
}

export async function POST(req: Request) {
  try {
    // ✅ require logged-in user
    const supabase = await supabaseServer();
    const {
      data: { user },
      error: userErr,
    } = await supabase.auth.getUser();

    if (userErr) return NextResponse.json({ ok: false, error: userErr.message }, { status: 401 });
    if (!user) return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });

    // ✅ require active subscription
    const sub = await requireActiveSubscription(user.id);
    if (!sub.active) {
      return NextResponse.json(
        { ok: false, error: "Subscription required", status: sub.status },
        { status: 402 }
      );
    }

    const body = await req.json().catch(() => ({} as any));
    const appId = body?.appId as string | undefined;
    const message = (body?.message as string | undefined) ?? "";

    const id = appId ?? `app_${makeId()}`;
    const spec = pickTemplate(message);

    const admin = supabaseAdmin();

    const { error } = await admin.from("apps").upsert(
      {
        id,
        spec,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "id" }
    );

    if (error) {
      console.error("Supabase upsert error:", error);
      return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
    }

    return NextResponse.json({ ok: true, data: { appId: id, spec } });
  } catch (err: any) {
    console.error("RUN route crashed:", err);
    return NextResponse.json({ ok: false, error: err?.message ?? "Unknown error" }, { status: 500 });
  }
}
