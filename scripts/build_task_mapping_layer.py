# -*- coding: utf-8 -*-
from __future__ import annotations

import json
import re
from dataclasses import dataclass
from pathlib import Path
from typing import Dict, List

ROOT = Path('/Users/apple/Documents/AI Project/EduPlay AI')
STRUCTURED_ROOT = ROOT / 'data' / 'structured_textbooks' / '小学'
OUT_ROOT = ROOT / 'data' / 'task_mapping' / '小学'
AGGREGATE_INDEX_FILE = OUT_ROOT / '小学任务映射总表.json'

BOOK_RE = re.compile(r'^# 小学_(?P<subject>[^_]+)_(?P<version>[^_]+)_(?P<grade>[^_]+)(?P<term>[上下]册)_结构化主表$')
MODULE_RE = re.compile(r'^### 模块(?P<index>\d+)：(?P<title>.+)$')
ITEM_RE = re.compile(r'^\d+\.\s+(?P<name>.+)$')

GRADE_STAGE = {
    '一年级': 'lower',
    '二年级': 'lower',
    '三年级': 'middle',
    '四年级': 'middle',
    '五年级': 'upper',
    '六年级': 'upper',
}

STAGE_PROFILE = {
    'lower': {
        'session_minutes': 12,
        'difficulty': 'L1',
        'presentation': ['大图标引导', '短回合反馈', '语音/动画优先'],
    },
    'middle': {
        'session_minutes': 15,
        'difficulty': 'L2',
        'presentation': ['任务分步提示', '即时纠错反馈', '成就徽章驱动'],
    },
    'upper': {
        'session_minutes': 18,
        'difficulty': 'L3',
        'presentation': ['策略目标可视化', '多步骤任务', '挑战关卡复盘'],
    },
}

SUBJECT_CONFIG = {
    '语文': {
        'focus': ['识字写字', '朗读积累', '阅读理解', '表达迁移'],
        'task_types': ['朗读闯关', '词句配对', '阅读问答', '表达任务'],
        'mechanics': ['知识沙盒城市', 'AI学习分身', '双时空任务', '班级共建知识地图'],
        'teacher_actions': ['按单课布置', '按单元布置', '按课型筛选布置'],
        'parent_actions': ['亲子共读', '朗读打卡', '复述陪练'],
    },
    '数学': {
        'focus': ['概念理解', '计算训练', '问题解决', '整理复习'],
        'task_types': ['概念唤醒', '计算连击', '应用闯关', '错因复盘'],
        'mechanics': ['技能卡构筑', '双时空任务', '轻量Roguelike任务', '班级共建知识地图'],
        'teacher_actions': ['按知识点布置', '按题型布置', '按分层难度布置'],
        'parent_actions': ['口算陪练', '生活应用提问', '错题回顾'],
    },
    '英语': {
        'focus': ['词汇识记', '句型表达', '听说互动', '情境应用'],
        'task_types': ['跟读模仿', '词汇配对', '句型拼搭', '情境对话'],
        'mechanics': ['AI学习分身', '双时空任务', '轻量Roguelike任务', '班级共建知识地图'],
        'teacher_actions': ['按单元布置', '按Part布置', '按口语/词汇目标布置'],
        'parent_actions': ['跟读陪练', '词卡抽查', '场景口语互动'],
    },
    '道德与法治': {
        'focus': ['规则意识', '自我认知', '社会参与', '价值判断'],
        'task_types': ['情境判断', '角色选择', '校园观察', '表达分享'],
        'mechanics': ['双时空任务', '班级共建知识地图', '现实联动任务'],
        'teacher_actions': ['按主题布置', '按情境案例布置', '按班级活动布置'],
        'parent_actions': ['生活话题讨论', '行为记录', '亲子共议'],
    },
    '音乐': {
        'focus': ['聆听感受', '节奏表现', '演唱参与', '创编体验'],
        'task_types': ['听辨挑战', '节奏敲击', '跟唱练习', '表演任务'],
        'mechanics': ['AI学习分身', '现实联动任务', '班级共建知识地图'],
        'teacher_actions': ['按歌曲布置', '按节奏训练布置', '按表演活动布置'],
        'parent_actions': ['家庭共唱', '节奏模仿', '演唱记录'],
    },
    '美术': {
        'focus': ['观察表达', '造型表现', '创意设计', '作品分享'],
        'task_types': ['观察发现', '创作任务', '配色挑战', '作品讲述'],
        'mechanics': ['知识沙盒城市', '现实联动任务', '班级共建知识地图'],
        'teacher_actions': ['按课题布置', '按材料布置', '按作品主题布置'],
        'parent_actions': ['材料协助', '作品交流', '家庭展示'],
    },
}


@dataclass
class Module:
    index: int
    title: str
    lessons: List[str]


@dataclass
class Book:
    subject: str
    version: str
    grade: str
    term: str
    textbook_path: str
    modules: List[Module]


def parse_book(path: Path) -> Book:
    lines = path.read_text(encoding='utf-8').splitlines()
    if not lines:
        raise ValueError(f'empty file: {path}')

    m = BOOK_RE.match(lines[0].strip())
    if not m:
        raise ValueError(f'unrecognized title line: {path}')

    textbook_path = ''
    modules: List[Module] = []
    current: Module | None = None

    for line in lines[1:]:
        stripped = line.strip()
        if stripped.startswith('教材路径：`') and stripped.endswith('`'):
            textbook_path = stripped[len('教材路径：`'):-1]
            continue
        module_match = MODULE_RE.match(stripped)
        if module_match:
            current = Module(index=int(module_match.group('index')), title=module_match.group('title'), lessons=[])
            modules.append(current)
            continue
        item_match = ITEM_RE.match(stripped)
        if item_match and current is not None:
            current.lessons.append(item_match.group('name'))

    return Book(
        subject=m.group('subject'),
        version=m.group('version'),
        grade=m.group('grade'),
        term=m.group('term'),
        textbook_path=textbook_path,
        modules=modules,
    )


def grade_stage(grade: str) -> str:
    return GRADE_STAGE.get(grade, 'middle')


def normalize_lesson_name(name: str) -> str:
    return re.sub(r'（第\d+页）$', '', name).strip()


def infer_tags(subject: str, lesson: str) -> List[str]:
    tags: List[str] = []
    raw = normalize_lesson_name(lesson)
    if subject == '语文':
        if '语文园地' in raw:
            tags += ['整合', '复习']
        elif '快乐读书吧' in raw:
            tags += ['阅读', '拓展']
        elif '习作' in raw:
            tags += ['表达', '写作']
        elif '口语交际' in raw:
            tags += ['表达', '口语']
        elif '识字' in raw:
            tags += ['识字']
        else:
            tags += ['阅读']
    elif subject == '数学':
        if '复习' in raw or '整理' in raw:
            tags += ['复习']
        elif '广角' in raw or '导游' in raw or '尺子' in raw:
            tags += ['实践', '应用']
        elif any(key in raw for key in ['加', '减', '乘', '除', '口算', '笔算']):
            tags += ['计算']
        elif any(key in raw for key in ['图形', '位置', '米', '厘米', '面积', '圆', '角']):
            tags += ['图形', '测量']
        else:
            tags += ['概念']
    elif subject == '英语':
        if raw.lower().startswith('unit') or 'unit' in raw.lower():
            tags += ['单元']
        if any(key in raw.lower() for key in ['part a', 'part b', 'part c']):
            tags += ['板块']
        tags += ['听说']
    elif subject == '道德与法治':
        tags += ['德育', '情境']
    elif subject == '音乐':
        tags += ['艺术', '表现']
    elif subject == '美术':
        tags += ['创作', '审美']
    return tags


def build_task_cards(book: Book) -> List[Dict]:
    config = SUBJECT_CONFIG[book.subject]
    stage = grade_stage(book.grade)
    stage_profile = STAGE_PROFILE[stage]
    cards: List[Dict] = []

    for module in book.modules:
        lessons = module.lessons or [module.title]
        for order, lesson in enumerate(lessons, start=1):
            lesson_name = normalize_lesson_name(lesson)
            tags = infer_tags(book.subject, lesson_name)
            cards.append(
                {
                    'task_id': f'{book.subject}-{book.grade}-{book.term}-M{module.index:02d}-L{order:02d}',
                    'module_index': module.index,
                    'module_title': module.title,
                    'lesson_title': lesson_name,
                    'subject': book.subject,
                    'grade': book.grade,
                    'term': book.term,
                    'difficulty': stage_profile['difficulty'],
                    'session_minutes': stage_profile['session_minutes'],
                    'knowledge_focus': config['focus'][:2],
                    'task_type': config['task_types'][min(order - 1, len(config['task_types']) - 1)],
                    'game_mechanics': config['mechanics'][:2],
                    'teacher_actions': config['teacher_actions'][:2],
                    'parent_actions': config['parent_actions'][:2],
                    'presentation': stage_profile['presentation'],
                    'tags': tags,
                    'completion_signal': f'完成“{lesson_name}”对应的核心学习任务并获得即时反馈',
                }
            )
    return cards


def build_payload(book: Book) -> Dict:
    config = SUBJECT_CONFIG[book.subject]
    cards = build_task_cards(book)
    return {
        'stage': '小学',
        'subject': book.subject,
        'version': book.version,
        'grade': book.grade,
        'term': book.term,
        'textbook_path': book.textbook_path,
        'mapping_version': 'v0.1',
        'design_principles': {
            'subject_focus': config['focus'],
            'recommended_mechanics': config['mechanics'],
            'teacher_actions': config['teacher_actions'],
            'parent_actions': config['parent_actions'],
            'grade_stage': grade_stage(book.grade),
        },
        'modules': [
            {
                'index': module.index,
                'title': module.title,
                'lesson_count': len(module.lessons),
                'lessons': [normalize_lesson_name(x) for x in module.lessons],
            }
            for module in book.modules
        ],
        'task_cards': cards,
    }


def build_markdown_summary(payload: Dict) -> str:
    lines = [
        f"# 小学_{payload['subject']}_{payload['version']}_{payload['grade']}{payload['term']}_任务映射",
        '',
        '更新时间：2026-04-06',
        f"教材路径：`{payload['textbook_path']}`",
        '',
        '## 一、映射原则',
        f"- 学科聚焦：{'、'.join(payload['design_principles']['subject_focus'])}",
        f"- 推荐机制：{'、'.join(payload['design_principles']['recommended_mechanics'])}",
        f"- 教师布置：{'、'.join(payload['design_principles']['teacher_actions'])}",
        f"- 家长陪学：{'、'.join(payload['design_principles']['parent_actions'])}",
        f"- 年段层级：{payload['design_principles']['grade_stage']}",
        '',
        '## 二、模块任务映射',
        '',
    ]

    task_cards = payload['task_cards']
    for module in payload['modules']:
        lines.append(f"### 模块{module['index']}：{module['title']}")
        module_cards = [x for x in task_cards if x['module_index'] == module['index']]
        for card in module_cards:
            lines.append(f"- {card['lesson_title']} -> {card['task_type']} / {card['difficulty']} / {card['session_minutes']}分钟")
            lines.append(f"  - 标签：{'、'.join(card['tags']) if card['tags'] else '通用'}")
            lines.append(f"  - 机制：{'、'.join(card['game_mechanics'])}")
            lines.append(f"  - 完成信号：{card['completion_signal']}")
        lines.append('')

    lines += [
        '## 三、说明',
        '- 本文件为任务映射层首版输出，用于把教材结构化结果转成可执行任务卡。',
        '- 后续可继续补充知识点粒度、能力目标、题型模板、AI提示词与教师端布置参数。',
        '',
    ]
    return '\n'.join(lines)


def output_paths(book: Book) -> tuple[Path, Path]:
    out_dir = OUT_ROOT / book.subject
    out_dir.mkdir(parents=True, exist_ok=True)
    prefix = f'小学_{book.subject}_{book.version}_{book.grade}{book.term}'
    return out_dir / f'{prefix}_任务映射.json', out_dir / f'{prefix}_任务映射.md'


def build_one(path: Path) -> Dict:
    book = parse_book(path)
    payload = build_payload(book)
    json_path, md_path = output_paths(book)
    json_path.write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding='utf-8')
    md_path.write_text(build_markdown_summary(payload), encoding='utf-8')
    return payload


def build_aggregate_index(payloads: List[Dict]) -> Dict:
    lessons = []
    for payload in payloads:
        for card in payload['task_cards']:
            lessons.append(
                {
                    'task_id': card['task_id'],
                    'subject': card['subject'],
                    'grade': card['grade'],
                    'term': card['term'],
                    'module_index': card['module_index'],
                    'module_title': card['module_title'],
                    'lesson_title': card['lesson_title'],
                    'difficulty': card['difficulty'],
                    'session_minutes': card['session_minutes'],
                    'knowledge_focus': card['knowledge_focus'],
                    'task_type': card['task_type'],
                    'game_mechanics': card['game_mechanics'],
                    'tags': card['tags'],
                    'completion_signal': card['completion_signal'],
                    'version': payload['version'],
                    'mapping_version': payload['mapping_version'],
                }
            )

    return {
        'stage': '小学',
        'generated_from': len(payloads),
        'lesson_count': len(lessons),
        'subjects': sorted({payload['subject'] for payload in payloads}),
        'lessons': lessons,
    }


def main():
    files = sorted(STRUCTURED_ROOT.glob('*/*_结构化主表.md'))
    payloads = []
    for path in files:
        payloads.append(build_one(path))

    aggregate_payload = build_aggregate_index(payloads)
    AGGREGATE_INDEX_FILE.write_text(
        json.dumps(aggregate_payload, ensure_ascii=False, indent=2),
        encoding='utf-8',
    )
    print(f'built task mapping for {len(files)} textbooks, aggregate lessons: {aggregate_payload["lesson_count"]}')


if __name__ == '__main__':
    main()
