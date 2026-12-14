"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { CandidateForm } from "../../../components/candidates/CandidateForm";
import { ApiError } from "../../../lib/api-client";
import { createRecord } from "../../../lib/records-api";
import type { RecordCreate } from "../../../types/api";

export default function NewCandidatePage() {
  const router = useRouter();

  async function handleCreate(record: RecordCreate) {
    try {
      const created = await createRecord(record);

      if (!created) {
        throw new Error("La API no devolvió la candidatura creada.");
      }

      router.push(`/candidates/${encodeURIComponent(created.id)}?returnTo=/`);
    } catch (error) {
      if (error instanceof ApiError) {
        throw new Error(
          error.status === 422
            ? "La API no aceptó los datos. Revisa los campos obligatorios y vuelve a intentarlo."
            : error.status === null
              ? "No se pudo conectar con la API. Conserva tus datos y vuelve a intentarlo."
              : "No se pudo registrar la candidatura. Conserva tus datos y vuelve a intentarlo.",
        );
      }

      throw error;
    }
  }

  return (
    <main className="mx-auto min-h-full w-full max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      <Link
        href="/"
        className="inline-flex min-h-11 items-center rounded-md border-2 border-nexova-text-secondary px-4 py-2 text-sm font-semibold text-nexova-primary"
      >
        Volver al listado
      </Link>

      <header className="mt-6">
        <p className="text-sm font-semibold text-nexova-accent">Nueva candidatura</p>
        <h1 className="mt-1 text-2xl font-bold text-nexova-primary md:text-3xl">
          Registrar candidato
        </h1>
      </header>

      <div className="mt-6">
        <CandidateForm submitLabel="Registrar candidatura" onSubmit={handleCreate} />
      </div>
    </main>
  );
}
