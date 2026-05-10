# -*- coding: utf-8 -*-
from __future__ import annotations

import json
import re
import sys
from pathlib import Path

ROOT = Path('/Users/apple/Documents/AI Project/EduPlay AI')
WEEKLY_SCOPE = ROOT / 'frontend' / 'src' / 'data' / 'weeklySprintScope.ts'
PROTOTYPE_BINDINGS = ROOT / 'frontend' / 'src' / 'data' / 'prototypeBindings.ts'
TASK_MAPPING_ROOT = ROOT / 'data' / 'task_mapping' / '小学'

REF_RE = re.compile(
    r"\{\s*subject:\s*'(?P<subject>[^']+)'\s*,\s*grade:\s*'(?P<grade>[^']+)'\s*,\s*term:\s*'(?P<term>[^']+)'\s*,\s*lessonTitle:\s*'(?P<lesson>[^']+)'\s*\}"
)

BINDING_RE = re.compile(
    r"\{\s*subject:\s*'(?P<subject>[^']+)'\s*,\s*grade:\s*'(?P<grade>[^']+)'\s*,\s*term:\s*'(?P<term>[^']+)'\s*,\s*lessonTitle:\s*'(?P<lesson>[^']+)'[\s\S]*?prototypeGame:\s*'(?P<game>[^']+)'\s*,\s*prototypeKind:\s*'(?P<kind>[^']+)'",
    re.MULTILINE,
)


def load_weekly_scope_refs() -> tuple[set[tuple[str, str, str, str]], set[tuple[str, str, str, str]]]:
    content = WEEKLY_SCOPE.read_text(encoding='utf-8')
    blocks = {
        'full': re.search(
            r'weeklyFullExperienceLessonRefs:\s*WeeklyLessonRef\[\]\s*=\s*\[(?P<body>[\s\S]*?)\];',
            content,
        ),
        'display': re.search(
            r'weeklyDisplayLessonRefs:\s*WeeklyLessonRef\[\]\s*=\s*\[(?P<body>[\s\S]*?)\];',
            content,
        ),
    }
    if not blocks['full'] or not blocks['display']:
        raise RuntimeError('Unable to parse weekly scope refs')

    full = {
        (m.group('subject'), m.group('grade'), m.group('term'), m.group('lesson'))
        for m in REF_RE.finditer(blocks['full'].group('body'))
    }
    display = {
        (m.group('subject'), m.group('grade'), m.group('term'), m.group('lesson'))
        for m in REF_RE.finditer(blocks['display'].group('body'))
    }
    return full, display


def load_task_mapping_keys() -> set[tuple[str, str, str, str]]:
    keys: set[tuple[str, str, str, str]] = set()
    for file in sorted(TASK_MAPPING_ROOT.glob('**/*.json')):
        payload = json.loads(file.read_text(encoding='utf-8'))
        for card in payload.get('task_cards', []):
            keys.add((card['subject'], card['grade'], card['term'], card['lesson_title']))
    return keys


def load_bindings() -> dict[tuple[str, str, str, str], tuple[str, str]]:
    content = PROTOTYPE_BINDINGS.read_text(encoding='utf-8')
    bindings: dict[tuple[str, str, str, str], tuple[str, str]] = {}
    for m in BINDING_RE.finditer(content):
        key = (m.group('subject'), m.group('grade'), m.group('term'), m.group('lesson'))
        bindings[key] = (m.group('kind'), m.group('game'))
    return bindings


def main() -> int:
    full_refs, display_refs = load_weekly_scope_refs()
    mapping_keys = load_task_mapping_keys()
    bindings = load_bindings()

    missing_display = sorted(display_refs - mapping_keys)
    missing_full = sorted(full_refs - mapping_keys)

    representative_expected = {
        ('数学', '二年级', '上册', '分类与整理'): 'warehouse-sort',
        ('数学', '二年级', '上册', '厘米和米'): 'measure-layout',
        ('数学', '二年级', '上册', '校园小导游'): 'campus-guide',
        ('数学', '一年级', '上册', '5以内数的认识和加、减法'): 'camp-supply',
    }

    representative_issues = []
    for key, expected_game in representative_expected.items():
        value = bindings.get(key)
        if value is None:
            representative_issues.append((key, 'missing binding'))
            continue
        kind, game = value
        if kind != 'exclusive' or game != expected_game:
            representative_issues.append((key, f'expected exclusive/{expected_game}, got {kind}/{game}'))

    print('=== Sprint Scope Validation ===')
    print(f'display refs: {len(display_refs)}')
    print(f'full refs: {len(full_refs)}')
    print(f'task mapping lessons: {len(mapping_keys)}')
    print(f'prototype bindings: {len(bindings)}')

    if missing_display:
        print(f'missing display refs in task mapping: {len(missing_display)}')
        for item in missing_display[:10]:
            print(' -', item)

    if missing_full:
        print(f'missing full refs in task mapping: {len(missing_full)}')
        for item in missing_full[:10]:
            print(' -', item)

    if representative_issues:
        print(f'representative binding issues: {len(representative_issues)}')
        for item, reason in representative_issues:
            print(' -', item, reason)

    if missing_display or missing_full or representative_issues:
        return 1

    print('result: PASS')
    return 0


if __name__ == '__main__':
    sys.exit(main())
