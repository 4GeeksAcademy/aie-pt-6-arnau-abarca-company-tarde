import Link from "next/link";

export default function CandidateNotFound() {
  return (
    <main className="mx-auto min-h-full w-full max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <section className="rounded-lg border border-nexova-border bg-nexova-surface px-6 py-10 text-center">
        <h1 className="text-2xl font-bold text-nexova-primary">
          Candidatura no encontrada
        </h1>
        <p className="mt-2 text-sm text-nexova-text-secondary">
          Puede que el identificador sea incorrecto o que el registro ya no exista.
        </p>
        <Link
          href="/"
          className="mt-5 inline-flex min-h-11 items-center rounded-md border-2 border-nexova-text-secondary px-4 py-2 text-sm font-semibold text-nexova-primary"
        >
          Volver al listado
        </Link>
      </section>
    </main>
  );
}
