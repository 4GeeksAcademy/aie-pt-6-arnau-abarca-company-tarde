import {
  RECORD_STAGE_OPTIONS,
  RECORD_STATUS_OPTIONS,
} from "../../lib/labels";
import type { RecordStage, RecordStatus } from "../../types/api";

interface CandidateFiltersProps {
  status: RecordStatus | null;
  stage: RecordStage | null;
  search: string;
  limit: number;
  onStatusChange: (status: RecordStatus | null) => void;
  onStageChange: (stage: RecordStage | null) => void;
  onSearchChange: (search: string) => void;
  onLimitChange: (limit: number) => void;
}

export function CandidateFilters({
  status,
  stage,
  search,
  limit,
  onStatusChange,
  onStageChange,
  onSearchChange,
  onLimitChange,
}: CandidateFiltersProps) {
  return (
    <div className="mb-4 grid gap-3 rounded-lg border border-nexova-border bg-white p-4 sm:grid-cols-2 lg:grid-cols-4">
      <label className="grid gap-1 text-sm font-semibold text-nexova-primary">
        Estado
        <select
          value={status ?? ""}
          onChange={(event) =>
            onStatusChange(
              event.target.value
                ? (event.target.value as RecordStatus)
                : null,
            )
          }
          className="min-h-11 rounded-md border-2 border-nexova-text-secondary bg-white px-3 py-2 font-normal text-nexova-primary"
        >
          <option value="">Todos los estados</option>
          {RECORD_STATUS_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </label>

      <label className="grid gap-1 text-sm font-semibold text-nexova-primary">
        Etapa
        <select
          value={stage ?? ""}
          onChange={(event) =>
            onStageChange(
              event.target.value
                ? (event.target.value as RecordStage)
                : null,
            )
          }
          className="min-h-11 rounded-md border-2 border-nexova-text-secondary bg-white px-3 py-2 font-normal text-nexova-primary"
        >
          <option value="">Todas las etapas</option>
          {RECORD_STAGE_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </label>

      <label className="grid gap-1 text-sm font-semibold text-nexova-primary sm:col-span-2 lg:col-span-1">
        Buscar
        <input
          type="search"
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Nombre o email"
          className="min-h-11 rounded-md border-2 border-nexova-text-secondary bg-white px-3 py-2 font-normal text-nexova-primary placeholder:text-nexova-text-secondary"
        />
      </label>

      <label className="grid gap-1 text-sm font-semibold text-nexova-primary">
        Por página
        <select
          value={limit}
          onChange={(event) => onLimitChange(Number(event.target.value))}
          className="min-h-11 rounded-md border-2 border-nexova-text-secondary bg-white px-3 py-2 font-normal text-nexova-primary"
        >
          <option value={20}>20</option>
          <option value={50}>50</option>
          <option value={100}>100</option>
        </select>
      </label>
    </div>
  );
}
