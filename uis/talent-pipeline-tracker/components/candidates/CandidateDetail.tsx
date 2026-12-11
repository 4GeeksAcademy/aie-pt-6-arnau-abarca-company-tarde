"use client";

import Link from "next/link";
import { useState } from "react";
import { ApiError } from "../../lib/api-client";
import { RECORD_STAGE_OPTIONS, RECORD_STATUS_OPTIONS } from "../../lib/labels";
import { patchRecord } from "../../lib/records-api";
import { NotesPanel } from "../notes/NotesPanel";
import { StatusStageLabel } from "../ui/StatusStageLabel";
import type { RecordOut, RecordStage, RecordStatus } from "../../types/api";

interface CandidateDetailProps {
  record: RecordOut;
  returnTo: string;
}

function formatDate(value: string): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat("es-ES", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

export function CandidateDetail({ record, returnTo }: CandidateDetailProps) {
  const [status, setStatus] = useState<RecordStatus>(record.status);
  const [statusSaving, setStatusSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [stage, setStage] = useState<RecordStage>(record.stage);
  const [stageSaving, setStageSaving] = useState(false);
  const [stageMessage, setStageMessage] = useState<string | null>(null);
  const [notesCount, setNotesCount] = useState(record.notes_count);

  async function updateStatus(nextStatus: RecordStatus) {
    setStatusSaving(true);
    setStatusMessage(null);

    try {
      const updated = await patchRecord(record.id, { status: nextStatus });

      if (updated) {
        setStatus(updated.status);
      } else {
        setStatus(nextStatus);
      }

      setStatusMessage("Estado actualizado.");
    } catch (error) {
      setStatusMessage(
        error instanceof ApiError
          ? "No se pudo actualizar el estado."
          : "No se pudo actualizar el estado.",
      );
    } finally {
      setStatusSaving(false);
    }
  }

  async function updateStage(nextStage: RecordStage) {
    setStageSaving(true);
    setStageMessage(null);

    try {
      const updated = await patchRecord(record.id, { stage: nextStage });
      setStage(updated?.stage ?? nextStage);
      setStageMessage("Etapa actualizada.");
    } catch {
      setStageMessage("No se pudo actualizar la etapa.");
    } finally {
      setStageSaving(false);
    }
  }

  return (
    <main className="mx-auto min-h-full w-full max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-wrap gap-3">
        <Link
          href={returnTo}
          className="inline-flex min-h-11 items-center rounded-md border-2 border-nexova-text-secondary px-4 py-2 text-sm font-semibold text-nexova-primary hover:bg-nexova-surface"
        >
          Volver al listado
        </Link>
        <Link
          href={`/candidates/${encodeURIComponent(record.id)}/edit?returnTo=${encodeURIComponent(returnTo)}`}
          className="inline-flex min-h-11 items-center rounded-md bg-nexova-accent px-4 py-2 text-sm font-semibold text-white"
        >
          Editar candidatura
        </Link>
      </div>

      <header className="mt-6 border-b border-nexova-border pb-5">
        <p className="text-sm font-semibold text-nexova-accent">Candidatura</p>
        <h1 className="mt-1 text-2xl font-bold text-nexova-primary md:text-3xl">
          {record.full_name}
        </h1>
      </header>

      <section className="mt-6 rounded-lg border border-nexova-border bg-white p-5">
        <label className="grid max-w-sm gap-2 text-sm font-semibold text-nexova-primary">
          Estado actual
          <select
            value={status}
            disabled={statusSaving}
            onChange={(event) => void updateStatus(event.target.value as RecordStatus)}
            className="min-h-11 rounded-md border-2 border-nexova-text-secondary bg-white px-3 py-2 font-normal text-nexova-primary"
          >
            {RECORD_STATUS_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
        <label className="mt-5 grid max-w-sm gap-2 text-sm font-semibold text-nexova-primary">
          Etapa actual
          <select
            value={stage}
            disabled={stageSaving}
            onChange={(event) => void updateStage(event.target.value as RecordStage)}
            className="min-h-11 rounded-md border-2 border-nexova-text-secondary bg-white px-3 py-2 font-normal text-nexova-primary"
          >
            {RECORD_STAGE_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
        {statusMessage ? (
          <p role="status" className="mt-3 text-sm text-nexova-text-secondary">
            {statusMessage}
          </p>
        ) : null}
        {stageMessage ? (
          <p role="status" className="mt-3 text-sm text-nexova-text-secondary">
            {stageMessage}
          </p>
        ) : null}
      </section>

      <dl className="mt-6 grid gap-px overflow-hidden rounded-lg border border-nexova-border bg-nexova-border md:grid-cols-2">
        <DetailItem label="Nombre completo" value={record.full_name} />
        <DetailItem label="Email" value={record.email} />
        <DetailItem label="Teléfono" value={record.phone} />
        <DetailItem label="Puesto" value={record.position} />
        <DetailItem
          label="LinkedIn"
          value={record.linkedin_url ? <Link href={record.linkedin_url} target="_blank" rel="noopener noreferrer" className="break-all text-nexova-accent underline">{record.linkedin_url}</Link> : "No indicado"}
        />
        <DetailItem
          label="CV"
          value={record.cv_url ? <Link href={record.cv_url} target="_blank" rel="noopener noreferrer" className="break-all text-nexova-accent underline">Ver CV</Link> : "No indicado"}
        />
        <DetailItem label="Años de experiencia" value={String(record.experience_years)} />
        <DetailItem label="Estado" value={<StatusStageLabel status={status} />} />
        <DetailItem label="Etapa" value={<StatusStageLabel stage={stage} />} />
        <DetailItem label="Fecha de aplicación" value={formatDate(record.applied_at)} />
        <DetailItem label="Última actualización" value={formatDate(record.updated_at)} />
        <DetailItem label="Notas" value={String(notesCount)} />
      </dl>

      <NotesPanel
        recordId={record.id}
        onNotesCountChange={setNotesCount}
      />
    </main>
  );
}

function DetailItem({
  label,
  value,
}: {
  label: string;
  value: React.ReactNode;
}) {
  return (
    <div className="bg-white px-5 py-4">
      <dt className="text-xs font-semibold uppercase text-nexova-text-secondary">
        {label}
      </dt>
      <dd className="mt-2 text-sm text-nexova-primary">{value}</dd>
    </div>
  );
}
