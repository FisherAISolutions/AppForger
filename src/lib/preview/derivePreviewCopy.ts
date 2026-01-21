// File: src/lib/preview/derivePreviewCopy.ts

export type PreviewDomain =
  | "productivity"
  | "health"
  | "finance"
  | "business"
  | "crm"
  | "invoicing"
  | "unknown";

export type DerivedPreviewCopy = {
  domain: PreviewDomain;
  entitySingular: string;
  entityPlural: string;

  kpis: Array<{ label: string; hint: string; format: "number" | "currency" | "percent" | "text" }>;

  weekly: {
    title: string;
    subtitle: string;
    columns: [string, string, string, string];
    units?: [string | null, string | null, string | null];
  };

  entries: {
    title: string;
    subtitle: string;
    addCta: string;
    columns: [string, string, string, string, string];
    tagLabel: string;
  };

  settings: {
    primaryGoalLabel: string;
    primaryGoalValue: string;
  };
};

function normalize(s: string) {
  return (s || "").toLowerCase().trim();
}

/**
 * Priority order matters:
 * - If appName screams "invoice" we should treat it as invoicing even if domain is "business".
 * - Same for CRM.
 * This makes previews resilient to old Supabase rows.
 */
function detectDomain(spec: any): PreviewDomain {
  const d = normalize(spec?.domain || "");
  const name = normalize(spec?.appName || spec?.name || spec?.title || "");
  const features = Array.isArray(spec?.mainFeatures) ? spec.mainFeatures.join(" ").toLowerCase() : "";

  const looksLikeInvoice =
    name.includes("invoice") ||
    name.includes("billing") ||
    name.includes("estimate") ||
    name.includes("quote") ||
    features.includes("invoice") ||
    features.includes("invoic") ||
    features.includes("billing");

  const looksLikeCrm =
    name.includes("crm") ||
    name.includes("pipeline") ||
    name.includes("leads") ||
    name.includes("contacts") ||
    features.includes("pipeline") ||
    features.includes("lead") ||
    features.includes("contact");

  // Highest priority: specific inference first
  if (looksLikeInvoice) return "invoicing";
  if (looksLikeCrm) return "crm";

  // Explicit domains next
  if (d.includes("invoicing")) return "invoicing";
  if (d.includes("crm")) return "crm";
  if (d.includes("productivity")) return "productivity";
  if (d.includes("health")) return "health";
  if (d.includes("finance")) return "finance";

  // Name-based fallback
  if (name.includes("budget") || name.includes("expense") || name.includes("spending")) return "finance";
  if (name.includes("habit") || name.includes("calorie") || name.includes("nutrition") || name.includes("diet"))
    return "health";
  if (name.includes("todo") || name.includes("task") || name.includes("checklist")) return "productivity";

  // Generic business last
  if (d.includes("business")) return "business";

  return "unknown";
}

export function derivePreviewCopy(spec: any): DerivedPreviewCopy {
  const domain = detectDomain(spec);

  const base: DerivedPreviewCopy = {
    domain,
    entitySingular: "Entry",
    entityPlural: "Entries",
    kpis: [
      { label: "Records", hint: "Total items created", format: "number" },
      { label: "This week", hint: "Recent activity (mock)", format: "number" },
      { label: "Conversion", hint: "Trend (mock)", format: "percent" },
    ],
    weekly: {
      title: "Weekly summary",
      subtitle: "Recent activity (mock data derived from appId)",
      columns: ["DATE", "METRIC A", "METRIC B", "METRIC C"],
      units: [null, null, null],
    },
    entries: {
      title: "Records",
      subtitle: "A believable records table (mock data). Next step is real CRUD keyed by appId.",
      addCta: "+ Add record",
      columns: ["NAME", "TYPE", "STATUS", "OWNER", "TIME"],
      tagLabel: "Type",
    },
    settings: {
      primaryGoalLabel: "Primary goal",
      primaryGoalValue: "Track important records and monitor operational progress",
    },
  };

  if (domain === "productivity") {
    return {
      ...base,
      entitySingular: "Task",
      entityPlural: "Tasks",
      kpis: [
        { label: "Open tasks", hint: "Tasks not completed yet", format: "number" },
        { label: "Completed", hint: "Finished this week (mock)", format: "number" },
        { label: "On-time rate", hint: "Due date performance (mock)", format: "percent" },
      ],
      weekly: {
        title: "Weekly productivity",
        subtitle: "Workload + completion trends (mock data)",
        columns: ["DATE", "ADDED", "COMPLETED", "FOCUS SCORE"],
        units: [null, null, null],
      },
      entries: {
        title: "Tasks",
        subtitle: "A believable task list (mock data). Next step is real CRUD per appId.",
        addCta: "+ Add task",
        columns: ["TASK", "PRIORITY", "STATUS", "DUE", "TIME"],
        tagLabel: "Priority",
      },
      settings: {
        primaryGoalLabel: "Primary goal",
        primaryGoalValue: "Capture tasks, finish consistently, and stay on track",
      },
    };
  }

  if (domain === "health") {
    return {
      ...base,
      entitySingular: "Meal",
      entityPlural: "Meals",
      kpis: [
        { label: "Entries", hint: "Total meals logged", format: "number" },
        { label: "Daily streak", hint: "Consistency score (mock)", format: "number" },
        { label: "Avg calories", hint: "Goal-based progress (mock)", format: "number" },
      ],
      weekly: {
        title: "Weekly nutrition",
        subtitle: "Recent intake summary (mock data)",
        columns: ["DATE", "CALORIES", "PROTEIN", "STEPS"],
        units: ["kcal", "g", null],
      },
      entries: {
        title: "Food log",
        subtitle: "A believable nutrition table (mock data). Next step is wiring real DB rows per app.",
        addCta: "+ Add entry",
        columns: ["ITEM", "MEAL", "CALORIES", "PROTEIN", "TIME"],
        tagLabel: "Meal",
      },
      settings: {
        primaryGoalLabel: "Primary goal",
        primaryGoalValue: "Log meals, hit targets, and build consistent habits",
      },
    };
  }

  if (domain === "invoicing") {
    return {
      ...base,
      domain: "invoicing",
      entitySingular: "Invoice",
      entityPlural: "Invoices",
      kpis: [
        { label: "Outstanding", hint: "Invoices awaiting payment (mock)", format: "currency" },
        { label: "Paid this month", hint: "Revenue collected (mock)", format: "currency" },
        { label: "Overdue", hint: "Needs follow-up (mock)", format: "currency" },
      ],
      weekly: {
        title: "Weekly billing",
        subtitle: "Sent vs paid vs overdue (mock data)",
        columns: ["DATE", "SENT", "PAID", "OVERDUE"],
        units: [null, null, null],
      },
      entries: {
        title: "Invoices",
        subtitle: "A believable invoice table (mock data). Next step is real invoices + customers tables.",
        addCta: "+ New invoice",
        columns: ["INVOICE", "CUSTOMER", "AMOUNT", "STATUS", "TIME"],
        tagLabel: "Status",
      },
      settings: {
        primaryGoalLabel: "Primary goal",
        primaryGoalValue: "Send invoices, track payments, and reduce overdue balances",
      },
    };
  }

  if (domain === "crm") {
    return {
      ...base,
      domain: "crm",
      entitySingular: "Lead",
      entityPlural: "Leads",
      kpis: [
        { label: "New leads", hint: "Added this week (mock)", format: "number" },
        { label: "Pipeline value", hint: "Estimated deal value (mock)", format: "currency" },
        { label: "Win rate", hint: "Closed-won ratio (mock)", format: "percent" },
      ],
      weekly: {
        title: "Weekly pipeline",
        subtitle: "Lead flow + pipeline movement (mock data)",
        columns: ["DATE", "LEADS", "MEETINGS", "VALUE"],
        units: [null, null, null],
      },
      entries: {
        title: "Leads & contacts",
        subtitle: "A believable CRM table (mock data). Next step is real contacts + deals tables.",
        addCta: "+ Add lead",
        columns: ["LEAD", "STAGE", "VALUE", "OWNER", "TIME"],
        tagLabel: "Stage",
      },
      settings: {
        primaryGoalLabel: "Primary goal",
        primaryGoalValue: "Track leads, manage pipeline stages, and close deals faster",
      },
    };
  }

  if (domain === "finance") {
    return {
      ...base,
      domain: "finance",
      entitySingular: "Transaction",
      entityPlural: "Transactions",
      kpis: [
        { label: "Spent", hint: "This month (mock)", format: "currency" },
        { label: "Remaining", hint: "Budget left (mock)", format: "currency" },
        { label: "Savings rate", hint: "This period (mock)", format: "percent" },
      ],
      weekly: {
        title: "Weekly spending",
        subtitle: "Category totals + trends (mock data)",
        columns: ["DATE", "SPEND", "INCOME", "NET"],
        units: [null, null, null],
      },
      entries: {
        title: "Transactions",
        subtitle: "A believable finance table (mock data). Next step is real transactions + categories tables.",
        addCta: "+ Add transaction",
        columns: ["MERCHANT", "CATEGORY", "AMOUNT", "TYPE", "TIME"],
        tagLabel: "Category",
      },
      settings: {
        primaryGoalLabel: "Primary goal",
        primaryGoalValue: "Track spending, stay on budget, and grow savings over time",
      },
    };
  }

  if (domain === "business") {
    return {
      ...base,
      domain: "business",
      entitySingular: "Record",
      entityPlural: "Records",
      kpis: [
        { label: "Active items", hint: "In progress (mock)", format: "number" },
        { label: "This week", hint: "New activity (mock)", format: "number" },
        { label: "Conversion", hint: "Trend (mock)", format: "percent" },
      ],
      weekly: {
        title: "Weekly operations",
        subtitle: "Activity + throughput trends (mock data)",
        columns: ["DATE", "CREATED", "UPDATED", "SCORE"],
        units: [null, null, null],
      },
      entries: {
        title: "Records",
        subtitle: "A believable records table (mock data). Next step is real CRUD keyed by appId.",
        addCta: "+ Add record",
        columns: ["NAME", "TYPE", "STATUS", "OWNER", "TIME"],
        tagLabel: "Type",
      },
      settings: {
        primaryGoalLabel: "Primary goal",
        primaryGoalValue: "Track important records and monitor operational progress",
      },
    };
  }

  return base;
}
