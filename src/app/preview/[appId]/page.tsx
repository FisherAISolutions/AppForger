// File: src/app/preview/[appId]/page.tsx

import React from "react";
import Link from "next/link";
import { supabaseServer } from "@/lib/supabase/server";
import { derivePreviewCopy } from "@/lib/preview/derivePreviewCopy";

type PreviewParams = Promise<{ appId: string }>;
type PreviewSearchParams = Promise<Record<string, string | string[] | undefined>>;

function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

function safeString(v: unknown, fallback = ""): string {
  return typeof v === "string" && v.trim() ? v : fallback;
}

function safeStringArray(v: unknown): string[] {
  if (Array.isArray(v)) return v.filter((x) => typeof x === "string") as string[];
  return [];
}

function pickFirstString(obj: any, keys: string[], fallback: string) {
  for (const k of keys) {
    const v = obj?.[k];
    if (typeof v === "string" && v.trim()) return v.trim();
  }
  return fallback;
}

function formatDay(date: Date) {
  return date.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" });
}

function formatTime(date: Date) {
  return date.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
}

function seededNumber(seed: string, min: number, max: number) {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  const t = (h >>> 0) / 4294967295;
  return Math.round(min + t * (max - min));
}

function seededFloat(seed: string, min: number, max: number, decimals = 1) {
  let h = 146959810;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 1099511629);
  }
  const t = ((h >>> 0) % 100000) / 100000;
  const v = min + t * (max - min);
  return Number(v.toFixed(decimals));
}

function formatCurrency(n: number) {
  try {
    return n.toLocaleString(undefined, { style: "currency", currency: "USD", maximumFractionDigits: 0 });
  } catch {
    return `$${Math.round(n).toLocaleString()}`;
  }
}

type NavTab = "dashboard" | "entries" | "settings";

function TabLink({
  appId,
  tab,
  active,
  label,
  icon,
}: {
  appId: string;
  tab: NavTab;
  active: boolean;
  label: string;
  icon: React.ReactNode;
}) {
  return (
    <Link
      href={`/preview/${appId}?tab=${tab}`}
      className={cn(
        "group flex items-center gap-3 rounded-2xl px-3 py-2 text-sm transition",
        active
          ? "bg-emerald-500/10 text-emerald-200 ring-1 ring-emerald-400/20"
          : "text-slate-200/80 hover:bg-white/[0.06] hover:text-slate-100"
      )}
      prefetch={false}
    >
      <span
        className={cn(
          "flex h-9 w-9 items-center justify-center rounded-xl border transition",
          active
            ? "border-emerald-400/20 bg-emerald-500/10"
            : "border-white/10 bg-white/[0.03] group-hover:bg-white/[0.06]"
        )}
      >
        {icon}
      </span>
      <span className="leading-none">
        <div className="font-medium">{label}</div>
        <div className={cn("mt-0.5 text-[11px]", active ? "text-emerald-200/70" : "text-slate-400")}>
          {tab === "dashboard" ? "Overview & KPIs" : tab === "entries" ? "Manage records" : "Preferences"}
        </div>
      </span>
    </Link>
  );
}

function StatCard({ label, value, hint }: { label: string; value: string; hint: string }) {
  return (
    <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-5">
      <div className="text-xs tracking-widest text-emerald-300/80">{label.toUpperCase()}</div>
      <div className="mt-2 text-2xl font-semibold text-slate-100">{value}</div>
      <div className="mt-2 text-xs text-slate-400">{hint}</div>
    </div>
  );
}

function Pill({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-[11px] text-slate-200/80">
      {children}
    </span>
  );
}

function SectionTitle({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="mb-4">
      <h2 className="text-lg font-semibold text-slate-100">{title}</h2>
      {subtitle ? <p className="mt-1 text-sm text-slate-300/80">{subtitle}</p> : null}
    </div>
  );
}

function DashboardView({
  appId,
  appName,
  description,
  features,
  spec,
}: {
  appId: string;
  appName: string;
  description: string;
  features: string[];
  spec: any;
}) {
  const today = new Date();
  const copy = derivePreviewCopy(spec);

  // Base seeded values
  const total = seededNumber(appId + ":entries", 18, 220);
  const streak = seededNumber(appId + ":streak", 2, 21);

  // Domain-specific numeric seeds
  const a = seededNumber(appId + ":metricA", 12, 140); // counts
  const b = seededNumber(appId + ":metricB", 4, 90); // counts
  const cMoney = seededNumber(appId + ":money", 1200, 65000); // dollars
  const pct = seededNumber(appId + ":pct", 32, 92); // percent

  // Build KPI values based on copy.kpis format
  const kpiValues = copy.kpis.map((k, idx) => {
    if (k.format === "currency") {
      const v = idx === 0 ? cMoney : seededNumber(appId + ":money:" + idx, 800, 52000);
      return formatCurrency(v);
    }
    if (k.format === "percent") {
      const v = idx === 0 ? pct : seededNumber(appId + ":pct:" + idx, 18, 98);
      return `${v}%`;
    }
    if (k.format === "text") {
      return "Healthy";
    }
    // number
    const v = idx === 0 ? total : idx === 1 ? streak : a;
    return String(v);
  });

  // Weekly rows: date + 3 numeric metrics
  const rows = Array.from({ length: 7 }).map((_, i) => {
    const d = new Date(today);
    d.setDate(today.getDate() - i);

    const m1 = seededNumber(appId + ":row:m1:" + i, 6, 120);
    const m2 = seededNumber(appId + ":row:m2:" + i, 3, 95);

    // last metric can be money for some domains
    const isMoneyLast =
      copy.domain === "crm" || copy.domain === "invoicing" || copy.domain === "finance" || copy.domain === "business";
    const m3 = isMoneyLast
      ? seededNumber(appId + ":row:money:" + i, 500, 15000)
      : seededNumber(appId + ":row:m3:" + i, 10, 220);

    return { date: d, m1, m2, m3, isMoneyLast };
  });

  // Goal/progress block (kept, but labels become domain-agnostic)
  const goal = seededFloat(appId + ":goal", 50, 100, 0);
  const current = seededFloat(appId + ":current", 20, 110, 0);
  const progress = Math.min(100, Math.max(0, Math.round((current / Math.max(1, goal)) * 100)));

  const progressLabel =
    copy.domain === "health"
      ? "daily goal"
      : copy.domain === "invoicing"
      ? "collection target"
      : copy.domain === "crm"
      ? "pipeline target"
      : copy.domain === "finance"
      ? "budget target"
      : "weekly target";

  return (
    <div className="space-y-8">
      <div className="rounded-3xl border border-white/10 bg-gradient-to-br from-emerald-500/10 via-white/[0.03] to-white/[0.02] p-6">
        <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
          <div>
            <div className="text-xs tracking-widest text-emerald-300/80">GENERATED APP PREVIEW</div>
            <h1 className="mt-2 text-2xl font-semibold text-slate-100">{appName}</h1>
            <p className="mt-2 max-w-2xl text-sm text-slate-300/80">{description}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Pill>App ID: {appId}</Pill>
              <Pill>Spec-driven labels</Pill>
              <Pill>Server-rendered</Pill>
            </div>
          </div>
          <div className="mt-2 flex items-center gap-2 md:mt-0">
            <Link
              href="/builder"
              className="rounded-full border border-white/15 bg-white/[0.06] px-4 py-2 text-xs text-white/85 hover:bg-white/[0.12]"
              prefetch={false}
            >
              Back to Builder
            </Link>
            <a
              href={`/preview/${appId}?tab=settings`}
              className="rounded-full border border-emerald-400/20 bg-emerald-500/10 px-4 py-2 text-xs text-emerald-100 hover:bg-emerald-500/15"
            >
              Configure
            </a>
          </div>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <StatCard label={copy.kpis[0]?.label ?? "Metric"} value={kpiValues[0] ?? String(total)} hint={copy.kpis[0]?.hint ?? ""} />
        <StatCard label={copy.kpis[1]?.label ?? "Metric"} value={kpiValues[1] ?? String(streak)} hint={copy.kpis[1]?.hint ?? ""} />
        <StatCard label={copy.kpis[2]?.label ?? "Metric"} value={kpiValues[2] ?? `${pct}%`} hint={copy.kpis[2]?.hint ?? ""} />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2 rounded-3xl border border-white/10 bg-white/[0.03] p-6">
          <SectionTitle title={copy.weekly.title} subtitle={copy.weekly.subtitle} />
          <div className="rounded-2xl border border-white/10 overflow-hidden">
            <div className="grid grid-cols-12 bg-black/30 px-4 py-3 text-[11px] tracking-widest text-slate-400">
              <div className="col-span-4">{copy.weekly.columns[0]}</div>
              <div className="col-span-3">{copy.weekly.columns[1]}</div>
              <div className="col-span-3">{copy.weekly.columns[2]}</div>
              <div className="col-span-2 text-right">{copy.weekly.columns[3]}</div>
            </div>
            <div className="divide-y divide-white/10">
              {rows.map((r, idx) => (
                <div key={idx} className="grid grid-cols-12 px-4 py-3 text-sm">
                  <div className="col-span-4 text-slate-200/90">
                    <div className="font-medium">{formatDay(r.date)}</div>
                    <div className="text-[11px] text-slate-400">Logged at {formatTime(r.date)}</div>
                  </div>

                  <div className="col-span-3 text-slate-200/90">
                    {r.m1.toLocaleString()}
                    {copy.weekly.units?.[0] ? ` ${copy.weekly.units[0]}` : ""}
                  </div>

                  <div className="col-span-3 text-slate-200/90">
                    {r.m2.toLocaleString()}
                    {copy.weekly.units?.[1] ? ` ${copy.weekly.units[1]}` : ""}
                  </div>

                  <div className="col-span-2 text-right text-slate-200/90">
                    {r.isMoneyLast ? formatCurrency(r.m3) : r.m3.toLocaleString()}
                    {r.isMoneyLast ? "" : copy.weekly.units?.[2] ? ` ${copy.weekly.units[2]}` : ""}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4 rounded-2xl border border-white/10 bg-black/20 p-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="text-xs tracking-widest text-emerald-300/80">PROGRESS</div>
                <div className="mt-1 text-sm text-slate-200/90">
                  {progress}% of your {progressLabel}
                </div>
              </div>
              <div className="text-xs text-slate-400">
                {current.toLocaleString()} / {goal.toLocaleString()}
              </div>
            </div>
            <div className="mt-3 h-2 rounded-full bg-white/10 overflow-hidden">
              <div className="h-full bg-emerald-500/60" style={{ width: `${progress}%` }} />
            </div>
          </div>
        </div>

        <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-6">
          <SectionTitle title="App blueprint" subtitle="Pulled from your saved spec" />
          <div className="space-y-3">
            <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
              <div className="text-xs tracking-widest text-slate-400">MAIN FEATURES</div>
              <ul className="mt-3 space-y-2 text-sm text-slate-200/90">
                {(features.length ? features : ["Dashboard page", "Database integration", "Auth (coming next)"]).map((f, i) => (
                  <li key={i} className="flex gap-2">
                    <span className="mt-1 inline-block h-2 w-2 rounded-full bg-emerald-400/70" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
              <div className="text-xs tracking-widest text-slate-400">WHAT’S NEXT</div>
              <div className="mt-3 text-sm text-slate-300/80 space-y-2">
                <p>✅ This is the MVP “spec → realistic preview UI” milestone.</p>
                <p>Next: real DB tables + CRUD + auth + export.</p>
              </div>
            </div>

            <div className="rounded-2xl border border-emerald-400/20 bg-emerald-500/10 p-4">
              <div className="text-xs tracking-widest text-emerald-200/80">DEMO FLOW</div>
              <div className="mt-2 text-sm text-emerald-50/90">
                Prompt → Forge → Spec saved → Preview renders a real web app UI instantly.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function EntriesView({ appId, spec }: { appId: string; spec: any }) {
  const copy = derivePreviewCopy(spec);

  const items = Array.from({ length: 12 }).map((_, i) => {
    const d = new Date();
    d.setHours(Math.max(7, 21 - i), seededNumber(appId + ":min:" + i, 0, 59), 0, 0);

    const labelsByDomain = (() => {
      if (copy.domain === "productivity") {
        const tasks = ["Draft outreach email", "Fix bug in preview", "Write proposal", "Review backlog", "Plan sprint", "Update docs"];
        return {
          item: tasks[seededNumber(appId + ":task:" + i, 0, tasks.length - 1)] ?? "Task",
          tag: ["Low", "Medium", "High"][seededNumber(appId + ":prio:" + i, 0, 2)] ?? "Medium",
          v1: ["Todo", "In progress", "Done"][seededNumber(appId + ":status:" + i, 0, 2)] ?? "Todo",
          v2: `${seededNumber(appId + ":due:" + i, 1, 12)}/${seededNumber(appId + ":due2:" + i, 1, 28)}`,
        };
      }

      if (copy.domain === "invoicing") {
        const customers = ["Acme Co", "Northwind", "Bluebird LLC", "Summit Group", "Orchard Inc"];
        const status = ["Draft", "Sent", "Paid", "Overdue"];
        return {
          item: `INV-${seededNumber(appId + ":inv:" + i, 1001, 9999)}`,
          tag: customers[seededNumber(appId + ":cust:" + i, 0, customers.length - 1)] ?? "Customer",
          v1: formatCurrency(seededNumber(appId + ":amt:" + i, 120, 9200)),
          v2: status[seededNumber(appId + ":invstatus:" + i, 0, status.length - 1)] ?? "Sent",
        };
      }

      if (copy.domain === "crm") {
        const leads = ["Jordan Lee", "Taylor Nguyen", "Casey Smith", "Morgan Patel", "Riley Chen"];
        const stage = ["New", "Qualified", "Proposal", "Negotiation", "Closed Won", "Closed Lost"];
        const owners = ["You", "Alex", "Sam", "Jamie"];
        return {
          item: leads[seededNumber(appId + ":lead:" + i, 0, leads.length - 1)] ?? "Lead",
          tag: stage[seededNumber(appId + ":stage:" + i, 0, stage.length - 1)] ?? "New",
          v1: formatCurrency(seededNumber(appId + ":deal:" + i, 800, 48000)),
          v2: owners[seededNumber(appId + ":owner:" + i, 0, owners.length - 1)] ?? "You",
        };
      }

      if (copy.domain === "finance") {
        const merchants = ["Grocery Mart", "Fuel Station", "Coffee Shop", "Online Store", "Utilities", "Restaurant"];
        const categories = ["Food", "Transport", "Bills", "Shopping", "Health", "Entertainment"];
        const type = ["Expense", "Income"];
        const amt = seededNumber(appId + ":money:" + i, 8, 420);
        return {
          item: merchants[seededNumber(appId + ":m:" + i, 0, merchants.length - 1)] ?? "Merchant",
          tag: categories[seededNumber(appId + ":c:" + i, 0, categories.length - 1)] ?? "Category",
          v1: formatCurrency(amt),
          v2: type[seededNumber(appId + ":t:" + i, 0, type.length - 1)] ?? "Expense",
        };
      }

      // health or unknown fallback
      const foods = ["Greek Yogurt", "Chicken Bowl", "Protein Shake", "Salad", "Oatmeal", "Tacos", "Eggs", "Smoothie", "Pasta"];
      const meal = foods[seededNumber(appId + ":food:" + i, 0, foods.length - 1)] ?? "Meal";
      return {
        item: meal,
        tag: i % 3 === 0 ? "Lunch" : i % 3 === 1 ? "Dinner" : "Breakfast",
        v1: `${seededNumber(appId + ":cal:" + i, 250, 980)} kcal`,
        v2: `${seededNumber(appId + ":prot:" + i, 10, 55)} g`,
      };
    })();

    return {
      id: `${appId}-${i}`,
      item: labelsByDomain.item,
      tag: labelsByDomain.tag,
      v1: labelsByDomain.v1,
      v2: labelsByDomain.v2,
      time: d,
    };
  });

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-6">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="text-xs tracking-widest text-emerald-300/80">ENTRIES</div>
            <h1 className="mt-2 text-2xl font-semibold text-slate-100">{copy.entries.title}</h1>
            <p className="mt-2 text-sm text-slate-300/80">{copy.entries.subtitle}</p>
          </div>
          <button
            className="rounded-full border border-emerald-400/20 bg-emerald-500/10 px-4 py-2 text-xs text-emerald-100 hover:bg-emerald-500/15"
            type="button"
          >
            {copy.entries.addCta}
          </button>
        </div>
      </div>

      <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-6">
        <div className="rounded-2xl border border-white/10 overflow-hidden">
          <div className="grid grid-cols-12 bg-black/30 px-4 py-3 text-[11px] tracking-widest text-slate-400">
            <div className="col-span-4">{copy.entries.columns[0]}</div>
            <div className="col-span-2">{copy.entries.columns[1]}</div>
            <div className="col-span-2">{copy.entries.columns[2]}</div>
            <div className="col-span-2">{copy.entries.columns[3]}</div>
            <div className="col-span-2 text-right">{copy.entries.columns[4]}</div>
          </div>

          <div className="divide-y divide-white/10">
            {items.map((it) => (
              <div key={it.id} className="grid grid-cols-12 px-4 py-3 text-sm">
                <div className="col-span-4 text-slate-200/90">
                  <div className="font-medium">{it.item}</div>
                  <div className="text-[11px] text-slate-400">ID: {it.id.slice(0, 12)}…</div>
                </div>

                <div className="col-span-2">
                  <span className="inline-flex rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[11px] text-slate-200/80">
                    {it.tag}
                  </span>
                </div>

                <div className="col-span-2 text-slate-200/90">{it.v1}</div>
                <div className="col-span-2 text-slate-200/90">{it.v2}</div>

                <div className="col-span-2 text-right text-slate-200/90">
                  {it.time.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" })}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-4 text-xs text-slate-400">
          Next upgrade: make {copy.entityPlural.toLowerCase()} real (create a table keyed by appId and read/write).
        </div>
      </div>
    </div>
  );
}

function SettingsView({
  appId,
  appName,
  description,
  spec,
}: {
  appId: string;
  appName: string;
  description: string;
  spec: any;
}) {
  const copy = derivePreviewCopy(spec);

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-6">
        <div className="text-xs tracking-widest text-emerald-300/80">SETTINGS</div>
        <h1 className="mt-2 text-2xl font-semibold text-slate-100">App preferences</h1>
        <p className="mt-2 text-sm text-slate-300/80">{description}</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Pill>App ID: {appId}</Pill>
          <Pill>Spec editing next</Pill>
        </div>
      </div>

      <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-6">
        <SectionTitle title="General" subtitle="Display-only for MVP preview" />
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="text-xs text-slate-400">App name</label>
            <div className="mt-2 rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-slate-200/90">
              {appName}
            </div>
          </div>
          <div>
            <label className="text-xs text-slate-400">{copy.settings.primaryGoalLabel}</label>
            <div className="mt-2 rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-slate-200/90">
              {copy.settings.primaryGoalValue}
            </div>
          </div>
          <div className="md:col-span-2">
            <label className="text-xs text-slate-400">Description</label>
            <div className="mt-2 rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-slate-200/90">
              {description}
            </div>
          </div>
        </div>

        <div className="mt-6 rounded-2xl border border-emerald-400/20 bg-emerald-500/10 p-4">
          <div className="text-xs tracking-widest text-emerald-200/80">NEXT STEP</div>
          <div className="mt-2 text-sm text-emerald-50/90">
            Add an “Edit spec” panel here that writes back to <span className="font-medium">apps.spec</span>.
          </div>
        </div>
      </div>
    </div>
  );
}

export default async function PreviewPage({
  params,
  searchParams,
}: {
  params: PreviewParams;
  searchParams?: PreviewSearchParams;
}) {
  const { appId } = await params;
  const sp = searchParams ? await searchParams : {};
  const tabRaw = sp?.tab;
  const tabValue = Array.isArray(tabRaw) ? tabRaw[0] : tabRaw;

  const tab: NavTab =
    tabValue === "entries" ? "entries" : tabValue === "settings" ? "settings" : "dashboard";

  const supabase = await supabaseServer();

  const { data, error } = await supabase
    .from("apps")
    .select("id, spec, updated_at")
    .eq("id", appId)
    .maybeSingle();

  const spec = (data?.spec ?? {}) as any;

  // ✅ Use YOUR real spec keys first
  const appName =
    safeString(spec?.appName) ||
    safeString(spec?.name) ||
    safeString(spec?.title) ||
    pickFirstString(spec, ["projectName", "app_title"], "Generated Web App");

  const description =
    safeString(spec?.shortDescription) ||
    safeString(spec?.description) ||
    safeString(spec?.summary) ||
    pickFirstString(
      spec,
      ["tagline", "oneLiner", "pitch"],
      "A polished web app preview generated from your AppForger spec."
    );

  const features = safeStringArray(spec?.mainFeatures) || safeStringArray(spec?.features) || safeStringArray(spec?.modules);

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100">
      <div className="pointer-events-none fixed inset-0 opacity-[0.22]">
        <div className="absolute -top-40 left-1/2 h-[520px] w-[920px] -translate-x-1/2 rounded-full bg-emerald-500/10 blur-3xl" />
        <div className="absolute bottom-[-260px] right-[-200px] h-[520px] w-[520px] rounded-full bg-teal-400/10 blur-3xl" />
      </div>

      <div className="relative mx-auto max-w-[1200px] px-4 py-6 md:px-6 md:py-10">
        <div className="mb-6 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.03]">
              <span className="text-emerald-200">⚡</span>
            </div>
            <div>
              <div className="text-xs tracking-widest text-emerald-300/80">APPFORGER PREVIEW</div>
              <div className="mt-1 text-sm text-slate-200/90">
                {appName} <span className="text-slate-500">•</span>{" "}
                <span className="text-slate-400">/{appId}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <a
              href={`/preview/${appId}`}
              className="rounded-full border border-white/15 bg-white/[0.06] px-4 py-2 text-xs text-white/85 hover:bg-white/[0.12]"
            >
              Refresh
            </a>
            <Link
              href="/builder"
              prefetch={false}
              className="rounded-full border border-emerald-400/20 bg-emerald-500/10 px-4 py-2 text-xs text-emerald-100 hover:bg-emerald-500/15"
            >
              Back to Builder
            </Link>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
          <aside className="rounded-3xl border border-white/10 bg-white/[0.03] p-4">
            <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
              <div className="text-xs tracking-widest text-slate-400">STATUS</div>
              <div className="mt-2 flex items-center justify-between">
                <div className="text-sm text-slate-200/90">Preview UI ready</div>
                <span className="inline-flex items-center rounded-full border border-emerald-400/20 bg-emerald-500/10 px-2.5 py-1 text-[11px] text-emerald-100">
                  Live
                </span>
              </div>
              <div className="mt-2 text-xs text-slate-400">
                {data?.updated_at ? "Updated in Supabase" : "Spec not found yet"}
              </div>
            </div>

            <div className="mt-4 space-y-2">
              <TabLink appId={appId} tab="dashboard" active={tab === "dashboard"} label="Dashboard" icon={<span className="text-sm">📊</span>} />
              <TabLink appId={appId} tab="entries" active={tab === "entries"} label="Entries" icon={<span className="text-sm">🧾</span>} />
              <TabLink appId={appId} tab="settings" active={tab === "settings"} label="Settings" icon={<span className="text-sm">⚙️</span>} />
            </div>

            <div className="mt-4 rounded-2xl border border-white/10 bg-black/20 p-4">
              <div className="text-xs tracking-widest text-slate-400">SPEC CHECK</div>
              <div className="mt-2 text-sm text-slate-200/90">
                {error ? "Error loading spec" : data?.spec ? "Spec loaded from Supabase" : "No spec found for this appId"}
              </div>
              <div className="mt-2 text-xs text-slate-400">
                Table: <span className="text-slate-200/80">apps</span> • Key:{" "}
                <span className="text-slate-200/80">id</span>
              </div>
            </div>

            {safeStringArray(spec?.sampleScreens).length > 0 && (
              <div className="mt-4 rounded-2xl border border-white/10 bg-black/20 p-4">
                <div className="text-xs tracking-widest text-slate-400">SAMPLE SCREENS</div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {safeStringArray(spec?.sampleScreens)
                    .slice(0, 6)
                    .map((s, i) => (
                      <span
                        key={i}
                        className="inline-flex items-center rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-[11px] text-slate-200/80"
                      >
                        {s}
                      </span>
                    ))}
                </div>
              </div>
            )}
          </aside>

          <section className="min-h-[520px] rounded-3xl border border-white/10 bg-white/[0.03] p-4 md:p-6">
            {!data?.spec ? (
              <div className="flex h-full min-h-[520px] items-center justify-center p-6">
                <div className="max-w-xl w-full rounded-3xl border border-white/10 bg-black/20 p-8">
                  <div className="text-xs tracking-widest text-emerald-300/80">APPFORGER PREVIEW</div>
                  <h1 className="mt-3 text-2xl font-semibold">Spec not found yet</h1>
                  <p className="mt-2 text-sm text-slate-300">
                    App ID: <span className="text-slate-100">{appId}</span>
                  </p>
                  <div className="mt-6 text-sm text-slate-300 space-y-2">
                    <p>We couldn’t find a saved spec in Supabase for this appId.</p>
                    <p>Go back to the builder and run Forge Preview again.</p>
                  </div>
                  {error ? (
                    <div className="mt-6 rounded-2xl border border-red-500/20 bg-red-500/10 p-4 text-xs text-red-200/90">
                      Supabase error: {String((error as any)?.message ?? error)}
                    </div>
                  ) : null}
                  <div className="mt-8 flex gap-2">
                    <Link
                      href="/builder"
                      prefetch={false}
                      className="rounded-full border border-emerald-400/20 bg-emerald-500/10 px-4 py-2 text-xs text-emerald-100 hover:bg-emerald-500/15"
                    >
                      Back to Builder
                    </Link>
                    <a
                      href={`/preview/${appId}`}
                      className="rounded-full border border-white/15 bg-white/[0.06] px-4 py-2 text-xs text-white/85 hover:bg-white/[0.12]"
                    >
                      Retry
                    </a>
                  </div>
                </div>
              </div>
            ) : tab === "entries" ? (
              <EntriesView appId={appId} spec={spec} />
            ) : tab === "settings" ? (
              <SettingsView appId={appId} appName={appName} description={description} spec={spec} />
            ) : (
              <DashboardView appId={appId} appName={appName} description={description} features={features} spec={spec} />
            )}
          </section>
        </div>

        <div className="mt-6 text-center text-[11px] text-slate-500">
          This is a spec-driven preview UI (MVP). Next: real tables + CRUD + auth + export.
        </div>
      </div>
    </main>
  );
}
