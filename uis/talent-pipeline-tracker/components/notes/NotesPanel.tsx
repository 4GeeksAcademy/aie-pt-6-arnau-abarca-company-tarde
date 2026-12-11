"use client";

import { useCallback, useEffect, useState } from "react";
import { ApiError } from "../../lib/api-client";
import { createNote, deleteNote, listNotes } from "../../lib/notes-api";
import type { NoteOut } from "../../types/api";
import { AsyncState } from "../ui/AsyncState";

interface NotesPanelProps {
  recordId: string;
  onNotesCountChange?: (count: number) => void;
}

function formatNoteDate(value: string): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat("es-ES", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

export function NotesPanel({ recordId, onNotesCountChange }: NotesPanelProps) {
  const [notes, setNotes] = useState<NoteOut[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [content, setContent] = useState("");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [deletingNoteId, setDeletingNoteId] = useState<string | null>(null);

  const loadNotes = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await listNotes(recordId);
      const loadedNotes = response?.data ?? [];
      setNotes(loadedNotes);
      onNotesCountChange?.(loadedNotes.length);
    } catch (requestError) {
      setError(
        requestError instanceof ApiError
          ? requestError.message
          : "No se pudieron cargar las notas.",
      );
    } finally {
      setLoading(false);
    }
  }, [recordId, onNotesCountChange]);

  useEffect(() => {
    let active = true;

    async function fetchInitialNotes() {
      try {
        const response = await listNotes(recordId);
        if (active) {
          const loadedNotes = response?.data ?? [];
          setNotes(loadedNotes);
          onNotesCountChange?.(loadedNotes.length);
        }
      } catch (requestError) {
        if (active) {
          setError(
            requestError instanceof ApiError
              ? requestError.message
              : "No se pudieron cargar las notas.",
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void fetchInitialNotes();

    return () => {
      active = false;
    };
  }, [recordId, onNotesCountChange]);

  async function handleCreate(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmedContent = content.trim();

    if (!trimmedContent) {
      setMessage("Escribe una nota antes de enviarla.");
      return;
    }

    setSaving(true);
    setMessage(null);

    try {
      await createNote(recordId, { content: trimmedContent });
      const response = await listNotes(recordId);
      const updatedNotes = response?.data ?? [];
      setNotes(updatedNotes);
      onNotesCountChange?.(updatedNotes.length);
      setContent("");
      setMessage("Nota añadida.");
    } catch (requestError) {
      setMessage(
        requestError instanceof ApiError
          ? "No se pudo añadir la nota."
          : "No se pudo añadir la nota.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(noteId: string) {
    setDeletingNoteId(noteId);
    setMessage(null);

    try {
      await deleteNote(recordId, noteId);
      const response = await listNotes(recordId);
      const updatedNotes = response?.data ?? [];
      setNotes(updatedNotes);
      onNotesCountChange?.(updatedNotes.length);
      setMessage("Nota eliminada.");
    } catch (requestError) {
      setMessage(
        requestError instanceof ApiError
          ? "No se pudo eliminar la nota."
          : "No se pudo eliminar la nota.",
      );
    } finally {
      setDeletingNoteId(null);
    }
  }

  return (
    <section className="mt-6 rounded-lg border border-nexova-border bg-white p-5" aria-labelledby="notes-title">
      <h2 id="notes-title" className="text-lg font-semibold text-nexova-primary">
        Notas internas
      </h2>

      <form onSubmit={handleCreate} className="mt-4">
        <label className="grid gap-2 text-sm font-semibold text-nexova-primary">
          Nueva nota
          <textarea
            value={content}
            onChange={(event) => setContent(event.target.value)}
            rows={3}
            disabled={saving}
            className="rounded-md border-2 border-nexova-text-secondary bg-white px-3 py-2 font-normal text-nexova-primary"
            placeholder="Escribe una nota interna"
          />
        </label>
        <button
          type="submit"
          disabled={saving}
          className="mt-3 min-h-11 rounded-md bg-nexova-accent px-4 py-2 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60"
        >
          {saving ? "Añadiendo..." : "Añadir nota"}
        </button>
        {message ? (
          <p role="status" className="mt-3 text-sm text-nexova-text-secondary">
            {message}
          </p>
        ) : null}
      </form>

      <div className="mt-4">
        <AsyncState
          loading={loading}
          error={error}
          empty={notes.length === 0 && !loading && !error}
          emptyTitle="No hay notas"
          emptyDescription="Todavía no se han registrado notas para esta candidatura."
          onRetry={() => void loadNotes()}
        >
          <ul className="space-y-3">
            {notes.map((note) => (
              <li key={note.id} className="rounded-md border border-nexova-border bg-nexova-surface px-4 py-3">
                <p className="whitespace-pre-wrap text-sm text-nexova-primary">{note.content}</p>
                <time className="mt-2 block text-xs text-nexova-text-secondary" dateTime={note.created_at}>
                  {formatNoteDate(note.created_at)}
                </time>
                <button
                  type="button"
                  disabled={deletingNoteId === note.id}
                  onClick={() => void handleDelete(note.id)}
                  className="mt-3 min-h-11 rounded-md border-2 border-nexova-error px-3 py-2 text-xs font-semibold text-nexova-error disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {deletingNoteId === note.id ? "Eliminando..." : "Eliminar"}
                </button>
              </li>
            ))}
          </ul>
        </AsyncState>
      </div>
    </section>
  );
}
