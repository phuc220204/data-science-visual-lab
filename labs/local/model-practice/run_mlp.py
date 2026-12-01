"""Train, validate, save and reload an MLP on a synthetic binary task."""

import argparse
import json
from copy import deepcopy
from pathlib import Path

import torch
from torch import nn
from torch.utils.data import DataLoader, TensorDataset


def build_model():
    return nn.Sequential(
        nn.Linear(4, 12), nn.ReLU(), nn.Dropout(0.15), nn.Linear(12, 2)
    )


def evaluate(model, features, labels, objective):
    model.eval()
    with torch.inference_mode():
        logits = model(features)
        return float(objective(logits, labels)), (
            logits.argmax(1) == labels
        ).float().mean().item()


def fit(output: Path, seed: int):
    torch.manual_seed(seed)
    torch.set_num_threads(1)
    raw = torch.randn(240, 4)
    labels = (raw[:, 0] * raw[:, 1] + 1.2 * raw[:, 2] > 0.05).long()
    center = raw[:160].mean(0)
    scale = raw[:160].std(0)
    values = (raw - center) / scale
    train = DataLoader(
        TensorDataset(values[:160], labels[:160]),
        batch_size=16,
        shuffle=True,
        generator=torch.Generator().manual_seed(seed),
    )
    model = build_model()
    objective = nn.CrossEntropyLoss()
    optimizer = torch.optim.AdamW(model.parameters(), lr=0.025)
    best, history, stale = None, [], 0
    for epoch in range(50):
        model.train()
        total_loss = 0.0
        for batch, y in train:
            optimizer.zero_grad()
            loss = objective(model(batch), y)
            loss.backward()
            optimizer.step()
            total_loss += loss.item() * len(batch)
        val_loss, accuracy = evaluate(
            model, values[160:200], labels[160:200], objective
        )
        history.append(
            {
                "epoch": epoch + 1,
                "train_loss": total_loss / len(train.dataset),
                "validation_loss": val_loss,
                "validation_accuracy": accuracy,
            }
        )
        if best is None or val_loss + 0.001 < best["validation_loss"]:
            best = {
                "state": deepcopy(model.state_dict()),
                "validation_loss": val_loss,
                "epoch": epoch + 1,
            }
            stale = 0
        else:
            stale += 1
        if stale >= 5:
            break
    assert best is not None
    torch.save({"state": best["state"], "center": center, "scale": scale}, output)
    model.load_state_dict(best["state"])
    restored = build_model()
    checkpoint = torch.load(output, map_location="cpu", weights_only=True)
    restored.load_state_dict(checkpoint["state"])
    model.eval()
    restored.eval()
    with torch.inference_mode():
        torch.testing.assert_close(
            model(values[200:]),
            restored((raw[200:] - checkpoint["center"]) / checkpoint["scale"]),
        )
    _, test_accuracy = evaluate(restored, values[200:], labels[200:], objective)
    baseline_accuracy = (
        (labels[200:] == labels[:160].mode().values).float().mean().item()
    )
    return {
        "best_epoch": best["epoch"],
        "holdout_accuracy": test_accuracy,
        "dummy_accuracy": baseline_accuracy,
        "history": history,
    }


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("artifact", type=Path)
    parser.add_argument("--seed", type=int, default=41)
    args = parser.parse_args()
    print(json.dumps(fit(args.artifact, args.seed), indent=2))
