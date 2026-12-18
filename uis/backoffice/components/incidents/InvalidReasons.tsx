import type { AnalysisResponse, InvalidReasonKey } from "@/types/incidents";

const reasonLabels: Record<InvalidReasonKey, string> = {
  invalid_ticket_id: "ID de ticket inválido",
  duplicate_ticket_id: "ID de ticket duplicado",
  invalid_date: "Fecha inválida",
  missing_client_company: "Empresa ausente",
  invalid_category: "Categoría inválida o ausente",
  invalid_description: "Descripción inválida",
  invalid_agent_id: "Agente inválido",
  invalid_status: "Estado inválido",
  invalid_email: "Email inválido o ausente",
  closed_without_score: "Ticket cerrado sin puntuación",
  invalid_score: "Puntuación inválida",
};

export default function InvalidReasons({ analysis }: { analysis: AnalysisResponse }) {
  const reasons = (Object.entries(analysis.invalid_reasons) as [InvalidReasonKey, number][])
    .filter(([, count]) => count > 0);

  return (
    <section className="rounded-lg border border-nexova-border bg-white p-5" aria-labelledby="invalid-reasons-title">
      <h2 id="invalid-reasons-title" className="text-lg font-semibold text-nexova-primary">
        Registros inválidos
      </h2>

      {reasons.length === 0 ? (
        <p className="mt-3 text-sm text-nexova-text-secondary">
          No hay motivos de invalidación activos.
        </p>
      ) : (
        <dl className="mt-4 space-y-3">
          {reasons.map(([reason, count]) => (
            <div key={reason} className="flex items-center justify-between gap-4 border-b border-nexova-border pb-3 last:border-0 last:pb-0">
              <dt className="text-sm text-nexova-text-primary">{reasonLabels[reason]}</dt>
              <dd className="rounded-md bg-nexova-error-bg px-2 py-1 text-sm font-bold text-nexova-error">
                {count}
              </dd>
            </div>
          ))}
        </dl>
      )}
    </section>
  );
}
