"use client";

import { useRouter } from "next/navigation";
import { CandidateForm } from "./CandidateForm";
import { ApiError } from "../../lib/api-client";
import { replaceRecord } from "../../lib/records-api";
import type { RecordCreate, RecordOut } from "../../types/api";

interface CandidateEditFormProps {
  record: RecordOut;
  returnTo: string;
}

export function CandidateEditForm({
  record,
  returnTo,
}: CandidateEditFormProps) {
  const router = useRouter();

  async function handleEdit(values: RecordCreate) {
    try {
      await replaceRecord(record.id, values);
      router.push(`/candidates/${encodeURIComponent(record.id)}?returnTo=${encodeURIComponent(returnTo)}`);
      router.refresh();
    } catch (error) {
      if (error instanceof ApiError) {
        throw new Error(
          error.status === 422
            ? "La API no aceptó los datos. Revisa los campos y vuelve a intentarlo."
            : error.status === null
              ? "No se pudo conectar con la API. Conserva tus datos y vuelve a intentarlo."
              : "No se pudo guardar la candidatura. Conserva tus datos y vuelve a intentarlo.",
        );
      }

      throw error;
    }
  }

  return (
    <CandidateForm
      initialRecord={record}
      submitLabel="Guardar cambios"
      onSubmit={handleEdit}
    />
  );
}
