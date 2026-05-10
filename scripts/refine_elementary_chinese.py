from pathlib import Path
from pypdf import PdfReader
import re

ROOT = Path('/Users/apple/Documents/AI Project/EduPlay AI')
CHINESE_ROOT = ROOT / '教材' / '小学' / '1.小学语文电子版教材（统编版）'
OUT_ROOT = ROOT / 'data' / 'structured_textbooks' / '小学' / '语文'

GRADE_MAP = {'一': '一年级', '二': '二年级', '三': '三年级', '四': '四年级', '五': '五年级', '六': '六年级'}
GRADE_TERM_RE = re.compile(r'([一二三四五六])年级（([上下])）册')
UNIT_NUM_RE = r'[一二三四五六七八九十]+'
UNIT_RE = re.compile(rf'^第(?P<num>{UNIT_NUM_RE})单元(?:[·\s](?P<label>[\u4e00-\u9fff]+))?(?:\s+(?P<page>\d+))?$')
ENTRY_RE = re.compile(r'^(?P<idx>\d+\*?)\s*(?P<title>.+?)\s+(?P<page>\d+)$')
SPECIAL_RE = re.compile(r'^◎\s*(?P<title>.+?)\s+(?P<page>\d+)$')
SUB_RE = re.compile(r'^(?P<title>.+?)\s+(?P<page>\d+)$')
APPENDIX_PREFIXES = ('识字表', '写字表', '词语表', '笔画名称表', '常用偏旁名称表')
SKIP_LINES = {
    '目录', '阅读', '识字', '习作', '口语交际', '致同学', 'Contents', '目 录', '目  录', '标*的是略读课文', '*'
}
CN_NUM = {'一': 1, '二': 2, '三': 3, '四': 4, '五': 5, '六': 6, '七': 7, '八': 8, '九': 9, '十': 10}


def cn_to_int(text: str) -> int:
    if text == '十':
        return 10
    if text.startswith('十'):
        return 10 + CN_NUM.get(text[1], 0)
    if text.endswith('十'):
        return CN_NUM.get(text[0], 0) * 10
    if '十' in text:
        left, right = text.split('十', 1)
        return CN_NUM.get(left, 0) * 10 + CN_NUM.get(right, 0)
    return CN_NUM.get(text, 0)


def infer_grade_term(name: str):
    m = GRADE_TERM_RE.search(name)
    if not m:
        return '未知年级', '未知册次'
    return GRADE_MAP[m.group(1)], f'{m.group(2)}册'


def clean_toc_artifacts(line: str) -> str:
    line = line.replace('\u2002', ' ')
    line = re.sub(r'^\.+', '', line)
    line = re.sub(r'\.+$', '', line)
    line = re.sub(r'\s*\.\s*', ' ', line)
    line = re.sub(r'(?<=\d)\s*\.(?=\s*\d)', ' ', line)
    line = re.sub(r'(?<=\d)\s*\.(?=\s*[\u4e00-\u9fff])', ' ', line)
    line = re.sub(r'(?<=[\u4e00-\u9fff\*])\s*\.(?=\s*[\u4e00-\u9fff])', ' ', line)
    line = re.sub(r'^◎\s*', '◎ ', line)
    line = re.sub(r'^第\s+', '第', line)
    line = re.sub(r'([一二三四五六七八九十])\s+单元', r'\1单元', line)
    line = re.sub(r'^(第[一二三四五六七八九十]+单元)\s+\d+$', r'\1', line)
    line = re.sub(r'^(第[一二三四五六七八九十]+单元)$', r'\1', line)
    line = re.sub(r'^(\d)\s+(\d\*?\s+)', r'\1\2', line)
    line = re.sub(r'^(\d+)\s*\*\s*', r'\1* ', line)
    line = re.sub(r'^习作\s*例文[:：]\s*', '习作例文：', line)
    line = re.sub(r'^习作：\s*例文[:：]\s*', '习作例文：', line)
    line = re.sub(r'\s+', ' ', line).strip()
    return line


def normalize(text: str) -> str:
    text = text.replace('\x00', '').replace('\u3000', ' ')
    text = text.replace('•', '·').replace('．', '.').replace('‧', '·')
    text = text.replace('（节选）', '（节选）')
    text = re.sub(r'[.]{2,}', ' ', text)
    text = re.sub(r'…+', ' ', text)
    text = re.sub(r'\s+', ' ', text).strip()
    return clean_toc_artifacts(text)


def should_skip(line: str) -> bool:
    if not line or line in SKIP_LINES:
        return True
    if any(bad in line for bad in ('NÅO', 'ÿ', 'Ï', 'æ', 'Öu(')):
        return True
    if len(line) == 1 and re.fullmatch(r'[A-Za-z\u4e00-\u9fff]', line):
        return True
    if re.fullmatch(r'[A-Za-z]+', line):
        return True
    if re.fullmatch(r'[a-zA-ZüÜāáǎàōóǒòēéěèīíǐìūúǔùǖǘǚǜ]+', line):
        return True
    if re.fullmatch(r'\d+', line):
        return True
    if re.fullmatch(r'[①②③④⑤⑥⑦⑧⑨⑩].*', line):
        return True
    if len(line) <= 2 and '页' not in line:
        return True
    return False


def split_joined_entries(line: str):
    split_re = re.compile(r'^(?P<first_idx>\d+\*?)\s*(?P<first_title>.+?)\s+(?P<second_idx>\d+\*?)\s*(?P<second_title>.+?)\s+(?P<page>\d+)$')
    match = split_re.match(line)
    if not match:
        return [line]
    return [
        f"{match.group('first_idx')} {match.group('first_title')}",
        f"{match.group('second_idx')} {match.group('second_title')} {match.group('page')}",
    ]


def normalize_mid_grade_entry(line: str) -> str:
    line = re.sub(r'[\u200b\u200c\u200d\ufeff]', '', line)
    line = re.sub(r'^阅读\s+', '', line)
    line = re.sub(r'^识字\s+', '', line)
    line = re.sub(r'^◎\s+语文园地$', '语文园地', line)
    line = re.sub(r'^◎\s+', '', line)
    line = re.sub(r'^([0-9]+\*?)\s*', r'\1 ', line)
    line = re.sub(r'^([0-9]+)\s+([0-9]+\*?\s+)', r'\2', line)
    line = re.sub(r'^口语交际\s*[:：]?\s*', '口语交际：', line)
    line = re.sub(r'^(?:习作\s*[:：]?\s*)?例文\s*[:：]?\s*', '习作例文：', line)
    line = re.sub(r'^综合性学习\s*[:：]?\s*', '综合性学习：', line)
    line = re.sub(r'^快乐读书吧\s*[:：]?\s*', '快乐读书吧：', line)
    line = re.sub(r'^习作(?!例文)\s*[:：]?\s*', '习作：', line)
    line = re.sub(r'：\s+', '：', line)
    line = re.sub(r'\s+', ' ', line).strip()
    return line


def expand_composite_lines(lines):
    expanded = []
    unit_entry_re = re.compile(rf'^(第(?P<num>{UNIT_NUM_RE})单元(?:·(?P<label>[\u4e00-\u9fff]+))?)\s+(?P<idx>\d+\*?)\s*(?P<title>.+?)\s+(?P<page>\d+)$')
    preface_re = re.compile(r'^(我上学了)\s+(.+?)\s+(\d+)$')
    for line in lines:
        m = unit_entry_re.match(line)
        if m:
            expanded.append(m.group(1))
            expanded.extend(split_joined_entries(f"{m.group('idx')} {m.group('title')} {m.group('page')}"))
            continue
        m2 = preface_re.match(line)
        if m2:
            expanded.append(m2.group(1))
            expanded.append(f"{m2.group(2)} {m2.group(3)}")
            continue
        expanded.extend(split_joined_entries(line))
    return [normalize_mid_grade_entry(item) for item in expanded if normalize_mid_grade_entry(item)]


def page_looks_like_toc(lines):
    score = 0
    for line in lines:
        if '目录' in line:
            score += 3
        if UNIT_RE.match(line):
            score += 3
        if ENTRY_RE.match(line) or SPECIAL_RE.match(line):
            score += 2
        if any(line.startswith(prefix) for prefix in APPENDIX_PREFIXES):
            score += 2
    return score >= 5


def extract_candidate_lines(pdf_path: Path):
    reader = PdfReader(str(pdf_path))
    collected = []
    max_pages = min(8, len(reader.pages))
    for i in range(3, max_pages):
        page_lines = []
        text = reader.pages[i].extract_text() or ''
        for raw in text.splitlines():
            line = normalize(raw)
            if not line:
                continue
            if re.fullmatch(r'\d+', line) and page_lines:
                prev = page_lines[-1]
                if not re.search(r'\d+$', prev) and not UNIT_RE.match(prev):
                    page_lines[-1] = f'{prev} {line}'
                    continue
            if should_skip(line):
                continue
            page_lines.append(line)
        if page_looks_like_toc(page_lines):
            collected.extend(page_lines)
    return len(reader.pages), collected


def merge_lines(lines):
    merged = []
    i = 0
    page_fragment_re = re.compile(r'^[.·\s]*?(\d+)$')
    while i < len(lines):
        line = lines[i]

        if UNIT_RE.match(line):
            merged.append(line)
            i += 1
            continue

        if any(line.startswith(prefix) for prefix in APPENDIX_PREFIXES) and i + 1 < len(lines) and re.fullmatch(r'\d+', lines[i + 1]):
            merged.append(f'{line} {lines[i + 1]}')
            i += 2
            continue

        if i + 1 < len(lines):
            next_line = lines[i + 1]
            page_match = page_fragment_re.match(next_line)

            if page_match and not re.search(r'\d+$', line):
                merged.append(f'{line} {page_match.group(1)}')
                i += 2
                continue

            if line == '快乐读书吧' and re.search(r'\d+$', next_line):
                merged.append(f'◎ 快乐读书吧 {next_line}')
                i += 2
                continue

            if line in ('口语交际', '习作', '快乐读书吧') and re.search(r'\d+$', next_line):
                merged.append(f'◎ {line} {next_line}')
                i += 2
                continue

            if re.fullmatch(r'\d+\s+.+', next_line):
                merged.append(line)
                i += 1
                continue

            if not UNIT_RE.match(line) and re.search(r'\d+$', next_line) and not UNIT_RE.match(next_line):
                if not re.search(r'\d+$', line):
                    merged.append(f'{line} {next_line}')
                    i += 2
                    continue

        merged.append(line)
        i += 1

    cleaned = []
    for line in merged:
        line = normalize(line)
        if should_skip(line):
            continue
        cleaned.append(line)
    return expand_composite_lines(cleaned)


def extract_page_number(item: str):
    m = re.search(r'（第(\d+)页）$', item)
    return int(m.group(1)) if m else None


def move_preface_items_into_sections(preface, sections):
    if not preface or not sections:
        return preface, sections

    starts = []
    for idx, section in enumerate(sections):
        pages = [extract_page_number(item) for item in section['items']]
        pages = [p for p in pages if p is not None]
        starts.append(min(pages) if pages else 10**9 + idx)

    first_start = starts[0]
    kept_preface = []
    reassigned = []

    for item in preface:
        page = extract_page_number(item)
        if page is None or page < first_start:
            kept_preface.append(item)
        else:
            reassigned.append(item)

    if not reassigned:
        return kept_preface, sections

    new_sections = [{"title": s["title"], "items": list(s["items"])} for s in sections]
    for item in reassigned:
        page = extract_page_number(item)
        target_idx = 0
        for candidate_idx, start in enumerate(starts):
            next_start = starts[candidate_idx + 1] if candidate_idx + 1 < len(starts) else float('inf')
            if start <= page < next_start:
                target_idx = candidate_idx
                break
        new_sections[target_idx]['items'].append(item)

    return kept_preface, rebalance_sections(new_sections)


def rebalance_sections(sections):
    if not sections:
        return sections

    starts = []
    for idx, section in enumerate(sections):
        pages = [extract_page_number(item) for item in section['items']]
        pages = [p for p in pages if p is not None]
        starts.append(min(pages) if pages else 10**9 + idx)

    rebalanced = [{"title": s["title"], "items": []} for s in sections]

    for idx, section in enumerate(sections):
        for item in section['items']:
            page = extract_page_number(item)
            target_idx = idx
            if page is not None:
                for candidate_idx, start in enumerate(starts):
                    next_start = starts[candidate_idx + 1] if candidate_idx + 1 < len(starts) else float('inf')
                    if start <= page < next_start:
                        target_idx = candidate_idx
                        break
            rebalanced[target_idx]['items'].append(item)

    for section in rebalanced:
        section['items'].sort(key=lambda item: (extract_page_number(item) is None, extract_page_number(item) or 10**9, item))

    return rebalanced


def parse_outline(lines):
    sections = {}
    appendix = []
    current_num = None
    preface = []
    in_preface = False

    for line in lines:
        if line == '我上学了':
            in_preface = True
            current_num = None
            preface.append(line)
            continue

        if any(line.startswith(prefix) for prefix in APPENDIX_PREFIXES):
            appendix.append(line)
            continue

        m_unit = UNIT_RE.match(line)
        if m_unit:
            num = cn_to_int(m_unit.group('num'))
            title = f'第{m_unit.group("num")}单元'
            label = m_unit.group('label')
            if label:
                title += f'·{label}'
            sections.setdefault(num, {'title': title, 'items': []})
            current_num = num
            in_preface = False
            continue

        m_entry = ENTRY_RE.match(line)
        m_special = SPECIAL_RE.match(line)
        m_sub = SUB_RE.match(line)

        if m_entry:
            raw_title = normalize_mid_grade_entry(f'{m_entry.group("idx")} {m_entry.group("title")}')
            item = f'{raw_title}（第{m_entry.group("page")}页）'
            if in_preface or current_num is None:
                preface.append(item)
            else:
                sections.setdefault(current_num, {'title': f'第{current_num}单元', 'items': []})['items'].append(item)
            continue

        if m_special:
            raw_title = normalize_mid_grade_entry(m_special.group("title"))
            item = f'{raw_title}（第{m_special.group("page")}页）'
            if in_preface or current_num is None:
                preface.append(item)
            else:
                sections.setdefault(current_num, {'title': f'第{current_num}单元', 'items': []})['items'].append(item)
            continue

        if in_preface and m_sub and len(m_sub.group('title')) <= 20:
            title = normalize_mid_grade_entry(m_sub.group("title"))
            preface.append(f'{title}（第{m_sub.group("page")}页）')
            continue

        if current_num is not None and m_sub and len(m_sub.group('title')) <= 20:
            title = normalize_mid_grade_entry(m_sub.group('title'))
            if title.startswith('第') and '单元' in title:
                continue
            sections[current_num]['items'].append(f'{title}（第{m_sub.group("page")}页）')
            continue

        if current_num is None and m_sub and len(m_sub.group('title')) <= 20:
            title = normalize_mid_grade_entry(m_sub.group("title"))
            preface.append(f'{title}（第{m_sub.group("page")}页）')
            continue

        if current_num is None and len(line) <= 20:
            preface.append(line)

    ordered_sections = [sections[k] for k in sorted(sections.keys())]
    ordered_sections = rebalance_sections(ordered_sections)
    preface, ordered_sections = move_preface_items_into_sections(preface, ordered_sections)
    return preface, ordered_sections, appendix


def build_toc_md(pdf_path: Path, grade: str, term: str, total_pages: int, preface, sections, appendix):
    lines = [
        f'# 小学_语文_统编版_{grade}{term}_目录提取',
        '',
        '更新时间：2026-04-05',
        f'教材路径：`{pdf_path.relative_to(ROOT)}`',
        '',
        '## 一、教材基础信息',
        '- 学段：小学',
        '- 学科：语文',
        '- 版本：统编版',
        f'- 年级：{grade}',
        f'- 学期：{term}',
        f'- 教材总页数：{total_pages}页',
        '',
        '## 二、目录提取结果',
        '',
    ]

    if preface:
        lines.append('### 导入/前置板块')
        for item in preface:
            lines.append(f'- {item}')
        lines.append('')

    for section in sections:
        lines.append(f'### {section["title"]}')
        for item in section['items']:
            lines.append(f'- {item}')
        lines.append('')

    if appendix:
        lines.append('### 附录')
        for item in appendix:
            m = SUB_RE.match(item)
            if m:
                lines.append(f'- {m.group("title")}（第{m.group("page")}页）')
            else:
                lines.append(f'- {item}')
        lines.append('')

    lines.extend([
        '## 三、教材结构观察',
        '- 本文件为语文学科精修版目录提取结果，已尽量按单元和栏目重组。',
        '- 语文教材需要重点识别：阅读、识字、习作、口语交际、语文园地、快乐读书吧等栏目。',
        '- 低年级更偏识字与朗读启蒙，中高年级则逐步增加阅读策略、习作和综合表达。',
    ])
    return '\n'.join(lines) + '\n'


def build_struct_md(pdf_path: Path, grade: str, term: str, sections):
    lines = [
        f'# 小学_语文_统编版_{grade}{term}_结构化主表',
        '',
        '更新时间：2026-04-05',
        f'教材路径：`{pdf_path.relative_to(ROOT)}`',
        '',
        '## 一、课时拆解建议',
        '',
    ]

    for idx, section in enumerate(sections, start=1):
        lines.append(f'### 模块{idx}：{section["title"]}')
        for sub_idx, item in enumerate(section['items'], start=1):
            item_name = re.sub(r'（第\d+页）$', '', item)
            lines.append(f'{sub_idx}. {item_name}')
        lines.append('')

    lines.extend([
        '## 二、知识点结构建议',
        '- 字词积累与识字写字',
        '- 朗读与语感训练',
        '- 阅读理解与信息提取',
        '- 表达交流与习作',
        '- 语文园地与综合整合',
        '',
        '## 三、课型分类建议',
        '- 精读课',
        '- 略读课（如教材中有“*”标注）',
        '- 识字课',
        '- 古诗文学习课',
        '- 口语交际课',
        '- 习作课',
        '- 语文园地整合课',
        '- 快乐读书吧活动课',
        '',
        '## 四、易错点分类建议',
        '- 字形/字音混淆',
        '- 词句理解偏差',
        '- 课文内容顺序与细节提取错误',
        '- 习作表达不完整',
        '- 口语表达缺少条理',
        '',
        '## 五、游戏化映射建议',
        '- 知识沙盒城市：用于单元地图、课文解锁、语文能力养成',
        '- AI学习分身：用于朗读陪练、词句解释、阅读问答、习作提示',
        '- 双时空任务：课堂同步学习，课后完成复述、朗读、练笔与阅读任务',
        '- 班级共建知识地图：适合教师端按单元推进班级整体学习进度',
        '',
        '## 六、教师端布置建议',
        '- 支持按单课、单元、语文园地、习作任务进行布置',
        '- 支持按课型筛选：阅读、习作、口语交际、古诗文、整合复习',
        '',
        '## 七、家长端陪学建议',
        '- 展示每日朗读、积累、阅读理解、习作完成情况',
        '- 提供亲子共读、复述、背诵与观察表达建议',
    ])
    return '\n'.join(lines) + '\n'


def main():
    for volume_dir in sorted(CHINESE_ROOT.iterdir()):
        if not volume_dir.is_dir() or volume_dir.name.startswith('.'):
            continue
        pdfs = [p for p in volume_dir.iterdir() if p.suffix.lower() == '.pdf']
        if not pdfs:
            continue
        pdf_path = pdfs[0]
        grade, term = infer_grade_term(volume_dir.name)
        total_pages, raw_lines = extract_candidate_lines(pdf_path)
        merged_lines = merge_lines(raw_lines)
        preface, sections, appendix = parse_outline(merged_lines)

        toc_md = build_toc_md(pdf_path, grade, term, total_pages, preface, sections, appendix)
        struct_md = build_struct_md(pdf_path, grade, term, sections)

        (OUT_ROOT / f'小学_语文_统编版_{grade}{term}_目录提取.md').write_text(toc_md, encoding='utf-8')
        (OUT_ROOT / f'小学_语文_统编版_{grade}{term}_结构化主表.md').write_text(struct_md, encoding='utf-8')

    print('refined elementary chinese outputs complete')

if __name__ == '__main__':
    main()
