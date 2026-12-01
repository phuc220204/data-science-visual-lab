"""Compare a real Spark group/join with a pandas oracle."""

import os
from pathlib import Path

import pandas as pd
from pyspark.sql import SparkSession
from pyspark.sql import functions as F


def main():
    os.environ.setdefault("SPARK_LOCAL_IP", "127.0.0.1")
    root = Path(__file__).resolve().parent / "data"
    sales, shops = root / "sales.csv", root / "shops.csv"
    sp = (
        SparkSession.builder.master("local[2]")
        .appName("DS100SparkBasics")
        .config("spark.ui.enabled", "false")
        .config("spark.sql.shuffle.partitions", "2")
        .config("spark.driver.bindAddress", "127.0.0.1")
        .getOrCreate()
    )
    try:
        facts = sp.read.csv(
            sales.as_posix(), header=True, schema="store INT, amount INT, status STRING"
        )
        dimension = sp.read.csv(
            shops.as_posix(), header=True, schema="store INT, region STRING"
        )
        pipeline = (
            facts.filter(F.col("status") == "paid")
            .join(dimension, "store")
            .groupBy("region")
            .agg(F.sum("amount").alias("revenue"))
            .orderBy("region")
        )
        pipeline.explain()
        actual = [tuple(row) for row in pipeline.collect()]

        p_facts = pd.read_csv(sales)
        p_dim = pd.read_csv(shops)
        expected = p_facts.query("status == 'paid'").merge(p_dim, on="store")
        expected = list(expected.groupby("region")["amount"].sum().sort_index().items())
        assert actual == expected, (actual, expected)
        print(actual)
    finally:
        sp.stop()


if __name__ == "__main__":
    main()
