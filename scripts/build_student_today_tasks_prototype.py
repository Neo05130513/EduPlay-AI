from pathlib import Path
import json
import re

ROOT = Path('/Users/apple/Documents/AI Project/EduPlay AI')
TASK_ROOT = ROOT / 'data' / 'task_mapping' / '小学'
OUT_DIR = ROOT / 'prototype'
OUT_FILE = OUT_DIR / 'student_today_tasks.html'
SOURCES = [
    TASK_ROOT / '语文' / '小学_语文_统编版_一年级上册_任务映射.json',
    TASK_ROOT / '语文' / '小学_语文_统编版_二年级上册_任务映射.json',
    TASK_ROOT / '数学' / '小学_数学_人教版_一年级上册_任务映射.json',
    TASK_ROOT / '数学' / '小学_数学_人教版_二年级上册_任务映射.json',
]

TEACHING_DATA_PATH = ROOT / 'data' / '教学资料' / '一年级语文教学内容_完整版.json'
CHINESE_GRADE1_PATH = ROOT / '教材' / '小学' / '1.小学语文电子版教材（统编版）' / '1.小学语文一年级（上）册（统编版）' / '1.（根据2022年版课程标准修订）义务教育教科书·语文一年级上册.pdf'


def normalize_lesson_title(title):
    if not title:
        return ''
    return re.sub(r'^\d+[\s．.、]+', '', title).strip()


def build_mini_games(card):
    lesson = normalize_lesson_title(card['lesson_title'])
    tag = (card.get('tags') or ['基础巩固'])[0]
    if card['subject'] == '语文':
        return [
            {'title': '热身识别', 'play': '认字找朋友', 'goal': f'快速进入《{lesson}》的重点内容', 'reward': '+10 星尘'},
            {'title': '核心闯关', 'play': card['task_type'], 'goal': f'完成《{lesson}》的核心练习', 'reward': '+18 星尘'},
            {'title': '复盘加固', 'play': '跟读/表达回顾', 'goal': f'把《{lesson}》的重点再读一读、说一说', 'reward': '+12 星尘'},
        ]
    if '厘米' in lesson or '米' in lesson:
        return [
            {'title': '热身识别', 'play': '单位快选', 'goal': f'先判断《{lesson}》里常见物体该用什么单位', 'reward': '+10 星尘'},
            {'title': '核心闯关', 'play': card['task_type'], 'goal': f'完成《{lesson}》里的单位判断和测量练习', 'reward': '+18 星尘'},
            {'title': '复盘加固', 'play': '生活回看', 'goal': f'回头看看《{lesson}》能怎么用在身边物体上', 'reward': '+12 星尘'},
        ]
    if '分类' in lesson:
        return [
            {'title': '热身识别', 'play': '标准快选', 'goal': f'先找出《{lesson}》里可以按什么标准来分', 'reward': '+10 星尘'},
            {'title': '核心闯关', 'play': card['task_type'], 'goal': f'完成《{lesson}》里的分类和整理练习', 'reward': '+18 星尘'},
            {'title': '复盘加固', 'play': '结果回顾', 'goal': f'把《{lesson}》的分类结果再说清楚一次', 'reward': '+12 星尘'},
        ]
    if '乘法' in lesson:
        return [
            {'title': '热身识别', 'play': '口诀热身', 'goal': f'先唤醒《{lesson}》中的乘法口诀和规律', 'reward': '+10 星尘'},
            {'title': '核心闯关', 'play': card['task_type'], 'goal': f'完成《{lesson}》里的乘法计算练习', 'reward': '+18 星尘'},
            {'title': '复盘加固', 'play': '算式回想', 'goal': f'把《{lesson}》的典型算式和方法再过一遍', 'reward': '+12 星尘'},
        ]
    if '除法' in lesson:
        return [
            {'title': '热身识别', 'play': '平均分热身', 'goal': f'先回到《{lesson}》里的平均分场景', 'reward': '+10 星尘'},
            {'title': '核心闯关', 'play': card['task_type'], 'goal': f'完成《{lesson}》里的分一分练习', 'reward': '+18 星尘'},
            {'title': '复盘加固', 'play': '错因回顾', 'goal': f'把《{lesson}》中容易分错的地方再看一遍', 'reward': '+12 星尘'},
        ]
    if '立体图形' in lesson:
        return [
            {'title': '热身识别', 'play': '图形找朋友', 'goal': f'先认出《{lesson}》里的常见立体图形', 'reward': '+10 星尘'},
            {'title': '核心闯关', 'play': card['task_type'], 'goal': f'完成《{lesson}》里的图形辨认练习', 'reward': '+18 星尘'},
            {'title': '复盘加固', 'play': '生活联想', 'goal': f'把《{lesson}》和生活中的实物再连一连', 'reward': '+12 星尘'},
        ]
    return [
        {'title': '热身识别', 'play': '概念快答', 'goal': f'回到《{lesson}》里的关键知识点', 'reward': '+10 星尘'},
        {'title': '核心闯关', 'play': card['task_type'], 'goal': f'完成《{lesson}》的核心任务', 'reward': '+18 星尘'},
        {'title': '复盘加固', 'play': '错因回看', 'goal': f'把《{lesson}》里容易出错的地方再练一次', 'reward': '+12 星尘'},
    ]


def build_questions(card, lesson_data=None):
    lesson = normalize_lesson_title(card['lesson_title'])
    source = []
    if lesson_data:
        source = lesson_data.get('exercises') or lesson_data.get('quiz') or []
    if source:
        normalized = []
        for item in source[:3]:
            normalized.append({
                'q': item.get('q') or item.get('question') or f'{lesson} 的练习题',
                'options': item.get('options', ['我再想想', '我知道啦', '我会了']),
                'answer': item.get('answer', 0),
                'tip': item.get('tip', '先回想刚刚学过的重点内容。'),
            })
        return normalized
    if card['subject'] == '语文':
        return [
            {
                'q': f'学《{lesson}》时，第一步更适合做什么？',
                'options': ['先看看重点内容', '马上全部跳过', '完全不回顾'],
                'answer': 0,
                'tip': '先看看重点内容，再开始挑战，会更容易进入状态。',
            },
            {
                'q': f'学完《{lesson}》后，下一步更适合什么？',
                'options': ['开始闯关', '换到别的课', '结束不练'],
                'answer': 0,
                'tip': '学完后接着闯关，能把今天学的内容记住。',
            },
            {
                'q': f'做完《{lesson}》后，最后更适合做什么？',
                'options': ['再回顾一遍重点', '完全不复习', '立刻忘掉内容'],
                'answer': 0,
                'tip': '最后回顾一遍重点，能帮助孩子记得更牢。',
            },
        ]
    if '厘米' in lesson or '米' in lesson:
        return [
            {
                'q': '量教室门的高度，更适合用什么作单位？',
                'options': ['米', '厘米', '毫米'],
                'answer': 0,
                'tip': '比较长的物体，通常用米来量。',
            },
            {
                'q': '量铅笔的长度，更适合用什么作单位？',
                'options': ['米', '厘米', '千米'],
                'answer': 1,
                'tip': '比较短的物体，通常用厘米来量。',
            },
            {
                'q': '学完《厘米和米》后，更重要的是学会什么？',
                'options': ['给不同物体选合适的长度单位', '只背单位名字', '只看尺子不测量'],
                'answer': 0,
                'tip': '关键不是死记，而是会根据物体长短来判断。',
            },
        ]
    if '分类' in lesson:
        return [
            {
                'q': '给物品分类时，第一步最重要的是什么？',
                'options': ['先确定分类标准', '随便分一分', '只看颜色不说明'],
                'answer': 0,
                'tip': '分类前先想清楚按什么标准分。',
            },
            {
                'q': '整理分类结果时，更适合怎么做？',
                'options': ['把每类数量记录清楚', '只用眼睛看看', '分完马上忘掉'],
                'answer': 0,
                'tip': '整理分类结果，要能看清每一类有多少。',
            },
            {
                'q': '《分类与整理》这课最想帮助我们学会什么？',
                'options': ['按标准分类并整理结果', '背乘法口诀', '估计物体长度'],
                'answer': 0,
                'tip': '这节课重点是分类的方法和整理结果。',
            },
        ]
    if '乘法' in lesson:
        return [
            {
                'q': '学习乘法时，下面哪种情况最适合用乘法表示？',
                'options': ['几个相同加数连加', '大小比较', '图形分类'],
                'answer': 0,
                'tip': '乘法最适合表示几个相同数连加。',
            },
            {
                'q': '学表内乘法时，什么方法最能帮助计算？',
                'options': ['记口诀、找规律', '只猜答案', '每次重头数很久'],
                'answer': 0,
                'tip': '口诀和规律能帮助更快更准地计算。',
            },
            {
                'q': f'《{lesson}》更重要的学习收获是什么？',
                'options': ['理解乘法意义并能熟练计算', '只会抄题目', '只记数字顺序'],
                'answer': 0,
                'tip': '既要懂乘法意思，也要会算。',
            },
        ]
    if '除法' in lesson:
        return [
            {
                'q': '学习除法时，最常见的生活场景更像什么？',
                'options': ['平均分东西', '量身高', '认方向'],
                'answer': 0,
                'tip': '除法常常和平均分、分一分有关。',
            },
            {
                'q': '理解表内除法时，什么最重要？',
                'options': ['知道每份分得同样多', '只记题目顺序', '只背单位名称'],
                'answer': 0,
                'tip': '除法里“平均分”是很关键的意思。',
            },
            {
                'q': f'《{lesson}》这课主要帮助我们学会什么？',
                'options': ['用除法解决简单平均分问题', '背课文', '按颜色分类'],
                'answer': 0,
                'tip': '学除法是为了会解决实际分一分的问题。',
            },
        ]
    if '身体上的尺子' in lesson:
        return [
            {
                'q': '“身体上的尺子”主要是让我们发现什么？',
                'options': ['身体部位也能帮助估测长度', '身体只能做运动', '身体和数学没关系'],
                'answer': 0,
                'tip': '比如一拃、一庹，都能帮助估一估长度。',
            },
            {
                'q': '学这课时，下面哪种做法更合适？',
                'options': ['用身体部位估一估长度', '只背名字不体验', '完全不用比较'],
                'answer': 0,
                'tip': '这课最适合边学边估测。',
            },
            {
                'q': '《身体上的尺子》更强调什么？',
                'options': ['生活中的估测方法', '乘法口诀', '分类标准'],
                'answer': 0,
                'tip': '重点是会借助身体经验估测长度。',
            },
        ]
    if '校园小导游' in lesson:
        return [
            {
                'q': '做“校园小导游”时，更需要什么能力？',
                'options': ['看图辨方向、说清路线', '只会口算', '只会背口诀'],
                'answer': 0,
                'tip': '要能根据位置和方向把路线说清楚。',
            },
            {
                'q': '介绍校园路线时，怎样表达更清楚？',
                'options': ['按顺序说经过哪些地方', '想到哪说到哪', '一句话都不说'],
                'answer': 0,
                'tip': '有顺序地说路线，别人更容易听懂。',
            },
            {
                'q': '《校园小导游》更像在练什么？',
                'options': ['方向和位置的实际应用', '单纯背古诗', '只认长度单位'],
                'answer': 0,
                'tip': '这节课更重视数学在真实场景里的应用。',
            },
        ]
    if '复习' in lesson or '关联' in lesson or '第一单元' in lesson:
        return [
            {
                'q': f'复习《{lesson}》时，第一步更适合做什么？',
                'options': ['先回想本单元重点知识', '马上乱做题', '只看标题'],
                'answer': 0,
                'tip': '复习时先梳理重点，再练习会更有效。',
            },
            {
                'q': '整理复习时，更应该关注什么？',
                'options': ['把学过的方法和知识连起来', '只记最难的一题', '完全不总结'],
                'answer': 0,
                'tip': '复习最重要的是把分散知识重新连起来。',
            },
            {
                'q': f'《{lesson}》这类内容最适合帮助我们做什么？',
                'options': ['整体回顾和查漏补缺', '只玩不练', '完全跳过旧知识'],
                'answer': 0,
                'tip': '复习课最重要的作用就是回顾和巩固。',
            },
        ]
    return [
        {
            'q': f'复习"{lesson}"时，第一步更像哪种任务？',
            'options': ['概念快答', '写作文', '背整本书'],
            'answer': 0,
            'tip': '数学先用概念快答唤醒今天学过的知识点。',
        },
        {
            'q': f'进入"{lesson}"的核心闯关时，最应该做什么？',
            'options': ['完成和本课相关的主任务', '跳过不做', '改做语文阅读'],
            'answer': 0,
            'tip': '核心闯关要围绕这节数学课的关键内容展开。',
        },
        {
            'q': f'做完"{lesson}"后，复盘加固更适合做什么？',
            'options': ['把错因回看一遍', '完全不看错题', '马上结束不总结'],
            'answer': 0,
            'tip': '把错因回看一遍，能帮助孩子真正巩固。',
        },
    ]


def build_learn_cards(card):
    lesson = normalize_lesson_title(card['lesson_title'])
    subject = card['subject']
    tags = card.get('tags', [])
    
    if subject == '语文':
        return [
            {'icon': '📖', 'title': '导入：今天认识哪些字', 'desc': f'这节课我们要认识"{lesson}"中的重点汉字。准备好了吗？'},
            {'icon': '👂', 'title': '听音认字', 'desc': '先听一听标准发音，跟着读一遍。如果有不会的字，可以多听几次。'},
            {'icon': '🖼️', 'title': '图字联想', 'desc': '看看图片，猜猜它对应哪个字？把字和图片联系起来，记得更牢！'},
            {'icon': '📝', 'title': '记忆巩固', 'desc': '现在闭上眼睛，想一想今天学的字。你能说出几个？'},
        ]
    elif subject == '数学':
        tag = tags[0] if tags else '概念'
        return [
            {'icon': '🎯', 'title': '导入：今天学什么', 'desc': f'这节课我们学习"{lesson}"，来认识一下今天要掌握的核心内容。'},
            {'icon': '📐', 'title': f'理解{tag}', 'desc': f'仔细看看这个知识点，它和我们的生活有什么关系？'},
            {'icon': '🔢', 'title': '找规律', 'desc': '数学有很多规律，找到规律就简单多了！你发现什么规律了吗？'},
            {'icon': '💡', 'title': '小练习', 'desc': '用学到的方法，试着做一道题看看！'},
        ]
    else:
        return [
            {'icon': '📚', 'title': '导入', 'desc': f'这节课我们来学习"{lesson}"。'},
            {'icon': '📖', 'title': '新知识', 'desc': '仔细看看今天的内容，理解其中的要点。'},
            {'icon': '💪', 'title': '巩固练习', 'desc': '用学到知识做个小练习吧！'},
            {'icon': '✨', 'title': '总结回顾', 'desc': '今天学到了什么？闭上眼睛想一想。'},
        ]


def build_learning_goals(card):
    lesson = normalize_lesson_title(card['lesson_title'])
    subject = card['subject']
    grade = card.get('grade', '')
    term = card.get('term', '')
    grade_key = f'{grade}{term}'

    if TEACHING_DATA and grade_key in TEACHING_DATA:
        for unit_name, lessons in TEACHING_DATA[grade_key].items():
            for lesson_data in lessons:
                if normalize_lesson_title(lesson_data['lesson_title']) == lesson:
                    knowledge = lesson_data.get('knowledge', [])
                    if knowledge:
                        return knowledge[:3]

    if subject == '语文':
        if '拼音' in card.get('module_title', ''):
            return [
                f'认识《{lesson}》里的拼音伙伴',
                '会跟着老师正确读一读',
                '能把发音和常见例子联系起来',
            ]
        if '语文园地' in lesson:
            return [
                '回顾这个单元学过的重点内容',
                '会在活动里用一用本单元知识',
                '把今天学过的内容再整理一次',
            ]
        if '快乐读书吧' in lesson:
            return [
                '知道今天要读什么内容',
                '愿意跟着提示读一读说一说',
                '感受阅读的乐趣',
            ]
        return [
            f'掌握《{lesson}》中的重点字词',
            '能够正确朗读并理解大意',
            '把所学内容和生活联系起来',
        ]

    if subject == '数学':
        if '厘米' in lesson or '米' in lesson:
            return ['认识厘米和米', '学会按物体长短选择合适单位', '会用长度单位解释生活中的测量问题']
        if '7～9' in lesson and '乘' in lesson:
            return ['理解 7～9 的表内乘法和除法关系', '会借助口诀或规律进行计算', '能解决简单乘除法问题']
        if '1～6' in lesson and '乘法' in lesson:
            return ['理解 1～6 的表内乘法意义', '会用口诀帮助口算', '能用乘法表示几个相同数相加']
        if '1～6' in lesson and '除法' in lesson:
            return ['理解平均分和除法的关系', '会解决 1～6 表内除法问题', '能把除法和生活分物品场景联系起来']
        if '分类' in lesson:
            return ['知道怎样按标准分类', '会整理分类结果', '能根据结果进行简单比较和表达']
        if '身体上的尺子' in lesson:
            return ['认识身体也能帮助估测长度', '会用一拃、一庹等方法做简单估测', '能把估测和实际生活联系起来']
        if '校园小导游' in lesson:
            return ['认识方向和位置在校园中的应用', '会按顺序描述简单路线', '能把数学知识用到真实场景里']
        if '复习' in lesson or '关联' in lesson or '第一单元' in lesson:
            return ['回顾本单元的核心知识', '把相关方法重新整理起来', '在复习中发现还不熟的地方']
        return [
            f'理解《{lesson}》的核心概念',
            '掌握相关的基础方法',
            '能在生活中发现数学的应用',
        ]

    return [
        f'了解《{lesson}》的基础知识',
        '掌握本课的核心技能',
        f'完成《{lesson}》的基础练习',
    ]


def build_fallback_learning_cards(card, lesson_data):
    if lesson_data and lesson_data.get('learning_cards'):
        cards = []
        icons = ['📖', '👂', '🖼️', '💬', '✨'] if card['subject'] == '语文' else ['🎯', '📏', '🔢', '🧠', '🚀']
        for idx, item in enumerate(lesson_data['learning_cards']):
            cards.append({
                'icon': icons[idx % len(icons)],
                'title': item.get('title', f'学习卡 {idx + 1}'),
                'desc': item.get('content', '继续看看这节课的重点内容。'),
            })
        return cards

    lesson = normalize_lesson_title(card['lesson_title'])
    if card['subject'] == '语文':
        if '拼音' in card.get('module_title', ''):
            return [
                {'icon': '🔤', 'title': '今天要认识哪些拼音', 'desc': f'这节课我们学习《{lesson}》里的拼音朋友，先看看它们长什么样。'},
                {'icon': '👂', 'title': '听一听怎么读', 'desc': '跟着标准读音读一遍，注意发音位置和声音变化。'},
                {'icon': '🧩', 'title': '把拼音和例子连起来', 'desc': '把新拼音和常见例子联系起来，记得会更牢。'},
                {'icon': '✨', 'title': '准备进入练习', 'desc': '现在你已经大概认识这些拼音啦，接下来可以先热热身。'},
            ]
        return [
            {'icon': '📖', 'title': '导入：今天学什么', 'desc': f'这节课是《{lesson}》，我们先认识今天的重点内容。'},
            {'icon': '👂', 'title': '听音认字', 'desc': '先听一听标准发音，跟着读一遍，把重点字词记下来。'},
            {'icon': '🖼️', 'title': '图文联想', 'desc': '把课文里的字词和画面联系起来，会更容易理解。'},
            {'icon': '💬', 'title': '说说课文意思', 'desc': '用自己的话说一说这节课大概讲了什么。'},
            {'icon': '✨', 'title': '准备开始练习', 'desc': '现在你已经学过一轮重点内容，可以先热身，再开始闯关。'},
        ]

    if card['subject'] == '数学':
        if '厘米' in lesson or '米' in lesson:
            return [
                {'icon': '📏', 'title': '导入：今天学长度', 'desc': '生活中有的东西短，有的东西长，所以要选合适的长度单位。'},
                {'icon': '📐', 'title': '认识厘米', 'desc': '厘米更适合量比较短的东西，比如橡皮、铅笔、手指。'},
                {'icon': '🚪', 'title': '认识米', 'desc': '米更适合量比较长的东西，比如门、黑板、教室。'},
                {'icon': '⚖️', 'title': '比较判断', 'desc': '先判断物体是短还是长，再决定用厘米还是米。'},
                {'icon': '🌟', 'title': '生活应用', 'desc': '回到生活里，试着给身边的物体选一个合适的长度单位。'},
            ]
        if '分类' in lesson:
            return [
                {'icon': '🧺', 'title': '导入：为什么要分类', 'desc': '东西一多，按标准分类就会更清楚，也更容易整理。'},
                {'icon': '🧭', 'title': '先定分类标准', 'desc': '可以按颜色、形状、用途等标准来分，关键是先定好标准。'},
                {'icon': '📊', 'title': '整理分类结果', 'desc': '分好以后，要把每一类的数量整理出来，方便比较。'},
                {'icon': '🗣️', 'title': '说清你的分类方法', 'desc': '不仅要会分，还要能说出自己为什么这样分。'},
            ]
        if '7～9' in lesson and '乘' in lesson:
            return [
                {'icon': '🎯', 'title': '导入：挑战 7～9', 'desc': '这一课要学更大的乘法和除法，关键是会想口诀、找规律。'},
                {'icon': '✖️', 'title': '乘法和口诀', 'desc': '先把 7、8、9 的乘法关系想清楚，再用口诀帮助口算。'},
                {'icon': '➗', 'title': '乘除联系起来看', 'desc': '看到一个乘法算式，也可以想到相关的两个除法算式。'},
                {'icon': '🚀', 'title': '准备连算练习', 'desc': '现在可以试着做几道表内乘除法，看看自己能不能又快又准。'},
            ]
        if '1～6' in lesson and '乘法' in lesson:
            return [
                {'icon': '🎯', 'title': '导入：认识乘法', 'desc': '几个相同的数连加，可以用乘法来表示，会更简洁。'},
                {'icon': '🧠', 'title': '看懂相同加数', 'desc': '先看清每份有几个，一共有几份，再写成乘法算式。'},
                {'icon': '🔢', 'title': '口诀帮助计算', 'desc': '学会 1～6 的乘法口诀，算题会更快。'},
                {'icon': '💡', 'title': '把图和算式连起来', 'desc': '看到图的时候，也要能想到对应的乘法算式。'},
            ]
        if '1～6' in lesson and '除法' in lesson:
            return [
                {'icon': '🍎', 'title': '导入：学习平均分', 'desc': '把东西分给几个人，而且每份一样多，就是平均分。'},
                {'icon': '➗', 'title': '认识除法', 'desc': '除法可以帮助我们表示“分一分”的过程。'},
                {'icon': '🔁', 'title': '想想和乘法的关系', 'desc': '一个乘法算式，常常能想到两个相关的除法算式。'},
                {'icon': '🧩', 'title': '解决简单分配问题', 'desc': '把除法用到分苹果、分卡片等生活问题里。'},
            ]
        if '身体上的尺子' in lesson:
            return [
                {'icon': '🙌', 'title': '导入：身体也能量一量', 'desc': '手、脚、胳膊都可以帮我们估一估长度。'},
                {'icon': '📏', 'title': '认识身体尺子', 'desc': '一拃、一庹、一步，都可以当作估测时的“小尺子”。'},
                {'icon': '👀', 'title': '先估再比', 'desc': '先用身体估一估，再和实际长度比一比，会更有感觉。'},
                {'icon': '🌈', 'title': '走进生活应用', 'desc': '教室里、家里、操场上，都能试着用身体尺子估长度。'},
            ]
        if '校园小导游' in lesson:
            return [
                {'icon': '🗺️', 'title': '导入：认识校园路线', 'desc': '在校园里认位置、辨方向，才能把路线说清楚。'},
                {'icon': '📍', 'title': '先找地点', 'desc': '先看清起点、终点和路上会经过哪些地方。'},
                {'icon': '🧭', 'title': '按方向说路线', 'desc': '可以用前后左右、东南西北等方式，让路线更清楚。'},
                {'icon': '🎤', 'title': '试着当小导游', 'desc': '把路线按顺序说出来，就是一次很真实的数学应用。'},
            ]
        if '复习' in lesson or '关联' in lesson or '第一单元' in lesson:
            return [
                {'icon': '🧩', 'title': '导入：把知识连起来', 'desc': '复习时最重要的，不是重新学一遍，而是把会的和不会的分清楚。'},
                {'icon': '📚', 'title': '回顾本单元重点', 'desc': '先想一想这一单元学了哪些概念、方法和题型。'},
                {'icon': '🔍', 'title': '找到薄弱地方', 'desc': '看看哪些地方还不够熟，再重点练一练。'},
                {'icon': '🏁', 'title': '准备查漏补缺', 'desc': '把旧知识重新连起来，后面做题就会更稳。'},
            ]
        return [
            {'icon': '🎯', 'title': '导入：今天学什么', 'desc': f'这节课我们学习《{lesson}》，先认识今天最关键的内容。'},
            {'icon': '🔢', 'title': '理解核心概念', 'desc': '先把今天的新概念、新规律弄明白。'},
            {'icon': '🧠', 'title': '试着找规律', 'desc': '数学里常常藏着规律，找到规律就会变简单。'},
            {'icon': '🚀', 'title': '准备进入练习', 'desc': '现在你已经了解重点内容了，接下来先做一个轻练热身。'},
        ]

    return [
        {'icon': '📚', 'title': '导入', 'desc': f'这节课我们来学习《{lesson}》。'},
        {'icon': '🔍', 'title': '找重点', 'desc': '看看今天最重要的知识点是什么。'},
        {'icon': '💡', 'title': '做个小练习', 'desc': '学完重点后，试着做一个简单练习。'},
    ]


def build_fallback_exercises(card, lesson_data):
    source = []
    if lesson_data:
        source = lesson_data.get('exercises') or lesson_data.get('quiz') or []
    if source:
        normalized = []
        for item in source[:3]:
            normalized.append({
                'q': item.get('q') or item.get('question') or f'{normalize_lesson_title(card["lesson_title"])} 的练习题',
                'options': item.get('options', ['我再想想', '我知道啦', '我会了']),
                'answer': item.get('answer', 0),
                'tip': item.get('tip', '先回想刚刚学过的重点内容。'),
            })
        return normalized

    lesson = normalize_lesson_title(card['lesson_title'])
    if card['subject'] == '语文':
        return [
            {
                'q': f'学《{lesson}》时，第一步更适合做什么？',
                'options': ['先看看重点内容', '马上全部跳过', '完全不回顾'],
                'answer': 0,
                'tip': '先看看重点内容，再开始挑战，会更容易进入状态。',
            },
            {
                'q': f'学完《{lesson}》后，下一步更适合什么？',
                'options': ['开始闯关', '换到别的课', '结束不练'],
                'answer': 0,
                'tip': '学完后接着闯关，能把今天学的内容记住。',
            },
        ]

    return [
        {
            'q': f'《{lesson}》这一课更像在练什么？',
            'options': ['今天的核心知识', '唱歌跳舞', '背整本书'],
            'answer': 0,
            'tip': '先理解今天的核心知识，再往下做。',
        },
        {
            'q': f'做完《{lesson}》的小热身后，下一步是什么？',
            'options': ['进入闯关', '完全退出', '不用继续'],
            'answer': 0,
            'tip': '热身做完，就可以开始闯关了。',
        },
    ]


def load_teaching_data():
    """加载并合并真实教学内容"""
    teaching_data = {}
    try:
        import json
        paths = [
            ROOT / 'data' / '教学资料' / '一年级语文教学内容_完整版.json',
            ROOT / 'data' / '教学资料' / '一年级语文教学内容.json',
            ROOT / 'data' / '教学资料' / '二年级语文教学内容.json',
            ROOT / 'data' / '教学资料' / '一年级数学教学内容.json',
            ROOT / 'data' / '教学资料' / '二年级数学教学内容.json',
        ]
        for path in paths:
            if not path.exists():
                continue
            data = json.loads(path.read_text(encoding='utf-8'))
            for grade_key, units in data.items():
                teaching_data.setdefault(grade_key, {})
                for unit_name, lessons in units.items():
                    teaching_data[grade_key].setdefault(unit_name, [])
                    existing = {normalize_lesson_title(item['lesson_title']) for item in teaching_data[grade_key][unit_name]}
                    for lesson in lessons:
                        if normalize_lesson_title(lesson['lesson_title']) not in existing:
                            teaching_data[grade_key][unit_name].append(lesson)
    except Exception as e:
        print(f"加载教学数据失败: {e}")
    return teaching_data


TEACHING_DATA = load_teaching_data()


def load_data():
    items = []
    seen = set()
    for path in SOURCES:
        payload = json.loads(path.read_text(encoding='utf-8'))
        for card in payload.get('task_cards', []):
            key = (card['subject'], normalize_lesson_title(card['lesson_title']))
            if key in seen:
                continue
            seen.add(key)

            lesson_data = None
            current_subject = card.get('subject', '')
            current_lesson = normalize_lesson_title(card.get('lesson_title', ''))
            current_grade = card.get('grade', '')
            current_term = card.get('term', '')
            grade_key = f'{current_grade}{current_term}'

            if current_subject == '语文' and TEACHING_DATA and grade_key in TEACHING_DATA:
                for unit_name, lessons in TEACHING_DATA[grade_key].items():
                    for item in lessons:
                        if normalize_lesson_title(item['lesson_title']) == current_lesson:
                            lesson_data = item
                            break
                    if lesson_data:
                        break

            exercises_data = build_fallback_exercises(card, lesson_data)
            learning_cards_data = build_fallback_learning_cards(card, lesson_data)

            items.append({
                'subject': card['subject'], 'grade': card['grade'], 'term': card['term'],
                'module_title': card['module_title'], 'lesson_title': normalize_lesson_title(card['lesson_title']),
                'task_type': card['task_type'], 'difficulty': card['difficulty'],
                'session_minutes': card['session_minutes'], 'tags': card.get('tags', []),
                'knowledge_focus': card.get('knowledge_focus', []),
                'game_mechanics': card.get('game_mechanics', []), 'completion_signal': f'完成“{normalize_lesson_title(card["lesson_title"])}”对应的核心学习任务并获得即时反馈',
                'mini_games': build_mini_games(card),
                'questions': build_questions(card, lesson_data),
                'learning_goals': build_learning_goals(card),
                'teaching_chars': lesson_data.get('chars', []) if lesson_data else [],
                'teaching_text': lesson_data.get('text', '') if lesson_data else '',
                'teaching_quiz': lesson_data.get('quiz', []) if lesson_data else [],
                'learning_cards_data': learning_cards_data,
                'exercises_data': exercises_data,
            })
    return items


CSS = '''
:root{--bg:#0b1220;--ink:#fffdf8;--ink-soft:#ffe8bd;--muted:#d6ddf6;--muted-deep:#aebad7;--line:#ffffff20;--accent:#ffd447;--accent-2:#7cf2e2;--accent-3:#ff8db3;--good:#88f1b4;--bad:#ffb6c8;--shadow:0 18px 40px rgba(0,0,0,.28)}*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}body{margin:0;font-family:"PingFang SC","Hiragino Sans GB","Microsoft YaHei",sans-serif;color:var(--ink);background:radial-gradient(circle at top left,rgba(124,242,226,.18),transparent 28%),radial-gradient(circle at top right,rgba(255,141,179,.18),transparent 24%),linear-gradient(180deg,#0b1220 0%,#101b32 56%,#09101c 100%)}body:before{content:"";position:fixed;inset:0;background-image:linear-gradient(rgba(255,255,255,.03) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.03) 1px,transparent 1px);background-size:22px 22px;mask-image:linear-gradient(180deg,rgba(0,0,0,.45),transparent 82%);pointer-events:none}.phone{width:min(100vw,430px);margin:0 auto;min-height:100vh;padding:16px 14px 34px;position:relative}.shell:before,.shell:after{content:"";position:absolute;border-radius:999px;filter:blur(16px);opacity:.8;pointer-events:none}.shell:before{width:92px;height:92px;background:rgba(255,212,71,.14);top:38px;right:6px}.shell:after{width:74px;height:74px;background:rgba(124,242,226,.14);top:320px;left:-8px}.hero,.panel,.player,.result,.course-card{box-shadow:var(--shadow)}.hero,.panel,.player,.result,.course-card{border-radius:30px;background:linear-gradient(180deg,rgba(25,39,73,.95),rgba(16,27,50,.97))}.hero{padding:20px 18px 18px;background:linear-gradient(145deg,rgba(255,212,71,.18),rgba(29,45,85,.4) 36%,rgba(21,33,61,.96) 100%);position:relative;overflow:hidden}.hero:after{content:"";position:absolute;right:-18px;top:-26px;width:120px;height:120px;border-radius:28px;background:linear-gradient(145deg,rgba(124,242,226,.26),rgba(255,255,255,.04));transform:rotate(18deg)}.eyebrow{display:inline-flex;align-items:center;gap:8px;padding:8px 12px;border-radius:999px;background:rgba(255,255,255,.08);font-size:11px;color:var(--muted-deep);letter-spacing:.5px}.hero h1{font-size:26px;font-weight:700;margin:12px 0 8px;color:var(--ink)}.hero p{font-size:14px;color:var(--muted);margin:0 0 16px;line-height:1.5}.stats{display:flex;gap:10px;flex-wrap:wrap}.stat{display:flex;flex-direction:column;padding:10px 14px;background:rgba(255,255,255,.05);border-radius:14px;flex:1;min-width:90px}.stat b{font-size:13px;font-weight:600;color:var(--ink)}.stat span{font-size:11px;color:var(--muted);margin-top:2px}.panel{margin-top:14px;padding:16px 14px}.panel .row{display:flex;justify-content:space-between;align-items:center;margin-bottom:12px}.panel h2{font-size:14px;font-weight:600;color:var(--ink);margin:0}.panel .meta{font-size:12px;color:var(--muted)}.tabs{display:flex;gap:8px;flex-wrap:wrap}.tab{padding:10px 16px;border-radius:12px;border:1px solid var(--line);background:rgba(255,255,255,.05);font-size:13px;color:var(--muted);cursor:pointer;transition:all .2s}.tab.active{background:linear-gradient(135deg,var(--accent),#f5c211);color:#1a1a1a;font-weight:600;border-color:transparent}.lesson-list{display:flex;flex-direction:column;gap:8px;max-height:320px;overflow-y:auto;padding-right:4px}.lesson-list::-webkit-scrollbar{width:4px}.lesson-list::-webkit-scrollbar-thumb{background:rgba(255,255,255,.1);border-radius:4px}.lesson{padding:12px 14px;border-radius:14px;border:1px solid var(--line);background:rgba(255,255,255,.04);text-align:left;cursor:pointer;transition:all .2s}.lesson small{display:block;font-size:11px;color:var(--muted);margin-bottom:4px}.lesson strong{font-size:15px;color:var(--ink)}.lesson.active{border-color:var(--accent);background:linear-gradient(135deg,rgba(255,212,71,.15),rgba(255,212,71,.05))}.lesson.active strong{color:var(--accent)}.course-card{margin-top:14px;padding:20px 18px;border:1px solid var(--line);display:none}.course-card.active{display:block}.course-header{background:linear-gradient(135deg,rgba(255,212,71,.12),rgba(124,242,226,.08));border-radius:24px;padding:20px 18px;margin-bottom:16px;border:1px solid rgba(255,212,71,.2)}.course-badge{display:inline-block;padding:4px 10px;border-radius:999px;background:rgba(255,255,255,.08);font-size:11px;color:var(--muted-deep);margin-bottom:10px}.course-title{font-size:26px;font-weight:700;margin:0 0 6px;color:var(--accent)}.course-meta{font-size:13px;color:var(--muted);margin:0 0 16px}.learning-goals{background:rgba(255,255,255,.06);border-radius:12px;padding:14px 16px;margin:14px 0}.learning-goals h4{font-size:11px;color:var(--accent-2);margin:0 0 10px;font-weight:600;letter-spacing:.5px;text-transform:uppercase}.goal-item{display:flex;align-items:flex-start;gap:8px;margin:8px 0;font-size:14px;color:var(--ink-soft)}.goal-item::before{content:"✓";color:var(--accent-2);font-weight:700;flex-shrink:0}.key-points{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}.key-point{display:inline-flex;align-items:center;gap:5px;padding:6px 10px;background:rgba(255,255,255,.05);border-radius:8px;font-size:12px;color:var(--ink-soft)}.path-choice{margin:18px 0}.path-choice h4{font-size:12px;color:var(--muted);margin:0 0 12px;text-align:center;font-weight:500}.path-row{display:flex;gap:10px}.path-btn{flex:1;padding:14px 10px;border-radius:16px;font-size:14px;font-weight:600;border:none;cursor:pointer;transition:transform .15s,opacity .15s}.path-btn:active{transform:scale(.97)}.path-btn.primary{background:linear-gradient(135deg,var(--accent),#f5c211);color:#1a1a1a}.path-btn.secondary{background:rgba(255,255,255,.08);color:var(--ink-soft);border:1px solid var(--line)}.learn-first-panel{border-radius:20px;background:linear-gradient(180deg,rgba(25,39,73,.95),rgba(16,27,50,.97));border:1px solid var(--line);padding:20px 18px;margin:16px 0;display:none}.learn-first-panel.active{display:block}.learn-first-panel h4{font-size:14px;color:var(--accent);margin:0 0 14px}.learn-card{display:flex;align-items:flex-start;gap:12px;background:rgba(255,255,255,.04);border-radius:12px;padding:14px;margin-bottom:10px}.learn-card-icon{width:36px;height:36px;border-radius:10px;background:linear-gradient(135deg,var(--accent-2),var(--accent));display:flex;align-items:center;justify-content:center;font-size:16px;flex-shrink:0}.learn-card-content{flex:1}.learn-card-content strong{display:block;font-size:14px;color:var(--ink);margin-bottom:4px}.learn-card-content span{font-size:12px;color:var(--muted)}.task-card{margin-top:14px;padding:20px 18px;border:1px solid var(--line);border-radius:30px;background:linear-gradient(180deg,rgba(25,39,73,.95),rgba(16,27,50,.97))}.task-card .badges{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px}.badge{display:inline-block;padding:4px 10px;border-radius:999px;background:rgba(255,255,255,.08);font-size:11px;color:var(--muted-deep)}.task-card h3{font-size:22px;font-weight:700;margin:0 0 6px;color:var(--ink)}.task-card .meta{font-size:13px;color:var(--muted);margin:0 0 14px}.task-card .grid{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:14px 0}.task-card .mini{background:rgba(255,255,255,.04);border-radius:12px;padding:12px}.task-card .mini span{display:block;font-size:11px;color:var(--muted);margin-bottom:4px}.task-card .mini b{font-size:13px;color:var(--ink-soft)}.games{display:flex;flex-direction:column;gap:8px;margin:14px 0}.game{padding:14px;border-radius:16px;border:1px solid var(--line);background:rgba(255,255,255,.04);text-align:left;cursor:pointer;transition:all .2s}.game.active{border-color:var(--accent);background:linear-gradient(135deg,rgba(255,212,71,.15),rgba(255,212,71,.05))}.game-top{display:flex;justify-content:space-between;align-items:flex-start}.game h4{font-size:13px;font-weight:600;color:var(--ink);margin:0 0 4px}.game strong{font-size:12px;color:var(--muted);font-weight:400}.reward{font-size:12px;color:var(--accent);font-weight:600}.game .meta{font-size:12px;color:var(--muted);margin-top:6px}.helper{font-size:12px;color:var(--muted);margin-top:10px}.helper-strong{font-size:12px;color:var(--ink-soft);margin-top:12px}.task-card .cta,.learn-first-panel .cta{display:block;width:100%;padding:16px;border-radius:18px;border:none;font-size:15px;font-weight:700;cursor:pointer;background:linear-gradient(135deg,var(--accent),#f5c211);color:#1a1a1a;margin-top:14px;text-align:center}.player{margin-top:14px;padding:20px 18px;border:1px solid var(--line);border-radius:30px;background:linear-gradient(180deg,rgba(25,39,73,.95),rgba(16,27,50,.97))}.player-head{display:flex;flex-direction:column;gap:12px;margin-bottom:14px}.pill{display:inline-block;padding:6px 12px;border-radius:999px;background:rgba(255,255,255,.08);font-size:12px;color:var(--accent-2)}.question{font-size:16px;font-weight:600;color:var(--ink);margin-top:8px}.player .meta{font-size:13px;color:var(--muted);margin:0 0 16px}.options{display:flex;flex-direction:column;gap:10px}.option{padding:16px;border-radius:16px;border:1px solid var(--line);background:rgba(255,255,255,.04);font-size:14px;color:var(--ink);text-align:left;cursor:pointer;transition:all .2s}.option:active{transform:scale(.98)}.option.good{background:rgba(136,241,180,.2);border-color:var(--good);color:var(--good)}.option.bad{background:rgba(255,182,200,.2);border-color:var(--bad);color:var(--bad)}.option:disabled{cursor:default}.result{margin-top:14px;padding:24px 18px;border:1px solid var(--line);border-radius:30px;background:linear-gradient(180deg,rgba(25,39,73,.95),rgba(16,27,50,.97));text-align:center}.result h3{font-size:20px;font-weight:700;color:var(--ink);margin:0 0 10px}.result .score{font-size:48px;font-weight:700;color:var(--accent);margin:10px 0}.result .meta{font-size:13px;color:var(--muted);margin:0}.result .cta{display:block;width:100%;padding:16px;border-radius:18px;border:none;font-size:15px;font-weight:700;cursor:pointer;background:linear-gradient(135deg,var(--accent),#f5c211);color:#1a1a1a;margin-top:16px;text-align:center}.footnote{text-align:center;font-size:11px;color:var(--muted);margin-top:20px;padding:0 10px}.hidden{display:none!important}

/* 学习卡页面 */
.learn-card-page{border-radius:30px;background:linear-gradient(180deg,rgba(25,39,73,.95),rgba(16,27,50,.97));border:1px solid var(--line);padding:20px 18px;margin:16px 0;display:none}
.learn-card-page.active{display:block}
.learn-card-container{position:relative;overflow:hidden;border-radius:20px;background:rgba(255,255,255,.04);min-height:280px}
.learn-slide{display:none;padding:20px;text-align:center}
.learn-slide.active{display:block;animation:fadeIn .3s ease}
@keyframes fadeIn{from{opacity:0;transform:translateX(10px)}to{opacity:1;transform:translateX(0)}}
.learn-slide-icon{width:60px;height:60px;border-radius:16px;background:linear-gradient(135deg,var(--accent-2),var(--accent));display:flex;align-items:center;justify-content:center;font-size:28px;margin:0 auto 16px}
.learn-slide h3{font-size:18px;font-weight:700;color:var(--accent);margin:0 0 12px}
.learn-slide p{font-size:14px;color:var(--ink-soft);line-height:1.6;margin:0}
.learn-progress{text-align:center;padding:12px 0;font-size:12px;color:var(--muted)}
.learn-dots{display:flex;justify-content:center;gap:6px;margin-top:8px}
.learn-dot{width:8px;height:8px;border-radius:50%;background:rgba(255,255,255,.2);transition:all .2s}
.learn-dot.active{background:var(--accent);width:20px;border-radius:4px}

/* 轻练页 */
.warmup-page{border-radius:30px;background:linear-gradient(180deg,rgba(25,39,73,.95),rgba(16,27,50,.97));border:1px solid var(--line);padding:20px 18px;margin:16px 0;display:none}
.warmup-page.active{display:block}
.warmup-header{text-align:center;margin-bottom:20px}
.warmup-header h3{font-size:20px;font-weight:700;color:var(--accent);margin:0 0 8px}
.warmup-header p{font-size:14px;color:var(--muted);margin:0}
.warmup-question{background:rgba(255,255,255,.04);border-radius:16px;padding:20px;margin-bottom:16px}
.warmup-question h4{font-size:16px;font-weight:600;color:var(--ink);margin:0 0 16px}
.warmup-options{display:flex;flex-direction:column;gap:10px}
.warmup-option{padding:14px;border-radius:12px;border:1px solid var(--line);background:rgba(255,255,255,.04);font-size:14px;color:var(--ink);text-align:left;cursor:pointer}
.warmup-option:active{transform:scale(.98)}
.warmup-option.correct{background:rgba(136,241,180,.2);border-color:var(--good);color:var(--good)}
.warmup-option.wrong{background:rgba(255,182,200,.2);border-color:var(--bad);color:var(--bad)}
.warmup-option:disabled{cursor:default}
.warmup-feedback{padding:16px;border-radius:12px;text-align:center;margin:14px 0}
.warmup-feedback.good{background:rgba(136,241,180,.15)}
.warmup-feedback.bad{background:rgba(255,182,200,.15)}
.warmup-feedback h4{font-size:16px;font-weight:700;margin:0 0 8px}
.warmup-feedback.good h4{color:var(--good)}
.warmup-feedback.bad h4{color:var(--bad)}
.warmup-feedback p{font-size:13px;color:var(--muted);margin:0}
.warmup-actions{margin-top:16px}
.warmup-back{background:rgba(255,255,255,.08);color:var(--ink-soft);border:1px solid var(--line);padding:12px 20px;border-radius:12px;font-size:14px}

/* 成长页 */
.growth-page{border-radius:30px;background:linear-gradient(180deg,rgba(25,39,73,.95),rgba(16,27,50,.97));border:1px solid var(--line);padding:20px 18px;margin:16px 0;display:none}
.growth-page.active{display:block}
.growth-header{text-align:center;margin-bottom:20px}
.growth-header h2{font-size:24px;font-weight:700;color:var(--accent);margin:0 0 8px}
.growth-header p{font-size:14px;color:var(--muted);margin:0}
.growth-level{display:flex;align-items:center;justify-content:center;gap:20px;padding:20px;background:rgba(255,212,71,.08);border-radius:16px;margin-bottom:16px}
.growth-level .avatar{width:60px;height:60px;border-radius:50%;background:linear-gradient(135deg,var(--accent),#f5c211);display:flex;align-items:center;justify-content:center;font-size:28px}
.growth-level .info{text-align:left}
.growth-level .level{font-size:20px;font-weight:700;color:var(--ink)}
.growth-level .title{font-size:12px;color:var(--muted)}
.growth-exp-bar{flex:1;max-width:140px}
.growth-exp-bar .bar{height:8px;background:rgba(255,255,255,.1);border-radius:4px;overflow:hidden}
.growth-exp-bar .fill{height:100%;width:65%;background:linear-gradient(90deg,var(--accent),#f5c211);border-radius:4px}
.growth-exp-bar .text{font-size:11px;color:var(--muted);margin-top:4px;text-align:right}
.growth-stats{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:16px 0}
.growth-stat{background:rgba(255,255,255,.04);border-radius:12px;padding:14px;text-align:center}
.growth-stat .num{font-size:24px;font-weight:700;color:var(--accent)}
.growth-stat .label{font-size:11px;color:var(--muted);margin-top:4px}
.growth-badges{margin:16px 0}
.growth-badges h4{font-size:12px;color:var(--muted);margin:0 0 10px}
.growth-badge{padding:8px 12px;background:rgba(255,255,255,.05);border-radius:999px;font-size:12px;color:var(--ink-soft);display:flex;align-items:center;gap:4px}
.growth-badge .icon{margin-right:2px}
.growth-streak{display:flex;align-items:center;justify-content:center;gap:10px;padding:14px;background:rgba(255,212,71,.08);border-radius:12px;margin:16px 0}
.growth-streak .fire{font-size:24px}
.growth-streak .days{font-size:18px;font-weight:700;color:var(--accent)}
.growth-streak .label{font-size:11px;color:var(--muted)}
.growth-actions{margin-top:20px}
.growth-back{background:rgba(255,255,255,.08);color:var(--ink-soft);border:1px solid var(--line);padding:14px 20px;border-radius:12px;font-size:14px;width:100%}
.learn-nav{display:flex;gap:10px;margin-top:14px}
.learn-nav button{flex:1;padding:12px;border-radius:14px;font-size:14px;font-weight:600;border:none;cursor:pointer}
.learn-prev{background:rgba(255,255,255,.08);color:var(--muted)}
.learn-next{background:linear-gradient(135deg,var(--accent),#f5c211);color:#1a1a1a}
.learn-nav button:disabled{opacity:.4;cursor:default}

.summary-page{text-align:center;padding:20px 0}
.summary-header{margin-bottom:20px}
.summary-header h2{font-size:22px;font-weight:700;color:var(--accent);margin:0 0 8px}
.summary-header p{font-size:14px;color:var(--muted);margin:0}
.summary-stats{display:flex;justify-content:center;gap:16px;margin:16px 0}
.summary-stat{flex:1;max-width:120px;padding:14px 10px;background:rgba(255,255,255,.05);border-radius:16px;text-align:center}
.summary-stat .num{font-size:24px;font-weight:700;color:var(--accent)}
.summary-stat .label{font-size:11px;color:var(--muted);margin-top:4px}
.summary-learned{background:rgba(255,255,255,.06);border-radius:16px;padding:16px;margin:16px 0;text-align:left}
.summary-learned h4{font-size:12px;color:var(--accent-2);margin:0 0 12px;font-weight:600}
.summary-learned li{font-size:13px;color:var(--ink-soft);margin:8px 0;list-style:none;padding-left:4px}
.summary-learned li::before{content:"✓ ";color:var(--accent-2);margin-right:4px}
.summary-rewards{display:flex;justify-content:center;gap:12px;margin:16px 0;flex-wrap:wrap}
.summary-reward{padding:10px 16px;background:rgba(255,212,71,.1);border-radius:12px;border:1px solid rgba(255,212,71,.2)}
.summary-reward .icon{font-size:18px}
.summary-reward .val{font-size:16px;font-weight:700;color:var(--accent);margin-left:6px}
.summary-actions{display:flex;flex-direction:column;gap:10px;margin-top:20px}
.summary-actions .cta{width:100%}
.summary-actions .cta-secondary{background:rgba(255,255,255,.08);color:var(--ink-soft);border:1px solid var(--line)}
.summary-badge{display:inline-flex;align-items:center;gap:6px;padding:6px 12px;background:rgba(255,255,255,.05);border-radius:999px;font-size:12px;color:var(--ink-soft);margin:8px 4px}
.summary-badge .icon{margin-right:4px}
}
'''


HTML_TEMPLATE = '''
<section class="course-card" id="courseCard">
    <div class="course-header">
        <div class="course-badge" id="courseBadge"></div>
        <h2 class="course-title" id="courseTitle"></h2>
        <p class="course-meta" id="courseMeta"></p>
        <div class="learning-goals">
            <h4>本课学习目标</h4>
            <div id="learningGoals"></div>
        </div>
        <div class="key-points" id="keyPoints"></div>
    </div>
    <div class="path-choice">
        <h4>你想怎么开始这节课？</h4>
        <div class="path-row">
            <button class="path-btn primary" id="learnFirstBtn">先学知识，再闯关</button>
            <button class="path-btn secondary" id="directStartBtn">直接开始闯关</button>
        </div>
    </div>
    <div class="learn-first-panel" id="learnFirstPanel">
        <h4>📖 先看看这节课要学什么</h4>
        <div id="learnCards"></div>
        <button class="cta" id="startFromLearn">看完啦，开始闯关</button>
    </div>
</section>

<section class="learn-card-page" id="learnCardPage">
    <div class="learn-card-container" id="learnCardContainer"></div>
    <div class="learn-progress">
        <span id="learnProgressText">1 / 3</span>
        <div class="learn-dots" id="learnDots"></div>
    </div>
    <div class="learn-nav">
        <button class="learn-prev" id="learnPrevBtn">上一张</button>
        <button class="learn-next" id="learnNextBtn">下一张</button>
    </div>
</section>

<section class="warmup-page" id="warmupPage">
    <div class="warmup-header">
        <h3>🔥 先热热身</h3>
        <p>做对做错都没关系，这只是小热身</p>
    </div>
    <div class="warmup-question" id="warmupQuestion">
        <h4 id="warmupQText"></h4>
        <div class="warmup-options" id="warmupOptions"></div>
    </div>
    <div class="warmup-feedback" id="warmupFeedback" style="display:none"></div>
    <div class="warmup-actions">
        <button class="warmup-back" id="warmupBackBtn">先不做了，直接闯关</button>
    </div>
</section>

<section class="growth-page" id="growthPage">
    <div class="growth-header">
        <h2>🌟 我的成长</h2>
        <p>继续加油，你在不断进步！</p>
    </div>
    
    <div class="growth-level">
        <div class="avatar">🦸</div>
        <div class="info">
            <div class="level">Lv.3</div>
            <div class="title">闯关新星</div>
        </div>
        <div class="growth-exp-bar">
            <div class="bar"><div class="fill"></div></div>
            <div class="text">65/100 EXP</div>
        </div>
    </div>
    
    <div class="growth-stats">
        <div class="growth-stat">
            <div class="num">12</div>
            <div class="label">本周完成课数</div>
        </div>
        <div class="growth-stat">
            <div class="num">8</div>
            <div class="label">获得徽章</div>
        </div>
    </div>
    
    <div class="growth-streak">
        <span class="fire">🔥</span>
        <div class="info">
            <div class="days">连续学习 4 天</div>
            <div class="label">今天再学一课就能续上啦</div>
        </div>
    </div>
    
    <div class="growth-badges">
        <h4>已获得徽章</h4>
        <div class="badge-list">
            <span class="growth-badge">🏆 首次通关</span>
            <span class="growth-badge">📚 好学宝宝</span>
            <span class="growth-badge">🔥 连续3天</span>
            <span class="growth-badge">⭐ 语文新星</span>
            <span class="growth-badge">🔢 数学达人</span>
        </div>
    </div>
    
    <div class="growth-actions">
        <button class="growth-back" id="growthBackBtn">回到首页</button>
    </div>
</section>

<section class="task-card" id="taskCard">
    <div class="badges" id="taskBadges"></div>
    <h3 id="taskLessonTitle"></h3>
    <p class="meta" id="taskMeta"></p>
    <div class="grid" id="taskGrid"></div>
    <div class="games" id="games"></div>
    <p class="helper helper-strong" id="taskProgress"></p>
    <button class="cta" id="startGameBtn">开始第 1 关</button>
    <p class="helper">如果今天课堂没讲到这里，返回上面重新选择即可。</p>
</section>
'''


JS = '''
const items = __DATA_PLACEHOLDER__;
const tabs = document.getElementById('tabs');
const lessons = document.getElementById('lessons');
const count = document.getElementById('count');
const courseCard = document.getElementById('courseCard');
const taskCard = document.getElementById('taskCard');
const learnCardPage = document.getElementById('learnCardPage');
const learnFirstPanel = document.getElementById('learnFirstPanel');
const warmupPage = document.getElementById('warmupPage');
const growthPage = document.getElementById('growthPage');
const player = document.getElementById('player');
const result = document.getElementById('result');

const subjects = [...new Set(items.map(x => x.subject))];
let currentSubject = subjects[0];
let currentLesson = '';
let currentGame = 0;
let showLearnFirst = false;
let showLearnCardPage = false;
let currentLearnCard = 0;
let warmupDone = false;

const filtered = () => items.filter(x => x.subject === currentSubject);
const activeCard = () => filtered().find(x => x.lesson_title === currentLesson);

function hidePlay() {
    player.classList.add('hidden');
    result.classList.add('hidden');
    showLearnFirst = false;
    showLearnCardPage = false;
    const panel = document.getElementById('learnFirstPanel');
    if (panel) panel.classList.remove('active');
    const learnPage = document.getElementById('learnCardPage');
    if (learnPage) learnPage.classList.remove('active');
}

function renderTabs() {
    tabs.innerHTML = '';
    subjects.forEach(s => {
        const b = document.createElement('button');
        b.className = 'tab' + (s === currentSubject ? ' active' : '');
        b.textContent = s;
        b.onclick = () => {
            currentSubject = s;
            currentLesson = filtered()[0]?.lesson_title || '';
            currentGame = 0;
            showLearnFirst = false;
            hidePlay();
            renderTabs();
            renderLessons();
            renderCourse();
        };
        tabs.appendChild(b);
    });
}

function renderLessons() {
    const arr = filtered();
    if (!currentLesson && arr[0]) currentLesson = arr[0].lesson_title;
    count.textContent = `共 ${arr.length} 节可选`;
    lessons.innerHTML = '';
    arr.forEach(x => {
        const el = document.createElement('button');
        el.className = 'lesson' + (x.lesson_title === currentLesson ? ' active' : '');
        el.innerHTML = `<small>${x.grade}${x.term} · ${x.module_title}</small><strong>${x.lesson_title}</strong>`;
        el.onclick = () => {
            currentLesson = x.lesson_title;
            currentGame = 0;
            showLearnFirst = false;
            hidePlay();
            renderLessons();
            renderCourse();
        };
        lessons.appendChild(el);
    });
}

function renderCourse() {
    const card = activeCard();
    if (!card) return;

    courseCard.classList.add('active');
    taskCard.style.display = 'none';

    document.getElementById('courseBadge').textContent = card.subject;
    document.getElementById('courseTitle').textContent = card.lesson_title;
    document.getElementById('courseMeta').textContent =
        `${card.grade}${card.term} · ${card.module_title} · 约${card.session_minutes}分钟`;

    const goalsEl = document.getElementById('learningGoals');
    goalsEl.innerHTML = (card.learning_goals || []).map(g =>
        `<div class="goal-item">${g}</div>`
    ).join('');

    const pointsEl = document.getElementById('keyPoints');
    const tags = card.tags || [];
    pointsEl.innerHTML = tags.slice(0, 3).map(t =>
        `<span class="key-point">📚 ${t}</span>`
    ).join('');

    const learnFirstBtn = document.getElementById('learnFirstBtn');
    const directStartBtn = document.getElementById('directStartBtn');
    const learnPanel = document.getElementById('learnFirstPanel');

    learnFirstBtn.onclick = () => {
        showLearnFirst = true;
        showLearnCardPage = false;
        learnPanel.classList.add('active');
        renderLearnCards();
        learnCardPage.classList.remove('active');
    };

    directStartBtn.onclick = () => {
        currentGame = 0;
        showLearnFirst = false;
        learnPanel.classList.remove('active');
        renderTask();
        taskCard.style.display = 'block';
        courseCard.classList.remove('active');
        taskCard.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };

    document.getElementById('startFromLearn').onclick = () => {
        showLearnFirst = false;
        showLearnCardPage = true;
        learnPanel.classList.remove('active');
        renderLearnCardPage();
    };

    if (showLearnFirst) {
        learnPanel.classList.add('active');
        renderLearnCards();
    } else {
        learnPanel.classList.remove('active');
    }
}

// 导航按钮事件
document.getElementById('learnPrevBtn').onclick = () => updateLearnCard('prev');
document.getElementById('learnNextBtn').onclick = () => {
    const card = activeCard();
    const cards = getLearnCardContent(card);
    if (currentLearnCard < cards.length - 1) {
        updateLearnCard('next');
    } else {
        // 最后一页，先热热身再进入闯关
        currentGame = 0;
        showLearnCardPage = false;
        learnCardPage.classList.remove('active');
        renderWarmup();
    }
};

// 轻练页返回按钮
document.getElementById('warmupBackBtn').onclick = () => {
    warmupDone = true;
    document.getElementById('warmupPage').classList.remove('active');
    currentGame = 0;
    renderTask();
    taskCard.style.display = 'block';
    taskCard.scrollIntoView({ behavior: 'smooth', block: 'start' });
};

// 成长页返回按钮
document.getElementById('growthBackBtn').onclick = () => {
    growthPage.classList.remove('active');
    document.querySelector('.hero').scrollIntoView({ behavior: 'smooth', block: 'start' });
};

function renderLearnCards() {
    const card = activeCard();
    const container = document.getElementById('learnCards');
    const goals = card.learning_goals || [];
    const icons = ['📖', '🎯', '💡'];
    container.innerHTML = goals.map((g, i) => `
        <div class="learn-card">
            <div class="learn-card-icon">${icons[i] || '📖'}</div>
            <div class="learn-card-content">
                <strong>${g}</strong>
                <span>学习目标 ${i + 1}/${goals.length}</span>
            </div>
        </div>
    `).join('');
}

function getLearnCardContent(card) {
    const lesson = card.lesson_title;
    const subject = card.subject;
    const teachingChars = card.teaching_chars || [];
    const teachingText = card.teaching_text || '';
    const learningCards = card.learning_cards_data || [];
    
    if (subject === '语文') {
        if (learningCards.length > 0) {
            // 使用真实的教学卡片
            return learningCards.slice(0, 4).map((c, i) => ({
                icon: i === 0 ? '📚' : (i === 1 ? '👂' : (i === 2 ? '🧠' : '✨')),
                title: c.title,
                desc: c.content + (c.tip ? ' 💡' + c.tip : '')
            }));
        }
        // 备用
        if (teachingChars.length > 0) {
            return [
                {icon: '📚', title: '认识今天的生字', desc: `今天我们要学习：${teachingChars.slice(0, 4).join('、')}${teachingChars.length > 4 ? '...' : ''}。认真看，仔细记！`},
                {icon: '👂', title: '听发音', desc: '听老师读，跟着读。注意每个字的正确读音。'},
                {icon: '🧠', title: '记一记', desc: '想一想这些字像什么？它们有什么特点？'},
                {icon: '✨', title: '自我检查', desc: '今天学的字你记住了几个？'}
            ];
        }
        return [
            {icon: '📚', title: '导入', desc: `这节课我们学习"${lesson}"。`},
            {icon: '👂', title: '听老师读', desc: '仔细听正确的读音。'},
            {icon: '🧠', title: '记一记', desc: '想一想这些字的特点。'},
            {icon: '✨', title: '检查', desc: '今天学到了什么？'}
        ];
    } else if (subject === '数学') {
        return [
            {icon: '🎯', title: '导入：今天学什么', desc: `这节课我们学习"${lesson}"。`},
            {icon: '📐', title: '看例题', desc: '先看看例题，想一想。'},
            {icon: '🔢', title: '找规律', desc: '发现了什么规律？'},
            {icon: '💡', title: '小练习', desc: '试着做一做！'}
        ];
    }
    return [
        {icon: '📚', title: '导入', desc: `这节课学习"${lesson}"。`},
        {icon: '📖', title: '新知识', desc: '认真学一学。'},
        {icon: '💪', title: '练习', desc: '做个小练习！'},
        {icon: '✨', title: '总结', desc: '今天有收获！'}
    ];
}

// 获取闯关练习题（每关2道题，共3关）
function getChallengeExercises(card) {
    const subject = card.subject;
    const exercises = card.exercises_data || [];
    const miniGames = card.mini_games || [];
    const numGames = miniGames.length || 3;
    
    if (subject === '语文' && exercises.length > 0) {
        // 每关2道题
        const result = [];
        for (let i = 0; i < numGames; i++) {
            const startIdx = i * 2;
            const endIdx = Math.min(startIdx + 2, exercises.length);
            if (startIdx < exercises.length) {
                result.push({
                   关卡: miniGames[i]?.title || `第${i+1}关`,
                    questions: exercises.slice(startIdx, endIdx).map(e => ({
                        q: e.q,
                        options: e.options,
                        answer: e.answer,
                        tip: '认真思考哦！'
                    }))
                });
            }
        }
        return result;
    }
    // 备用：返回3个关卡，每关1题
    const fallback = card.questions || [];
    return fallback.slice(0, numGames).map((q, i) => ({
        关卡: miniGames[i]?.title || `第${i+1}关`,
        questions: [q]
    }));
}

function renderLearnCardPage() {
    const card = activeCard();
    if (!card) return;
    
    const cards = getLearnCardContent(card);
    currentLearnCard = 0;
    
    const container = document.getElementById('learnCardContainer');
    const dots = document.getElementById('learnDots');
    const progress = document.getElementById('learnProgressText');
    const prevBtn = document.getElementById('learnPrevBtn');
    const nextBtn = document.getElementById('learnNextBtn');
    
    // 渲染卡片
    container.innerHTML = cards.map((c, i) => `
        <div class="learn-slide ${i === 0 ? 'active' : ''}" data-idx="${i}">
            <div class="learn-slide-icon">${c.icon}</div>
            <h3>${c.title}</h3>
            <p>${c.desc}</p>
        </div>
    `).join('');
    
    // 渲染指示点
    dots.innerHTML = cards.map((_, i) => `
        <div class="learn-dot ${i === 0 ? 'active' : ''}" data-idx="${i}"></div>
    `).join('');
    
    // 更新进度文字
    progress.textContent = `1 / ${cards.length}`;
    
    // 更新按钮状态
    prevBtn.disabled = true;
    nextBtn.textContent = cards.length > 1 ? '下一张' : '开始闯关';
    
    // 显示页面
    learnCardPage.classList.add('active');
    courseCard.classList.remove('active');
    taskCard.style.display = 'none';
    learnFirstPanel.classList.remove('active');
    
    learnCardPage.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function updateLearnCard(direction) {
    const card = activeCard();
    if (!card) return;
    
    const cards = getLearnCardContent(card);
    const total = cards.length;
    
    if (direction === 'next' && currentLearnCard < total - 1) {
        currentLearnCard++;
    } else if (direction === 'prev' && currentLearnCard > 0) {
        currentLearnCard--;
    }
    
    // 更新卡片显示
    document.querySelectorAll('.learn-slide').forEach((el, i) => {
        el.classList.toggle('active', i === currentLearnCard);
    });
    
    // 更新指示点
    document.querySelectorAll('.learn-dot').forEach((el, i) => {
        el.classList.toggle('active', i === currentLearnCard);
    });
    
    // 更新进度文字
    document.getElementById('learnProgressText').textContent = `${currentLearnCard + 1} / ${total}`;
    
    // 更新按钮状态
    const prevBtn = document.getElementById('learnPrevBtn');
    const nextBtn = document.getElementById('learnNextBtn');
    prevBtn.disabled = currentLearnCard === 0;
    
    if (currentLearnCard === total - 1) {
        nextBtn.textContent = '开始闯关';
    } else {
        nextBtn.textContent = '下一张';
    }
}

function getWarmupQuestion(card) {
    const subject = card.subject;
    const lesson = card.lesson_title;
    const teachingChars = card.teaching_chars || [];
    
    if (subject === '语文') {
        // 轻练用简单的问题
        if (teachingChars.length > 0) {
            const firstChar = teachingChars[0];
            return {
                q: `今天我们学的第一个字是什么？`,
                options: [firstChar, '不知道', '其他字', '都记住了'],
                answer: 0,
                tip: '第一个字很重要哦！'
            };
        }
        return {
            q: `今天我们学习的是哪个单元？`,
            options: ['第一单元', '第二单元', '第三单元', '不知道'],
            answer: 0,
            tip: '是"识字"单元哦！'
        };
    } else if (subject === '数学') {
        return {
            q: `今天数学课你学到什么了？`,
            options: ['新知识', '做练习', '没注意', '都学了'],
            answer: 0,
            tip: '新知识最重要！'
        };
    }
    return {
        q: `你对"${lesson}"感兴趣吗？`,
        options: ['很感兴趣', '一般', '不感兴趣', '不知道'],
        answer: 0,
        tip: '学习要有好奇心！'
    };
}

function renderWarmup() {
    const card = activeCard();
    if (!card) return;
    
    const q = getWarmupQuestion(card);
    warmupDone = false;
    
    const page = document.getElementById('warmupPage');
    const qText = document.getElementById('warmupQText');
    const options = document.getElementById('warmupOptions');
    const feedback = document.getElementById('warmupFeedback');
    
    qText.textContent = q.q;
    options.innerHTML = q.options.map((opt, i) => `
        <button class="warmup-option" data-i="${i}">${opt}</button>
    `).join('');
    
    feedback.style.display = 'none';
    options.querySelectorAll('.warmup-option').forEach(btn => {
        btn.onclick = () => handleWarmupAnswer(btn, q);
    });
    
    // 显示页面
    learnCardPage.classList.remove('active');
    taskCard.style.display = 'none';
    page.classList.add('active');
    page.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function handleWarmupAnswer(btn, q) {
    const idx = Number(btn.dataset.i);
    const ok = idx === q.answer;
    warmupDone = true;
    
    document.querySelectorAll('.warmup-option').forEach((el, i) => {
        el.disabled = true;
        if (i === q.answer) el.classList.add('correct');
        else if (i === idx && !ok) el.classList.add('wrong');
    });
    
    const feedback = document.getElementById('warmupFeedback');
    feedback.style.display = 'block';
    feedback.className = 'warmup-feedback ' + (ok ? 'good' : 'bad');
    feedback.innerHTML = `
        <h4>${ok ? '太棒了！' : '没关系，继续加油！'}</h4>
        <p>${q.tip}</p>
        <button class="cta" id="warmupNextBtn" style="margin-top:12px">${ok ? '开始闯关！' : '开始闯关'}</button>
    `;
    
    feedback.querySelector('#warmupNextBtn').onclick = () => {
        document.getElementById('warmupPage').classList.remove('active');
        currentGame = 0;
        renderTask();
        taskCard.style.display = 'block';
        taskCard.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };
}

function renderTask() {
    const card = activeCard();
    if (!card) return;

    document.getElementById('taskBadges').innerHTML =
        `<span class="badge">${card.subject}</span>` +
        `<span class="badge">${card.difficulty}</span>` +
        `<span class="badge">${card.session_minutes} 分钟</span>`;

    document.getElementById('taskLessonTitle').textContent = card.lesson_title;
    document.getElementById('taskMeta').textContent =
        `${card.module_title} · 今天建议按下面 3 关顺序完成复习`;

    document.getElementById('taskGrid').innerHTML = `
        <div class="mini"><span>复习重点</span><b>${(card.tags || []).join('、') || '基础巩固'}</b></div>
        <div class="mini"><span>游戏机制</span><b>${(card.game_mechanics || []).slice(0, 2).join('、')}</b></div>
    `;

    const exercises = getChallengeExercises(card);
    const numGames = exercises.length || 3;
    const games = (card.mini_games || []).slice(0, numGames).map((g, i) => `
        <button class="game ${i === currentGame ? 'active' : ''}" data-idx="${i}">
            <div class="game-top">
                <div>
                    <h4>${i + 1}. ${g.title}</h4>
                    <strong>${g.play}</strong>
                </div>
                <div class="reward">${g.reward}</div>
            </div>
            <div class="meta">${g.goal}</div>
        </button>
    `).join('');

    document.getElementById('games').innerHTML = games;
    document.getElementById('taskProgress').textContent =
        `当前进度 ${Math.round((currentGame / numGames) * 100)}% · 当前高亮关卡就是你马上要开始的内容。`;
    document.getElementById('startGameBtn').textContent = `开始第 ${currentGame + 1} 关`;

    document.querySelectorAll('.game').forEach(btn => {
        btn.onclick = () => {
            currentGame = Number(btn.dataset.idx);
            renderTask();
        };
    });

    document.getElementById('startGameBtn').onclick = () => renderPlayer();
}

function renderPlayer() {
    const card = activeCard();
    if (!card) return;
    const exercises = getChallengeExercises(card);
    if (!exercises || exercises.length === 0) return;
    
    const game = card.mini_games[currentGame];
    const currentExercise = exercises[currentGame];
    if (!currentExercise) return;
    
    // 当前关卡的第一题
    const q = currentExercise.questions[0];
    if (!q) return;

    player.classList.remove('hidden');
    result.classList.add('hidden');
    taskCard.style.display = 'none';
    courseCard.classList.remove('active');

    player.innerHTML = `
        <div class="player-head">
            <div>
                <div class="pill">第 ${currentGame + 1} 关 · ${currentExercise.关卡 || game.title}</div>
                <div class="question">${q.q}</div>
            </div>
            <div class="pill">${game.play}</div>
        </div>
        <p class="meta">${game.goal}</p>
        <div class="options">
            ${q.options.map((opt, i) =>
                `<button class="option" data-i="${i}">${opt}</button>`
            ).join('')}
        </div>
        <div class="helper">完成这一题后，会自动进入下一题或最终结算。</div>
    `;

    player.querySelectorAll('.option').forEach(btn =>
        btn.onclick = () => judge(btn, q)
    );
    player.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function renderFinal(card) {
    const total = (card.mini_games || []).reduce((sum, g) =>
        sum + Number((g.reward || '+0').replace(/[^\d]/g, '')), 0
    );
    const exp = Math.round(total * 0.6);
    const goals = card.learning_goals || [];
    const learnedItems = goals.length > 0 ? goals.map(g => `<li>${g}</li>`).join('') : `<li>掌握了本课重点知识</li>`;
    const badges = ['\U0001F3C6 连续学习', '\U0001F31F 新课完成'];
    
    result.classList.remove('hidden');
    player.classList.add('hidden');
    courseCard.classList.remove('active');
    taskCard.style.display = 'none';
    
    result.innerHTML = `
        <div class="summary-page">
            <div class="summary-header">
                <h2>\U0001F389 这节课完成啦！</h2>
                <p>你已经完成"${card.lesson_title}"的热身、闯关和复盘三步复习</p>
            </div>
            
            <div class="summary-stats">
                <div class="summary-stat">
                    <div class="num">${total}</div>
                    <div class="label">星尘</div>
                </div>
                <div class="summary-stat">
                    <div class="num">+${exp}</div>
                    <div class="label">经验值</div>
                </div>
                <div class="summary-stat">
                    <div class="num">${getChallengeExercises(card).length}/${getChallengeExercises(card).length}</div>
                    <div class="label">完成关卡</div>
                </div>
            </div>
            
            <div class="summary-learned">
                <h4>\U0001F4A1 我学会了什么</h4>
                <ul>${learnedItems}</ul>
            </div>
            
            <div class="summary-rewards">
                <div class="summary-reward">
                    <span class="icon">\U0001F31E</span>
                    <span class="val">+${exp} EXP</span>
                </div>
                <div class="summary-reward">
                    <span class="icon">\U00002B50</span>
                    <span class="val">+${total}</span>
                </div>
            </div>
            
            <div class="badges-row">
                ${badges.map(b => `<span class="summary-badge">${b}</span>`).join('')}
            </div>
            
            <div class="summary-actions">
                <button class="cta" id="replayBtn">\U0001F504 再学一课</button>
                <button class="cta cta-secondary" id="homeBtn">\U0001F3E0 回到首页</button>
            </div>
        </div>
    `;
    
    result.querySelector('#replayBtn').onclick = () => {
        currentGame = 0;
        showLearnFirst = false;
        hidePlay();
        renderCourse();
        taskCard.style.display = 'none';
        courseCard.classList.add('active');
        courseCard.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };
    
    result.querySelector('#homeBtn').onclick = () => {
        currentGame = 0;
        showLearnFirst = false;
        hidePlay();
        result.classList.add('hidden');
        courseCard.classList.remove('active');
        taskCard.style.display = 'none';
        document.querySelector('.hero').scrollIntoView({ behavior: 'smooth', block: 'start' });
    };
    
    result.querySelector('#growthBtn').onclick = () => {
        renderGrowth();
    };
    
    result.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function judge(btn, q) {
    const idx = Number(btn.dataset.i);
    player.querySelectorAll('.option').forEach((el, i) => {
        el.disabled = true;
        if (i === q.answer) el.classList.add('good');
        else if (i === idx) el.classList.add('bad');
    });

    const ok = idx === q.answer;
    const card = activeCard();
    const exercises = getChallengeExercises(card);
    const currentExercise = exercises[currentGame];
    const questionsInGame = currentExercise?.questions || [];
    const isGameComplete = true; // 每关只答一题就完成
    const isLastGame = currentGame >= exercises.length - 1;

    result.classList.remove('hidden');
    result.innerHTML = `
        <h3>${ok ? '答对啦，继续前进！' : '再来一次也没关系'}</h3>
        <div class="score">${ok ? '+10' : '+4'}</div>
        <p class="meta">${q.tip}</p>
        <button class="cta" id="nextBtn">${isLastGame ? '查看本课结算' : '进入下一关'}</button>
    `;

    result.querySelector('#nextBtn').onclick = () => {
        if (isLastGame) {
            renderFinal(card);
        } else {
            currentGame += 1;
            result.classList.add('hidden');
            renderTask();
            renderPlayer();
        }
    };
    result.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function renderGrowth() {
    growthPage.classList.add('active');
    result.classList.add('hidden');
    player.classList.add('hidden');
    taskCard.style.display = 'none';
    courseCard.classList.remove('active');
    learnCardPage.classList.remove('active');
    warmupPage.classList.remove('active');
    growthPage.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

renderTabs();
renderLessons();
renderCourse();
'''


def build_html(items):
    data = json.dumps(items, ensure_ascii=False)
    js_content = JS.replace('__DATA_PLACEHOLDER__', data)
    html_body_full = f'''
<main class="phone">
    <div class="shell">
        <section class="hero">
            <div class="eyebrow">AFTER SCHOOL REVIEW</div>
            <h1>今天学到哪一课了？</h1>
            <p>先自己选今天课堂学到的内容，再进入这节课专属的小游戏复习。</p>
            <div class="stats">
                <div class="stat"><b>自主选课</b><span>不怕老师临时调课</span></div>
                <div class="stat"><b>3 个小游戏</b><span>每课一组更清楚</span></div>
                <div class="stat"><b>放学即玩</b><span>手机上就能完成</span></div>
            </div>
        </section>
        <section class="panel">
            <div class="row"><h2>① 先选学科</h2></div>
            <div id="tabs" class="tabs"></div>
        </section>
        <section class="panel">
            <div class="row">
                <h2>② 再选今天学的课</h2>
                <span id="count" class="meta"></span>
            </div>
            <div id="lessons" class="lesson-list"></div>
        </section>
        {HTML_TEMPLATE}
        <section class="player hidden" id="player"></section>
        <section class="result hidden" id="result"></section>
        <div class="footnote">课程页原型 v0.5：选课后先展示课程头部 → 选择学习路径 → 再进入闯关任务组</div>
    </div>
</main>
<script>
{js_content}
</script>
'''
    return f'''<!doctype html><html lang="zh-CN"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>EduPlay AI · 放学后复习</title><style>{CSS}</style></head><body>{html_body_full}</body></html>'''


def main():
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    OUT_FILE.write_text(build_html(load_data()), encoding='utf-8')
    print(f'generated {OUT_FILE}')


if __name__ == '__main__':
    main()
