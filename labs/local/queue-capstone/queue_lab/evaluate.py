"""Evaluate binary predictions and report failures by channel."""

from collections import Counter, defaultdict


def confusion(labels, predictions):
    counts = Counter(zip(labels, predictions, strict=True))
    return {
        "tp": counts[1, 1],
        "fp": counts[0, 1],
        "tn": counts[0, 0],
        "fn": counts[1, 0],
    }


def weighted_error(labels, predictions):
    counts = confusion(labels, predictions)
    return counts["fp"] + 3 * counts["fn"]


def slices(rows, predictions):
    grouped = defaultdict(list)
    for row, prediction in zip(rows, predictions, strict=True):
        grouped[row["channel"]].append((row["breach"], prediction))
    return {
        name: confusion(*zip(*pairs, strict=True))
        for name, pairs in sorted(grouped.items())
    }
