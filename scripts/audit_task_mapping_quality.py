# -*- coding: utf-8 -*-
from __future__ import annotations

import json
import sys
from collections import Counter, defaultdict
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
TASK_MAPPING_ROOT = ROOT / 'data' / 'task_mapping' / '小学'
STRUCTURED_ROOT = ROOT / 'data' / 'structured_textbooks' / '小学'
REPORT_PATH = ROOT / 'docs' / 'project_memory' / '19_任务映射质量盘点_第一版.md'

SUBJECT_ORDER = ['语文', '数学', '英语', '道德与法治', '音乐', '美术']


def read_json(path: Path) -> dict:
    return json.loads(path.read_text(encoding='utf-8'))


def collect_mapping_files() -> list[Path]:
    return sorted(path for path in TASK_MAPPING_ROOT.glob('*/*.json') if path.is_file())


def collect_structured_counts() -> Counter:
    counts: Counter[str] = Counter()
    for path in STRUCTURED_ROOT.glob('*/*.md'):
        counts[path.parent.name] += 1
    return counts


def build_summary() -> tuple[list[dict], Counter, Counter]:
    summaries: dict[str, dict] = defaultdict(
        lambda: {
            'files': 0,
            'non_empty_files': 0,
            'empty_files': 0,
            'cards': 0,
            'unique_lessons': set(),
            'empty_terms': [],
        }
    )
    task_type_counter: Counter[str] = Counter()
    structured_counts = collect_structured_counts()

    for path in collect_mapping_files():
        payload = read_json(path)
        subject = payload.get('subject') or path.parent.name
        grade = payload.get('grade') or '未知年级'
        term = payload.get('term') or '未知学期'
        cards = payload.get('task_cards') or []
        item = summaries[subject]
        item['files'] += 1
        item['cards'] += len(cards)

        if cards:
            item['non_empty_files'] += 1
        else:
            item['empty_files'] += 1
            item['empty_terms'].append(f'{grade}{term}')

        for card in cards:
            lesson_key = (
                card.get('subject') or subject,
                card.get('grade') or grade,
                card.get('term') or term,
                card.get('lesson_title') or '',
            )
            item['unique_lessons'].add(lesson_key)
            task_type_counter[card.get('task_type') or '未标注'] += 1

    rows = []
    for subject in SUBJECT_ORDER:
        item = summaries[subject]
        files = item['files']
        non_empty_files = item['non_empty_files']
        empty_files = item['empty_files']
        cards = item['cards']
        if files == 0:
            status = '未生成映射文件'
            delivery_level = '不可交付'
        elif cards == 0:
            status = '上游待补'
            delivery_level = '不能按课次试用'
        elif empty_files > 0:
            status = '部分可承接'
            delivery_level = '可展示，但需标注边界'
        else:
            status = '可承接'
            delivery_level = '可进入试用主线'

        rows.append(
            {
                'subject': subject,
                'structured_files': structured_counts[subject],
                'files': files,
                'non_empty_files': non_empty_files,
                'empty_files': empty_files,
                'cards': cards,
                'unique_lessons': len(item['unique_lessons']),
                'status': status,
                'delivery_level': delivery_level,
                'empty_terms': sorted(item['empty_terms']),
            }
        )

    return rows, task_type_counter, structured_counts


def format_empty_terms(terms: list[str], empty_files: int, files: int) -> str:
    if empty_files == 0:
        return '无'
    if files > 0 and empty_files == files:
        return f'全部 {files} 册'
    return '、'.join(terms)


def build_report() -> str:
    rows, task_type_counter, structured_counts = build_summary()
    total_files = sum(row['files'] for row in rows)
    total_non_empty_files = sum(row['non_empty_files'] for row in rows)
    total_empty_files = sum(row['empty_files'] for row in rows)
    total_cards = sum(row['cards'] for row in rows)
    total_unique_lessons = sum(row['unique_lessons'] for row in rows)
    total_structured_files = sum(structured_counts[subject] for subject in SUBJECT_ORDER)

    lines = [
        '# 19_任务映射质量盘点_第一版',
        '',
        f'更新时间：{date.today().isoformat()}',
        '',
        '## 一、盘点结论',
        '',
        f'- 小学结构化 Markdown 文件当前共 {total_structured_files} 个，说明内容底表已经有基础。',
        f'- 小学任务映射教材文件当前共 {total_files} 个，其中 {total_non_empty_files} 个已生成任务卡，{total_empty_files} 个仍为空映射。',
        f'- 当前任务卡总数 {total_cards}，按学科/年级/学期/课名去重后的课次约 {total_unique_lessons} 节。',
        '- 当前可进入试用主线的学科主要是语文和数学；英语、道德与法治、音乐、美术仍不能按“课次任务完整可用”口径交付。',
        '',
        '## 二、按学科质量分层',
        '',
        '| 学科 | 结构化文件 | 映射文件 | 非空映射 | 空映射 | 任务卡 | 去重课次 | 当前状态 | 交付口径 |',
        '| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- | --- |',
    ]

    for row in rows:
        lines.append(
            f"| {row['subject']} | {row['structured_files']} | {row['files']} | {row['non_empty_files']} | {row['empty_files']} | {row['cards']} | {row['unique_lessons']} | {row['status']} | {row['delivery_level']} |"
        )

    lines.extend([
        '',
        '## 三、空映射范围',
        '',
        '以下范围不能在交付时直接宣称“课次任务已完整可用”，需要明确标注为上游待补或映射规则待补。',
        '',
    ])

    for row in rows:
        lines.append(f"- {row['subject']}：{format_empty_terms(row['empty_terms'], row['empty_files'], row['files'])}")

    lines.extend([
        '',
        '## 四、任务类型分布',
        '',
        '| 任务类型 | 数量 |',
        '| --- | ---: |',
    ])
    for task_type, count in task_type_counter.most_common():
        lines.append(f'| {task_type} | {count} |')

    lines.extend([
        '',
        '## 五、当前交付话术',
        '',
        '1. 可以说：小学教材结构化底座已建立，语文和数学已经进入课次任务承接。',
        '2. 可以说：学生端、教师端、管理端已经能围绕已承接课次完成演示和内部评审。',
        '3. 不能说：全部小学学科都已经达到课次级任务可试用状态。',
        '4. 需要说明：英语、道德与法治、音乐、美术当前主要是结构化底表完成，任务映射规则还没有形成有效产出。',
        '',
        '## 六、建议修复顺序',
        '',
        '1. 数学三年级上册、三年级下册空映射已补齐，后续进入抽检与异常条目修订。',
        '2. 下一步为英语建立独立任务映射模板，优先产出三至四年级可展示课次。',
        '3. 然后决定道德与法治、音乐、美术是否先走“展示型活动卡”而不是强行套语数任务模板。',
        '4. 持续把本盘点接入交付验收，保证空映射清单每次重建后可复查。',
        '',
    ])

    return '\n'.join(lines)


def main() -> int:
    if len(sys.argv) > 1 and sys.argv[1] == '--check':
        rows, _, _ = build_summary()
        total_files = sum(row['files'] for row in rows)
        total_non_empty_files = sum(row['non_empty_files'] for row in rows)
        total_empty_files = sum(row['empty_files'] for row in rows)
        total_cards = sum(row['cards'] for row in rows)
        total_unique_lessons = sum(row['unique_lessons'] for row in rows)
        print('=== Task Mapping Quality Audit ===')
        print(f'mapping files: {total_files}')
        print(f'non-empty files: {total_non_empty_files}')
        print(f'empty files: {total_empty_files}')
        print(f'task cards: {total_cards}')
        print(f'unique lessons: {total_unique_lessons}')
        for row in rows:
            print(
                f"- {row['subject']}: {row['status']} "
                f"({row['non_empty_files']}/{row['files']} files, {row['cards']} cards)"
            )
        return 0

    report = build_report()
    REPORT_PATH.write_text(report, encoding='utf-8')
    print(f'wrote {REPORT_PATH}')
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
