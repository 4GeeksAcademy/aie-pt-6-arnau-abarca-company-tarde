import csv
from io import StringIO

from fastapi import APIRouter, HTTPException, UploadFile, File
from fastapi.responses import Response

from app.schemas.incidents import AnalysisResponse, APIErrorResponse
from app.services.incident_analysis import Analysis, InvalidCSVError, analyze_csv


router = APIRouter(prefix="/api/incidents", tags=["Incidents"])

_last_analysis: Analysis | None = None


def _to_response(analysis: Analysis) -> AnalysisResponse:
    return AnalysisResponse(
        total_records=analysis.total_records,
        valid_records=analysis.valid_records,
        invalid_records=analysis.invalid_records,
        invalid_reasons=analysis.invalid_reasons,
        categories=analysis.categories,
        category_percentages=analysis.category_percentages,
        statuses=analysis.statuses,
        status_percentages=analysis.status_percentages,
        scored_tickets=analysis.scored_tickets,
        score_distribution=analysis.score_distribution,
        average_score=analysis.average_score,
    )


@router.post(
    "/analyze",
    response_model=AnalysisResponse,
    responses={
        400: {"model": APIErrorResponse},
        422: {"model": APIErrorResponse},
        500: {"model": APIErrorResponse},
    },
)
async def analyze_incidents(file: UploadFile | None = File(default=None)) -> AnalysisResponse:
    global _last_analysis

    if file is None:
        raise HTTPException(status_code=400, detail="Archivo CSV requerido")

    if not file.filename:
        raise HTTPException(status_code=400, detail="Archivo CSV requerido")

    if not file.filename.lower().endswith(".csv"):
        raise HTTPException(status_code=400, detail="El archivo debe tener formato CSV")

    content = await file.read()
    if not content:
        raise HTTPException(status_code=400, detail="El archivo CSV está vacío")

    try:
        csv_text = content.decode("utf-8")
    except UnicodeDecodeError:
        raise HTTPException(status_code=400, detail="El CSV debe usar codificación UTF-8")

    try:
        analysis = analyze_csv(csv_text)
    except InvalidCSVError as error:
        raise HTTPException(status_code=422, detail=str(error))
    except Exception:
        raise HTTPException(status_code=500, detail="No se pudo procesar el archivo")

    _last_analysis = analysis
    return _to_response(analysis)


def _analysis_to_metric_rows(analysis: Analysis) -> list[list[str]]:
    rows: list[list[str]] = [
        ["total_records", str(analysis.total_records)],
        ["valid_records", str(analysis.valid_records)],
        ["invalid_records", str(analysis.invalid_records)],
    ]

    for reason, count in analysis.invalid_reasons.items():
        rows.append([f"invalid_reason:{reason}", str(count)])

    for category, count in analysis.categories.items():
        rows.append([f"category:{category}:count", str(count)])
        percentage = analysis.category_percentages[category]
        rows.append([f"category:{category}:percentage", "" if percentage is None else str(percentage)])

    for status, count in analysis.statuses.items():
        rows.append([f"status:{status}:count", str(count)])
        percentage = analysis.status_percentages[status]
        rows.append([f"status:{status}:percentage", "" if percentage is None else str(percentage)])

    rows.append(["scored_closed_tickets", str(analysis.scored_tickets)])
    for score, count in analysis.score_distribution.items():
        rows.append([f"{score}:count", str(count)])
    rows.append(["average_score", "" if analysis.average_score is None else str(analysis.average_score)])
    return rows


@router.get(
    "/results/export",
    responses={404: {"model": APIErrorResponse}, 500: {"model": APIErrorResponse}},
)
async def export_results() -> Response:
    if _last_analysis is None:
        raise HTTPException(status_code=404, detail="No existe un análisis exportable")

    try:
        output = StringIO(newline="")
        writer = csv.writer(output)
        writer.writerow(["metric", "value"])
        writer.writerows(_analysis_to_metric_rows(_last_analysis))
        content = output.getvalue()
    except Exception:
        raise HTTPException(status_code=500, detail="No se pudo generar la exportación")

    return Response(
        content=content,
        media_type="text/csv",
        headers={"Content-Disposition": 'attachment; filename="results.csv"'},
    )
