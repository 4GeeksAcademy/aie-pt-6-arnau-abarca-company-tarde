export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number | null,
    public readonly details?: unknown,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export type ApiRequestOptions = Omit<RequestInit, "body"> & {
  body?: unknown;
};

export async function apiRequest<T>(
  path: string,
  options: ApiRequestOptions = {},
): Promise<T | undefined> {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL;

  if (!baseUrl) {
    throw new ApiError("La URL de la API no está configurada.", null);
  }

  const headers = new Headers(options.headers);
  const { body, ...requestOptions } = options;

  if (body !== undefined) {
    headers.set("Content-Type", "application/json");
  }

  let response: Response;

  try {
    response = await fetch(`${baseUrl.replace(/\/$/, "")}/${path.replace(/^\//, "")}`, {
      ...requestOptions,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError("No se pudo conectar con la API.", null);
  }

  if (!response.ok) {
    const details: unknown = await response.json().catch(() => undefined);
    throw new ApiError("La API no pudo completar la solicitud.", response.status, details);
  }

  if (response.status === 204) {
    return undefined;
  }

  try {
    return (await response.json()) as T;
  } catch {
    throw new ApiError("La API devolvió una respuesta inválida.", response.status);
  }
}