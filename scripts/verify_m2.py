"""Numerical and data oracles for the DS-100 pilot fixtures."""
import csv
import io
import json
import math
import statistics
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
MASK = 2**32 - 1


def load(topic):
    path = ROOT / "src/data/lessons" / f"topic-{topic:02}.json"
    return json.loads(path.read_text(encoding="utf-8"))


def variants(bundle):
    return [item for group in bundle["variantSets"] for item in group["variants"]]


def check(condition, message):
    if not condition:
        raise ValueError(message)


def uniforms(seed):
    while True:
        seed = (seed + 0x6d2b79f5) & MASK
        value = ((seed ^ (seed >> 15)) * (seed | 1)) & MASK
        value ^= (value + ((value ^ (value >> 7)) * (value | 61))) & MASK
        yield (value ^ (value >> 14)) / (MASK + 1)


def sampling_oracle(dist, seed, size):
    rng = uniforms(seed)
    if dist == "normal":
        observations = [
            math.sqrt(-2 * math.log1p(-next(rng))) * math.cos(2 * math.pi * next(rng))
            for _ in range(size)
        ]
    else:
        observations = [sum(next(rng) < 0.25 for _ in range(12)) for _ in range(size)]
    return [statistics.mean(observations), statistics.pstdev(observations)]


def verify_arrays():
    for variant in variants(load(2)):
        if "exercise" not in variant or variant["exercise"]["kind"] == "code":
            continue
        challenge, suffix = variant["id"].split(".")[1:]
        task = variant["exercise"]
        source = task["lab"]["input"]["cells"]
        expected = task["expected"]["cells"]
        if challenge == "center":
            oracle = [0 if suffix == "a" else 7] * 6
        elif challenge == "geometry":
            oracle = [1, 3, 5, 2, 4, 6] if suffix == "a" else [1, 4, 2, 5, 3, 6]
        elif challenge == "mask":
            oracle = [value for value in source if (value >= 8 if suffix == "a" else value < 5)]
        elif challenge == "broadcast":
            offset = [10, 20, 30] * 2 if suffix == "a" else [10] * 3 + [20] * 3
            oracle = [left + right for left, right in zip(source, offset, strict=True)]
        elif challenge == "missing":
            valid = [value for value in source if value is not None]
            oracle = [statistics.mean(valid) if suffix == "a" else statistics.median(valid)]
        elif challenge == "conditions":
            oracle = [int(value >= 8) if suffix == "a" else 2 if value >= 8 else int(value >= 5)
                      for value in source]
        elif challenge == "algebra":
            diagonal, off_diagonal = source[:2]
            # These fixtures are symmetric positive-definite with equal diagonal elements.
            oracle = [diagonal + off_diagonal, diagonal - off_diagonal]
        elif challenge == "grades":
            fields = [row[1:] for row in variant["table"]["rows"]]
            oracle = [statistics.mean(map(int, values)) for values in zip(*fields)]
        elif challenge in {"normal", "binomial"}:
            steps = task["lab"]["steps"]
            operation = next(item["action"] for item in steps if item["id"] == task["solution"][0])
            check(operation["n"] == 10000, f"{variant['id']}: must sample 10,000")
            oracle = sampling_oracle(challenge, operation["seed"], operation["n"])
        else:
            raise ValueError(f"Missing array oracle for {variant['id']}")
        check(len(oracle) == len(expected) and all(
            math.isclose(a, b, abs_tol=1e-9) for a, b in zip(oracle, expected, strict=True)
        ), variant["id"])


def table_records(data):
    return list(csv.DictReader(io.StringIO(data["csv"])))


def columns_row(expected, row):
    return [row[column] for column in expected["columns"]]


def verify_tables():
    for variant in variants(load(3)):
        if "exercise" not in variant or variant["exercise"]["kind"] == "code":
            continue
        kind, suffix = variant["id"].split(".")[1:]
        task = variant["exercise"]
        datasets = {item["id"]: table_records(item) for item in task["lab"]["datasets"]}
        rows = datasets[task["lab"]["input"]]
        target = task["expected"]
        if kind == "schema":
            oracle = []
            for name in rows[0]:
                nonempty = [row[name] for row in rows if row[name]]
                dtype = "number" if all(item.isdigit() for item in nonempty) else "object"
                oracle.append([name, dtype, len(nonempty), len(rows) - len(nonempty), len(set(nonempty))])
        elif kind == "filter":
            cutoff = 12 if suffix == "a" else 10
            oracle = [[row["order_id"], int(row["revenue"])] for row in rows
                      if row["customer"] == "c1" and int(row["revenue"]) >= cutoff]
        elif kind == "clean":
            converted = [(r["region"], int(r["amount"]) if r["amount"].isdigit() else None, r["date"]) for r in rows]
            oracle = [list(row) for row in sorted(converted, key=lambda row: math.inf if row[1] is None else row[1])]
        elif kind == "group":
            counts = Counter(row["region"] for row in rows if suffix == "b" or row["revenue"])
            oracle = [[key, counts[key]] for key in ("Bắc", "Nam")]
        elif kind == "reshape":
            oracle = []
            for region in ("Bắc", "Nam"):
                summary = [region]
                for month in ("2026-01", "2026-02"):
                    matching = [int(row["revenue"]) for row in rows
                                if row["month"] == month and row["region"] == region]
                    summary.append(sum(matching) if matching else None)
                oracle.append(summary)
        elif kind == "time":
            values = [int(row["revenue"]) for row in rows]
            series = [None, *[statistics.mean(values[i - 1:i + 1]) for i in range(1, len(values))]] if suffix == "a" else [
                statistics.mean(values[:i + 1]) for i in range(len(values))
            ]
            oracle = [[row["date"], value, window] for row, value, window in zip(rows, values, series, strict=True)]
        elif kind == "revenue":
            oracle = []
            for dimension in ("month", "customer", "product"):
                sums = Counter()
                for row in rows:
                    key = row["date"][:7] if dimension == "month" else row[dimension]
                    sums[key] += int(row["revenue"])
                oracle.extend([[dimension, key, total] for key, total in sums.items()])
        elif kind == "join":
            customers = {r["customer"]: r["region"] for r in datasets["customers"]}
            products = {r["product"]: r["category"] for r in datasets["products"]}
            check(len(customers) == len(datasets["customers"]) and len(products) == len(datasets["products"]),
                  "Lookup keys must be unique")
            oracle = [columns_row(target, row | {"revenue": int(row["revenue"]),
                                                  "region": customers[row["customer"]],
                                                  "category": products[row["product"]]}) for row in rows]
        else:
            raise ValueError(f"Missing table oracle for {variant['id']}")
        check(oracle == target["rows"], variant["id"])


def verify_thresholds():
    def counts(rows, cut):
        pairs = Counter((row["score"] >= cut, row["actual"]) for row in rows)
        return [pairs[(True, 1)], pairs[(True, 0)], pairs[(False, 1)], pairs[(False, 0)]]

    for variant in variants(load(51)):
        if "exercise" not in variant or variant["exercise"]["kind"] == "code":
            continue
        task = variant["exercise"]
        lab = task["lab"]
        selected = task["solution"]["value"]
        tp, fp, fn, tn = counts(lab["validation"], selected)
        if task["goal"]["kind"] == "report":
            oracle = {"tp": tp, "fp": fp, "fn": fn, "tn": tn, "precision": tp / (tp + fp),
                      "sensitivity": tp / (tp + fn), "specificity": tn / (tn + fp)}
        else:
            costs = []
            for cut in {0, 1, *(row["score"] for row in lab["validation"])}:
                hit, false_alarm, missed, _ = counts(lab["validation"], cut)
                if hit + false_alarm <= lab["capacity"]:
                    costs.append(false_alarm + 5 * missed)
            check(fp + 5 * fn == min(costs), f"{variant['id']}: suboptimal cutoff")
            _, test_fp, test_fn, _ = counts(lab["test"], selected)
            oracle = {"validation-cost": min(costs), "test-fn": test_fn, "test-cost": test_fp + 5 * test_fn}
        for field in variant["fields"]:
            if field["kind"] == "number":
                check(math.isclose(field["expected"], oracle[field["id"]], abs_tol=field["tolerance"]),
                      f"{variant['id']}/{field['id']}")


def verify_pipeline_benchmark():
    labels = ((1, 0, 1, 0), (0, 1, 0, 1))
    leaky = statistics.mean(sum(truth == prediction for truth, prediction in zip(fold, fold)) / len(fold)
                            for fold in labels)
    held = statistics.mean(sum(label == 0 for label in fold) / len(fold) for fold in labels)
    for variant in variants(load(20)):
        benchmark = variant.get("exercise", {}).get("lab", {}).get("benchmark")
        if benchmark:
            check((benchmark["risky"], benchmark["held"]) == (leaky, held), variant["id"])


if __name__ == "__main__":
    verify_arrays()
    verify_tables()
    verify_pipeline_benchmark()
    verify_thresholds()
    print("M2 reference oracles: array, table, pipeline example and threshold results agree.")
