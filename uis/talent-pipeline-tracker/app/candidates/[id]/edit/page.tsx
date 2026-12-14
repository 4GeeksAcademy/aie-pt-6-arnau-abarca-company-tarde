import Link from "next/link";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { CandidateEditForm } from "../../../../components/candidates/CandidateEditForm";
import { ApiError, apiRequest } from "../../../../lib/api-client";
import type { RecordOut } from "../../../../types/api";

export const instant = false;

interface EditCandidatePageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ returnTo?: string | string[] }>;
}

export default async function EditCandidatePage({
  params,
  searchParams,
}: EditCandidatePageProps) {
  await connection();

  const { id } = await params;
  const query = await searchParams;
  const rawReturnTo = Array.isArray(query.returnTo)
    ? query.returnTo[0]
    : query.returnTo;
  const returnTo = rawReturnTo?.startsWith("/") && !rawReturnTo.startsWith("//")
    ? rawReturnTo
    : `/candidates/${encodeURIComponent(id)}`;

  let record: RecordOut;

  try {
    const response = await apiRequest<RecordOut>(
      `/records/${encodeURIComponent(id)}`,
    );

    if (!response) {
      notFound();
    }

    record = response;
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      notFound();
    }

    throw error;
  }

  return (
    <main className="mx-auto min-h-full w-full max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      <Link
        href={`/candidates/${encodeURIComponent(id)}?returnTo=${encodeURIComponent(returnTo)}`}
        className="inline-flex min-h-11 items-center rounded-md border-2 border-nexova-text-secondary px-4 py-2 text-sm font-semibold text-nexova-primary"
      >
        Volver al detalle
      </Link>

      <header className="mt-6">
        <p className="text-sm font-semibold text-nexova-accent">Editar candidatura</p>
        <h1 className="mt-1 text-2xl font-bold text-nexova-primary md:text-3xl">
          {record.full_name}
        </h1>
      </header>

      <div className="mt-6">
        <CandidateEditForm record={record} returnTo={returnTo} />
      </div>
    </main>
  );
}
