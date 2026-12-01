"""Download a bounded public release listing, preserving each raw page."""

import argparse
import json
import time
from pathlib import Path
from urllib.parse import urlsplit

import pandas as pd
import requests

ROOT = "https://api.github.com/repos/pandas-dev/pandas/releases"


def collect(session, max_pages, pause=time.sleep):
    url = ROOT
    params = {"per_page": 2}
    pages, seen = [], set()
    for _ in range(max_pages):
        if not url:
            break
        host = urlsplit(url)
        if host.scheme != "https" or host.netloc != "api.github.com" or url in seen:
            raise ValueError("unexpected pagination link")
        seen.add(url)
        for attempt in range(3):
            try:
                response = session.get(
                    url, params=params, timeout=(3, 8), allow_redirects=False
                )
            except (requests.Timeout, requests.ConnectionError):
                if attempt == 2:
                    raise
                pause(2**attempt)
                continue
            if response.status_code in (429, 502, 503, 504) and attempt < 2:
                delay = response.headers.get("Retry-After", "")
                if delay.isdecimal() and int(delay) > 15:
                    response.raise_for_status()
                pause(int(delay) if delay.isdecimal() else 2**attempt)
                continue
            response.raise_for_status()
            if response.status_code != 200:
                raise ValueError(f"expected 200, got {response.status_code}")
            break
        payload = response.json()
        if not isinstance(payload, list) or any(
            not isinstance(row, dict)
            or type(row.get("id")) is not int
            or not isinstance(row.get("tag_name"), str)
            for row in payload
        ):
            raise ValueError("release schema changed")
        pages.append(payload)
        url = response.links.get("next", {}).get("url")
        params = None
    return pages


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path)
    parser.add_argument("--pages", choices=range(1, 4), type=int, default=2)
    args = parser.parse_args()
    with requests.Session() as session:
        session.headers["Accept"] = "application/vnd.github+json"
        pages = collect(session, args.pages)
    args.output.mkdir()
    (args.output / "releases-raw.json").write_text(
        json.dumps(pages, indent=2) + "\n", encoding="utf-8"
    )
    rows = [row for page in pages for row in page]
    columns = ["id", "tag_name", "published_at"]
    pd.json_normalize(rows).reindex(columns=columns).drop_duplicates("id").to_csv(
        args.output / "releases-clean.csv", index=False
    )
    print(f"Saved {len(pages)} pages with {len(rows)} raw rows")


if __name__ == "__main__":
    main()
