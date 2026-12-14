import type { RecordStage, RecordStatus } from "../types/api";

export const RECORD_STATUS_LABELS: Record<RecordStatus, string> = {
  received: "Recibida",
  in_progress: "En proceso",
  selected: "Seleccionada",
  discarded: "Descartada",
};

export const RECORD_STAGE_LABELS: Record<RecordStage, string> = {
  pending: "Pendiente de revisión",
  review: "En revisión",
  personal_interview: "Entrevista personal",
  technical_interview: "Entrevista técnica",
  offer_presented: "Oferta presentada",
};

export const RECORD_STATUS_OPTIONS: Array<{ value: RecordStatus; label: string }> =
  (Object.entries(RECORD_STATUS_LABELS) as Array<[RecordStatus, string]>).map(
    ([value, label]) => ({ value, label }),
  );

export const RECORD_STAGE_OPTIONS: Array<{ value: RecordStage; label: string }> =
  (Object.entries(RECORD_STAGE_LABELS) as Array<[RecordStage, string]>).map(
    ([value, label]) => ({ value, label }),
  );

export function getRecordStatusLabel(status: RecordStatus): string {
  return RECORD_STATUS_LABELS[status];
}

export function getRecordStageLabel(stage: RecordStage): string {
  return RECORD_STAGE_LABELS[stage];
}
