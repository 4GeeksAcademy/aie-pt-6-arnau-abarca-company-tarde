import { apiRequest } from "./api-client";
import type {
  RecordCreate,
  RecordOut,
  RecordPatch,
  RecordsListResponse,
  RecordStage,
  RecordStatus,
} from "../types/api";

export interface RecordFilters {
  status?: RecordStatus;
  stage?: RecordStage;
  search?: string;
  page?: number;
  limit?: number;
}

export async function listRecords(filters: RecordFilters = {}) {
  const params = new URLSearchParams();

  for (const [key, value] of Object.entries(filters)) {
    if (value !== undefined) {
      params.set(key, String(value));
    }
  }

  const query = params.toString();
  return apiRequest<RecordsListResponse>(query ? `/records?${query}` : "/records");
}

export async function getRecord(id: string) {
  return apiRequest<RecordOut>(`/records/${encodeURIComponent(id)}`);
}

export async function createRecord(record: RecordCreate) {
  return apiRequest<RecordOut>("/records", { method: "POST", body: record });
}

export async function replaceRecord(id: string, record: RecordCreate) {
  return apiRequest<RecordOut>(`/records/${encodeURIComponent(id)}`, {
    method: "PUT",
    body: record,
  });
}

export async function patchRecord(id: string, changes: RecordPatch) {
  return apiRequest<RecordOut>(`/records/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: changes,
  });
}