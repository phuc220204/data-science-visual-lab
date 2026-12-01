"""Filter in SQL, then aggregate pandas chunks into an atomic staging table."""

import argparse
import os
from collections import Counter

import pandas as pd
from sqlalchemy import create_engine, text

QUERY = text(
    "SELECT region, amount FROM orders WHERE status = :status AND amount >= :minimum"
)


def stage(engine, minimum=0):
    totals = Counter()
    with engine.begin() as connection:
        for chunk in pd.read_sql_query(
            QUERY,
            connection,
            params={"status": "paid", "minimum": minimum},
            chunksize=2,
        ):
            totals.update(chunk.groupby("region")["amount"].sum().to_dict())
        payload = pd.DataFrame(
            sorted(totals.items()), columns=["region", "revenue_cents"]
        )
        connection.execute(
            text(
                "CREATE TABLE IF NOT EXISTS staging (region TEXT PRIMARY KEY, revenue_cents INTEGER)"
            )
        )
        connection.execute(text("DELETE FROM staging"))
        payload.to_sql("staging", connection, if_exists="append", index=False)
    return dict(totals)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--demo", action="store_true")
    args = parser.parse_args()
    if args.demo:
        engine = create_engine("sqlite://")
        with engine.begin() as connection:
            connection.execute(
                text("CREATE TABLE orders (region TEXT, amount INTEGER, status TEXT)")
            )
            connection.execute(
                text("INSERT INTO orders VALUES (:region, :amount, :status)"),
                [
                    {"region": "east", "amount": 120, "status": "paid"},
                    {"region": "east", "amount": 130, "status": "paid"},
                    {"region": "west", "amount": 200, "status": "paid"},
                    {"region": "west", "amount": 999, "status": "pending"},
                ],
            )
    else:
        engine = create_engine(os.environ["DS100_DEMO_DATABASE_URL"])
    try:
        print(stage(engine))
    finally:
        engine.dispose()


if __name__ == "__main__":
    main()
