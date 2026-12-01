"""Fit once, then restore the trusted artifact in a fresh process."""
import json
from pathlib import Path

import joblib
import sklearn
from sklearn.compose import ColumnTransformer
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler


ARTIFACT_DIR = Path("/artifact")
RAW_ROWS = [["unknown", 4], ["red", 2]]
METADATA = {
    "schema": 1,
    "features": ["category", "weight"],
    "types": ["str", "number"],
    "sklearn": sklearn.__version__,
    "joblib": joblib.__version__,
}


def train():
    rows = [["blue", 1], ["red", 4], ["blue", 3], ["red", 5], ["green", 1], ["green", 6]]
    target = [0, 1, 0, 1, 0, 1]
    prepare = ColumnTransformer([
        ("category", OneHotEncoder(handle_unknown="ignore"), [0]),
        ("weight", StandardScaler(), [1]),
    ])
    pipeline = make_pipeline(prepare, LogisticRegression(random_state=0))
    pipeline.fit(rows, target)
    joblib.dump(pipeline, ARTIFACT_DIR / "pipeline.joblib")
    (ARTIFACT_DIR / "metadata.json").write_text(json.dumps(METADATA), encoding="utf8")
    prediction = pipeline.predict(RAW_ROWS).tolist()
    (ARTIFACT_DIR / "reference.json").write_text(json.dumps(prediction), encoding="utf8")
    print(f"Before restart: {prediction}")


def restore():
    metadata = json.loads((ARTIFACT_DIR / "metadata.json").read_text(encoding="utf8"))
    if metadata != METADATA:
        raise ValueError("Schema or runtime version mismatch")
    pipeline = joblib.load(ARTIFACT_DIR / "pipeline.joblib")
    prediction = pipeline.predict(RAW_ROWS).tolist()
    reference = json.loads((ARTIFACT_DIR / "reference.json").read_text(encoding="utf8"))
    if prediction != reference:
        raise AssertionError("Predictions changed after restore")
    print(f"After restart: {prediction}")


if mode == "train":
    train()
else:
    restore()
