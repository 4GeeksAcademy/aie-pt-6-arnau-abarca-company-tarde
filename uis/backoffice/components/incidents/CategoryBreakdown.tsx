import type { AnalysisResponse, IncidentCategory } from "@/types/incidents";

const categoryLabels: Record<IncidentCategory, string> = {
  TECHNICAL: "Técnico",
  BILLING: "Facturación",
  ACCESS: "Acceso",
  HR_QUERY: "Consulta de RR. HH.",
  COMPLAINT: "Queja",
};

export default function CategoryBreakdown({ analysis }: { analysis: AnalysisResponse }) {
  const categories: IncidentCategory[] = ["TECHNICAL", "BILLING", "ACCESS", "HR_QUERY", "COMPLAINT"];

  return (
    <section className="rounded-lg border border-nexova-border bg-white p-5" aria-labelledby="categories-title">
      <h2 id="categories-title" className="text-lg font-semibold text-nexova-primary">
        Categorías
      </h2>
      <dl className="mt-4 space-y-4">
        {categories.map((category) => {
          const percentage = analysis.category_percentages[category];
          return (
            <div key={category}>
              <div className="flex items-center justify-between gap-4 text-sm">
                <dt className="font-medium text-nexova-text-primary">{categoryLabels[category]}</dt>
                <dd className="text-nexova-text-secondary">
                  {analysis.categories[category]} · {percentage === null ? "No disponible" : `${percentage}%`}
                </dd>
              </div>
            </div>
          );
        })}
      </dl>
    </section>
  );
}
