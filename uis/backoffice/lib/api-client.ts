import type { APIErrorResponse } from "@/types/incidents";

export class IncidentAPIError extends Error {
  constructor(message: string, public readonly status: number | null = null) {
    super(message);
    this.name = "IncidentAPIError";
  }
}

export function getAPIBaseURL(): string {
  const configured = process.env.NEXT_PUBLIC_API_URL?.trim();
  return configured ? configured.replace(/\/$/, "") : "http://127.0.0.1:8000";
}

export async function requestJSON<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;

  try {
    response = await fetch(`${getAPIBaseURL()}${path}`, init);
  } catch {
    throw new IncidentAPIError("No se pudo conectar con el servicio", null);
  }

  if (!response.ok) {
    let detail = "No se pudo completar la operacion";

    try {
      const body = (await response.json()) as APIErrorResponse;
      if (typeof body.detail === "string" && body.detail) {
        detail = body.detail;
      }
    } catch {
      detail = "No se pudo completar la operacion";
    }

    throw new IncidentAPIError(detail, response.status);
  }

  return (await response.json()) as T;
}
