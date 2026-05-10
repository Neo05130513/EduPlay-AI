# -*- coding: utf-8 -*-
from pathlib import Path
import re
from pypdf import PdfReader

ROOT = Path('/Users/apple/Documents/AI Project/EduPlay AI')
MATH_ROOT = ROOT / '教材' / '小学' / '2.小学数学电子版教材（人教版）'
OUT_ROOT = ROOT / 'data' / 'structured_textbooks' / '小学' / '数学'
GRADE_MAP = {'一': '一年级', '二': '二年级', '三': '三年级', '四': '四年级', '五': '五年级', '六': '六年级'}
CN_NUM = {'一': 1, '二': 2, '三': 3, '四': 4, '五': 5, '六': 6, '七': 7, '八': 8, '九': 9, '十': 10}
NUM_CN = {v: k for k, v in CN_NUM.items()}
TITLE_PAGE_RE = re.compile(r'^(?P<title>.+?)\s+(?P<page>\d+)$')
DIRECT_RE = re.compile(r'^(?P<idx>\d+)\s*(?P<title>.+?)\s+(?P<page>\d+)$')
TRAIL_RE = re.compile(r'^(?P<title>.+?)(?P<idx>\d+)\s+(?P<page>\d+)$')
PAGE_RE = re.compile(r'（第(\d+)页）$')
UNIT_RE = r'[一二三四五六七八九十]+'
NOISE = ('NÅO', 'Ï', 'æ', 'Öu(', 'ÿ')
SKIP = {'目录', '目 录', '编者的话', '致同学', '聪聪', '做一做', '试一试', '想一想', '阅读与理解', '回顾与反思', '分析与解答'}
BAD = ('二维码', '账单', '停车场', '传播速度', '中央气象台', '观察上图', '要解决的问题是', '小雯', '小天', '小芳', '小东')
ALIASES = {'复习与关联': ['整理复习', '整理和复习']}
LOW_GRADE_BLOCK = {'数学游戏', '欢乐购物街'}
LOW_GRADE_BODY = {'长方形', '三角形', '圆', '正方形 平行四边形'}


def infer_grade_term(name: str):
    m = re.search(r'([一二三四五六])年级（([上下])）册', name)
    return (GRADE_MAP[m.group(1)], f'{m.group(2)}册', CN_NUM[m.group(1)]) if m else ('未知年级', '未知册次', 0)


def norm(s: str) -> str:
    s = s.replace('\x00', '').replace('\u3000', ' ')
    s = re.sub(r'[\u200b\u200c\u200d\ufeff]', '', s)
    s = s.replace('•', '·').replace('‧', '·').replace('－', '—')
    s = re.sub(r'^目\s*录$', '目录', s)
    s = re.sub(r'\s+', ' ', s).strip()
    s = re.sub(r'\s*～\s*', '～', s)
    s = re.sub(r'\s*、\s*', '、', s)
    return s


def clean_title(s: str) -> str:
    s = norm(s)
    s = re.sub(r'^第(?:' + UNIT_RE + r')单元\s*', '', s)
    return s.strip('·. ').replace('1 亿有多大', '1亿有多大')


def looks_title(s: str) -> bool:
    s = clean_title(s)
    if not s or s in SKIP or any(x in s for x in NOISE + BAD):
        return False
    if s in LOW_GRADE_BODY:
        return False
    if re.search(r'[A-Za-z=×+\-。？！：]', s):
        return False
    if re.fullmatch(r'\d+', s) or re.fullmatch(UNIT_RE, s):
        return False
    return bool(re.search(r'[\u4e00-\u9fff]', s)) and len(s) <= 18


def should_keep_toc_line(line: str, grade_no: int) -> bool:
    if not line or line in SKIP or any(x in line for x in NOISE) or any(x in line for x in BAD):
        return False
    if re.fullmatch(UNIT_RE, line):
        return False
    if re.fullmatch(r'\d+', line):
        return True
    if grade_no <= 2:
        if line in LOW_GRADE_BLOCK:
            return True
        if line in LOW_GRADE_BODY:
            return False
        return looks_title(line) or bool(TITLE_PAGE_RE.match(line))
    return looks_title(re.sub(r'\d+', ' ', line)) or bool(TITLE_PAGE_RE.match(line) or DIRECT_RE.match(line) or TRAIL_RE.match(line))


def page_is_toc(lines):
    score = 0
    for line in lines:
        if '目录' in line:
            score += 3
        if TITLE_PAGE_RE.match(line) or DIRECT_RE.match(line) or TRAIL_RE.match(line):
            score += 2
        elif looks_title(re.sub(r'\d+', ' ', line)):
            score += 1
    return score >= 5


def extract_candidate_lines(pdf_path: Path):
    reader = PdfReader(str(pdf_path))
    _, _, grade_no = infer_grade_term(pdf_path.parent.name)
    out, started, toc_pages = [], False, 0
    for i in range(3, min(10, len(reader.pages))):
        raw_lines = [norm(raw) for raw in (reader.pages[i].extract_text() or '').splitlines()]
        lines = [line for line in raw_lines if should_keep_toc_line(line, grade_no)]
        if page_is_toc(lines):
            out.extend(lines)
            started = True
            toc_pages += 1
            if grade_no <= 2 and toc_pages >= 1:
                break
            if grade_no >= 3 and toc_pages >= 2:
                break
        elif started:
            break
    return len(reader.pages), reader, out


def split_joined(line: str):
    m = re.match(r'^(?P<a>.+?\d+)\s+(?P<b>.+?\d+)$', line)
    if not m:
        return [line]
    a, b = norm(m.group('a')), norm(m.group('b'))
    return [a, b] if TITLE_PAGE_RE.match(a) and TITLE_PAGE_RE.match(b) else [line]


def merge_lines(lines):
    out = []
    for line in lines:
        out.extend(split_joined(line))
    return [x for x in out if x and (re.fullmatch(r'\d+', x) or looks_title(re.sub(r'\d+', ' ', x)) or TITLE_PAGE_RE.match(x) or DIRECT_RE.match(x) or TRAIL_RE.match(x))]


def locate_low_page(reader: PdfReader, title: str):
    needles = [norm(x).replace(' ', '') for x in [title] + ALIASES.get(title, [])]
    for i in range(5, len(reader.pages)):
        lines = [norm(x) for x in (reader.pages[i].extract_text() or '').splitlines()[:25]]
        blob = ''.join(lines).replace(' ', '')
        if not any(n and n in blob for n in needles):
            continue
        for line in lines[:8]:
            m = re.fullmatch(r'(\d{1,3})', line)
            if m:
                return int(m.group(1))
    return None


def parse_low_grade_columns(reader: PdfReader, lines):
    titles = []
    page_pool = []
    for line in lines:
        if re.fullmatch(r'\d+', line):
            page_pool.append(int(line))
            continue
        if line in LOW_GRADE_BLOCK:
            titles.append({'idx': None, 'title': line, 'page': None})
            continue
        m = TITLE_PAGE_RE.match(line)
        if m and looks_title(m.group('title')):
            titles.append({'idx': None, 'title': clean_title(m.group('title')), 'page': int(m.group('page'))})
        elif looks_title(line):
            titles.append({'idx': None, 'title': clean_title(line), 'page': None})
    seen, items = set(), []
    for item in titles:
        if item['title'] not in seen:
            seen.add(item['title'])
            items.append(item)
    page_pool = sorted(set(page_pool))
    used = {x['page'] for x in items if x['page'] is not None}
    for item in items:
        if item['page'] is None:
            item['page'] = locate_low_page(reader, item['title'])
            if item['page'] is not None:
                used.add(item['page'])
    leftovers = [p for p in page_pool if p not in used]
    missing = [x for x in items if x['page'] is None]
    for item, page in zip(missing, leftovers):
        item['page'] = page
    return [x for x in items if x['page'] is not None]


def parse_split_toc_columns(reader: PdfReader, lines):
    titles = []
    pages = []
    reading_pages = False

    for line in lines:
        if re.fullmatch(r'\d+', line):
            reading_pages = True
            pages.append(int(line))
            continue
        if reading_pages:
            if pages:
                break
            continue
        if looks_title(line):
            titles.append(clean_title(line))

    if len(titles) < 3 or len(pages) < 3:
        return []

    titles = list(dict.fromkeys(titles))
    page_pool = sorted(set(page for page in pages if 1 <= page <= 200))
    if not page_pool:
        return []

    page_texts = []
    best_matched_pages = 0
    best_matched_count = 0
    for offset in range(3, 7):
        matched_count = 0
        matched_pages = 0
        candidate_pages = []
        for page in page_pool:
            page_index = page + offset
            if page_index >= len(reader.pages):
                continue
            page_lines = [norm(x) for x in (reader.pages[page_index].extract_text() or '').splitlines()]
            blob = ''.join(page_lines).replace(' ', '')
            matched = [title for title in titles if title.replace(' ', '') in blob]
            if matched:
                matched_pages += 1
                matched_count += len(matched)
            candidate_pages.append((page, blob))
        if (matched_pages, matched_count) > (best_matched_pages, best_matched_count):
            best_matched_pages = matched_pages
            best_matched_count = matched_count
            page_texts = candidate_pages

    if not page_texts:
        return []

    items = []
    used_titles = set()
    for page, blob in page_texts:
        matches = [title for title in titles if title not in used_titles and title.replace(' ', '') in blob]
        if not matches:
            continue
        title = min(matches, key=lambda value: blob.find(value.replace(' ', '')))
        used_titles.add(title)
        items.append({'idx': None, 'title': title, 'page': page})

    return items


def build_sections(items):
    explicit = [x for x in items if x['idx'] is not None and 1 <= x['idx'] <= 12]
    sections = []
    if len(explicit) >= 3:
        for item in sorted(explicit, key=lambda x: x['idx']):
            sections.append({'title': f'第{NUM_CN.get(item["idx"], str(item["idx"]))}单元', 'items': [f'{item["title"]}（第{item["page"]}页）']})
        starts = [int(PAGE_RE.search(s['items'][0]).group(1)) for s in sections]
        for item in [x for x in items if x['idx'] is None]:
            target = len(sections) - 1
            for i, start in enumerate(starts):
                nxt = starts[i + 1] if i + 1 < len(starts) else float('inf')
                if start <= item['page'] < nxt:
                    target = i
                    break
            sections[target]['items'].append(f'{item["title"]}（第{item["page"]}页）')
    else:
        for i, item in enumerate(items, start=1):
            sections.append({'title': f'第{NUM_CN.get(i, str(i))}单元', 'items': [f'{item["title"]}（第{item["page"]}页）']})
    return rebalance_sections(sections)


def rebalance_sections(sections):
    if not sections:
        return sections
    starts = [min(int(PAGE_RE.search(x).group(1)) for x in s['items']) for s in sections]
    out = [{'title': s['title'], 'items': []} for s in sections]
    for idx, section in enumerate(sections):
        for item in section['items']:
            page = int(PAGE_RE.search(item).group(1))
            target = idx
            for i, start in enumerate(starts):
                nxt = starts[i + 1] if i + 1 < len(starts) else float('inf')
                if start <= page < nxt:
                    target = i
                    break
            out[target]['items'].append(item)
    for section in out:
        seen, items = set(), []
        for item in sorted(section['items'], key=lambda x: (int(PAGE_RE.search(x).group(1)), x)):
            if item not in seen:
                seen.add(item)
                items.append(item)
        section['items'] = items
    return out


def parse_outline(reader: PdfReader, grade_no: int, lines):
    if grade_no <= 2:
        items = parse_low_grade_columns(reader, lines)
        items.sort(key=lambda x: (x['page'], x['title']))
        return build_sections(items)

    raw, pending = [], []
    for line in lines:
        if re.fullmatch(UNIT_RE, line):
            continue
        if re.fullmatch(r'\d+', line):
            if pending:
                item = pending.pop(0)
                raw.append({**item, 'page': int(line)})
            continue
        m = DIRECT_RE.match(line)
        if m and looks_title(m.group('title')):
            idx = int(m.group('idx'))
            raw.append({'idx': idx if 1 <= idx <= 12 else None, 'title': clean_title(m.group('title')), 'page': int(m.group('page'))})
            continue
        m = TRAIL_RE.match(line)
        if m and looks_title(m.group('title')):
            idx, page = int(m.group('idx')), int(m.group('page'))
            page = int(f'{idx}{page}') if idx > 12 and page < 20 else page
            raw.append({'idx': None if idx > 12 else idx, 'title': clean_title(m.group('title')), 'page': page})
            continue
        m = TITLE_PAGE_RE.match(line)
        if m and looks_title(m.group('title')):
            raw.append({'idx': None, 'title': clean_title(m.group('title')), 'page': int(m.group('page'))})
            continue
        m = re.match(r'^(?P<idx>\d+)\s*(?P<title>.+?)$', line)
        if m and looks_title(m.group('title')):
            idx = int(m.group('idx'))
            pending.append({'idx': idx if 1 <= idx <= 12 else None, 'title': clean_title(m.group('title'))})
            continue
        m = re.match(r'^(?P<title>.+?)(?P<idx>\d+)\s*$', line)
        if m and looks_title(m.group('title')):
            idx = int(m.group('idx'))
            pending.append({'idx': idx if 1 <= idx <= 12 else None, 'title': clean_title(m.group('title'))})
            continue

    seen, items = set(), []
    for item in raw:
        key = (item['title'], item['page'])
        if item['page'] is not None and 1 <= item['page'] <= 200 and key not in seen:
            seen.add(key)
            items.append(item)

    if not items:
        items = parse_split_toc_columns(reader, lines)

    items.sort(key=lambda x: (x['page'], x['idx'] is None, x['idx'] or 99, x['title']))
    return build_sections(items)


def build_toc_md(pdf_path: Path, grade: str, term: str, total_pages: int, sections):
    lines = [f'# 小学_数学_人教版_{grade}{term}_目录提取', '', '更新时间：2026-04-05', f'教材路径：`{pdf_path.relative_to(ROOT)}`', '', '## 一、教材基础信息', '- 学段：小学', '- 学科：数学', '- 版本：人教版', f'- 年级：{grade}', f'- 学期：{term}', f'- 教材总页数：{total_pages}页', '', '## 二、目录提取结果', '']
    for section in sections:
        lines.append(f'### {section["title"]}')
        lines += [f'- {x}' for x in section['items']] + ['']
    lines += ['## 三、教材结构观察', '- 本文件为数学学科精修版目录提取结果，已尽量按单元与栏目重组。', '- 数学教材需要重点识别：单元主题、综合实践、数学广角、整理和复习等栏目。', '- 低年级更偏数感与图形操作，中高年级逐步增加计算、统计、几何与综合应用。']
    return '\n'.join(lines) + '\n'


def build_struct_md(pdf_path: Path, grade: str, term: str, sections):
    lines = [f'# 小学_数学_人教版_{grade}{term}_结构化主表', '', '更新时间：2026-04-05', f'教材路径：`{pdf_path.relative_to(ROOT)}`', '', '## 一、课时拆解建议', '']
    for i, section in enumerate(sections, start=1):
        lines.append(f'### 模块{i}：{section["title"]}')
        for j, item in enumerate(section['items'], start=1):
            lines.append(f'{j}. {PAGE_RE.sub("", item)}')
        lines.append('')
    lines += ['## 二、知识点结构建议', '- 数与运算', '- 图形与几何', '- 统计与概率', '- 综合与实践', '- 整理与复习', '', '## 三、课型分类建议', '- 概念建构课', '- 计算方法课', '- 图形操作课', '- 解决问题课', '- 综合实践课', '- 整理复习课']
    return '\n'.join(lines) + '\n'


def refine_volume(pdf_path: Path):
    total, reader, raw = extract_candidate_lines(pdf_path)
    grade, term, grade_no = infer_grade_term(pdf_path.parent.name)
    sections = parse_outline(reader, grade_no, merge_lines(raw))
    (OUT_ROOT / f'小学_数学_人教版_{grade}{term}_目录提取.md').write_text(build_toc_md(pdf_path, grade, term, total, sections), encoding='utf-8')
    (OUT_ROOT / f'小学_数学_人教版_{grade}{term}_结构化主表.md').write_text(build_struct_md(pdf_path, grade, term, sections), encoding='utf-8')


def main():
    OUT_ROOT.mkdir(parents=True, exist_ok=True)
    for volume_dir in sorted(MATH_ROOT.iterdir()):
        if volume_dir.is_dir() and not volume_dir.name.startswith('.'):
            pdfs = [p for p in volume_dir.iterdir() if p.suffix.lower() == '.pdf']
            if pdfs:
                refine_volume(pdfs[0])
    print('refined elementary math outputs complete')


if __name__ == '__main__':
    main()
