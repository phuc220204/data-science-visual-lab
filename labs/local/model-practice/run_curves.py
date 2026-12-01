"""Plot learning and validation curves with aligned metrics and repeat folds."""

import argparse
from pathlib import Path

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
from sklearn.datasets import make_classification
from sklearn.ensemble import GradientBoostingClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import (
    RepeatedStratifiedKFold,
    learning_curve,
    validation_curve,
)
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler


def plot_band(axis, x, train, validation, x_label, title):
    for scores, label, color in [
        (train, "Train", "#0f766e"),
        (validation, "Validation", "#c2410c"),
    ]:
        mean, sd = np.mean(scores, axis=1), np.std(scores, axis=1)
        axis.plot(x, mean, "o-", color=color, label=label)
        axis.fill_between(x, mean - sd, mean + sd, color=color, alpha=0.16)
    axis.set(xlabel=x_label, ylabel="Balanced accuracy", title=title, ylim=(0.35, 1.03))
    axis.legend(loc="lower right")


def run(output: Path):
    x, y = make_classification(
        n_samples=220,
        n_features=6,
        n_informative=4,
        n_redundant=1,
        flip_y=0.10,
        class_sep=0.9,
        random_state=17,
    )
    cv = RepeatedStratifiedKFold(n_splits=4, n_repeats=2, random_state=14)
    boost = GradientBoostingClassifier(random_state=31)
    linear = make_pipeline(StandardScaler(), LogisticRegression(max_iter=500))
    figure, axes = plt.subplots(1, 3, figsize=(14, 4.5), layout="constrained")
    for model, title, axis in [
        (linear, "Logistic learning curve", axes[0]),
        (boost, "Gradient boosting learning curve", axes[1]),
    ]:
        sizes, train, validation = learning_curve(
            model,
            x,
            y,
            cv=cv,
            scoring="balanced_accuracy",
            train_sizes=[0.25, 0.5, 0.75, 1.0],
            shuffle=True,
            random_state=12,
            error_score="raise",
        )
        plot_band(axis, sizes, train, validation, "Training examples", title)
    depths = [1, 2, 3, 5]
    train, validation = validation_curve(
        boost,
        x,
        y,
        param_name="max_depth",
        param_range=depths,
        cv=cv,
        scoring="balanced_accuracy",
        error_score="raise",
    )
    plot_band(axes[2], depths, train, validation, "max_depth", "Validation curve")
    figure.savefig(output, dpi=150)
    plt.close(figure)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path)
    run(parser.parse_args().output)
