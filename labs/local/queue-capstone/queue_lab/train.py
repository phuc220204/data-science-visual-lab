"""Fit a score threshold using only the training period."""

import argparse
import hashlib
import json
import logging
from datetime import date
from pathlib import Path

from .data import DATA, read_tickets
from .evaluate import slices, weighted_error
from .features import ticket_score

LOGGER = logging.getLogger(__name__)
CONFIG = Path(__file__).resolve().parents[1] / "configs" / "pilot.json"


def fit_threshold(scores, labels):
    candidates = range(min(scores), max(scores) + 2)
    return min(
        candidates,
        key=lambda cutoff: (
            weighted_error(labels, [int(score >= cutoff) for score in scores]),
            cutoff,
        ),
    )


def build_artifact(input_path=DATA, config_path=CONFIG):
    config = json.loads(config_path.read_text(encoding="utf-8"))
    cutoff_day = date.fromisoformat(config["holdout_start"])
    rows = read_tickets(input_path)
    train = [row for row in rows if row["opened"] < cutoff_day]
    holdout = [row for row in rows if row["opened"] >= cutoff_day]
    if not train or not holdout:
        raise ValueError("both train and holdout need observations")

    train_scores = [ticket_score(row) for row in train]
    train_labels = [row["breach"] for row in train]
    threshold = fit_threshold(train_scores, train_labels)
    scores = [ticket_score(row) for row in holdout]
    labels = [row["breach"] for row in holdout]
    majority = int(2 * sum(train_labels) > len(train_labels))
    policy = config["heuristic_threshold"]
    predictions = [int(score >= threshold) for score in scores]
    return {
        "schema": 1,
        "data_sha256": hashlib.sha256(input_path.read_bytes()).hexdigest(),
        "holdout_start": cutoff_day.isoformat(),
        "threshold": threshold,
        "mean_train_score": sum(train_scores) / len(train_scores),
        "config": config,
        "holdout_cost": {
            "dummy": weighted_error(labels, [majority] * len(holdout)),
            "heuristic": weighted_error(
                labels, [int(score >= policy) for score in scores]
            ),
            "candidate": weighted_error(labels, predictions),
        },
        "errors_by_channel": slices(holdout, predictions),
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("artifact", type=Path)
    parser.add_argument("--data", type=Path, default=DATA)
    parser.add_argument("--config", type=Path, default=CONFIG)
    args = parser.parse_args()
    logging.basicConfig(
        level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s"
    )
    artifact = build_artifact(args.data, args.config)
    LOGGER.info("run_finished run_id=%s", artifact["config"]["run_id"])
    args.artifact.write_text(json.dumps(artifact, indent=2) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
