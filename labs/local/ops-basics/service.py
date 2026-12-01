"""FastAPI serving example with typed input and one fitted pipeline per startup."""

import os
from contextlib import asynccontextmanager
from pathlib import Path
from typing import Annotated

import joblib
from fastapi import FastAPI, Request
from pydantic import BaseModel, ConfigDict, Field
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler


class Ticket(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True)
    backlog: Annotated[int, Field(ge=0, le=10000)]
    priority: Annotated[int, Field(ge=0, le=2)]


class Health(BaseModel):
    status: str
    model_version: str


class Score(BaseModel):
    review: bool
    model_version: str


MODEL_VERSION = "triage-1"


def fit_demo_model():
    pipeline = make_pipeline(StandardScaler(), LogisticRegression(random_state=3))
    pipeline.fit([[0, 0], [1, 1], [3, 0], [4, 2], [8, 1], [10, 2]], [0, 0, 0, 1, 1, 1])
    return pipeline


@asynccontextmanager
async def lifespan(app):
    path = Path(os.environ.get("DS100_MODEL_PATH", "model.joblib"))
    app.state.model = joblib.load(path)
    yield


app = FastAPI(title="DS-100 local ticket model", lifespan=lifespan)


@app.get("/health", response_model=Health)
def health():
    return Health(status="ready", model_version=MODEL_VERSION)


@app.post("/predict", response_model=Score)
def predict(ticket: Ticket, request: Request):
    output = request.app.state.model.predict([[ticket.backlog, ticket.priority]])[0]
    return Score(review=bool(output), model_version=MODEL_VERSION)


if __name__ == "__main__":
    import argparse

    parser = argparse.ArgumentParser(
        description="Build the demo artifact from the synthetic training fixture"
    )
    parser.add_argument("path", type=Path)
    with parser.parse_args().path.open("xb") as artifact:
        joblib.dump(fit_demo_model(), artifact)
