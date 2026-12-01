"""Track ten local logistic runs and validate the selected artifact."""

import argparse
import hashlib
import json
import tempfile
from pathlib import Path

import mlflow
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import log_loss
from sklearn.model_selection import train_test_split

X = [
    [1, 3],
    [1, 1],
    [2, 3],
    [3, 3],
    [2, 1],
    [5, 0],
    [3, 2],
    [8, 3],
    [4, 2],
    [4, 1],
    [9, 2],
    [6, 1],
    [7, 4],
    [5, 3],
    [2, 4],
    [6, 0],
    [8, 1],
    [5, 2],
]
Y = [0, 0, 0, 1, 0, 1, 0, 1, 1, 0, 1, 0, 1, 1, 0, 1, 1, 0]


def track(directory):
    directory.mkdir()
    mlflow.set_tracking_uri(directory.resolve().as_uri())
    exp = mlflow.set_experiment("queue-tuning")
    digest = hashlib.sha256(
        json.dumps([X, Y], separators=(",", ":")).encode()
    ).hexdigest()
    code = hashlib.sha256(Path(__file__).read_bytes()).hexdigest()
    x_a, x_b, y_a, y_b = train_test_split(
        X, Y, test_size=0.34, stratify=Y, random_state=4
    )
    for penalty_c in [0.01, 0.02, 0.05, 0.1, 0.2, 0.5, 1, 2, 5, 10]:
        with mlflow.start_run(run_name=f"c={penalty_c}"):
            estimator = LogisticRegression(C=penalty_c, random_state=4).fit(x_a, y_a)
            loss = float(log_loss(y_b, estimator.predict_proba(x_b)))
            mlflow.log_params(
                {"C": penalty_c, "seed": 4, "data_sha256": digest, "code_sha256": code}
            )
            mlflow.log_metric("validation_log_loss", loss)
            with tempfile.TemporaryDirectory() as scratch:
                artifact = Path(scratch) / "metrics.json"
                artifact.write_text(
                    json.dumps({"validation_log_loss": loss, "C": penalty_c}),
                    encoding="utf-8",
                )
                mlflow.log_artifact(artifact)
    rows = mlflow.search_runs(
        [exp.experiment_id], order_by=["metrics.validation_log_loss ASC"]
    )
    assert len(rows) == 10
    best = rows.iloc[0]
    checked = mlflow.artifacts.load_dict(f"runs:/{best.run_id}/metrics.json")
    assert checked["validation_log_loss"] == best["metrics.validation_log_loss"]
    print(
        json.dumps(
            {"runs": len(rows), "best": best.run_id, "artifact": checked}, indent=2
        )
    )


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("directory", type=Path)
    track(parser.parse_args().directory)
