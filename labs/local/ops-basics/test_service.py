"""Integration checks for FastAPI lifespan, schema and docs."""

import os
import unittest
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest.mock import patch

import joblib
from fastapi.testclient import TestClient

from service import app, fit_demo_model


class TestService(unittest.TestCase):
    def setUp(self):
        work = self.enterContext(TemporaryDirectory())
        artifact = Path(work) / "model.joblib"
        joblib.dump(fit_demo_model(), artifact)
        self.enterContext(patch.dict(os.environ, {"DS100_MODEL_PATH": str(artifact)}))

    def test_app_lifecycle_and_prediction(self):
        with TestClient(app) as client:
            model = app.state.model
            self.assertEqual(client.get("/health").json()["status"], "ready")
            result = client.post("/predict", json={"backlog": 8, "priority": 2})
            self.assertEqual(result.status_code, 200)
            self.assertEqual(
                result.json(), {"review": True, "model_version": "triage-1"}
            )
            self.assertIs(app.state.model, model)
            self.assertIn("/predict", client.get("/openapi.json").json()["paths"])

    def test_reject_bad_input(self):
        with TestClient(app) as client:
            self.assertEqual(
                client.post(
                    "/predict", json={"backlog": -1, "priority": 0}
                ).status_code,
                422,
            )
            self.assertEqual(
                client.post(
                    "/predict", json={"backlog": "8", "priority": 1}
                ).status_code,
                422,
            )
