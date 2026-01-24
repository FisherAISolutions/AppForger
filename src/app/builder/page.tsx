// File: src/app/builder/page.tsx

import { Suspense } from "react";
import BuilderClient from "./BuilderClient";

export const dynamic = "force-dynamic";

export default function BuilderPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-slate-950 text-slate-50 flex items-center justify-center">
          <p className="text-sm text-slate-300">Loading builder…</p>
        </main>
      }
    >
      <BuilderClient />
    </Suspense>
  );
}
