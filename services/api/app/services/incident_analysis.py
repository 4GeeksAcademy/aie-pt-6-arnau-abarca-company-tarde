import csv
import re
from collections import Counter
from dataclasses import dataclass
from datetime import date
from decimal import Decimal, ROUND_HALF_UP
from io import StringIO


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
INVALID_REASONS = (
    "invalid_ticket_id",
    "duplicate_ticket_id",
    "invalid_date",
    "missing_client_company",
    "invalid_category",
    "invalid_description",
    "invalid_agent_id",
    "invalid_status",
    "invalid_email",
    "closed_without_score",
    "invalid_score",
)


class InvalidCSVError(ValueError):
    pass


@dataclass
class Analysis:
    total_records: int
    valid_records: int
    invalid_records: int
    invalid_reasons: dict[str, int]
    categories: dict[str, int]
    category_percentages: dict[str, float | None]
    statuses: dict[str, int]
    status_percentages: dict[str, float | None]
    scored_tickets: int
    score_distribution: dict[str, int]
    average_score: float | None


def load_records(csv_text: str) -> list[dict[str, str]]:
    if not csv_text:
        raise InvalidCSVError("El archivo CSV está vacío")

    reader = csv.DictReader(StringIO(csv_text), strict=True)
    headers = reader.fieldnames
    if not headers or len(headers) != len(set(headers)) or not REQUIRED_COLUMNS.issubset(headers):
        raise InvalidCSVError("El CSV no contiene el encabezado requerido")

    records: list[dict[str, str]] = []
    for record in reader:
        if None in record or any(value is None for value in record.values()):
            raise InvalidCSVError("El CSV contiene una fila mal formada")
        normalized = {key: value.strip() for key, value in record.items()}
        normalized.setdefault("satisfaction_score", "")
        records.append(normalized)
    return records


def validate_records(records: list[dict[str, str]]) -> list[set[str]]:
    seen_ticket_ids: set[str] = set()
    results: list[set[str]] = []

    for record in records:
        problems: set[str] = set()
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
            if not re.fullmatch(r"[+-]?[0-9]+", score):
                problems.add("invalid_score")
            elif not 1 <= int(score) <= 5:
                problems.add("invalid_score")

        results.append(problems)

    return results


def percentage(count: int, total: int) -> float | None:
    if total == 0:
        return None
    value = (Decimal(count) * 100 / Decimal(total)).quantize(
        Decimal("0.1"), rounding=ROUND_HALF_UP
    )
    return float(value)


def analyze_csv(csv_text: str) -> Analysis:
    records = load_records(csv_text)
    results = validate_records(records)

    invalid_records = sum(1 for problems in results if problems)
    reason_counts = Counter(
        reason
        for problems in results
        for reason in problems
    )

    valid_records = [
        record
        for record, problems in zip(records, results)
        if not problems
    ]
    category_counts = Counter(record["category"] for record in valid_records)
    status_counts = Counter(record["status"] for record in valid_records)

    scores = [
        int(record["satisfaction_score"])
        for record in valid_records
        if record["status"] == "CLOSED" and record["satisfaction_score"]
    ]
    score_counts = Counter(scores)

    average_score = None
    if scores:
        average_score = float(
            (Decimal(sum(scores)) / Decimal(len(scores))).quantize(
                Decimal("0.01"), rounding=ROUND_HALF_UP
            )
        )

    return Analysis(
        total_records=len(records),
        valid_records=len(valid_records),
        invalid_records=invalid_records,
        invalid_reasons={reason: reason_counts[reason] for reason in INVALID_REASONS},
        categories={category: category_counts[category] for category in VALID_CATEGORIES},
        category_percentages={
            category: percentage(category_counts[category], len(valid_records))
            for category in VALID_CATEGORIES
        },
        statuses={status: status_counts[status] for status in VALID_STATUSES},
        status_percentages={
            status: percentage(status_counts[status], len(valid_records))
            for status in VALID_STATUSES
        },
        scored_tickets=len(scores),
        score_distribution={
            f"score_{score}": score_counts[score]
            for score in range(1, 6)
        },
        average_score=average_score,
    )
