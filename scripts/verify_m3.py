"""Independent arithmetic for the Block I review fixtures. Does not execute learner code."""
import csv
import io
import itertools
import json
import math
import statistics
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def data(name):
    return json.loads((ROOT / name).read_text(encoding="utf8"))


def variants(topic_id):
    bundle = data(f"src/data/lessons/topic-{topic_id:02d}.json")
    return (variant for family in bundle["variantSets"] for variant in family["variants"])


def verify_close(actual, expected, tolerance=1e-8):
    if isinstance(actual, (float, int)) and isinstance(expected, (float, int)):
        assert math.isclose(actual, expected, abs_tol=tolerance), (actual, expected)
    elif isinstance(actual, list) and isinstance(expected, list):
        for left, right in zip(actual, expected, strict=True):
            verify_close(left, right, tolerance)
    else:
        assert actual == expected, (actual, expected)


def valid_score(score):
    return type(score) in (int, float) and 0 <= score <= 10


def python_answers():
    for topic in (1, 2, 3):
        for variant in variants(topic):
            task = variant.get("exercise")
            if not task or task["kind"] != "code":
                continue
            name = variant["id"].split(".")[1]
            for fixture, expected in zip(task["lab"]["fixtures"], task["expected"], strict=True):
                files = {item["name"]: item["text"] for item in fixture["files"]}
                if name == "write":
                    records = json.loads(files["input.json"])
                    computed = [{"name": row["name"].strip(), "score": row["score"]}
                                for row in records if isinstance(row.get("name"), str)
                                and row["name"].strip() and valid_score(row.get("score"))]
                elif name == "refactor":
                    values = [row["score"] for row in json.loads(files["input.json"]) if valid_score(row.get("score"))]
                    computed = {"count": len(values), "mean": statistics.mean(values) if values else None}
                elif name == "grades":
                    computed = list(map(statistics.mean, zip(*json.loads(files["grades.json"]))))
                elif name in ("normal", "binomial"):
                    center, spread = (0, 1) if name == "normal" else (3, math.sqrt(2.1))
                    verify_close(expected, [center, spread], 0.06)
                    assert "10000" in task["lab"]["description"]
                    try:
                        import numpy as np
                    except ImportError:
                        continue
                    random = np.random.default_rng(json.loads(files["seed.json"]))
                    sample = random.normal(0, 1, 10000) if name == "normal" else random.binomial(10, .3, 10000)
                    computed = [float(sample.mean()), float(sample.std())]
                elif name == "revenue":
                    sales = list(csv.DictReader(io.StringIO(files["sales.csv"])))
                    computed = {}
                    for dim in ("month", "customer", "product"):
                        values = Counter()
                        for row in sales:
                            values[row["date"][:7] if dim == "month" else row[dim]] += int(row["revenue"])
                        computed[dim] = dict(values)
                elif name == "join":
                    sales = list(csv.DictReader(io.StringIO(files["sales.csv"])))
                    tiers = {r["customer"]: r["tier"] for r in csv.DictReader(io.StringIO(files["customers.csv"]))}
                    categories = {r["product"]: r["category"] for r in csv.DictReader(io.StringIO(files["products.csv"]))}
                    computed = {"counts": [len(sales)] * 3, "rows": [[r["order_id"], tiers.get(r["customer"], ""),
                                categories.get(r["product"], "")] for r in sales]}
                else:
                    raise ValueError(name)
                verify_close(computed, expected)


def sql_answers():
    for variant in variants(6):
        task = variant.get("exercise")
        if not task or task["kind"] != "code":
            continue
        name = variant["id"].split(".")[1]
        for fixture, expected in zip(task["lab"]["fixtures"], task["expected"], strict=True):
            tables = {table["name"]: table["rows"] for table in fixture["tables"]}
            sales = tables.get("sales", [])
            if name == "join":
                keys = Counter(key for key, _ in tables["customers"])
                computed = [[len(sales), sum(max(1, keys[key]) for _, key, _, _ in sales)]]
            elif name == "retention":
                visits = {(user, month) for user, month in tables["visits"]}
                months = sorted({month for _, month in visits})
                computed = [[month, sum(m == month for _, m in visits),
                            sum((user, month + 1) in visits for user, m in visits if m == month)] for month in months[:-1]]
            else:
                totals = Counter()
                for _, customer, month, amount in sales:
                    if name != "top" or customer is not None:
                        totals[customer if name == "top" else month] += amount
                computed = [list(pair) for pair in sorted(totals.items())]
                if name == "top":
                    computed = sorted(computed, key=lambda item: (-item[1], item[0]))[:2]
                elif name == "mom":
                    computed = [[month, amount, (amount - totals[month - 1]) / totals[month - 1]
                                 if totals[month - 1] else None] for month, amount in computed]
            verify_close(computed, expected)


def fields_for(variant):
    return {field["id"]: field["expected"] for field in variant["fields"] if field["kind"] == "number"}


def t_area(t, df):
    """Two-sided central Student t area, integrating the density on the t scale."""
    width = abs(t) / 18000
    factor = math.exp(math.lgamma((df + 1) / 2) - math.lgamma(df / 2)) / math.sqrt(df * math.pi)
    density = lambda x: factor * (1 + x * x / df) ** (-(df + 1) / 2)
    return 2 * width * sum(density((point + .5) * width) for point in range(18000))


def wilson(p, n):
    z = statistics.NormalDist().inv_cdf(.975)
    return tuple((p + z * z / (2 * n) + sign * z * math.sqrt((p * (1 - p) + z * z / (4 * n)) / n))
                 / (1 + z * z / n) for sign in (-1, 1))


def study_answers():
    retail = data("src/data/retail-study.json")
    assert len(retail["rows"]) == 96 and retail["license"] == "CC BY 4.0"
    assert sum(item[6] is None for item in retail["rows"]) == 10
    assert Counter(item[4][:7] for item in retail["rows"]) == {"2010-12": 32, "2011-01": 32, "2011-02": 32}
    for variant in itertools.chain(variants(8), variants(9), variants(11)):
        fields = fields_for(variant)
        lab = variant.get("exercise", {}).get("lab", {})
        kind, analysis = variant["id"].split(".")[1], lab.get("analysis")
        if not analysis or not fields:
            continue
        if kind == "bayes":
            base, recall, false_positive = (analysis[key] for key in ("prevalence", "sensitivity", "falsePositive"))
            verify_close(base * recall / (base * recall + (1 - base) * false_positive), fields["posterior"])
        elif kind == "sim":
            faces = range(1, analysis["sides"] + 1)
            verify_close(statistics.mean(faces), fields["mean"])
            verify_close(statistics.pvariance(faces), fields["variance"])
        elif analysis["kind"] == "inference":
            a, b = analysis["control"], analysis["treatment"]
            if kind == "report":
                va, vb = statistics.variance(a), statistics.variance(b)
                sa, sb = va / len(a), vb / len(b)
                se = math.sqrt(sa + sb)
                df = (sa + sb) ** 2 / (sa * sa / (len(a) - 1) + sb * sb / (len(b) - 1))
                delta = statistics.mean(b) - statistics.mean(a)
                verify_close(1 - t_area(delta / se, df), fields["p"], 0.0001)
                verify_close(t_area((fields["upper"] - delta) / se, df), .95, 0.0001)
                verify_close(t_area((delta - fields["lower"]) / se, df), .95, 0.0001)
                verify_close(delta / math.sqrt((va + vb) / 2), fields["effect"], 0.0001)
            else:
                def u(left, right):
                    return sum((x > y) + .5 * (x == y) for x in left for y in right)
                pooled = a + b
                center = len(a) * len(b) / 2
                observed = u(b, a)
                values = []
                for chosen in itertools.combinations(range(len(pooled)), len(b)):
                    group = set(chosen)
                    values.append(u([value for i, value in enumerate(pooled) if i in group],
                                    [value for i, value in enumerate(pooled) if i not in group]))
                verify_close(observed, fields["u"])
                verify_close(sum(abs(value - center) >= abs(observed - center) for value in values) / len(values), fields["p"], .0001)
        elif analysis["kind"] == "experiment":
            a, n, b, m = analysis["final"]
            control, treatment = a / n, b / m
            delta, pooled = treatment - control, (a + b) / (n + m)
            se = math.sqrt(pooled * (1 - pooled) * (1 / n + 1 / m))
            low_a, high_a = wilson(control, n)
            low_b, high_b = wilson(treatment, m)
            verify_close(delta * 100, fields["diff"])
            verify_close(delta / control * 100, fields["lift"], .0001)
            verify_close(math.erfc(abs(delta / se) / math.sqrt(2)), fields["p"], .0001)
            verify_close((delta - math.hypot(treatment - low_b, high_a - control)) * 100, fields["lower"], .0001)
            verify_close((delta + math.hypot(high_b - treatment, control - low_a)) * 100, fields["upper"], .0001)


if __name__ == "__main__":
    python_answers()
    sql_answers()
    study_answers()
    print("M3 reference oracles agree for code fixtures, retail provenance, probability, inference and A/B.")
