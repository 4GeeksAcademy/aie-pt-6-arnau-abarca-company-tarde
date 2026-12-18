import type { AnalysisResponse, IncidentStatus } from "@/types/incidents";

const statusLabels: Record<IncidentStatus, string> = {
  OPEN: "Abierto",
  CLOSED: "Cerrado",
  DISCARDED: "Descartado",
};

export default function StatusBreakdown({ analysis }: { analysis: AnalysisResponse }) {
  const statuses: IncidentStatus[] = ["OPEN", "CLOSED", "DISCARDED"];

  return (
    <section className="rounded-lg border border-nexova-border bg-white p-5" aria-labelledby="statuses-title">
      <h2 id="statuses-title" className="text-lg font-semibold text-nexova-primary">
        Estados
      </h2>
      <dl className="mt-4 space-y-4">
        {statuses.map((status) => {
          const percentage = analysis.status_percentages[status];
          return (
            <div key={status} className="flex items-center justify-between gap-4 text-sm">
              <dt className="font-medium text-nexova-text-primary">{statusLabels[status]}</dt>
              <dd className="text-nexova-text-secondary">
                {analysis.statuses[status]} · {percentage === null ? "No disponible" : `${percentage}%`}
              </dd>
            </div>
          );
        })}
      </dl>
    </section>
  );
}
