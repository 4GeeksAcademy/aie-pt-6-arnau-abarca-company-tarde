import { apiRequest } from "./api-client";
import type { NoteCreate, NotesListResponse } from "../types/api";

export async function listNotes(recordId: string) {
  return apiRequest<NotesListResponse>(`/records/${encodeURIComponent(recordId)}/notes`);
}

export async function createNote(recordId: string, note: NoteCreate) {
  return apiRequest<unknown>(`/records/${encodeURIComponent(recordId)}/notes`, {
    method: "POST",
    body: note,
  });
}

export async function deleteNote(recordId: string, noteId: string) {
  return apiRequest<void>(
    `/records/${encodeURIComponent(recordId)}/notes/${encodeURIComponent(noteId)}`,
    { method: "DELETE" },
  );
}