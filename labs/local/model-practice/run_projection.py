"""Plot three projections of the same synthetic feature table."""

import argparse
from pathlib import Path

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
from sklearn.decomposition import PCA
from sklearn.manifold import TSNE, trustworthiness
from sklearn.preprocessing import StandardScaler
from umap import UMAP


def project(output: Path):
    random = np.random.default_rng(21)
    centers = np.array([[0, 0, 1, 4], [3, 1, 5, 3], [1, 4, 3, 7]])
    groups = np.repeat(np.arange(len(centers)), 30)
    sample = StandardScaler().fit_transform(
        centers[groups] + random.normal(0, 1.05, (90, 4))
    )
    projections = {
        "PCA": PCA(n_components=2),
        "t-SNE": TSNE(n_components=2, perplexity=12, random_state=21),
        "UMAP": UMAP(n_components=2, n_neighbors=10, random_state=21, n_jobs=1),
    }
    figure, axes = plt.subplots(1, 3, figsize=(12, 4), layout="constrained")
    for (name, engine), axis in zip(projections.items(), axes, strict=True):
        coordinates = engine.fit_transform(sample)
        score = trustworthiness(sample, coordinates, n_neighbors=5)
        axis.scatter(*coordinates.T, c=groups, cmap="viridis", s=18, alpha=0.8)
        axis.set_title(f"{name} · local trustworthiness {score:.3f}")
        axis.set_xlabel("Component 1")
        axis.set_ylabel("Component 2")
    figure.savefig(output, dpi=160)
    plt.close(figure)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path)
    project(parser.parse_args().output)
