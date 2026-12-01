"""Independently check the authored numeric answer keys with Python statistics."""
import json
import math
import statistics
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
BUNDLE = ROOT / "src/data/lessons/topic-07.json"


def verify_topic07():
    lesson = json.loads(BUNDLE.read_text(encoding="utf-8"))
    variants = {
        variant["id"]: variant
        for group in lesson["variantSets"] for variant in group["variants"]
    }
    append_examples = {"a": ([2, 4, 4, 6, 9], 35), "b": ([4, 5, 5, 7, 9], 48)}
    describe_examples = {
        "a": ([10, 12, 14, 14, 18, 22], ["Ứng dụng"] * 4 + ["Điện thoại", "Tại quầy"]),
        "b": ([17, 18, 20, 24, 27, 32], ["Điện thoại"] * 3 + ["Ứng dụng"] * 2 + ["Tại quầy"]),
    }
    for variant in variants.values():
        kind, suffix = variant["id"].split(".")[1:]
        rows = variant.get("table", {}).get("rows", [])
        expected = {}
        if kind == "center":
            values = [int(row[1]) for row in rows]
            expected = dict(mean=statistics.mean(values), median=statistics.median(values),
                            mode=statistics.mode(values))
        elif kind == "spread":
            values = [int(row[1]) for row in rows]
            q1, _, q3 = statistics.quantiles(values, n=4, method="inclusive")
            expected = {
                "range": max(values) - min(values), "q1": q1, "q3": q3, "iqr": q3 - q1,
                "variance": statistics.variance(values), "population-variance": statistics.pvariance(values),
                "sd": statistics.stdev(values),
            }
        elif kind == "shape":
            values = [int(row[1]) for row in rows]
            mean = statistics.mean(values)
            third_moment = statistics.mean((value - mean) ** 3 for value in values)
            direction = "right" if third_moment > 0 else "left"
            key = next(field["expected"] for field in variant["fields"] if field["id"] == "direction")
            if key != direction:
                raise ValueError(f"{variant['id']}: direction differs from the sign of the third central moment")
        elif kind == "tooling":
            values, labels = describe_examples[suffix]
            top, freq = Counter(labels).most_common(1)[0]
            mean, median = statistics.mean(values), statistics.median(values)
            expected_table = {
                "count": (str(len(values)), str(len(labels))),
                "unique": ("—", str(len(set(labels)))),
                "top": ("—", top),
                "freq": ("—", str(freq)),
                "mean": (f"{mean:g}", "—"),
                "50%": (f"{median:g}", "—"),
            }
            if {label: (value, channel) for label, value, channel in rows} != expected_table:
                raise ValueError(f"{variant['id']}: table does not match the reference observations")
            expected = {"read-median": median, "read-frequency": freq}
        elif kind == "outlier":
            base, added = append_examples[suffix]
            if base == lesson["dataset"]["values"]:
                raise ValueError(f"{variant['id']}: practice must use unseen baseline data")
            if ", ".join(map(str, base)) not in variant["context"] or f"{added} phút" not in variant["context"]:
                raise ValueError(f"{variant['id']}: prompt data differs from the oracle")
            expanded = [*base, added]
            expected = {
                "before-mean": statistics.mean(base), "before-median": statistics.median(base),
                "after-mean": statistics.mean(expanded), "after-median": statistics.median(expanded),
            }
        elif kind == "segments":
            for prefix, label in [("a", "Ứng dụng"), ("b", "Điện thoại")]:
                group = [int(value) for channel, value in rows if channel == label]
                expected.update({prefix + "-count": len(group),
                                 prefix + "-mean": statistics.mean(group),
                                 prefix + "-median": statistics.median(group)})
        fields = {field["id"]: field for field in variant["fields"] if field["kind"] == "number"}
        if fields.keys() != expected.keys():
            raise ValueError(f"{variant['id']}: missing independent numeric oracle")
        for key, value in expected.items():
            if not math.isclose(fields[key]["expected"], value, rel_tol=1e-12,
                                abs_tol=fields[key]["tolerance"]):
                raise ValueError(f"{variant['id']}/{key}: oracle expected {value}")


if __name__ == "__main__":
    verify_topic07()
    print("Topic 07: numeric answer keys and describe extracts agree with independent Python statistics.")
