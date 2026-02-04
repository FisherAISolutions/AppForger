// File: src/app/builder/page.tsx

import { Suspense } from "react";
import BuilderClient from "./BuilderClient";

export default function BuilderPage() {
  return (
    <Suspense
      fallback={
        <main className="h-screen w-full bg-slate-950 text-slate-50 flex items-center justify-center">
          <div className="text-sm text-slate-300">Loading Builder…</div>
        </main>
      }
    >
      <BuilderClient />
    </Suspense>
  );
}
