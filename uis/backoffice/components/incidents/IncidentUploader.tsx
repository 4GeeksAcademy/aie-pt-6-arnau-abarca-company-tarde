"use client";

import { useRef, useState } from "react";
import type { ChangeEvent, DragEvent } from "react";

export type IncidentUploaderProps = {
  file: File | null;
  pending: boolean;
  error: string | null;
  onFileChange: (file: File | null) => void;
  onSubmit: () => void;
};

function isCSV(file: File): boolean {
  return file.name.toLowerCase().endsWith(".csv") || file.type === "text/csv";
}

export default function IncidentUploader({
  file,
  pending,
  error,
  onFileChange,
  onSubmit,
}: IncidentUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragActive, setDragActive] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  function selectFiles(files: FileList | null) {
    if (!files) return;

    if (files.length !== 1) {
      setLocalError("Selecciona un unico archivo CSV.");
      return;
    }

    const selected = files[0];
    if (!isCSV(selected)) {
      setLocalError("El archivo debe tener extension .csv.");
      return;
    }

    if (selected.size === 0) {
      setLocalError("El archivo CSV está vacío.");
      return;
    }

    setLocalError(null);
    onFileChange(selected);
  }

  function handleInputChange(event: ChangeEvent<HTMLInputElement>) {
    selectFiles(event.target.files);
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setDragActive(false);
    if (!pending) selectFiles(event.dataTransfer.files);
  }

  function clearFile() {
    setLocalError(null);
    onFileChange(null);
    if (inputRef.current) inputRef.current.value = "";
  }

  const visibleError = localError ?? error;

  return (
    <div className="rounded-lg border border-nexova-border bg-white p-4 sm:p-6">
      <h2 className="mb-4 text-lg font-semibold text-nexova-primary">
        Cargar archivo CSV
      </h2>
      <div
        className={`rounded-lg border-2 border-dashed px-4 py-8 text-center transition-colors sm:px-6 ${
          dragActive
            ? "border-nexova-accent bg-nexova-surface"
            : "border-nexova-border bg-white"
        }`}
        role="group"
        aria-label="Zona para cargar un archivo CSV"
        onDragEnter={(event) => {
          event.preventDefault();
          setDragActive(true);
        }}
        onDragOver={(event) => event.preventDefault()}
        onDragLeave={() => setDragActive(false)}
        onDrop={handleDrop}
      >
        <input
          ref={inputRef}
          id="incident-csv"
          type="file"
          accept=".csv,text/csv"
          multiple={false}
          className="sr-only"
          disabled={pending}
          onChange={handleInputChange}
          aria-describedby={visibleError ? "incident-csv-error" : "incident-csv-help"}
        />

        {file ? (
          <div>
            <p className="text-sm font-semibold text-nexova-text-primary">
              {file.name}
            </p>
            <p className="mt-1 text-xs text-nexova-text-secondary">
              Archivo CSV seleccionado
            </p>
          </div>
        ) : (
          <div>
            <p className="text-sm font-semibold text-nexova-text-primary">
              Arrastra el CSV aquí
            </p>
            <p className="mt-1 text-xs text-nexova-text-secondary">
              o usa el selector de archivo
            </p>
          </div>
        )}

        <p id="incident-csv-help" className="sr-only">
          Seleccione o arrastre un unico archivo con extension CSV.
        </p>

        <div className="mt-4 flex flex-wrap justify-center gap-3">
          <label
            htmlFor="incident-csv"
            className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-md border border-nexova-accent px-4 text-sm font-semibold text-nexova-accent transition-colors hover:bg-nexova-surface"
          >
            {file ? "Reemplazar" : "Seleccionar CSV"}
          </label>

          {file ? (
            <button
              type="button"
              onClick={clearFile}
              disabled={pending}
              className="min-h-11 rounded-md border border-nexova-border px-4 text-sm font-semibold text-nexova-text-primary transition-colors hover:bg-nexova-surface disabled:cursor-not-allowed disabled:opacity-60"
            >
              Quitar
            </button>
          ) : null}
        </div>
      </div>

      {visibleError ? (
        <p
          id="incident-csv-error"
          role="alert"
          className="mt-3 rounded-md bg-nexova-error-bg px-3 py-2 text-sm font-medium text-nexova-error"
        >
          {visibleError}
        </p>
      ) : null}

      <button
        type="button"
        onClick={onSubmit}
        disabled={!file || pending}
        className="mt-4 min-h-11 w-full rounded-md bg-nexova-accent px-4 text-sm font-semibold text-white transition-colors hover:bg-nexova-accent-hover disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
      >
        {pending ? "Analizando..." : "Analizar CSV"}
      </button>
    </div>
  );
}
