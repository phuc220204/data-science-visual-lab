"""Explain five predictions with exact SHAP on the logit scale."""

import argparse
import json
from pathlib import Path

import numpy as np
import shap


def explain():
    weights = np.array([1.3, -0.9, 1.1])
    intercept = -0.5
    background = np.array([[1, 0, 2], [2, 1, 1], [3, 0, 1], [1, 1, 4]])
    rows = np.array([[0, 0, 1], [2, 0, 2], [1, 1, 0], [3, 0, 3], [1, 1, 1]])
    labels = np.array([0, 1, 1, 1, 0])

    def decision(values):
        return values @ weights + intercept

    explainer = shap.Explainer(
        decision,
        background,
        algorithm="exact",
        feature_names=["lag", "priority", "backlog"],
    )
    result = explainer(rows)
    from_formula = weights * (rows - background.mean(axis=0))
    decisions = decision(rows)
    np.testing.assert_allclose(result.values, from_formula)
    np.testing.assert_allclose(
        result.base_values + result.values.sum(axis=1), decisions
    )
    return {
        "background_mean": background.mean(axis=0).tolist(),
        "base_values": result.base_values.tolist(),
        "shap_values": result.values.tolist(),
        "prediction": (decisions >= 0).astype(int).tolist(),
        "correct": ((decisions >= 0) == labels).tolist(),
        "mean_abs_shap": np.abs(result.values).mean(axis=0).tolist(),
    }


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    args.output.write_text(json.dumps(explain(), indent=2) + "\n", encoding="utf-8")
