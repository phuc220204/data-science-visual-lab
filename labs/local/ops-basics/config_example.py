"""Resolve validated YAML, environment and CLI with documented precedence."""
import argparse
import json
import os
from pathlib import Path
import yaml
from pydantic import BaseModel, ConfigDict, Field


class Config(BaseModel):
    model_config = ConfigDict(extra="forbid")
    path: str = Field(min_length=1)
    seed: int = Field(ge=0)
    depth: int = Field(ge=1, le=12)


def load_config(path, seed, depth):
    doc = yaml.safe_load(path.read_text(encoding="utf-8"))
    if not isinstance(doc, dict):
        raise ValueError("config must be a mapping")
    unexpected = doc.keys() - Config.model_fields.keys()
    if unexpected:
        raise ValueError("unknown configuration keys")
    pairs = {"path": "DS100_DATA_PATH", "seed": "DS100_SEED", "depth": "DS100_DEPTH"}
    environment = {name: os.environ[key] for name, key in pairs.items() if key in os.environ}
    cli = {key: value for key, value in {"seed": seed, "depth": depth}.items() if value is not None}
    return Config.model_validate({"path": "orders.csv", "seed": 42, "depth": 4, **doc, **environment, **cli})


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("config", type=Path)
    parser.add_argument("--seed", type=int)
    parser.add_argument("--depth", type=int)
    args = parser.parse_args()
    print(json.dumps(load_config(args.config, args.seed, args.depth).model_dump(), indent=2))
