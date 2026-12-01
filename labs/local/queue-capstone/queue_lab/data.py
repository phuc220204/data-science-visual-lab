"""Read and validate the capstone's synthetic CSV."""

import csv
from datetime import date
from pathlib import Path

DATA = Path(__file__).resolve().parents[1] / "data" / "tickets.csv"


def read_tickets(path=DATA):
    with path.open(newline="", encoding="utf-8") as stream:
        rows = [
            {
                "ticket_id": item["ticket_id"],
                "opened": date.fromisoformat(item["opened"]),
                "channel": item["channel"],
                "backlog": int(item["backlog"]),
                "priority": int(item["priority"]),
                "breach": int(item["breach"]),
            }
            for item in csv.DictReader(stream)
        ]
    if len({row["ticket_id"] for row in rows}) != len(rows):
        raise ValueError("duplicate ticket_id")
    if any(row["breach"] not in (0, 1) for row in rows):
        raise ValueError("invalid breach label")
    return sorted(rows, key=lambda row: (row["opened"], row["ticket_id"]))
