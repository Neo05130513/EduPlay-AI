from pathlib import Path
from pypdf import PdfReader
import re

ROOT = Path('/Users/apple/Documents/AI Project/EduPlay AI')
ELEMENTARY_ROOT = ROOT / '教材' / '小学'
OUT_ROOT = ROOT / 'data' / 'structured_textbooks' / '小学'

FOLDER_META = {
    '1.小学语文电子版教材（统编版）': ('语文', '统编版'),
    '2.小学数学电子版教材（人教版）': ('数学', '人教版'),
    '3.小学英语电子版教材（人教版）': ('英语', '人教版'),
    '4.小学道德与法治电子版教材（统编版）': ('道德与法治', '统编版'),
    '5.小学音乐电子版教材（人教版）': ('音乐', '人教版'),
    '6.小学美术电子版教材（人教版）': ('美术', '人教版'),
}

GRADE_MAP = {'一': '一年级', '二': '二年级', '三': '三年级', '四': '四年级', '五': '五年级', '六': '六年级'}


def clean_line(line: str) -> str:
    line = line.replace('\x00', '').replace('\u3000', ' ')
    line = re.sub(r'\s+', ' ', line).strip()
    if not line:
        return ''
    if re.search(r'[A-Za-z\u4e00-\u9fff]', line) is None:
        return ''
    return line


def infer_grade_term(name: str):
    m = re.search(r'([一二三四五六])年级（([上下])）册', name)
    if m:
        return GRADE_MAP[m.group(1)], f'{m.group(2)}册'
    return '未知年级', '未知册次'


def read_first_pages(pdf_path: Path, max_pages: int = 12):
    reader = PdfReader(str(pdf_path))
    texts = []
    for i in range(min(max_pages, len(reader.pages))):
        txt = reader.pages[i].extract_text() or ''
        texts.append(txt)
    return len(reader.pages), texts


def extract_toc_lines(page_texts):
    candidates = []
    for idx, txt in enumerate(page_texts, start=1):
        if 4 <= idx <= 8:
            for raw in txt.splitlines():
                line = clean_line(raw)
                if not line:
                    continue
                candidates.append(line)
    lines = []
    seen = set()
    for line in candidates:
        if line in seen:
            continue
        seen.add(line)
        lines.append(line)
    return lines


def generic_sections(subject: str):
    mapping = {
        '语文': [
            '识字/朗读/阅读等板块按目录分模块拆课',
            '标记语文园地、快乐读书吧、古诗/习作等特殊课型',
            '低年级重点关注识字、朗读、图文对应；中高年级补充阅读、表达、习作',
        ],
        '数学': [
            '按单元拆分为概念课、计算课、应用课、整理复习课',
            '为每个单元标注核心概念、基础题型、易错点',
            '低年级突出数感、图形、操作活动；高年级增加应用与策略训练',
        ],
        '英语': [
            '按 Unit / Revision / Appendix 组织内容',
            'Part A / Part B / Part C 分别映射到输入、练习、应用任务',
            '重点标记词汇、句型、歌曲歌谣、活动页',
        ],
        '道德与法治': [
            '按单元与课时组织德育主题',
            '标记校园生活、规则意识、习惯养成、社会认知等主题',
            '适合做情境判断、角色任务、班级共建类活动',
        ],
        '音乐': [
            '按单元与活动板块组织：听、唱、演、奏、创编',
            '标记歌曲、乐理、节奏训练、情境表演、创乐工坊等',
            '适合做节奏互动、跟唱反馈、表演任务与班级共创',
        ],
        '美术': [
            '按单元与课题拆分造型、欣赏、设计、实践活动',
            '标记单元要点、基本问题、关键词、单元目标',
            '适合做观察任务、创作任务、作品展示与审美评价',
        ],
    }
    return mapping.get(subject, ['按教材目录继续细化'])


def game_mapping(subject: str):
    mapping = {
        '语文': ['知识沙盒城市', 'AI学习分身', '双时空任务', '班级共建知识地图'],
        '数学': ['知识沙盒城市', '双时空任务', '技能卡构筑', '轻量Roguelike任务'],
        '英语': ['AI学习分身', '双时空任务', '轻量Roguelike任务', '班级共建知识地图'],
        '道德与法治': ['双时空任务', '班级共建知识地图', '现实联动任务'],
        '音乐': ['班级共建知识地图', 'AI学习分身', '现实联动任务'],
        '美术': ['知识沙盒城市', '现实联动任务', '班级共建知识地图'],
    }
    return mapping.get(subject, ['待补充'])


def md_name(stage, subject, version, grade, term, suffix):
    return f'{stage}_{subject}_{version}_{grade}{term}_{suffix}.md'


def build_docs(pdf_path: Path, subject: str, version: str):
    volume_name = pdf_path.parent.name
    grade, term = infer_grade_term(volume_name)
    total_pages, page_texts = read_first_pages(pdf_path)
    toc_lines = extract_toc_lines(page_texts)

    out_dir = OUT_ROOT / subject
    out_dir.mkdir(parents=True, exist_ok=True)

    toc_file = out_dir / md_name('小学', subject, version, grade, term, '目录提取')
    struct_file = out_dir / md_name('小学', subject, version, grade, term, '结构化主表')

    toc_body = '\n'.join([f'- {line}' for line in toc_lines]) if toc_lines else '- 暂未自动识别到清晰目录，需后续精修。'
    sections = '\n'.join([f'- {item}' for item in generic_sections(subject)])
    mechanics = '\n'.join([f'- {item}' for item in game_mapping(subject)])

    toc_md = f'''# 小学_{subject}_{version}_{grade}{term}_目录提取

更新时间：2026-04-05
教材路径：`{pdf_path.relative_to(ROOT)}`

## 一、教材基础信息
- 学段：小学
- 学科：{subject}
- 版本：{version}
- 年级：{grade}
- 学期：{term}
- 教材总页数：{total_pages}页

## 二、自动提取目录文本
{toc_body}

## 三、首轮结构观察
- 本文件为批量首轮提取结果，已沉淀基础目录信息。
- 如目录文本存在换行、页码错位或 OCR 噪声，后续可基于本文件继续精修。
- 当前阶段目标是先形成全量小学教材的结构化底稿，保证项目可持续推进。
'''

    struct_md = f'''# 小学_{subject}_{version}_{grade}{term}_结构化主表

更新时间：2026-04-05
教材路径：`{pdf_path.relative_to(ROOT)}`

## 一、结构化拆解建议
{sections}

## 二、首轮课型判断
- 建议基于该册目录继续细化为“单元/主题 -> 课时 -> 知识点 -> 游戏任务”。
- 当前文件先提供学科级与年级级结构化底稿，便于后续批量精修。

## 三、建议重点标注字段
- 学段
- 学科
- 版本
- 年级
- 学期
- 单元/主题
- 课题/章节
- 建议课时名
- 知识点
- 课型
- 易错点
- 推荐机制

## 四、推荐游戏机制
{mechanics}

## 五、小学阶段表现层建议
- 采用短回合任务
- 强即时反馈
- 图像化信息优先
- 教师端支持按课/单元布置
- 家长端展示完成情况与陪学建议

## 六、说明
- 该文件为批量生成的首轮结构化主表。
- 后续如果进入精修阶段，可在此基础上补充单元级、课时级、知识点级细化内容。
'''

    toc_file.write_text(toc_md, encoding='utf-8')
    struct_file.write_text(struct_md, encoding='utf-8')
    return toc_file.relative_to(ROOT), struct_file.relative_to(ROOT)


def main():
    results = []
    for top in sorted(ELEMENTARY_ROOT.iterdir()):
        if not top.is_dir() or top.name.startswith('.'):
            continue
        meta = FOLDER_META.get(top.name)
        if not meta:
            continue
        subject, version = meta
        for volume_dir in sorted(top.iterdir()):
            if not volume_dir.is_dir() or volume_dir.name.startswith('.'):
                continue
            pdfs = [p for p in volume_dir.iterdir() if p.suffix.lower() == '.pdf']
            if not pdfs:
                continue
            pdf = pdfs[0]
            toc_file, struct_file = build_docs(pdf, subject, version)
            results.append((subject, volume_dir.name, str(toc_file), str(struct_file)))

    index_lines = ['# 小学教材结构化结果索引', '', '更新时间：2026-04-05', '', '## 已生成文件']
    for subject, volume, toc_file, struct_file in results:
        index_lines.append(f'- {subject} / {volume}')
        index_lines.append(f'  - {toc_file}')
        index_lines.append(f'  - {struct_file}')
    (OUT_ROOT / '小学教材结构化结果索引.md').write_text('\n'.join(index_lines), encoding='utf-8')
    print(f'generated {len(results)} textbook pairs')

if __name__ == '__main__':
    main()
PY && "/Users/apple/Documents/AI Project/EduPlay AI/.venv/bin/python" "/Users/apple/Documents/AI Project/EduPlay AI/scripts/extract_elementary_textbooks.py"