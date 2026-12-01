"""Serve the capstone on loopback with the Python standard library."""

import argparse
import json
import logging
from http.server import BaseHTTPRequestHandler, HTTPServer
from pathlib import Path
from uuid import uuid4

from .predict import Monitor, predict


def make_handler(artifact):
    monitor = Monitor()

    class Handler(BaseHTTPRequestHandler):
        def respond(self, status, payload):
            body = json.dumps(payload).encode("utf-8")
            self.send_response(status)
            self.send_header("Content-Type", "application/json")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)

        def do_GET(self):
            if self.path == "/monitor":
                self.respond(200, monitor.snapshot(artifact["mean_train_score"]))
            else:
                self.respond(404, {"error": "not_found"})

        def do_POST(self):
            if self.path != "/predict":
                self.respond(404, {"error": "not_found"})
                return
            try:
                length = int(self.headers.get("Content-Length", "0"))
                if not 0 < length <= 2048:
                    raise ValueError("invalid length")
                payload = json.loads(self.rfile.read(length))
            except (ValueError, UnicodeDecodeError):
                payload = {}
            self.respond(
                *predict(
                    artifact,
                    payload if isinstance(payload, dict) else {},
                    uuid4().hex,
                    monitor,
                )
            )

        def log_message(self, format, *args):
            # The prediction logger records our chosen fields with a generated request ID.
            return

    return Handler


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("artifact", type=Path)
    parser.add_argument("--port", type=int, default=8765)
    args = parser.parse_args()
    artifact = json.loads(args.artifact.read_text(encoding="utf-8"))
    if artifact.get("schema") != 1:
        parser.error("artifact schema must be 1")
    logging.basicConfig(
        level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s"
    )
    with HTTPServer(("127.0.0.1", args.port), make_handler(artifact)) as server:
        print(f"Listening at http://127.0.0.1:{server.server_port}", flush=True)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            return


if __name__ == "__main__":
    main()
