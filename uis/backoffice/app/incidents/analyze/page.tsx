"use client";

import { useState } from "react";
import IncidentUploader from "@/components/incidents/IncidentUploader";
import AnalysisSummary from "@/components/incidents/AnalysisSummary";
import InvalidReasons from "@/components/incidents/InvalidReasons";
import CategoryBreakdown from "@/components/incidents/CategoryBreakdown";
import StatusBreakdown from "@/components/incidents/StatusBreakdown";
import SatisfactionIndex from "@/components/incidents/SatisfactionIndex";
import { analyzeIncidentFile, downloadIncidentResults } from "@/lib/incident-api";
import { IncidentAPIError } from "@/lib/api-client";
import type { AnalysisResponse } from "@/types/incidents";

export default function IncidentAnalysisPage() {
  const [file, setFile] = useState<File | null>(null);
  const [pending, setPending] = useState(false);
  const [downloadPending, setDownloadPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<AnalysisResponse | null>(null);

  async function handleSubmit() {
    if (!file || pending) return;

    setPending(true);
    setError(null);

    try {
      const result = await analyzeIncidentFile(file);
      setAnalysis(result);
    } catch (caught) {
      setError(caught instanceof IncidentAPIError ? caught.message : "No se pudo analizar el archivo");
    } finally {
      setPending(false);
    }
  }

  async function handleDownload() {
    if (downloadPending) return;

    setDownloadPending(true);
    setError(null);

    try {
      await downloadIncidentResults();
    } catch (caught) {
      setError(caught instanceof IncidentAPIError ? caught.message : "No se pudo descargar el resultado");
    } finally {
      setDownloadPending(false);
    }
  }

  return (
    <section>
      <p className="text-sm font-semibold text-nexova-accent">Operaciones</p>
      <h1 className="mt-2 text-2xl font-bold text-nexova-primary md:text-3xl">
        Analisis de incidencias
      </h1>
      <p className="mt-3 max-w-2xl text-sm text-nexova-text-secondary md:text-base">
        Selecciona el fichero CSV que deseas analizar.
      </p>

      <div className="mt-6 max-w-4xl">
        <div className="sr-only" role="status" aria-live="polite">
          {pending ? "Analizando archivo CSV" : file ? "Archivo CSV seleccionado" : "No hay archivo seleccionado"}
        </div>
        <IncidentUploader
          file={file}
          pending={pending}
          error={error}
          onFileChange={setFile}
          onSubmit={handleSubmit}
        />

        {error ? (
          <p role="alert" className="mt-4 rounded-md bg-nexova-error-bg px-4 py-3 text-sm font-medium text-nexova-error">
            <span aria-hidden="true">Error: </span>{error}
          </p>
        ) : null}

        {analysis ? (
          <div className="mt-6 space-y-6" aria-live="polite">
            <p className="rounded-md bg-nexova-success-bg px-4 py-3 text-sm font-medium text-nexova-success">
              <span aria-hidden="true">Correcto: </span>El analisis fue procesado.
            </p>
            <AnalysisSummary analysis={analysis} />

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <InvalidReasons analysis={analysis} />
              <SatisfactionIndex analysis={analysis} />
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <CategoryBreakdown analysis={analysis} />
              <StatusBreakdown analysis={analysis} />
            </div>

            <button
              type="button"
              onClick={handleDownload}
              disabled={downloadPending}
              className="min-h-11 rounded-md bg-nexova-accent px-4 text-sm font-semibold text-white transition-colors hover:bg-nexova-accent-hover disabled:cursor-not-allowed disabled:opacity-60"
            >
              {downloadPending ? "Descargando..." : "Descargar resultados CSV"}
            </button>
          </div>
        ) : null}
      </div>
    </section>
  );
}
