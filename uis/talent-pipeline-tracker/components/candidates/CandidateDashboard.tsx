"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ApiError } from "../../lib/api-client";
import { RECORD_STATUS_OPTIONS, RECORD_STAGE_OPTIONS } from "../../lib/labels";
import { listRecords } from "../../lib/records-api";
import type { RecordOut, RecordStage, RecordStatus } from "../../types/api";
import { AsyncState } from "../ui/AsyncState";
import { CandidateFilters } from "./CandidateFilters";
import { CandidateList } from "./CandidateList";

function isRecordStatus(value: string | null): value is RecordStatus {
  return RECORD_STATUS_OPTIONS.some((option) => option.value === value);
}

function isRecordStage(value: string | null): value is RecordStage {
  return RECORD_STAGE_OPTIONS.some((option) => option.value === value);
}

export function CandidateDashboard() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const statusParam = searchParams.get("status");
  const stageParam = searchParams.get("stage");
  const status = isRecordStatus(statusParam) ? statusParam : null;
  const stage = isRecordStage(stageParam) ? stageParam : null;
  const search = searchParams.get("search")?.trim() ?? "";
  const parsedPage = Number(searchParams.get("page") ?? "1");
  const parsedLimit = Number(searchParams.get("limit") ?? "20");
  const page = Number.isInteger(parsedPage) && parsedPage >= 1 ? parsedPage : 1;
  const limit = Number.isInteger(parsedLimit) && parsedLimit > 0 ? parsedLimit : 20;

  const [records, setRecords] = useState<RecordOut[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;

    async function fetchRecords() {
      try {
        const response = await listRecords({
          status: status ?? undefined,
          stage: stage ?? undefined,
          search: search || undefined,
          page,
          limit,
        });
        if (active) {
          setRecords(response?.data ?? []);
          setTotal(response?.total ?? 0);
        }
      } catch (requestError) {
        if (active) {
          setError(
            requestError instanceof ApiError
              ? requestError.message
              : "No se pudo cargar el listado.",
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void fetchRecords();

    return () => {
      active = false;
    };
  }, [status, stage, search, page, limit, reloadKey]);

  function updateFilter(name: "status" | "stage" | "search" | "limit", value: string | null) {
    const params = new URLSearchParams(searchParams.toString());

    if (value) {
      params.set(name, value);
    } else {
      params.delete(name);
    }

    params.delete("page");
    setLoading(true);
    setError(null);
    router.replace(params.size ? `/?${params.toString()}` : "/");
  }

  function updatePage(nextPage: number) {
    const params = new URLSearchParams(searchParams.toString());
    params.set("page", String(nextPage));
    setLoading(true);
    setError(null);
    router.replace(`/?${params.toString()}`, { scroll: false });
  }

  function retry() {
    setLoading(true);
    setError(null);
    setReloadKey((current) => current + 1);
  }

  return (
    <main className="mx-auto min-h-full w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-nexova-accent">Nexova</p>
          <h1 className="mt-1 text-2xl font-bold text-nexova-primary md:text-3xl">
            Candidaturas
          </h1>
        </div>
        <Link
          href="/candidates/new"
          className="inline-flex min-h-11 items-center rounded-md bg-nexova-accent px-4 py-2 text-sm font-semibold text-white"
        >
          Nueva candidatura
        </Link>
      </header>

      <CandidateFilters
        status={status}
        stage={stage}
        search={search}
        limit={limit}
        onStatusChange={(value) => updateFilter("status", value)}
        onStageChange={(value) => updateFilter("stage", value)}
        onSearchChange={(value) => updateFilter("search", value.trim() || null)}
        onLimitChange={(value) => updateFilter("limit", String(value))}
      />

      <AsyncState
        loading={loading}
        error={error}
        empty={records.length === 0 && !loading && !error}
        onRetry={retry}
      >
        <CandidateList
          records={records}
          returnTo={searchParams.size ? `/?${searchParams.toString()}` : `/`}
        />

        {total > 0 ? (
          <nav aria-label="Paginación de candidaturas" className="mt-4 flex items-center justify-between">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => updatePage(page - 1)}
              className="min-h-11 rounded-md border-2 border-nexova-text-secondary px-4 py-2 text-sm font-semibold text-nexova-primary disabled:cursor-not-allowed disabled:opacity-50"
            >
              Anterior
            </button>
            <p className="text-sm text-nexova-text-secondary">
              Página {page} de {Math.max(1, Math.ceil(total / limit))}
            </p>
            <button
              type="button"
              disabled={page >= Math.ceil(total / limit)}
              onClick={() => updatePage(page + 1)}
              className="min-h-11 rounded-md border-2 border-nexova-text-secondary px-4 py-2 text-sm font-semibold text-nexova-primary disabled:cursor-not-allowed disabled:opacity-50"
            >
              Siguiente
            </button>
          </nav>
        ) : null}
      </AsyncState>
    </main>
  );
}
