"""Execute an extract/validate/transform/train/evaluate DAG locally."""

import argparse
import json
from pathlib import Path

from prefect import flow, task


@task(retries=1, retry_delay_seconds=0.1)
def extract(directory):
    marker = directory / "first-attempt"
    if not marker.exists():
        marker.write_text("simulated transient source failure\n", encoding="utf-8")
        raise OSError("simulated temporary source failure")
    return [("ticket-1", 4, 0), ("ticket-2", 7, 1), ("ticket-3", 9, 1)]


@task
def validate(rows):
    if len({row[0] for row in rows}) != len(rows) or any(row[1] < 0 for row in rows):
        raise ValueError("invalid input")
    return rows


@task
def transform(rows):
    return [(score, label) for _, score, label in rows]


@task
def train(features):
    candidates = sorted({score for score, _ in features})
    return min(
        candidates,
        key=lambda bound: (
            sum((score >= bound) != truth for score, truth in features),
            bound,
        ),
    )


@task
def evaluate(features, threshold, directory):
    outcome = {
        "threshold": threshold,
        "n": len(features),
        "errors": sum((score >= threshold) != label for score, label in features),
    }
    tmp = directory / "report.tmp"
    tmp.write_text(json.dumps(outcome, indent=2) + "\n", encoding="utf-8")
    tmp.replace(directory / "report.json")
    return outcome


@flow(name="ds100-orders-learning", log_prints=True)
def sample_flow(directory):
    try:
        raw = extract(directory)
        checked = validate(raw)
        features = transform(checked)
        threshold = train(features[:2])
        return evaluate(features[2:], threshold, directory)
    except (OSError, ValueError) as error:
        (directory / "failure.json").write_text(
            json.dumps({"status": "failed", "kind": type(error).__name__}),
            encoding="utf-8",
        )
        raise


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("directory", type=Path)
    args = parser.parse_args()
    args.directory.mkdir(exist_ok=True)
    first = sample_flow(args.directory)
    assert first == sample_flow(args.directory)
    print(first)
