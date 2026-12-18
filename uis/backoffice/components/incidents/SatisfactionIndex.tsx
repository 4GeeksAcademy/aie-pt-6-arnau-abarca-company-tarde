import type { AnalysisResponse } from "@/types/incidents";

export default function SatisfactionIndex({ analysis }: { analysis: AnalysisResponse }) {
  const scores = [
    ["score_1", 1],
    ["score_2", 2],
    ["score_3", 3],
    ["score_4", 4],
    ["score_5", 5],
  ] as const;

  return (
    <section className="rounded-lg border border-nexova-border bg-white p-5" aria-labelledby="satisfaction-title">
      <h2 id="satisfaction-title" className="text-lg font-semibold text-nexova-primary">
        Satisfacción
      </h2>
      <p className="mt-3 text-sm text-nexova-text-secondary">
        {analysis.scored_tickets} tickets puntuados de {analysis.statuses.CLOSED} cerrados
      </p>
      <p className="mt-2 text-3xl font-bold text-nexova-primary">
        {analysis.average_score === null ? "No disponible" : `${analysis.average_score.toFixed(2)} / 5`}
      </p>
      <dl className="mt-4 grid grid-cols-5 gap-2 text-center">
        {scores.map(([key, score]) => (
          <div key={key} className="rounded-md bg-nexova-surface px-2 py-3">
            <dt className="text-xs font-semibold text-nexova-text-secondary">{score}</dt>
            <dd className="mt-1 text-sm font-bold text-nexova-text-primary">
              {analysis.score_distribution[key]}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
