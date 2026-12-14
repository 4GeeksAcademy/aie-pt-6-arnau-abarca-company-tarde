import { Suspense } from "react";
import { CandidateDashboard } from "../components/candidates/CandidateDashboard";

export default function Home() {
  return (
    <Suspense
      fallback={
        <main className="mx-auto min-h-full w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <p role="status" aria-live="polite" className="rounded-lg border border-nexova-border bg-nexova-surface px-6 py-8 text-center text-nexova-text-secondary">
            Cargando candidaturas...
          </p>
        </main>
      }
    >
      <CandidateDashboard />
    </Suspense>
  );
}
