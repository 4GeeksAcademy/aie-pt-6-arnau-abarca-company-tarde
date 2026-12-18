import type { AnalysisResponse } from "@/types/incidents";
import { IncidentAPIError, getAPIBaseURL, requestJSON } from "@/lib/api-client";

export async function analyzeIncidentFile(file: File): Promise<AnalysisResponse> {
  const formData = new FormData();
  formData.append("file", file);

  return requestJSON<AnalysisResponse>("/api/incidents/analyze", {
    method: "POST",
    body: formData,
  });
}

export async function downloadIncidentResults(): Promise<void> {
  let response: Response;

  try {
    response = await fetch(`${getAPIBaseURL()}/api/incidents/results/export`, {
      method: "GET",
    });
  } catch {
    throw new IncidentAPIError("No se pudo conectar con el servicio", null);
  }

  if (!response.ok) {
    if (response.status === 404) {
      throw new IncidentAPIError("No existe un analisis reciente disponible", 404);
    }
    throw new IncidentAPIError("No se pudieron descargar los resultados", response.status);
  }

  const blob = await response.blob();
  if (!blob.size) {
    throw new IncidentAPIError("La descarga no contiene resultados", response.status);
  }

  const downloadURL = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = downloadURL;
  link.download = "results.csv";
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(downloadURL);
}
