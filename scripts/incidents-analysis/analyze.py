import csv
import re
import sys
from collections import Counter
from datetime import date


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
VALID_CATEGORIES = {"TECHNICAL", "BILLING", "ACCESS", "HR_QUERY", "COMPLAINT"}
VALID_STATUSES = {"OPEN", "CLOSED", "DISCARDED"}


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


def main(arguments: list[str]) -> int:
    if len(arguments) != 1:
        print("Error: proporciona una ruta de archivo CSV.", file=sys.stderr)
        return 2
    try:
        count_invalid_records(validate_records(load_records(arguments[0])))
    except (OSError, UnicodeError, csv.Error, ValueError):
        print("Error: no se pudo leer un CSV válido.", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main(sys.argv[1:]))