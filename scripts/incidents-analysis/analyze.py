import csv
import re
import sys
from pathlib import Path
from collections import Counter
from dataclasses import dataclass
from datetime import date
from decimal import Decimal, ROUND_HALF_UP


REQUIRED_COLUMNS = {
    "ticket_id",
    "date",
    "client_company",
    "category",
    "description",
    "agent_id",
    "status",
    "customer_email",
}
VALID_CATEGORIES = ("TECHNICAL", "BILLING", "ACCESS", "HR_QUERY", "COMPLAINT")
VALID_STATUSES = ("OPEN", "CLOSED", "DISCARDED")
INVALID_REASONS = {
    "invalid_ticket_id": "ID de ticket inválido",
    "duplicate_ticket_id": "ID de ticket duplicado",
    "invalid_date": "Fecha inválida",
    "missing_client_company": "Empresa ausente",
    "invalid_category": "Categoría inválida o ausente",
    "invalid_description": "Descripción inválida",
    "invalid_agent_id": "Agente inválido",
    "invalid_status": "Estado inválido",
    "invalid_email": "Email inválido o ausente",
    "closed_without_score": "Ticket cerrado sin puntuación",
    "invalid_score": "Puntuación inválida",
}


@dataclass
class Analysis:
    total_records: int
    valid_records: int
    invalid_records: int
    invalid_reasons: dict[str, int]
    categories: dict[str, int]
    category_percentages: dict[str, Decimal | None]
    statuses: dict[str, int]
    status_percentages: dict[str, Decimal | None]
    scored_tickets: int
    score_distribution: dict[int, int]
    average_score: Decimal | None


def load_records(path: str) -> list[dict[str, str]]:
    with open(path, encoding="utf-8", newline="") as source:
        reader = csv.DictReader(source, strict=True)
        headers = reader.fieldnames
        if not headers or len(headers) != len(set(headers)) or not REQUIRED_COLUMNS.issubset(headers):
            raise ValueError("Invalid CSV header")

        records = []
        for record in reader:
            if None in record or any(value is None for value in record.values()):
                raise ValueError("Invalid CSV row")
            record = {key: value.strip() for key, value in record.items()}
            record.setdefault("satisfaction_score", "")
            records.append(record)
        return records


def validate_records(records: list[dict[str, str]]) -> list[set[str]]:
    seen_ticket_ids = set()
    results = []
    for record in records:
        problems = set()
        ticket_id = record["ticket_id"]
        if not re.fullmatch(r"NXV-[0-9]{6}", ticket_id):
            problems.add("invalid_ticket_id")
        if ticket_id:
            if ticket_id in seen_ticket_ids:
                problems.add("duplicate_ticket_id")
            seen_ticket_ids.add(ticket_id)

        date_value = record["date"]
        try:
            if not re.fullmatch(r"[0-9]{4}-[0-9]{2}-[0-9]{2}", date_value):
                raise ValueError
            date.fromisoformat(date_value)
        except ValueError:
            problems.add("invalid_date")

        if not record["client_company"]:
            problems.add("missing_client_company")
        if record["category"] not in VALID_CATEGORIES:
            problems.add("invalid_category")
        if len(record["description"]) < 5:
            problems.add("invalid_description")
        if not re.fullmatch(r"AGT-[0-9]{2}", record["agent_id"]):
            problems.add("invalid_agent_id")
        if record["status"] not in VALID_STATUSES:
            problems.add("invalid_status")
        if "@" not in record["customer_email"]:
            problems.add("invalid_email")
        score = record["satisfaction_score"]
        if not score:
            if record["status"] == "CLOSED":
                problems.add("closed_without_score")
        else:
            try:
                if not re.fullmatch(r"[+-]?[0-9]+", score) or not 1 <= int(score) <= 5:
                    problems.add("invalid_score")
            except ValueError:
                problems.add("invalid_score")

        results.append(problems)
    return results


def count_invalid_records(results: list[set[str]]) -> tuple[int, Counter[str]]:
    invalid_count = 0
    reasons = Counter()
    for problems in results:
        if problems:
            invalid_count += 1
            reasons.update(problems)
    return invalid_count, reasons


def percentage(count: int, total: int) -> Decimal | None:
    if total == 0:
        return None
    return (Decimal(count) * 100 / Decimal(total)).quantize(Decimal("0.1"), rounding=ROUND_HALF_UP)


def format_value(value: Decimal | None) -> str:
    return "No disponible" if value is None else str(value)


def analyze_records(records: list[dict[str, str]]) -> Analysis:
    results = validate_records(records)
    invalid_count, reasons = count_invalid_records(results)
    valid_records = [record for record, problems in zip(records, results) if not problems]
    category_counts = Counter(record["category"] for record in valid_records)
    status_counts = Counter(record["status"] for record in valid_records)
    scores = [int(record["satisfaction_score"]) for record in valid_records if record["status"] == "CLOSED" and record["satisfaction_score"]]
    score_counts = Counter(scores)
    average_score = (Decimal(sum(scores)) / Decimal(len(scores))).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP) if scores else None
    return Analysis(
        total_records=len(records),
        valid_records=len(records) - invalid_count,
        invalid_records=invalid_count,
        invalid_reasons={reason: reasons[reason] for reason in INVALID_REASONS},
        categories={category: category_counts[category] for category in VALID_CATEGORIES},
        category_percentages={category: percentage(category_counts[category], len(valid_records)) for category in VALID_CATEGORIES},
        statuses={status: status_counts[status] for status in VALID_STATUSES},
        status_percentages={status: percentage(status_counts[status], len(valid_records)) for status in VALID_STATUSES},
        scored_tickets=len(scores),
        score_distribution={score: score_counts[score] for score in range(1, 6)},
        average_score=average_score,
    )


def print_summary(analysis: Analysis) -> None:
    print("=" * 60)
    print("ANÁLISIS DE INCIDENCIAS DE NEXOVA")
    print("=" * 60)
    print(f"{'Total de registros':<36} {analysis.total_records:>5}")
    print(f"{'Registros válidos':<36} {analysis.valid_records:>5}")
    print(f"{'Registros inválidos':<36} {analysis.invalid_records:>5}")
    print("\nMOTIVOS DE INVALIDACIÓN")
    for reason, label in INVALID_REASONS.items():
        print(f"{label:<36} {analysis.invalid_reasons[reason]:>5}")
    print("\nCATEGORÍAS (registros válidos)")
    for category, count in analysis.categories.items():
        value = analysis.category_percentages[category]
        displayed = f"{value}%" if value is not None else format_value(value)
        print(f"{category:<36} {count:>5}  ({displayed})")
    print("\nESTADOS (registros válidos)")
    for status, count in analysis.statuses.items():
        value = analysis.status_percentages[status]
        displayed = f"{value}%" if value is not None else format_value(value)
        print(f"{status:<36} {count:>5}  ({displayed})")
    print("\nSATISFACCIÓN (tickets cerrados válidos)")
    print(f"Tickets puntuados: {analysis.scored_tickets} de {analysis.statuses['CLOSED']}")
    print(f"Puntuación media: {format_value(analysis.average_score)}")
    for score, count in analysis.score_distribution.items():
        print(f"{f'Puntuación {score}':<36} {count:>5}")
    print("=" * 60)


def metric_rows(analysis: Analysis) -> list[list[str]]:
    rows = [
        ["total_records", str(analysis.total_records)],
        ["valid_records", str(analysis.valid_records)],
        ["invalid_records", str(analysis.invalid_records)],
    ]
    for reason, label in INVALID_REASONS.items():
        rows.append([f"invalid_reason:{label}", str(analysis.invalid_reasons[reason])])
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
        rows.append([f"score:{score}:count", str(count)])
    rows.append(["average_score", "" if analysis.average_score is None else str(analysis.average_score)])
    return rows


def ask_overwrite() -> bool:
    while True:
        try:
            answer = input("results.csv ya existe. ¿Sobrescribir? [s / n]: ").strip().lower()
        except EOFError:
            return False
        if answer in {"s", "n"}:
            return answer == "s"
        print("Introduce s para sobrescribir o n para cancelar.")


def export_results(analysis: Analysis, output_path: str = "results.csv", source_path: str | None = None) -> bool:
    destination_path = Path(output_path)
    if source_path:
        source = Path(source_path)
        try:
            if destination_path.resolve() == source.resolve():
                print("Error: no se puede sobrescribir el archivo de entrada.", file=sys.stderr)
                return False
            if destination_path.exists() and source.exists() and destination_path.samefile(source):
                print("Error: no se puede sobrescribir el archivo de entrada.", file=sys.stderr)
                return False
        except (OSError, RuntimeError):
            print("Error: no se pudo validar el destino de exportación.", file=sys.stderr)
            return False
    if destination_path.exists() and not ask_overwrite():
        print("Exportación cancelada.")
        return False
    rows = metric_rows(analysis)
    try:
        with open(output_path, "w", encoding="utf-8", newline="") as destination:
            writer = csv.writer(destination)
            writer.writerow(["metric", "value"])
            writer.writerows(rows)
    except (OSError, UnicodeError, csv.Error):
        print("Error: no se pudo exportar el archivo CSV.", file=sys.stderr)
        return False
    print("Resultados exportados correctamente.")
    return True


def ask_export() -> bool:
    while True:
        try:
            answer = input("¿Deseas exportar los resultados a CSV? [s / n]: ").strip().lower()
        except EOFError:
            return False
        if answer in {"s", "n"}:
            return answer == "s"
        print("Introduce s para exportar o n para finalizar.")


def main(arguments: list[str]) -> int:
    if len(arguments) != 1:
        print("Error: proporciona una ruta de archivo CSV.", file=sys.stderr)
        return 2
    try:
        analysis = analyze_records(load_records(arguments[0]))
    except (OSError, UnicodeError, csv.Error, ValueError):
        print("Error: no se pudo leer un CSV válido.", file=sys.stderr)
        return 1
    print_summary(analysis)
    if ask_export():
        export_results(analysis, source_path=arguments[0])
    return 0


if __name__ == "__main__":
    raise SystemExit(main(sys.argv[1:]))