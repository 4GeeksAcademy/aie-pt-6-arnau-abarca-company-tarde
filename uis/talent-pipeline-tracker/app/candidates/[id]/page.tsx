import { connection } from "next/server";
import { notFound } from "next/navigation";
import { CandidateDetail } from "../../../components/candidates/CandidateDetail";
import { ApiError, apiRequest } from "../../../lib/api-client";
import type { RecordOut } from "../../../types/api";

export const instant = false;

interface CandidatePageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ returnTo?: string | string[] }>;
}

export default async function CandidatePage({
  params,
  searchParams,
}: CandidatePageProps) {
  await connection();
  const { id } = await params;
  const query = await searchParams;
  const rawReturnTo = Array.isArray(query.returnTo) ? query.returnTo[0] : query.returnTo;
  const returnTo = rawReturnTo?.startsWith("/") && !rawReturnTo.startsWith("//")
    ? rawReturnTo
    : "/";

  let record: RecordOut;

  try {
    const response = await apiRequest<RecordOut>(`/records/${encodeURIComponent(id)}`);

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

  return <CandidateDetail record={record} returnTo={returnTo} />;
}
