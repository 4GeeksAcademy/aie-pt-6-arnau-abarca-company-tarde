"use client";

import Link from "next/link";

export default function CandidateError({
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  return (
    <main className="mx-auto min-h-full w-full max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <section
        role="alert"
        className="rounded-lg border border-nexova-error bg-red-50 px-6 py-6 text-nexova-error"
      >
        <h1 className="text-xl font-bold">No se pudo cargar la candidatura</h1>
        <p className="mt-2 text-sm">
          Comprueba la conexión e inténtalo de nuevo.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={retry}
            className="min-h-11 rounded-md border-2 border-nexova-error px-4 py-2 text-sm font-semibold"
          >
            Reintentar
          </button>
          <Link
            href="/"
            className="inline-flex min-h-11 items-center rounded-md border-2 border-nexova-text-secondary px-4 py-2 text-sm font-semibold text-nexova-primary"
          >
            Volver al listado
          </Link>
        </div>
      </section>
    </main>
  );
}
