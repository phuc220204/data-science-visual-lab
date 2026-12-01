"""Construct the same point-in-time feature for training and scoring."""


def ticket_score(record: dict[str, object]) -> int:
    """Return backlog plus twice priority, both measured at intake."""
    backlog = record.get("backlog")
    priority = record.get("priority")
    if type(backlog) is not int or backlog < 0 or backlog > 10000:
        raise ValueError("invalid backlog")
    if type(priority) is not int or priority not in (0, 1, 2):
        raise ValueError("invalid priority")
    return backlog + 2 * priority
