import type { ReactNode } from "react";

interface AsyncStateProps {
  loading?: boolean;
  error?: string | null;
  empty?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
  onRetry?: () => void;
  children: ReactNode;
}

export function AsyncState({
  loading = false,
  error = null,
  empty = false,
  emptyTitle = "No hay resultados",
  emptyDescription = "Prueba a cambiar los filtros o la búsqueda.",
  onRetry,
  children,
}: AsyncStateProps) {
  if (loading) {
    return (
      <div role="status" aria-live="polite" className="rounded-lg border border-nexova-border bg-nexova-surface px-6 py-8 text-center text-nexova-text-secondary">
        Cargando datos...
      </div>
    );
  }

  if (error) {
    return (
      <div role="alert" className="rounded-lg border border-nexova-error bg-red-50 px-6 py-5 text-nexova-error">
        <p className="font-semibold">No se pudieron cargar los datos.</p>
        <p className="mt-1 text-sm">{error}</p>
        {onRetry ? (
          <button
            type="button"
            onClick={onRetry}
            className="mt-4 rounded-md border border-nexova-error px-4 py-2 text-sm font-semibold text-nexova-error hover:bg-red-100"
          >
            Reintentar
          </button>
        ) : null}
      </div>
    );
  }

  if (empty) {
    return (
      <div role="status" className="rounded-lg border border-nexova-border bg-nexova-surface px-6 py-8 text-center">
        <p className="font-semibold text-nexova-primary">{emptyTitle}</p>
        <p className="mt-1 text-sm text-nexova-text-secondary">{emptyDescription}</p>
      </div>
    );
  }

  return <>{children}</>;
}
