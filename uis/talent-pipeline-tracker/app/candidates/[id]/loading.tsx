export default function CandidateLoading() {
  return (
    <main className="mx-auto min-h-full w-full max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <div
        role="status"
        aria-live="polite"
        className="rounded-lg border border-nexova-border bg-nexova-surface px-6 py-10 text-center text-nexova-text-secondary"
      >
        Cargando candidatura...
      </div>
    </main>
  );
}
