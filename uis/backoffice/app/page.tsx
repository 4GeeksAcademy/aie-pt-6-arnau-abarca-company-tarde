import Link from "next/link";

export default function Home() {
  return (
    <section className="rounded-lg border border-nexova-border bg-white p-6 shadow-sm sm:p-8">
      <p className="text-sm font-semibold text-nexova-accent">Nexova Backoffice</p>
      <h1 className="mt-2 text-2xl font-bold text-nexova-primary md:text-3xl">
        Operaciones de soporte
      </h1>
      <p className="mt-3 max-w-2xl text-sm text-nexova-text-secondary md:text-base">
        Accede al analisis agregado de incidencias sin exponer datos individuales.
      </p>
      <Link
        href="/incidents/analyze"
        className="mt-6 inline-flex min-h-11 items-center rounded-md bg-nexova-accent px-4 text-sm font-semibold text-white transition-colors hover:bg-nexova-accent-hover"
      >
        Abrir analisis
      </Link>
    </section>
  );
}
