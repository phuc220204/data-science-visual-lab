"""Score validated payloads and track local monitoring signals."""

import logging
from dataclasses import dataclass

from .features import ticket_score

LOGGER = logging.getLogger(__name__)


@dataclass
class Monitor:
    accepted: int = 0
    rejected: int = 0
    score_sum: int = 0

    def snapshot(self, train_mean):
        observed = self.score_sum / self.accepted if self.accepted else None
        return {
            "accepted": self.accepted,
            "rejected": self.rejected,
            "mean_score": observed,
            "mean_score_delta": observed - train_mean if observed is not None else None,
        }


def predict(artifact, payload, request_id, monitor):
    try:
        score = ticket_score(payload)
    except ValueError:
        monitor.rejected += 1
        LOGGER.warning("invalid_schema request_id=%s", request_id)
        return 400, {"error": "invalid_input"}
    monitor.accepted += 1
    monitor.score_sum += score
    LOGGER.info("prediction_complete request_id=%s", request_id)
    return 200, {"review": score >= artifact["threshold"]}
