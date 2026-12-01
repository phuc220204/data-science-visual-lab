"""Reproducibility, model evaluation and HTTP integration checks."""

import json
import unittest
from contextlib import contextmanager
from http.server import HTTPServer
from threading import Thread
from urllib.error import HTTPError
from urllib.request import Request, urlopen

from queue_lab.api import make_handler
from queue_lab.features import ticket_score
from queue_lab.train import build_artifact


@contextmanager
def running_api(artifact):
    with HTTPServer(("127.0.0.1", 0), make_handler(artifact)) as server:
        thread = Thread(target=server.serve_forever)
        thread.start()
        try:
            yield f"http://127.0.0.1:{server.server_port}"
        finally:
            server.shutdown()
            thread.join()


def post(base, payload):
    request = Request(
        base + "/predict",
        data=json.dumps(payload).encode(),
        headers={"Content-Type": "application/json"},
    )
    try:
        with urlopen(request, timeout=3) as response:
            return response.status, json.load(response)
    except HTTPError as error:
        with error:
            return error.code, json.load(error)


class QueueTest(unittest.TestCase):
    def test_feature_has_no_input_side_effect(self):
        record = {"backlog": 2, "priority": 2}
        self.assertEqual(ticket_score(record), 6)
        self.assertEqual(record, {"backlog": 2, "priority": 2})
        with self.assertRaises(ValueError):
            ticket_score({"backlog": True, "priority": 0})

    def test_repeatable_holdout(self):
        artifact = build_artifact()
        self.assertEqual(artifact, build_artifact())
        self.assertEqual(artifact["threshold"], 6)
        self.assertEqual(
            artifact["holdout_cost"], {"dummy": 9, "heuristic": 6, "candidate": 4}
        )
        self.assertEqual(artifact["errors_by_channel"]["email"]["fn"], 1)

    def test_api_and_monitoring(self):
        artifact = build_artifact()
        with running_api(artifact) as base:
            self.assertEqual(
                post(base, {"backlog": 4, "priority": 1}), (200, {"review": True})
            )
            self.assertEqual(
                post(base, {"backlog": -1}), (400, {"error": "invalid_input"})
            )
            with urlopen(base + "/monitor", timeout=3) as response:
                result = json.load(response)
        self.assertEqual(
            (result["accepted"], result["rejected"], result["mean_score"]), (1, 1, 6)
        )
