"""Generate evidence for calculus, survival, graphs and spatial joins."""

import argparse
from pathlib import Path

import geopandas as gpd
import matplotlib
from lifelines import CoxPHFitter, KaplanMeierFitter

matplotlib.use("Agg")
import matplotlib.pyplot as plt
import networkx as nx
import pandas as pd
import torch
from shapely.geometry import box


def train_rates(directory: Path):
    x, y = (
        torch.tensor([1.0, 2.0, 3.0], dtype=torch.float64),
        torch.tensor([1.0, 3.0, 3.0], dtype=torch.float64),
    )
    figure, axis = plt.subplots(figsize=(6.5, 3.8), layout="constrained")
    for rate in (0.01, 0.10, 0.28):
        w = torch.tensor(0.5, dtype=torch.float64, requires_grad=True)
        optimizer = torch.optim.SGD([w], lr=rate)
        losses = []
        for _ in range(12):
            optimizer.zero_grad()
            loss = ((w * x - y) ** 2).mean()
            losses.append(loss.item())
            loss.backward()
            analytical = 2 * (x * (w.detach() * x - y)).mean()
            torch.testing.assert_close(w.grad, analytical)
            optimizer.step()
        axis.plot(range(len(losses)), losses, label=f"lr={rate}")
    axis.set(
        xlabel="Gradient step",
        ylabel="MSE",
        yscale="log",
        title="Same start, three learning rates",
    )
    axis.legend()
    figure.savefig(directory / "optimization.png", dpi=150)
    plt.close(figure)


def survival(directory: Path):
    observations = pd.DataFrame(
        {
            "duration": [1, 3, 4, 5, 7, 8, 9, 11, 2, 3, 5, 6, 9, 10, 12, 13],
            "event": [1, 1, 0, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0],
            "segment": [0] * 8 + [1] * 8,
        }
    )
    figure, axis = plt.subplots(figsize=(6.5, 3.8), layout="constrained")
    for segment, rows in observations.groupby("segment"):
        model = KaplanMeierFitter().fit(
            rows.duration, rows.event, label=f"Segment {segment}"
        )
        model.plot_survival_function(ax=axis, show_censors=True)
    axis.set(xlabel="Days since start", ylabel="Survival probability", ylim=(0, 1.05))
    figure.savefig(directory / "survival.png", dpi=150)
    plt.close(figure)
    model = CoxPHFitter().fit(observations, duration_col="duration", event_col="event")
    model.summary.to_csv(directory / "cox-summary.csv")
    model.check_assumptions(observations, p_value_threshold=0.05)


def network(directory: Path):
    graph = nx.Graph()
    graph.add_nodes_from(["u1", "u2", "u3", "u4", "p1", "p2", "p3"])
    graph.add_edges_from([("u1", "p1"), ("u2", "p1"), ("u2", "p2"), ("u3", "p3")])
    scores = nx.pagerank(graph)
    assert abs(sum(scores.values()) - 1) < 1e-8
    assert sorted(map(len, nx.connected_components(graph))) == [1, 2, 4]
    positions = {key: (0 if key.startswith("u") else 1, int(key[1:])) for key in graph}
    figure, axis = plt.subplots(figsize=(5, 4), layout="constrained")
    nx.draw_networkx(
        graph,
        pos=positions,
        node_size=[800 + 650 * scores[key] for key in graph],
        node_color=["#8adac4" if key.startswith("u") else "#f6cc90" for key in graph],
        ax=axis,
    )
    axis.set_title("Synthetic user–item graph")
    figure.savefig(directory / "network.png", dpi=150)
    plt.close(figure)


def geography(directory: Path):
    points = gpd.GeoDataFrame(
        {"customer": ["a", "b", "outside"]},
        geometry=gpd.points_from_xy([106.67, 106.685, 106.72], [10.78, 10.78, 10.78]),
        crs="EPSG:4326",
    )
    districts = gpd.GeoDataFrame(
        {"district": ["West", "East"]},
        geometry=[box(106.65, 10.76, 106.68, 10.81), box(106.68, 10.76, 106.70, 10.81)],
        crs="EPSG:4326",
    )
    service = gpd.GeoSeries.from_xy([106.679], [10.779], crs="EPSG:4326")
    crs = points.estimate_utm_crs()
    points, districts, service = (
        points.to_crs(crs),
        districts.to_crs(crs),
        service.to_crs(crs),
    )
    assigned = points.sjoin(districts, how="left", predicate="within")
    assigned["distance_m"] = assigned.geometry.distance(service.iloc[0])
    assert assigned["district"].fillna("").tolist() == ["West", "East", ""]
    assigned[["customer", "district", "distance_m"]].to_csv(
        directory / "districts.csv", index=False
    )
    figure, axis = plt.subplots(figsize=(6, 4.5), layout="constrained")
    districts.plot(ax=axis, color="#d4f4e9", edgecolor="#387b6c")
    points.plot(ax=axis, color="#0f766e", markersize=45, label="Synthetic customer")
    service.plot(ax=axis, color="#c2410c", marker="*", markersize=180, label="Service")
    axis.legend()
    axis.set(
        xlabel="Projected x (m)",
        ylabel="Projected y (m)",
        title="District join and projected distance",
    )
    figure.savefig(directory / "districts.png", dpi=150)
    plt.close(figure)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("directory", type=Path)
    args = parser.parse_args()
    args.directory.mkdir()
    for run in (train_rates, survival, network, geography):
        run(args.directory)
    print("Generated and checked six output files.")
