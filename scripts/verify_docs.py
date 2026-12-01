"""Verify authored specifications and source artifacts, not application behavior.

python -X utf8 scripts/verify_docs.py --require-schema
Optional: --schema-deps <directory with jsonschema> --report <markdown path>
"""
from __future__ import annotations

import argparse
import copy
import hashlib
import json
import math
import re
import sys
from collections import Counter
from datetime import datetime, timedelta, timezone
from pathlib import Path
from statistics import mean, median, pvariance, variance
from urllib.parse import unquote
from zipfile import ZipFile
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
SECTIONS = ['objective', 'coreConcepts', 'commandsAndTools', 'minimumPractices', 'commonPitfalls', 'doneCriteria']
ENGINES = {'MATRIX_SHAPER', 'PARAMETER_SIMULATOR', 'PIPELINE_ARCHITECT', 'CODE_REFACTOR_LAB', 'DECISION_SCENARIO'}
PILLARS = {'essence', 'tooling', 'pitfall', 'practice'}
BLOCK_RANGES = [('KHOI_I', 1, 11), ('KHOI_II', 12, 29), ('KHOI_III', 30, 42),
                ('KHOI_IV', 43, 58), ('KHOI_V', 59, 67), ('KHOI_VI', 68, 78),
                ('KHOI_VII', 79, 83), ('KHOI_VIII', 84, 90), ('KHOI_IX', 91, 100)]


def read_json(relative):
    return json.loads((ROOT / relative).read_text(encoding='utf-8'))


def require(condition, message):
    if not condition:
        raise ValueError(message)


def verify_source():
    source = read_json('raw_docs/curriculum.source.json')
    word = ROOT / source['sourceFile']
    if not word.is_file():
        word = ROOT / 'raw_docs' / source['sourceFile']
    require(hashlib.sha256(word.read_bytes()).hexdigest() == source['sourceSha256'], 'Source hash changed')
    topics = source['topics']
    require([t['id'] for t in topics] == list(range(1, 101)), 'Source topic IDs')
    require(len(source['blocks']) == 9, 'Block count')
    require(Counter(t['priority'] for t in topics) == {'Bắt buộc': 41, 'Nên biết': 33, 'Nâng cao': 26}, 'Priority counts')
    with ZipFile(word) as archive:
        document = ET.fromstring(archive.read('word/document.xml'))
    ns = {'w': 'http://schemas.openxmlformats.org/wordprocessingml/2006/main'}
    paragraphs = [''.join(t.text or '' for t in p.findall('.//w:t', ns)).strip()
                  for p in document.findall('.//w:body//w:p', ns)]
    table_text = {''.join(t.text or '' for t in p.findall('.//w:t', ns)).strip()
                  for table in document.findall('.//w:tbl', ns) for p in table.findall('.//w:p', ns)}
    markdown = (ROOT / 'raw_docs/lo_trinh_ds_100.md').read_text(encoding='utf-8')
    for topic in topics:
        number = topic['id']
        require(topic['code'] == str(number).zfill(2), f'Code {number}')
        expected_block = next(block for block, start, end in BLOCK_RANGES if start <= number <= end)
        require(topic['blockId'] == expected_block, f'Block range {number}')
        index = topic['sourceAnchor']['paragraph'] - 1
        require(paragraphs[index] == f"{topic['code']}. {topic['title']}", f'Heading anchor {number}')
        require(paragraphs[index + 1] == f"Mức ưu tiên: {topic['priority']}", f'Priority source {number}')
        require(set(topic['sections']) == set(SECTIONS), f'Section keys {number}')
        for section, lines in topic['sections'].items():
            require(bool(lines), f'Empty section {number}/{section}')
            require(all(line in paragraphs and line in markdown for line in lines), f'Source wording lost {number}/{section}')
        require(all(line in table_text for line in topic['sections']['doneCriteria']), f'DONE table content lost {number}')
    return f"100 topics, 9 blocks, 600 sections, priority 41/33/26, source SHA-256 and all DONE table paragraphs match; {len(document.findall('.//w:tbl', ns))} tables."


def verify_map():
    source = read_json('raw_docs/curriculum.source.json')
    plan = read_json('docs/curriculum.plan.json')
    require(plan['sourceSha256'] == source['sourceSha256'], 'Plan source mismatch')
    require(sorted(t['topicId'] for t in plan['topics']) == list(range(1, 101)), 'Plan coverage')
    require(all(t['engine'] in ENGINES and t['activity'] and t['status'] == 'planned' for t in plan['topics']), 'Plan metadata')
    markdown = (ROOT / 'docs/CURRICULUM_MAP.md').read_text(encoding='utf-8')
    rows = re.findall(r'^\| (\d{2,3})\. ', markdown, re.M)
    require([int(n) for n in rows] == list(range(1, 101)), 'Markdown map coverage/order')
    for topic in source['topics']:
        require(f"| {topic['code']}. {topic['title']} | {topic['priority']} |" in markdown, f'Map differs from source {topic["id"]}')
    return '100 curriculum blueprint entries match exact source titles and priorities across five engine families.'


def verify_lesson_refs():
    source = read_json('raw_docs/curriculum.source.json')
    lesson = read_json('docs/examples/topic-02.micro-lab.json')
    fixture = read_json('docs/examples/topic-02.fixtures.json')
    topic = source['topics'][lesson['topicId'] - 1]
    require(lesson['scope'] == 'micro_lab' and lesson['status'] == 'draft', 'Example must not pretend full publication')
    challenges = lesson['challenges']
    ids = [c['id'] for c in challenges]
    require(len(ids) == len(set(ids)), 'Duplicate challenge ID')
    require({c['pillar'] for c in challenges if c['required']} == PILLARS, 'Required pillars')
    sources = {s['id'] for s in read_json('docs/examples/sources.json')['sources']}
    require(set(lesson['sources']) <= sources, 'Unknown source reference')
    for ref in lesson['sourceRefs'] + lesson['coverage']:
        require(ref['section'] in SECTIONS and 0 <= ref['itemIndex'] < len(topic['sections'][ref['section']]), 'Source index out of bounds')
        if 'challengeIds' in ref:
            require(set(ref['challengeIds']) <= set(ids), 'Unknown coverage challenge')
    require({(x['section'], x['itemIndex']) for x in lesson['sourceRefs']} <=
            {(x['section'], x['itemIndex']) for x in lesson['coverage']}, 'Missing declared micro coverage')
    sets = {s['id']: s for s in fixture['variantSets']}
    all_variants = []
    for challenge in challenges:
        group = sets[challenge['variantSetId']]
        require(group['fixtureRef'] == challenge['validator']['fixtureRef'], 'Fixture group mismatch')
        require(len(group['variants']) >= 2, 'Insufficient variants')
        for variant in group['variants']:
            all_variants.append(variant['id'])
            if variant['kind'] == 'selection':
                require(set(variant['correctChoiceIds']) <= set(variant['options']), 'Selection oracle not in choices')
                require(len(set(variant['options'])) == len(variant['options']), 'Duplicate options')
            else:
                values = variant['matrix']
                require(values and values[0] and all(len(row) == len(values[0]) for row in values), 'Ragged matrix')
                require(all(math.isfinite(value) for row in values for value in row), 'Nonfinite data')
                actual = [mean(column) for column in zip(*values)] if variant['expectedAxis'] == 0 else [mean(row) for row in values]
                require(len(actual) == len(variant['expectedOutput']) and
                        all(math.isclose(a, b, abs_tol=1e-8, rel_tol=1e-6) for a, b in zip(actual, variant['expectedOutput'])), 'Axis mean oracle wrong')
    require(len(all_variants) == len(set(all_variants)), 'Duplicate variant ID')
    require(lesson['game']['datasetRef'] in {d['id'] for d in fixture['datasets']}, 'Missing dataset')
    return f'Draft micro-lab, four required pillars, {len(all_variants)} variants, refs and numerical fixture outputs valid.'


def verify_schema():
    from jsonschema import Draft202012Validator
    schema = read_json('docs/contracts/lesson.schema.json')
    Draft202012Validator.check_schema(schema)
    validator = Draft202012Validator(schema)
    example = read_json('docs/examples/topic-02.micro-lab.json')
    validator.validate(example)
    games = [example['game'],
             {'type': 'PARAMETER_SIMULATOR', 'datasetRef': 'stats.demo', 'simulationId': 'summary_statistics',
              'controls': [{'id': 'outlier', 'label': 'Outlier', 'min': 0, 'max': 100, 'step': 1, 'initial': 8}]},
             {'type': 'PIPELINE_ARCHITECT', 'scenarioRef': 'leakage.demo', 'paletteNodeTypes': ['split', 'fit'], 'maxNodes': 10},
             {'type': 'CODE_REFACTOR_LAB', 'language': 'python', 'mode': 'structured', 'starterRef': 'code.demo', 'allowedCommandIds': ['add_function']},
             {'type': 'DECISION_SCENARIO', 'scenarioRef': 'kpi.demo', 'objectiveMetricIds': ['conversion'], 'allowMultipleSolutions': True}]
    for game in games:
        candidate = copy.deepcopy(example)
        candidate['game'] = game
        validator.validate(candidate)
    negatives = []
    bad = copy.deepcopy(example); bad['game']['type'] = 'UNKNOWN_ENGINE'; negatives.append(bad)
    bad = copy.deepcopy(example); bad['game']['executablePayload'] = 'arbitrary code'; negatives.append(bad)
    bad = copy.deepcopy(example); bad['challenges'] = []; negatives.append(bad)
    bad = copy.deepcopy(example); bad['passPolicy']['requiredPillars'] = ['essence']; negatives.append(bad)
    bad = copy.deepcopy(example); bad['topicId'] = 101; negatives.append(bad)
    for bad in negatives:
        require(not validator.is_valid(bad), 'Invalid lesson unexpectedly accepted')
    return 'Draft 2020-12 schema valid; example + five game shapes accepted; five malformed cases rejected. Not runtime engine tests.'


def verify_links():
    files = [ROOT / name for name in ['README.md', 'AGENTS.md', 'CLAUDE.md', 'GEMINI.md']]
    files += [p for p in (ROOT / 'docs').rglob('*.md') if 'archive' not in p.parts]
    checked = 0
    for path in files:
        text = path.read_text(encoding='utf-8')
        require(text.count('```') % 2 == 0, f'Unbalanced code fences: {path}')
        for link in re.findall(r'\[[^\]\n]*\]\(([^)]+)\)', text):
            target = unquote(link.strip('<>')).split('#', 1)[0]
            if not target or re.match(r'^[a-zA-Z][a-zA-Z0-9+.-]*:', target):
                continue
            require((path.parent / target).resolve().exists(), f'Broken local link {path.relative_to(ROOT)} -> {target}')
            checked += 1
    for path in list((ROOT / 'docs').rglob('*.json')) + list((ROOT / 'raw_docs').glob('*.json')):
        json.loads(path.read_text(encoding='utf-8'))
    return f'{checked} local Markdown links resolve; code fences balanced; all authored JSON parses. External links not re-fetched.'


def verify_numerical_oracles():
    values = [2, 3, 3, 4, 8]
    require(mean(values) == 4 and median(values) == 3, 'Summary oracle')
    require(math.isclose(pvariance(values), 4.4) and math.isclose(variance(values), 5.5), 'Variance oracle')
    require(mean([2, 3, 3, 4, 80]) == 18.4 and median([2, 3, 3, 4, 80]) == 3, 'Outlier oracle')
    customers = [('c1', 'A'), ('c1', 'A'), ('c2', 'B')]
    orders = [('c1', 10), ('c1', 20), ('c2', 5)]
    joined = [(cid, label, amount) for cid, label in customers for key, amount in orders if cid == key]
    require(len(joined) == 5 and sum(row[2] for row in joined) == 65, 'Duplicate join oracle')
    scores = [(0.9, 1), (0.8, 0), (0.7, 1), (0.4, 0), (0.3, 1), (0.1, 0)]
    for threshold, expected in [(0.5, (2, 1, 1, 2, 6)), (0.3, (3, 2, 0, 1, 2)), (0.9, (1, 0, 2, 3, 10))]:
        tp = sum(score >= threshold and label == 1 for score, label in scores)
        fp = sum(score >= threshold and label == 0 for score, label in scores)
        fn = sum(score < threshold and label == 1 for score, label in scores)
        tn = sum(score < threshold and label == 0 for score, label in scores)
        require((tp, fp, fn, tn, fp + 5 * fn) == expected, 'Threshold/cost oracle')
    return 'Independent Python arithmetic confirms axis example fixtures, summary/variance/outlier, join cardinality and threshold/cost tables.'


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--schema-deps')
    parser.add_argument('--require-schema', action='store_true')
    parser.add_argument('--report')
    args = parser.parse_args()
    if args.schema_deps:
        sys.path.insert(0, str(Path(args.schema_deps).resolve()))
    results = []
    for name, check in [('Source audit', verify_source), ('Curriculum map', verify_map),
                        ('Lesson references', verify_lesson_refs), ('JSON Schema', verify_schema),
                        ('Numerical oracles', verify_numerical_oracles), ('Links and syntax', verify_links)]:
        try:
            results.append((name, 'PASS', check()))
        except ModuleNotFoundError as error:
            status = 'FAIL' if args.require_schema else 'SKIP'
            results.append((name, status, f'Missing dependency: {error.name}. Install scripts/requirements-docs.txt.'))
        except Exception as error:
            results.append((name, 'FAIL', str(error)))
    for name, status, detail in results:
        print(f'[{status}] {name}: {detail}')
    if args.report:
        report = ROOT / args.report
        report.parent.mkdir(parents=True, exist_ok=True)
        date = datetime.now(timezone(timedelta(hours=7))).isoformat(timespec='seconds')
        lines = ['# D0 — Kiểm tra bộ tài liệu', '', f'Run: {date} (UTC+07:00)', '',
                 'Báo cáo tạo từ `scripts/verify_docs.py`; không phải nghiệm thu ứng dụng.', '',
                 '| Check | Kết quả | Bằng chứng |', '|---|---|---|']
        lines += [f'| {name} | {status} | {detail.replace("|", "/")} |' for name, status, detail in results]
        lines += ['', '## Giới hạn', '',
                  '- Chưa scaffold app; chưa chạy typecheck/lint/build/E2E hay browser flow sản phẩm.',
                  '- Chưa có 100 lesson hoặc runtime evaluator; map là đề xuất, ví dụ là draft micro-lab.',
                  '- Source coverage hoàn chỉnh cho lesson published và review chuyên môn độc lập vẫn là gate triển khai.',
                  '- Không có task UX/UI/FE/BE nào đã được gửi Gemini trong giai đoạn tài liệu.', '']
        report.write_text('\n'.join(lines), encoding='utf-8')
    sys.exit(1 if any(status == 'FAIL' for _, status, _ in results) else 0)


if __name__ == '__main__':
    main()
