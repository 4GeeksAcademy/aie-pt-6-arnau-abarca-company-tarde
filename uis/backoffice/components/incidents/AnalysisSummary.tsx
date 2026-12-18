import type { AnalysisResponse } from "@/types/incidents";

export default function AnalysisSummary({ analysis }: { analysis: AnalysisResponse }) {
  const cards = [
    { label: "Total de registros", value: analysis.total_records },
    { label: "Registros válidos", value: analysis.valid_records },
    { label: "Registros inválidos", value: analysis.invalid_records },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      {cards.map((card) => (
        <section
          key={card.label}
          className="rounded-lg border border-nexova-border bg-white p-5"
          aria-label={card.label}
        >
          <p className="text-sm font-medium text-nexova-text-secondary">
            {card.label}
          </p>
          <p className="mt-2 text-3xl font-bold text-nexova-primary">
            {card.value}
          </p>
        </section>
      ))}
    </div>
  );
}
