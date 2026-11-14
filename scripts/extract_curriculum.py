"""Extract the supplied DOCX, including table cells, without third-party packages.

Run: python -X utf8 scripts/extract_curriculum.py
Outputs preserve source wording; game assignments are authored separately.
"""
from __future__ import annotations

import hashlib
import json
import re
from collections import Counter
from pathlib import Path
from zipfile import ZipFile
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "Lo_trinh_Data_Science_100_muc_chi_tiet.docx"
if not SOURCE.is_file():
    SOURCE = ROOT / "raw_docs" / "Lo_trinh_Data_Science_100_muc_chi_tiet.docx"
NS = {"w": "http://schemas.openxmlformats.org/wordprocessingml/2006/main"}
SECTIONS = {
    "Mục tiêu": "objective",
    "Kiến thức phải học": "coreConcepts",
    "Lệnh / hàm / công cụ cần biết": "commandsAndTools",
    "Thực hành tối thiểu": "minimumPractices",
    "Lỗi thường gặp / điểm cần cảnh giác": "commonPitfalls",
    "Tiêu chí DONE": "doneCriteria",
}


def main() -> None:
    with ZipFile(SOURCE) as archive:
        document = ET.fromstring(archive.read("word/document.xml"))
    paragraphs = []
    for index, paragraph in enumerate(document.findall(".//w:body//w:p", NS)):
        text = "".join(node.text or "" for node in paragraph.findall(".//w:t", NS)).strip()
        if text:
            paragraphs.append((index + 1, text))

    blocks, topics = [], []
    current_block = None
    current_topic = None
    current_section = None
    # Source has a table of contents with the same headings. Only a heading
    # immediately followed by a priority line starts a detailed topic.
    for position, (paragraph_number, text) in enumerate(paragraphs):
        if text.startswith("KHỐI "):
            roman = text.split(" - ", 1)[0].removeprefix("KHỐI ")
            current_block = {"id": f"KHOI_{roman}", "title": text}
            current_topic = current_section = None
            continue
        heading = re.fullmatch(r"(\d{2,3})\. (.+)", text)
        following = paragraphs[position + 1][1] if position + 1 < len(paragraphs) else ""
        if heading and following.startswith("Mức ưu tiên: "):
            assert current_block is not None
            if current_block["id"] not in {block["id"] for block in blocks}:
                blocks.append(current_block)
            number = int(heading.group(1))
            current_topic = {
                "id": number,
                "code": str(number).zfill(2),
                "title": heading.group(2),
                "blockId": current_block["id"],
                "priority": following.removeprefix("Mức ưu tiên: "),
                "sourceAnchor": {"paragraph": paragraph_number},
                "sections": {key: [] for key in SECTIONS.values()},
            }
            topics.append(current_topic)
            current_section = None
            continue
        if text in ("Cách học để không bị ngợp", "Checklist DONE cho bất kỳ chủ đề nào"):
            current_topic = current_section = None
        elif current_topic and text in SECTIONS:
            current_section = SECTIONS[text]
        elif current_topic and current_section and not text.startswith("Mức ưu tiên:"):
            current_topic["sections"][current_section].append(text)

    assert len(blocks) == 9, f"Expected 9 blocks, got {len(blocks)}"
    assert [topic["id"] for topic in topics] == list(range(1, 101))
    for topic in topics:
        assert topic["priority"] in ("Bắt buộc", "Nên biết", "Nâng cao")
        assert all(topic["sections"].values()), f"Missing section in topic {topic['id']}"
    data = {
        "schemaVersion": 1,
        "sourceFile": SOURCE.name,
        "sourceSha256": hashlib.sha256(SOURCE.read_bytes()).hexdigest(),
        "extractedOn": "2026-11-14",
        "blocks": blocks,
        "topics": topics,
    }
    output_dir = ROOT / "raw_docs"
    output_dir.mkdir(exist_ok=True)
    (output_dir / "curriculum.source.json").write_text(
        json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )
    # Paragraph numbers provide deterministic source anchors, including tables.
    (output_dir / "lo_trinh_ds_100.md").write_text(
        "# Bản trích xuất nguyên văn từ DOCX\n\n"
        "Bao gồm đoạn trong bảng; pNNNN là số thứ tự paragraph XML, không phải số trang.\n\n"
        + "\n\n".join(f"<!-- p{number:04d} -->\n{text}" for number, text in paragraphs)
        + "\n", encoding="utf-8"
    )
    print(json.dumps({"blocks": len(blocks), "topics": len(topics),
                      "priorities": dict(Counter(t["priority"] for t in topics)),
                      "sections": sum(len(t["sections"]) for t in topics),
                      "sourceSha256": data["sourceSha256"]}, ensure_ascii=False))


if __name__ == "__main__":
    main()
