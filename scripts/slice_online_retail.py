"""Reproduce the small CC BY 4.0 Online Retail sample bundled with the EDA and chart labs."""
import hashlib
import io
import json
import sys
import zipfile
from collections import Counter
from datetime import datetime, timedelta
from pathlib import Path
from xml.etree import ElementTree as ET

XML = "{http://schemas.openxmlformats.org/spreadsheetml/2006/main}"
MONTHS = ("2010-12", "2011-01", "2011-02")
LIMIT = {"regular": 20, "exception": 12}


def read_rows(book):
    with zipfile.ZipFile(book) as workbook:
        strings = []
        with workbook.open("xl/sharedStrings.xml") as file:
            for _, node in ET.iterparse(file):
                if node.tag == XML + "si":
                    strings.append("".join(child.text or "" for child in node.iter(XML + "t")))
                    node.clear()
        with workbook.open("xl/worksheets/sheet1.xml") as file:
            for _, node in ET.iterparse(file):
                if node.tag != XML + "row":
                    continue
                result = {}
                for cell in node.iter(XML + "c"):
                    value = cell.findtext(XML + "v")
                    if value is not None:
                        column = "".join(c for c in cell.attrib["r"] if c.isalpha())
                        result[column] = strings[int(value)] if cell.get("t") == "s" else value
                node.clear()
                yield result


def sample(rows):
    counts = Counter()
    invoices = {}
    customers = {}
    result = []
    for source in rows:
        if any(column not in source for column in "ABDE F".replace(" ", "")):
            continue
        day = (datetime(1899, 12, 30) + timedelta(days=float(source["E"]))).date().isoformat()
        month = day[:7]
        if month not in MONTHS:
            continue
        canceled = source["A"].upper().startswith("C")
        quantity = int(float(source["D"]))
        price = float(source["F"])
        kind = "exception" if canceled or quantity <= 0 or price <= 0 or not source.get("G") else "regular"
        if counts[month, kind] >= LIMIT[kind]:
            continue
        counts[month, kind] += 1
        invoice = invoices.setdefault(source["A"], len(invoices) + 1)
        customer = customers.setdefault(source["G"], len(customers) + 1) if source.get("G") else None
        result.append([invoice, canceled, source["B"], quantity, day, price, customer, source.get("H", "")])
        if len(result) == sum(LIMIT.values()) * len(MONTHS):
            break
    assert len(result) == 96, counts
    return result


def main():
    archive = Path(sys.argv[1]).read_bytes()
    with zipfile.ZipFile(io.BytesIO(archive)) as source:
        book = next(name for name in source.namelist() if name.lower().endswith(".xlsx"))
        rows = read_rows(io.BytesIO(source.read(book)))
        next(rows)
        result = sample(rows)
    fixture = {
        "title": "Online Retail · mẫu theo tháng và tình trạng",
        "source": "https://archive.ics.uci.edu/dataset/352/online+retail",
        "creator": "Daqing Chen (2015), UCI Machine Learning Repository",
        "license": "CC BY 4.0",
        "sourceZipSha256": hashlib.sha256(archive).hexdigest(),
        "columns": ["invoice", "canceled", "stock", "quantity", "day", "price_gbp", "customer", "country"],
        "rows": result,
    }
    target = Path(__file__).resolve().parents[1] / "src/data/retail-study.json"
    target.write_text(json.dumps(fixture, indent=2, ensure_ascii=False) + "\n", encoding="utf8")


if __name__ == "__main__":
    main()
