// File: src/app/account/page.tsx

import { Suspense } from "react";
import AccountClient from "./AccountClient";

export const dynamic = "force-dynamic";

export default function AccountPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-slate-950 text-slate-50 flex items-center justify-center">
          <p className="text-sm text-slate-300">Loading account…</p>
        </main>
      }
    >
      <AccountClient />
    </Suspense>
  );
}
