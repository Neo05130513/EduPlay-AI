"""
批量生成一年级上册游戏化内容
根据教材目录结构，生成完整的8个单元课文数据
"""

import json
import random

# ============ 预定义内容 ============

# 单元主题配置
UNIT_THEMES = {
    1: {"theme": "🌳 森林探险队", "desc": "小兔子带领大家一起探索森林，认识新朋友！"},
    2: {"theme": "🎵 拼音魔法屋", "desc": "拼音精灵带着大家一起学习神奇的拼音魔法！"},
    3: {"theme": "🔤 拼音城堡", "desc": "走进拼音城堡，学习更多拼音小伙伴！"},
    4: {"theme": "🎯 拼音王国", "desc": "拼音王国里有好多组合，等你来挑战！"},
    5: {"theme": "📖 故事森林", "desc": "故事森林里有好多有趣的故事！"},
    6: {"theme": "🏠 识字乐园", "desc": "识字乐园里有很多神奇的汉字！"},
    7: {"theme": "🌙 想象星空", "desc": "想象星空下，我们一起看月亮数星星！"},
    8: {"theme": "🎭 动物剧场", "desc": "动物剧场的表演开始啦！"}
}

# ============ 课文数据定义 ============

# 第二单元：汉语拼音 - a o e (已完成)
# 第三单元：汉语拼音
UNIT3_LESSONS = [
    {
        "id": "g1_u3_l1",
        "title": "5 g h",
        "theme": "🎈 气球飘飘",
        "unlock_audio": "拼音精灵说：今天我们认识 g 和 h 两个新朋友！它们像气球一样飘啊飘！",
        "pinyin_groups": ["声母 g h"],
        "pinyin_chars": [
            {"pinyin": "g", "tone": 1, "emoji": "🎈", "pronunciation": "鸽子叫，g g g", "example_words": ["ge", "gu", "ga"]},
            {"pinyin": "h", "tone": 1, "emoji": "🏆", "pronunciation": "喝水声，h h h", "example_words": ["he", "hu", "ha"]}
        ],
        "games": {}
    },
    {
        "id": "g1_u3_l2",
        "title": "6 j q x",
        "theme": "🍎 水果大会",
        "unlock_audio": "拼音精灵说：j、q、x 三个小伙伴来参加水果大会啦！",
        "pinyin_groups": ["声母 j q x"],
        "pinyin_chars": [
            {"pinyin": "j", "tone": 1, "emoji": "🍎", "pronunciation": "小鸡叫，j j j", "example_words": ["ji", "ju", "ja"]},
            {"pinyin": "q", "tone": 1, "emoji": "🍐", "pronunciation": "气球飞，q q q", "example_words": ["qi", "qu", "qa"]},
            {"pinyin": "x", "tone": 1, "emoji": "🍊", "pronunciation": "西瓜刀，x x x", "example_words": ["xi", "xu", "xa"]}
        ],
        "games": {}
    },
    {
        "id": "g1_u3_l3",
        "title": "7 z c s",
        "theme": "🐢 乌龟赛跑",
        "unlock_audio": "拼音精灵说：z、c、s 来参加乌龟赛跑啦！加油！",
        "pinyin_groups": ["声母 z c s"],
        "pinyin_chars": [
            {"pinyin": "z", "tone": 1, "emoji": "🐢", "pronunciation": "小狗叫，z z z", "example_words": ["za", "ze", "zi"]},
            {"pinyin": "c", "tone": 1, "emoji": "🌸", "pronunciation": "刺猬滚，c c c", "example_words": ["ca", "ce", "ci"]},
            {"pinyin": "s", "tone": 1, "emoji": "🐍", "pronunciation": "蚕宝宝，s s s", "example_words": ["sa", "se", "si"]}
        ],
        "games": {}
    },
    {
        "id": "g1_u3_l4",
        "title": "8 zh ch sh r",
        "theme": "🎪 马戏团",
        "unlock_audio": "拼音精灵说：zh、ch、sh、r 是特别的小伙伴，它们是翘舌音！",
        "pinyin_groups": ["翘舌音 zh ch sh r"],
        "pinyin_chars": [
            {"pinyin": "zh", "tone": 1, "emoji": "🎪", "pronunciation": "zh zh zh", "example_words": ["zhi", "zhu", "zha"]},
            {"pinyin": "ch", "tone": 1, "emoji": "🍫", "pronunciation": "ch ch ch", "example_words": ["chi", "chu", "cha"]},
            {"pinyin": "sh", "tone": 1, "emoji": "🦁", "pronunciation": "sh sh sh", "example_words": ["shi", "shu", "sha"]},
            {"pinyin": "r", "tone": 1, "emoji": "🌹", "pronunciation": "花开了，r r r", "example_words": ["ri", "ru", "ra"]}
        ],
        "games": {}
    },
    {
        "id": "g1_u3_l5",
        "title": "9 y w",
        "theme": "🪀 摇摇球",
        "unlock_audio": "拼音精灵说：y 和 w 来啦！它们是声母，也是小伙伴！",
        "pinyin_groups": ["声母 y w"],
        "pinyin_chars": [
            {"pinyin": "y", "tone": 1, "emoji": "🪀", "pronunciation": "啦啦队，y y y", "example_words": ["ya", "yo", "yi"]},
            {"pinyin": "w", "tone": 1, "emoji": "🏆", "pronunciation": "哇哇叫，w w w", "example_words": ["wa", "wo", "wu"]}
        ],
        "games": {}
    }
]

# 第四单元：汉语拼音 - 复韵母
UNIT4_LESSONS = [
    {
        "id": "g1_u4_l1",
        "title": "10 ai ei ui",
        "theme": "🎳 保龄球",
        "unlock_audio": "拼音精灵说：今天学习 ai、ei、ui 三个复韵母！它们是好朋友，手拉手！",
        "pinyin_groups": ["复韵母 ai ei ui"],
        "pinyin_chars": [
            {"pinyin": "ai", "tone": 1, "emoji": "🎳", "pronunciation": "爱爱爱，ai ai ai", "example_words": ["ai", "bai", "mai"]},
            {"pinyin": "ei", "tone": 1, "emoji": "🛏️", "pronunciation": "诶诶诶，ei ei ei", "example_words": ["ei", "bei", "mei"]},
            {"pinyin": "ui", "tone": 1, "emoji": "🌧️", "pronunciation": "微微微，ui ui ui", "example_words": ["ui", "dui", "sui"]}
        ],
        "games": {}
    },
    {
        "id": "g1_u4_l2",
        "title": "11 ao ou iu",
        "theme": "🚢 轮船出海",
        "unlock_audio": "拼音精灵说：ao、ou、iu 要坐轮船出海啦！",
        "pinyin_groups": ["复韵母 ao ou iu"],
        "pinyin_chars": [
            {"pinyin": "ao", "tone": 1, "emoji": "🚢", "pronunciation": "奥运，ao ao ao", "example_words": ["ao", "bao", "mao"]},
            {"pinyin": "ou", "tone": 1, "emoji": "🌊", "pronunciation": "海鸥，ou ou ou", "example_words": ["ou", "dou", "tou"]},
            {"pinyin": "iu", "tone": 1, "emoji": "🏠", "pronunciation": "优秀，iu iu iu", "example_words": ["iu", "liu", "qiu"]}
        ],
        "games": {}
    },
    {
        "id": "g1_u4_l3",
        "title": "12 ie üe er",
        "theme": "🌙 月夜儿歌",
        "unlock_audio": "拼音精灵说：ie、üe、er 来啦！特别是 üe，有个小眼睛！",
        "pinyin_groups": ["特殊韵母 ie üe er"],
        "pinyin_chars": [
            {"pinyin": "ie", "tone": 1, "emoji": "🌳", "pronunciation": "椰子树，ie ie ie", "example_words": ["ie", "bie", "pie"]},
            {"pinyin": "üe", "tone": 1, "emoji": "🌙", "pronunciation": "月亮，üe üe üe", "example_words": ["üe", "nüe", "lüe"]},
            {"pinyin": "er", "tone": 1, "emoji": "👂", "pronunciation": "耳朵，er er er", "example_words": ["er", "ber", "ner"]}
        ],
        "games": {}
    },
    {
        "id": "g1_u4_l4",
        "title": "13 an en in un ün",
        "theme": "🏠 安安公寓",
        "unlock_audio": "拼音精灵说：an、en、in、un、ün 五个前鼻音朋友住在一个公寓里！",
        "pinyin_groups": ["前鼻音 an en in un ün"],
        "pinyin_chars": [
            {"pinyin": "an", "tone": 1, "emoji": "🏠", "pronunciation": "安全，an an an", "example_words": ["an", "ban", "dan"]},
            {"pinyin": "en", "tone": 1, "emoji": "🤗", "pronunciation": "嗯嗯，en en en", "example_words": ["en", "ben", "men"]},
            {"pinyin": "in", "tone": 1, "emoji": "🧸", "pronunciation": "小熊，in in in", "example_words": ["in", "bin", "pin"]},
            {"pinyin": "un", "tone": 1, "emoji": "☁️", "pronunciation": "云朵，un un un", "example_words": ["un", "dun", "lun"]},
            {"pinyin": "ün", "tone": 1, "emoji": "🌈", "pronunciation": "白云，ün ün ün", "example_words": ["ün", "lün", "nün"]}
        ],
        "games": {}
    },
    {
        "id": "g1_u4_l5",
        "title": "14 ang eng ing ong",
        "theme": "🎸 音乐派对",
        "unlock_audio": "拼音精灵说：ang、eng、ing、ong 是后鼻音，它们的声音更响亮！",
        "pinyin_groups": ["后鼻音 ang eng ing ong"],
        "pinyin_chars": [
            {"pinyin": "ang", "tone": 1, "emoji": "🎸", "pronunciation": "昂昂昂，ang ang ang", "example_words": ["ang", "bang", "gang"]},
            {"pinyin": "eng", "tone": 1, "emoji": "🎤", "pronunciation": "灯灯灯，eng eng eng", "example_words": ["eng", "beng", "meng"]},
            {"pinyin": "ing", "tone": 1, "emoji": "🎹", "pronunciation": "鹰鹰鹰，ing ing ing", "example_words": ["ing", "bing", "ping"]},
            {"pinyin": "ong", "tone": 1, "emoji": "🪗", "pronunciation": "公公公，ong ong ong", "example_words": ["ong", "dong", "long"]}
        ],
        "games": {}
    }
]

# 第五单元：阅读
UNIT5_LESSONS = [
    {
        "id": "g1_u5_l1",
        "title": "1 秋天",
        "theme": "🍂 秋风落叶",
        "unlock_audio": "小兔子说：秋天到啦！树叶变黄了，大雁往南飞！",
        "chars": [
            {"char": "秋", "pinyin": "qiū", "tone": 1, "emoji": "🍂", "meaning": "秋天，秋季", "words": ["秋天", "秋风", "中秋"]},
            {"char": "气", "pinyin": "qì", "tone": 4, "emoji": "💨", "meaning": "空气，气息", "words": ["天气", "生气", "气球"]},
            {"char": "树", "pinyin": "shù", "tone": 4, "emoji": "🌳", "meaning": "树木，大树", "words": ["大树", "树林", "树叶"]},
            {"char": "叶", "pinyin": "yè", "tone": 4, "emoji": "🍃", "meaning": "树叶，叶子", "words": ["叶子", "树叶", "绿叶"]},
            {"char": "飞", "pinyin": "fēi", "tone": 1, "emoji": "🦅", "meaning": "飞翔，飞行", "words": ["飞机", "起飞", "飞鸟"]},
            {"char": "会", "pinyin": "huì", "tone": 4, "emoji": "💯", "meaning": "会做，能", "words": ["会飞", "学会", "开会"]},
            {"char": "大", "pinyin": "dà", "tone": 4, "emoji": "🦣", "meaning": "大小的大", "words": ["大人", "大家", "大小"]},
            {"char": "雁", "pinyin": "yàn", "tone": 4, "emoji": "🪺", "meaning": "大雁，候鸟", "words": ["大雁", "雁子", "雁群"]}
        ],
        "text": "天气凉了，树叶黄了。一片片叶子从树上落下来。天空那么蓝，那么高。一群大雁往南飞，一会儿排成个'人'字，一会儿排成个'一'字。",
        "sentences": [
            {"text": "秋天来了", "emoji": "🍂"},
            {"text": "树叶黄了", "emoji": "🍃"},
            {"text": "大雁往南飞", "emoji": "🦅"}
        ],
        "games": {}
    },
    {
        "id": "g1_u5_l2",
        "title": "2 江南",
        "theme": "🌾 荷塘月色",
        "unlock_audio": "小兔子说：江南是个好地方！荷塘里有好多鱼儿游来游去！",
        "chars": [
            {"char": "江", "pinyin": "jiāng", "tone": 1, "emoji": "🌊", "meaning": "江河，大江", "words": ["江南", "江河", "长江"]},
            {"char": "南", "pinyin": "nán", "tone": 2, "emoji": "🧭", "meaning": "南方，南边", "words": ["南方", "江南", "南边"]},
            {"char": "采", "pinyin": "cǎi", "tone": 3, "emoji": "🧺", "meaning": "采摘，采花", "words": ["采莲", "采集", "采花"]},
            {"char": "莲", "pinyin": "lián", "tone": 2, "emoji": "🪷", "meaning": "莲花，莲叶", "words": ["莲花", "莲叶", "采莲"]},
            {"char": "鱼", "pinyin": "yú", "tone": 2, "emoji": "🐟", "meaning": "小鱼，鱼儿", "words": ["鱼儿", "金鱼", "小鱼"]},
            {"char": "东", "pinyin": "dōng", "tone": 1, "emoji": "➡️", "meaning": "东方，东边", "words": ["东方", "东边", "东西"]},
            {"char": "西", "pinyin": "xī", "tone": 1, "emoji": "⬅️", "meaning": "西方，西边", "words": ["西方", "西边", "东西"]}
        ],
        "text": "江南可采莲，莲叶何田田。鱼戏莲叶间。鱼戏莲叶东，鱼戏莲叶西，鱼戏莲叶南，鱼戏莲叶北。",
        "sentences": [
            {"text": "江南可采莲", "emoji": "🪷"},
            {"text": "鱼戏莲叶间", "emoji": "🐟"},
            {"text": "莲叶何田田", "emoji": "🌾"}
        ],
        "games": {}
    },
    {
        "id": "g1_u5_l3",
        "title": "3 雪地里的小画家",
        "theme": "❄️ 雪地画家",
        "unlock_audio": "小兔子说：下雪啦！小动物们在雪地上画画，你知道它们画了什么吗？",
        "chars": [
            {"char": "雪", "pinyin": "xuě", "tone": 3, "emoji": "❄️", "meaning": "雪花，下雪", "words": ["雪花", "下雪", "雪人"]},
            {"char": "地", "pinyin": "dì", "tone": 4, "emoji": "🌍", "meaning": "地上，地面", "words": ["地上", "地面", "土地"]},
            {"char": "里", "pinyin": "lǐ", "tone": 3, "emoji": "🚪", "meaning": "里面，屋里", "words": ["这里", "那里", "屋里"]},
            {"char": "小", "pinyin": "xiǎo", "tone": 3, "emoji": "🐭", "meaning": "大小的小", "words": ["小人", "小朋友", "大小"]},
            {"char": "画", "pinyin": "huà", "tone": 4, "emoji": "🎨", "meaning": "画画，图画", "words": ["画画", "画家", "图画"]},
            {"char": "家", "pinyin": "jiā", "tone": 1, "emoji": "🏠", "meaning": "回家，家庭", "words": ["回家", "家人", "大家"]},
            {"char": "竹", "pinyin": "zhú", "tone": 2, "emoji": "🎋", "meaning": "竹子，竹林", "words": ["竹子", "竹林", "竹叶"]},
            {"char": "马", "pinyin": "mǎ", "tone": 3, "emoji": "🐴", "meaning": "白马，大马", "words": ["白马", "木马", "马儿"]}
        ],
        "text": "雪地里来了一群小画家。小鸡画竹叶，小狗画梅花，小鸭画枫叶，小马画月牙。不用颜料不用笔，几步就成一幅画。",
        "sentences": [
            {"text": "雪地里的小画家", "emoji": "❄️"},
            {"text": "小鸡画竹叶", "emoji": "🐔🎋"},
            {"text": "不用颜料不用笔", "emoji": "🎨"}
        ],
        "games": {}
    },
    {
        "id": "g1_u5_l4",
        "title": "4 四季",
        "theme": "🌸 春夏秋冬",
        "unlock_audio": "小兔子说：一年有四季：春、夏、秋、冬。每个季节都很美！",
        "chars": [
            {"char": "春", "pinyin": "chūn", "tone": 1, "emoji": "🌸", "meaning": "春天，春季", "words": ["春天", "春风", "春雨"]},
            {"char": "夏", "pinyin": "xià", "tone": 4, "emoji": "☀️", "meaning": "夏天，夏季", "words": ["夏天", "夏日", "夏令营"]},
            {"char": "秋", "pinyin": "qiū", "tone": 1, "emoji": "🍂", "meaning": "秋天，秋季", "words": ["秋天", "秋风", "秋雨"]},
            {"char": "冬", "pinyin": "dōng", "tone": 1, "emoji": "❄️", "meaning": "冬天，冬季", "words": ["冬天", "冬天的", "冬季"]},
            {"char": "说", "pinyin": "shuō", "tone": 1, "emoji": "💬", "meaning": "说话，说说", "words": ["说话", "说说", "小说"]},
            {"char": "就", "pinyin": "jiù", "tone": 4, "emoji": "✅", "meaning": "就是，就这样", "words": ["就是", "就好", "就走"]},
            {"char": "青", "pinyin": "qīng", "tone": 1, "emoji": "🟢", "meaning": "青色，青山", "words": ["青山", "青蛙", "青草"]},
            {"char": "蛙", "pinyin": "wā", "tone": 1, "emoji": "🐸", "meaning": "青蛙，青蛙", "words": ["青蛙", "蛙鸣", "蛙泳"]}
        ],
        "text": "草芽尖尖，他对小鸟说：'我是春天。'荷叶圆圆，他对青蛙说：'我是夏天。'谷穗弯弯，他鞠着躬说：'我是秋天。'雪人顽皮，他挺着大肚子说：'我是冬天。'",
        "sentences": [
            {"text": "草芽尖尖", "emoji": "🌱"},
            {"text": "荷叶圆圆", "emoji": "🍃"},
            {"text": "谷穗弯弯", "emoji": "🌾"},
            {"text": "雪人顽皮", "emoji": "⛄"}
        ],
        "games": {}
    }
]

# 第六单元：识字
UNIT6_LESSONS = [
    {
        "id": "g1_u6_l1",
        "title": "5 对韵歌",
        "theme": "🎵 对对歌",
        "unlock_audio": "小兔子说：对韵歌很好玩！词要对词，声音要对声音！",
        "chars": [
            {"char": "对", "pinyin": "duì", "tone": 4, "emoji": "✅", "meaning": "对，对对", "words": ["对歌", "对面", "对不对"]},
            {"char": "云", "pinyin": "yún", "tone": 2, "emoji": "☁️", "meaning": "白云，乌云", "words": ["白云", "乌云", "云朵"]},
            {"char": "风", "pinyin": "fēng", "tone": 1, "emoji": "🌬️", "meaning": "大风，刮风", "words": ["大风", "风雨", "风车"]},
            {"char": "雨", "pinyin": "yǔ", "tone": 3, "emoji": "🌧️", "meaning": "下雨，雨天", "words": ["下雨", "雨天", "雨水"]},
            {"char": "花", "pinyin": "huā", "tone": 1, "emoji": "🌹", "meaning": "鲜花，花园", "words": ["鲜花", "花园", "百花"]},
            {"char": "鸟", "pinyin": "niǎo", "tone": 3, "emoji": "🐦", "meaning": "小鸟，飞鸟", "words": ["小鸟", "飞鸟", "鸟儿"]}
        ],
        "text": "云对雨，雪对风。花对鸟，虫对鸟。山清对水秀，鸟语对花香。",
        "sentences": [
            {"text": "云对雨", "emoji": "☁️🌧️"},
            {"text": "雪对风", "emoji": "❄️🌬️"},
            {"text": "花对鸟", "emoji": "🌹🐦"}
        ],
        "games": {}
    },
    {
        "id": "g1_u6_l2",
        "title": "6 日月明",
        "theme": "🔍 拼字游戏",
        "unlock_audio": "小兔子说：很多字是由两个字拼在一起的！比如日+月=明！",
        "chars": [
            {"char": "日", "pinyin": "rì", "tone": 4, "emoji": "☀️", "meaning": "太阳，白天", "words": ["日出", "日日", "今日"]},
            {"char": "月", "pinyin": "yuè", "tone": 4, "emoji": "🌙", "meaning": "月亮，月光", "words": ["月亮", "月光", "明月"]},
            {"char": "明", "pinyin": "míng", "tone": 2, "emoji": "💡", "meaning": "光明，明白", "words": ["明白", "明天", "光明"]},
            {"char": "尘", "pinyin": "chén", "tone": 2, "emoji": "🌫️", "meaning": "尘土，灰尘", "words": ["尘土", "灰尘", "尘埃"]},
            {"char": "尖", "pinyin": "jiān", "tone": 1, "emoji": "📍", "meaning": "尖尖，针尖", "words": ["尖尖", "笔尖", "针尖"]},
            {"char": "林", "pinyin": "lín", "tone": 2, "emoji": "🌲", "meaning": "树林，森林", "words": ["树林", "森林", "竹林"]},
            {"char": "森", "pinyin": "sēn", "tone": 1, "emoji": "🌳", "meaning": "森林，森林", "words": ["森林", "森里", "阴森"]},
            {"char": "男", "pinyin": "nán", "tone": 2, "emoji": "👦", "meaning": "男孩，男人", "words": ["男孩", "男人", "男的女"]}
        ],
        "text": "日月明，尘小小的。小土尘。小大尖。小木林。小林森。小小男会耕地，小小女会织布。",
        "sentences": [
            {"text": "日月明", "emoji": "☀️🌙💡"},
            {"text": "小土尘", "emoji": "🏠💨"},
            {"text": "小大尖", "emoji": "📍"}
        ],
        "games": {}
    },
    {
        "id": "g1_u6_l3",
        "title": "7 小书包",
        "theme": "🎒 我的书包",
        "unlock_audio": "小兔子说：小书包里有什么呢？有笔、橡皮、尺子！",
        "chars": [
            {"char": "书", "pinyin": "shū", "tone": 1, "emoji": "📚", "meaning": "书本，读书", "words": ["书包", "读书", "书本"]},
            {"char": "包", "pinyin": "bāo", "tone": 1, "emoji": "🎒", "meaning": "书包，包子", "words": ["书包", "包子", "背包"]},
            {"char": "笔", "pinyin": "bǐ", "tone": 3, "emoji": "✏️", "meaning": "铅笔，钢笔", "words": ["铅笔", "毛笔", "笔友"]},
            {"char": "橡皮", "pinyin": "xiàngpí", "tone": 2, "emoji": "🧽", "meaning": "橡皮，擦字", "words": ["橡皮", "橡皮擦"]},
            {"char": "尺", "pinyin": "chǐ", "tone": 3, "emoji": "📏", "meaning": "尺子，直尺", "words": ["尺子", "直尺", "卷尺"]},
            {"char": "刀", "pinyin": "dāo", "tone": 1, "emoji": "🔪", "meaning": "小刀，刀子", "words": ["小刀", "刀子", "菜刀"]},
            {"char": "作", "pinyin": "zuò", "tone": 4, "emoji": "📝", "meaning": "作业，做工", "words": ["作业", "工作", "作客"]},
            {"char": "业", "pinyin": "yè", "tone": 4, "emoji": "📋", "meaning": "作业，业绩", "words": ["作业", "毕业", "伟业"]}
        ],
        "text": "小书包，真不错。笔袋盒子里，还有橡皮擦。直尺三角板，小刀小剪刀。作客来学校，学习天天好。",
        "sentences": [
            {"text": "小书包真不错", "emoji": "🎒"},
            {"text": "笔袋盒子里", "emoji": "✏️📦"},
            {"text": "学习天天好", "emoji": "📚👍"}
        ],
        "games": {}
    },
    {
        "id": "g1_u6_l4",
        "title": "8 升国旗",
        "theme": "🚩 升旗仪式",
        "unlock_audio": "小兔子说：每周一我们都要升国旗！五星红旗是最美的！",
        "chars": [
            {"char": "升", "pinyin": "shēng", "tone": 1, "emoji": "⬆️", "meaning": "升起，向上", "words": ["升起", "升高", "升学"]},
            {"char": "国", "pinyin": "guó", "tone": 2, "emoji": "�️", "meaning": "中国，国家", "words": ["中国", "国家", "国立"]},
            {"char": "旗", "pinyin": "qí", "tone": 2, "emoji": "🚩", "meaning": "旗帜，旗子", "words": ["旗子", "红旗", "彩旗"]},
            {"char": "红", "pinyin": "hóng", "tone": 2, "emoji": "🔴", "meaning": "红色，鲜红", "words": ["红色", "红花", "鲜红"]},
            {"char": "歌", "pinyin": "gē", "tone": 1, "emoji": "🎤", "meaning": "唱歌，歌曲", "words": ["歌曲", "唱歌", "国歌"]},
            {"char": "起", "pinyin": "qǐ", "tone": 3, "emoji": "🧍", "meaning": "起来，起立", "words": ["起来", "起立", "早起"]},
            {"char": "立", "pinyin": "lì", "tone": 4, "emoji": "🧍‍♀️", "meaning": "站立，立正", "words": ["立正", "起立", "站立"]},
            {"char": "正", "pinyin": "zhèng", "tone": 4, "emoji": "✅", "meaning": "正确，正在", "words": ["正确", "正好", "正在"]}
        ],
        "text": "国旗，国旗，我爱你。向着国旗，我们立正！向着国旗，我们敬礼！",
        "sentences": [
            {"text": "国旗国旗我爱你", "emoji": "�️❤️"},
            {"text": "向着国旗立正", "emoji": "🧍‍♀️�️"},
            {"text": "向着国旗敬礼", "emoji": "🫡�️"}
        ],
        "games": {}
    }
]

# 第七单元：阅读
UNIT7_LESSONS = [
    {
        "id": "g1_u7_l1",
        "title": "5 小小的船",
        "theme": "🌙 月亮船",
        "unlock_audio": "小兔子说：弯弯的月儿小小的船，我在月亮船上荡啊荡！",
        "chars": [
            {"char": "月", "pinyin": "yuè", "tone": 4, "emoji": "🌙", "meaning": "月亮，月光", "words": ["月亮", "月光", "明月"]},
            {"char": "儿", "pinyin": "ér", "tone": 2, "emoji": "👶", "meaning": "儿子，儿童", "words": ["儿子", "儿童", "花儿"]},
            {"char": "头", "pinyin": "tóu", "tone": 2, "emoji": "👋", "meaning": "头，头儿", "words": ["木头", "石头", "里头"]},
            {"char": "里", "pinyin": "lǐ", "tone": 3, "emoji": "🏠", "meaning": "里头，里面", "words": ["里头", "里面", "这里"]},
            {"char": "天", "pinyin": "tiān", "tone": 1, "emoji": "☀️", "meaning": "天空，天上", "words": ["天空", "天上", "今天"]},
            {"char": "星", "pinyin": "xīng", "tone": 1, "emoji": "⭐", "meaning": "星星，星光", "words": ["星星", "星光", "明星"]},
            {"char": "闪", "pinyin": "shǎn", "tone": 3, "emoji": "✨", "meaning": "闪光，闪烁", "words": ["闪光", "闪烁", "闪亮"]},
            {"char": "蓝", "pinyin": "lán", "tone": 2, "emoji": "🔵", "meaning": "蓝色，蔚蓝", "words": ["蓝色", "蓝天", "蔚蓝"]}
        ],
        "text": "弯弯的月儿小小的船，小小的船儿两头尖。我在小小的船里坐，只看见闪闪的星星蓝蓝的天。",
        "sentences": [
            {"text": "弯弯的月儿小小的船", "emoji": "🌙"},
            {"text": "闪闪的星星", "emoji": "⭐✨"},
            {"text": "蓝蓝的天", "emoji": "🔵☀️"}
        ],
        "games": {}
    },
    {
        "id": "g1_u7_l2",
        "title": "6 影子",
        "theme": "👤 影子游戏",
        "unlock_audio": "小兔子说：影子影子真有趣！你在前它在后，你向左它向右！",
        "chars": [
            {"char": "影", "pinyin": "yǐng", "tone": 3, "emoji": "👤", "meaning": "影子，影片", "words": ["影子", "电影", "身影"]},
            {"char": "前", "pinyin": "qián", "tone": 2, "emoji": "⬆️", "meaning": "前面，以前", "words": ["前面", "从前", "前边"]},
            {"char": "后", "pinyin": "hòu", "tone": 4, "emoji": "⬇️", "meaning": "后面，以后", "words": ["后面", "以后", "先后"]},
            {"char": "黑", "pinyin": "hēi", "tone": 1, "emoji": "⚫", "meaning": "黑色，黑夜", "words": ["黑色", "黑夜", "黑板"]},
            {"char": "狗", "pinyin": "gǒu", "tone": 3, "emoji": "🐕", "meaning": "小狗，黑狗", "words": ["小狗", "黑狗", "狗狗"]},
            {"char": "左", "pinyin": "zuǒ", "tone": 3, "emoji": "⬅️", "meaning": "左边，左右", "words": ["左边", "左右", "左面"]},
            {"char": "右", "pinyin": "yòu", "tone": 4, "emoji": "➡️", "meaning": "右边，右手", "words": ["右边", "左右", "右面"]},
            {"char": "它", "pinyin": "tā", "tone": 1, "emoji": "🕷️", "meaning": "它的，别的", "words": ["它们", "它的", "别它"]}
        ],
        "text": "影子在前，影子在后，影子在左，影子在右。影子最最喜欢和我做游戏，它总是跟着我，就像好朋友一样。",
        "sentences": [
            {"text": "影子在前", "emoji": "👤⬆️"},
            {"text": "影子在后", "emoji": "👤⬇️"},
            {"text": "影子在左", "emoji": "👤⬅️"},
            {"text": "影子在右", "emoji": "👤➡️"}
        ],
        "games": {}
    },
    {
        "id": "g1_u7_l3",
        "title": "7 两件宝",
        "theme": "✋ 手和脑",
        "unlock_audio": "小兔子说：人有两件宝，就是双手和大脑！它们能做好多事！",
        "chars": [
            {"char": "手", "pinyin": "shǒu", "tone": 3, "emoji": "✋", "meaning": "双手，小手", "words": ["双手", "小手", "大手"]},
            {"char": "脑", "pinyin": "nǎo", "tone": 3, "emoji": "🧠", "meaning": "大脑，脑子", "words": ["大脑", "脑子", "脑瓜"]},
            {"char": "做", "pinyin": "zuò", "tone": 4, "emoji": "🔨", "meaning": "做事，做工", "words": ["做事", "做梦", "做作业"]},
            {"char": "工", "pinyin": "gōng", "tone": 1, "emoji": "🏭", "meaning": "工作，工人", "words": ["工作", "工人", "工厂"]},
            {"char": "友", "pinyin": "yǒu", "tone": 3, "emoji": "👫", "meaning": "朋友，友好", "words": ["朋友", "友好", "友谊"]},
            {"char": "帮", "pinyin": "bāng", "tone": 1, "emoji": "🤝", "meaning": "帮助，帮忙", "words": ["帮助", "帮忙", "帮人"]}
        ],
        "text": "人有两件宝，双手和大脑。双手能做工，大脑能思考。思考再思考，办法全有了。做工又做工，问题解决了。",
        "sentences": [
            {"text": "人有两件宝", "emoji": "👤💎"},
            {"text": "双手和大脑", "emoji": "✋🧠"},
            {"text": "思考再思考", "emoji": "🤔🤔"}
        ],
        "games": {}
    }
]

# 第八单元：阅读
UNIT8_LESSONS = [
    {
        "id": "g1_u8_l1",
        "title": "8 比尾巴",
        "theme": "🦎 动物比美",
        "unlock_audio": "小兔子说：森林里要举办比尾巴大赛啦！谁尾巴长？谁尾巴短？",
        "chars": [
            {"char": "比", "pinyin": "bǐ", "tone": 3, "emoji": "⚖️", "meaning": "比较，比一比", "words": ["比一比", "比较", "对比"]},
            {"char": "尾", "pinyin": "wěi", "tone": 3, "emoji": "🐟", "meaning": "尾巴，尾巴", "words": ["尾巴", "首尾", "末尾"]},
            {"char": "巴", "pinyin": "bā", "tone": 1, "emoji": "🐯", "meaning": "尾巴，下巴", "words": ["尾巴", "下巴", "嘴巴"]},
            {"char": "短", "pinyin": "duǎn", "tone": 3, "emoji": "📏", "meaning": "长短，短小", "words": ["长短", "短短", "短小"]},
            {"char": "把", "pinyin": "bǎ", "tone": 3, "emoji": "✊", "meaning": "一把，把握", "words": ["一把", "把握", "把手"]},
            {"char": "伞", "pinyin": "sǎn", "tone": 3, "emoji": "☂️", "meaning": "雨伞，花伞", "words": ["雨伞", "花伞", "伞下"]},
            {"char": "兔", "pinyin": "tù", "tone": 4, "emoji": "🐰", "meaning": "兔子，白兔", "words": ["兔子", "白兔", "玉兔"]},
            {"char": "公", "pinyin": "gōng", "tone": 1, "emoji": "🏢", "meaning": "公共，公鸡", "words": ["公鸡", "公共", "公园"]}
        ],
        "text": "谁的尾巴长？谁的尾巴短？谁的尾巴像一把伞？谁的尾巴弯？谁的尾巴扁？谁的尾巴最好看？",
        "sentences": [
            {"text": "谁的尾巴长", "emoji": "🐢❓"},
            {"text": "谁的尾巴短", "emoji": "🐇❓"},
            {"text": "谁的尾巴像一把伞", "emoji": "🐿️☂️"}
        ],
        "games": {}
    },
    {
        "id": "g1_u8_l2",
        "title": "9 乌鸦喝水",
        "theme": "🦅 聪明乌鸦",
        "unlock_audio": "小兔子说：乌鸦很聪明！它想办法喝到了瓶子里的水！",
        "chars": [
            {"char": "乌", "pinyin": "wū", "tone": 1, "emoji": "🐦‍⬛", "meaning": "乌鸦，乌黑", "words": ["乌鸦", "乌黑", "乌鱼"]},
            {"char": "鸦", "pinyin": "yā", "tone": 1, "emoji": "🐦‍⬛", "meaning": "乌鸦，老鸦", "words": ["乌鸦", "老鸦"]},
            {"char": "喝", "pinyin": "hē", "tone": 1, "emoji": "🥤", "meaning": "喝水，口喝", "words": ["喝水", "口喝", "喝茶"]},
            {"char": "渴", "pinyin": "kě", "tone": 3, "emoji": "🏜️", "meaning": "口渴，渴望", "words": ["口渴", "渴望", "饥渴"]},
            {"char": "见", "pinyin": "jiàn", "tone": 4, "emoji": "👀", "meaning": "看见，见面", "words": ["看见", "见面", "再见"]},
            {"char": "瓶", "pinyin": "píng", "tone": 2, "emoji": "🫙", "meaning": "瓶子，水瓶", "words": ["瓶子", "水瓶", "瓶口"]},
            {"char": "石", "pinyin": "shí", "tone": 2, "emoji": "🪨", "meaning": "石头，石子", "words": ["石头", "石子", "宝石"]},
            {"char": "办", "pinyin": "bàn", "tone": 4, "emoji": "📋", "meaning": "办法，办公", "words": ["办法", "办公", "开办"]}
        ],
        "text": "一只乌鸦口渴了，到处找水喝。看见一个瓶子，瓶子里的水不多，瓶口又小，乌鸦喝不着水。乌鸦想出办法来了。",
        "sentences": [
            {"text": "乌鸦口渴了", "emoji": "🐦‍⬛💧"},
            {"text": "到处找水喝", "emoji": "🔍💧"},
            {"text": "想出办法来了", "emoji": "💡"}
        ],
        "games": {}
    },
    {
        "id": "g1_u8_l3",
        "title": "10 雨点儿",
        "theme": "🌧️ 小雨点儿",
        "unlock_audio": "小兔子说：小雨点儿从云彩里飘落下来，它们要去滋润花草树木！",
        "chars": [
            {"char": "雨", "pinyin": "yǔ", "tone": 3, "emoji": "🌧️", "meaning": "下雨，雨点", "words": ["下雨", "雨点", "雨天"]},
            {"char": "点", "pinyin": "diǎn", "tone": 3, "emoji": "💧", "meaning": "雨点，点心", "words": ["雨点", "点心", "点名"]},
            {"char": "数", "pinyin": "shǔ", "tone": 3, "emoji": "🔢", "meaning": "数一数，数数", "words": ["数一数", "数数", "数不清"]},
            {"char": "彩", "pinyin": "cǎi", "tone": 3, "emoji": "🌈", "meaning": "云彩，色彩", "words": ["云彩", "色彩", "彩旗"]},
            {"char": "飘", "pinyin": "piāo", "tone": 1, "emoji": "🍃", "meaning": "飘落，飘动", "words": ["飘落", "飘动", "飘荡"]},
            {"char": "落", "pinyin": "luò", "tone": 4, "emoji": "⬇️", "meaning": "落下，降落", "words": ["落下", "降落", "落实"]},
            {"char": "空", "pinyin": "kōng", "tone": 1, "emoji": "🌤️", "meaning": "天空，空气", "words": ["天空", "空气", "空中"]},
            {"char": "问", "pinyin": "wèn", "tone": 4, "emoji": "❓", "meaning": "问答，请问", "words": ["问答", "请问", "问好"]}
        ],
        "text": "数不清的雨点儿，从云彩里飘落下来。大雨点儿问小雨点儿：'你要到哪里去？'小雨点儿回答：'我要去有花有草的地方。'大雨点儿说：'那我们一起去吧！'",
        "sentences": [
            {"text": "数不清的雨点儿", "emoji": "💧💧💧"},
            {"text": "从云彩里飘落下来", "emoji": "☁️🍃"},
            {"text": "有花有草的地方", "emoji": "🌺🌿"}
        ],
        "games": {}
    }
]


def generate_default_games(pinyin_chars, chars, lesson_type="pinyin"):
    """为课文生成默认的3关游戏
    
    设计原则：
    - 认字游戏：
      - 第1关：看图片猜字（图片与字无关），听词语选字
      - 第2关：听字音选字
      - 第3关：听词语选字
    - 拼音游戏：
      - 第1关：听拼音发音选拼音（只读一次）
      - 第2关：听描述语选拼音
      - 第3关：听词语选拼音
    """
    
    # 预定义的干扰字库
    DISTRACTOR_CHARS = ['大', '小', '上', '下', '左', '右', '中', '日', '月', '水', '火', '山', '石', '木', '竹', '田', '人', '口', '手', '足', '目', '耳', '云', '雨', '风', '花', '草', '虫', '鸟', '鱼', '狗', '猫', '鸡', '鸭', '猪', '牛', '羊', '马', '兔', '龙', '蛇', '虫']
    # 纯拼音干扰项
    DISTRACTOR_PINYIN = ['ab', 'ad', 'ba', 'bi', 'bo', 'bu', 'da', 'di', 'du', 'ga', 'ge', 'gu', 'ha', 'he', 'hu', 'ka', 'ke', 'ku', 'la', 'le', 'lu', 'ma', 'me', 'mi', 'mu', 'na', 'ne', 'ni', 'nu', 'pa', 'pe', 'pi', 'pu']
    
    def get_distractor_chars(correct_chars, count=3):
        available = [c for c in DISTRACTOR_CHARS if c not in correct_chars]
        random.shuffle(available)
        return available[:count]
    
    def get_distractor_pinyin_syllables(correct_pinyin, count=3):
        available = [p for p in DISTRACTOR_PINYIN if p[0] != correct_pinyin[0] if len(p) > 0 and len(correct_pinyin) > 0]
        random.shuffle(available)
        return available[:count]
    
    if lesson_type == "pinyin" and pinyin_chars is not None and len(pinyin_chars) > 0:
        # 拼音课游戏
        level1 = {
            "name": "🎧 听音选拼音",
            "desc": "听发音，选出正确的拼音字母！",
            "type": "listen_pinyin",
            "auto_play_audio": True,
            "questions": []
        }
        
        # 拼音字母到中文发音的映射
        PINYIN_TO_CHINESE = {
            'a': '啊', 'o': '哦', 'e': '呃', 'i': '衣', 'u': '乌', 'ü': '鱼',
            'b': '波', 'p': '坡', 'm': '摸', 'f': '佛',
            'd': '得', 't': '特', 'n': '呢', 'l': '乐',
            'g': '哥', 'k': '科', 'h': '喝',
            'j': '基', 'q': '欺', 'x': '希',
            'zh': '知', 'ch': '吃', 'sh': '师', 'r': '日',
            'z': '资', 'c': '雌', 's': '思',
            'y': '衣', 'w': '屋',
            'ai': '哎', 'ei': '诶', 'ao': '凹', 'ou': '欧',
            'ie': '耶', 'üe': '月', 'er': '耳',
            'an': '安', 'en': '恩', 'in': '音', 'un': '温', 'ün': '晕',
            'ang': '昂', 'eng': '鞥', 'ing': '英', 'ong': '东'
        }
        
        def get_pinyin_speech(pinyin):
            """将拼音转换为中文发音"""
            # 如果是单字母，直接转换
            if len(pinyin) == 1:
                return PINYIN_TO_CHINESE.get(pinyin, pinyin)
            # 否则尝试匹配
            return PINYIN_TO_CHINESE.get(pinyin, pinyin)
        
        for i, pc in enumerate(pinyin_chars[:3]):
            distractors = get_distractor_pinyin_syllables(pc['pinyin'], 3)
            options = [pc['pinyin']] + distractors
            random.shuffle(options)
            correct_idx = options.index(pc['pinyin'])
            
            # 使用中文发音
            audio_text = get_pinyin_speech(pc['pinyin'])
            
            q = {
                "audio": audio_text,  # 使用中文发音
                "hint": "听一听，选出正确的拼音",
                "emoji": pc['emoji'],
                "options": options,
                "correct": correct_idx,
                "feedback_good": f"太棒了！🎉 找到了 {pc['pinyin']}！",
                "feedback_bad": f"再听一遍：{pc['pinyin']}"
            }
            level1["questions"].append(q)
        
        level2 = {
            "name": "🔊 听描述选拼音",
            "desc": "听到描述，选出正确的拼音！",
            "type": "listen_description",
            "auto_play_audio": True,
            "questions": []
        }
        
        for i, pc in enumerate(pinyin_chars[:2]):
            distractors = get_distractor_pinyin_syllables(pc['pinyin'], 3)
            options = [pc['pinyin']] + distractors
            random.shuffle(options)
            correct_idx = options.index(pc['pinyin'])
            
            # 从完整描述中提取关键提示
            desc_text = pc['pronunciation'].split('，')[0] if '，' in pc['pronunciation'] else pc['pronunciation']
            
            q = {
                "audio": desc_text,
                "hint": "听描述，选拼音",
                "emoji": pc['emoji'],
                "options": options,
                "correct": correct_idx,
                "feedback_good": f"正确！🎉 是 {pc['pinyin']}！",
                "feedback_bad": f"描述是'{desc_text}'，对应的是 {pc['pinyin']}"
            }
            level2["questions"].append(q)
        
        level3 = {
            "name": "📝 听词语选拼音",
            "desc": "听词语，选出包含的拼音！",
            "type": "listen_word",
            "auto_play_audio": True,
            "questions": []
        }
        
        for i, pc in enumerate(pinyin_chars):
            # 使用重复的中文发音来练习
            pinyin_speech = get_pinyin_speech(pc['pinyin']) or pc['pinyin']
            word = pinyin_speech + pinyin_speech + pinyin_speech  # 如"啊啊啊"代替"a"
            
            distractors = get_distractor_pinyin_syllables(pc['pinyin'], 3)
            options = [pc['pinyin']] + distractors
            random.shuffle(options)
            correct_idx = options.index(pc['pinyin'])
            
            q = {
                "audio": word,
                "hint": f"听这个音，选出包含的拼音？",
                "emoji": pc['emoji'],
                "options": options,
                "correct": correct_idx,
                "feedback_good": f"正确！🎉 这个音里有 {pc['pinyin']}！",
                "feedback_bad": f"这个音里有 {pc['pinyin']}"
            }
            level3["questions"].append(q)
        
        return {
            "level1": level1,
            "level2": level2,
            "level3": level3
        }
    
    elif lesson_type == "reading" and chars is not None and len(chars) > 0:
        # 阅读课游戏 - 多种有趣的游戏类型
        correct_chars = [c['char'] for c in chars]
        
        # 第一关：看图学字 - 看图片，听发音，选字
        level1 = {
            "name": "👀 看图学字",
            "desc": "看图片，听发音，选出正确的字！",
            "type": "learn_char_with_image",
            "auto_play_audio": True,
            "questions": []
        }
        
        for i, c in enumerate(chars[:4]):
            distractors = get_distractor_chars(correct_chars, 3)
            options = [c['char']] + distractors
            random.shuffle(options)
            correct_idx = options.index(c['char'])
            
            q = {
                "audio": c['char'],
                "hint": f"这个字怎么读？",
                "emoji": c['emoji'],
                "meaning": c['meaning'],
                "options": options,
                "correct": correct_idx,
                "feedback_good": f"太棒了！🎉 '{c['char']}'！",
                "feedback_bad": f"这个字是'{c['char']}'"
            }
            level1["questions"].append(q)
        
        # 第二关：词语排队 - 听到词语，按顺序排列
        level2 = {
            "name": "🔢 词语排队",
            "desc": "听词语顺序，点击排列！",
            "type": "word_order",
            "auto_play_audio": True,
            "questions": []
        }
        
        # 根据课文生成词语排序题目
        word_order_data = []
        if len(chars) >= 2:
            # 取前几个字组成词
            for i in range(min(3, len(chars))):
                word = chars[i]['char']
                word_order_data.append({
                    "chars": list(word),  # 单字展开放一起
                    "emoji": chars[i]['emoji']
                })
        
        for i, item in enumerate(word_order_data):
            # 把字打乱
            correct_order = item["chars"]
            shuffled = correct_order.copy()
            random.shuffle(shuffled)
            
            q = {
                "audio": "".join(correct_order),  # 播放正确顺序的词
                "hint": "按顺序点击字，组成词",
                "emoji": item["emoji"],
                "options": shuffled,  # 打乱后的选项
                "correct": 0,  # 需要点击正确顺序
                "correct_order": correct_order,  # 正确顺序
                "shuffled_order": shuffled,  # 打乱后的顺序
                "feedback_good": f"正确！🎉 组成了'{''.join(correct_order)}'！",
                "feedback_bad": f"再听一遍：'{''.join(correct_order)}'"
            }
            level2["questions"].append(q)
        
        # 第三关：听音选图 - 听句子，选图片
        level3 = {
            "name": "🎧 听音选图",
            "desc": "听句子，选出相关的图片！",
            "type": "sentence_picture",
            "auto_play_audio": True,
            "questions": []
        }
        
        # 根据课文生成句子配图题目
        sentence_data = []
        if len(chars) >= 4:
            # 用前几个字组句子配图
            for i in range(min(3, len(chars) - 1)):
                emoji = chars[i]['emoji']
                sentence = chars[i]['char'] + chars[i+1]['char']  # 组成双字词
                sentence_data.append({
                    "emoji": emoji,
                    "sentence": sentence
                })
        
        for i, item in enumerate(sentence_data):
            # 找其他emoji作为干扰项
            other_emojis = [c['emoji'] for c in chars if c['emoji'] != item['emoji']][:3]
            options = [item['emoji']] + other_emojis
            random.shuffle(options)
            correct_idx = options.index(item['emoji'])
            
            q = {
                "audio": item['sentence'],
                "hint": "听词语，选图片",
                "emoji": item['emoji'],
                "options": options,
                "correct": correct_idx,
                "feedback_good": f"正确！🎉 这个词是'{item['sentence']}'！",
                "feedback_bad": f"再听一遍：'{item['sentence']}'"
            }
            level3["questions"].append(q)
        
        return {
            "level1": level1,
            "level2": level2,
            "level3": level3
        }
    
    elif chars is not None and len(chars) > 0:
        # 识字课游戏
        correct_chars = [c['char'] for c in chars]
        
        # 第一关：学字 - 看图片，听发音，选字
        level1 = {
            "name": "👀 看图学字",
            "desc": "看图片，听发音，选出正确的字！",
            "type": "learn_char_with_image",
            "auto_play_audio": True,
            "questions": []
        }
        
        for i, c in enumerate(chars[:5]):
            distractors = get_distractor_chars(correct_chars, 3)
            options = [c['char']] + distractors
            random.shuffle(options)
            correct_idx = options.index(c['char'])
            
            q = {
                "audio": c['char'],  # 播放字音
                "hint": f"这个字怎么读？",
                "emoji": c['emoji'],  # 显示这个字的emoji
                "meaning": c['meaning'],
                "options": options,
                "correct": correct_idx,
                "feedback_good": f"太棒了！🎉 '{c['char']}'！",
                "feedback_bad": f"这个字是'{c['char']}'，意思是{c['meaning']}"
            }
            level1["questions"].append(q)
        
        # 第二关：听词选字 - 听词语，选出包含的字
        level2 = {
            "name": "🎧 听词选字",
            "desc": "听词语，选出包含的字！",
            "type": "listen_word_select_char",
            "auto_play_audio": True,
            "questions": []
        }
        
        for i, c in enumerate(chars[:3]):
            if c.get('words'):
                word = c['words'][0]
                distractors = get_distractor_chars(correct_chars, 3)
                options = [c['char']] + distractors
                random.shuffle(options)
                correct_idx = options.index(c['char'])
                
                q = {
                    "audio": word,  # 播放词语
                    "hint": f"'{word}'里有哪个字？",
                    "emoji": c['emoji'],
                    "options": options,
                    "correct": correct_idx,
                    "feedback_good": f"正确！🎉 '{word}'里有'{c['char']}'！",
                    "feedback_bad": f"'{word}'里有'{c['char']}'这个字"
                }
                level2["questions"].append(q)
        
        # 第三关：听音选字 - 只听发音选字
        level3 = {
            "name": "🎧 听音选字",
            "desc": "听到发音，选出正确的汉字！",
            "type": "listen_char_select",
            "auto_play_audio": True,
            "questions": []
        }
        
        for i, c in enumerate(chars[:3]):
            distractors = get_distractor_chars(correct_chars, 3)
            options = [c['char']] + distractors
            random.shuffle(options)
            correct_idx = options.index(c['char'])
            
            q = {
                "audio": c['char'],  # 只播放字音，不提示
                "hint": "听一听，选出正确的字",
                "emoji": c['emoji'],
                "options": options,
                "correct": correct_idx,
                "feedback_good": f"正确！🎉 是 {c['char']}！",
                "feedback_bad": f"这个字是 {c['char']}，再听一遍"
            }
            level3["questions"].append(q)
        
        return {
            "level1": level1,
            "level2": level2,
            "level3": level3
        }
    
    return {}


def generate_rewards(lesson):
    """生成奖励信息"""
    stars = random.randint(25, 40)
    badges = [
        "🌟 认字小达人", "⚡ 学习小勇士", "🏆 拼音小冠军",
        "📚 阅读小明星", "🎯 答题小能手", "⭐ 闯关小英雄",
        "🌈 进步小标兵", "🎉 作业小帮手"
    ]
    return {
        "stars": stars,
        "badge": random.choice(badges),
        "unlock_next": f"恭喜你完成了{lesson['title']}！"
    }


def build_unit(unit_num, name, lessons_data):
    """构建完整的单元数据"""
    theme_info = UNIT_THEMES.get(unit_num, {"theme": "🌟 学习乐园", "desc": "一起学习吧！"})
    
    lessons = []
    for ld in lessons_data:
        # 判断课型：
        # - 有 pinyin_chars: 拼音课
        # - 有 text 字段: 阅读课（学字+理解课文）
        # - 其他: 识字课
        has_pinyin = ld.get("pinyin_chars") is not None and len(ld.get("pinyin_chars", [])) > 0
        has_text = bool(ld.get("text"))
        
        if has_pinyin:
            lesson_type = "pinyin"
        elif has_text:
            lesson_type = "reading"  # 阅读课
        else:
            lesson_type = "character"  # 识字课
        
        # 生成游戏关卡
        if not ld.get("games"):
            ld["games"] = generate_default_games(
                ld.get("pinyin_chars"),
                ld.get("chars"),
                lesson_type
            )
        
        # 生成奖励
        if not ld.get("rewards"):
            ld["rewards"] = generate_rewards(ld)
        
        # 确保有 sentences
        if not ld.get("sentences"):
            ld["sentences"] = [{"text": ld.get("text", "")[:20], "emoji": "📝"}] if ld.get("text") else []
        
        lessons.append(ld)
    
    return {
        "unit": unit_num,
        "name": name,
        "theme": theme_info["theme"],
        "theme_desc": theme_info["desc"],
        "lessons": lessons
    }


def generate_full_gamified_content():
    """生成完整的游戏化内容"""
    
    # 第一单元课文数据
    UNIT1_LESSONS = [
        {
            "id": "g1_u1_l1",
            "title": "1 天地人",
            "theme": "🌳 森林探险 - 第一站",
            "unlock_audio": "小兔子说：欢迎来到森林探险队！今天我们要认识三位新朋友：天、地、人！",
            "chars": [
                {"char": "天", "pinyin": "tiān", "tone": 1, "emoji": "☁️", "meaning": "天空，头顶上方", "words": ["天上", "天气", "蓝天"]},
                {"char": "地", "pinyin": "dì", "tone": 4, "emoji": "🌍", "meaning": "大地，脚下踩的", "words": ["地上", "土地", "地方"]},
                {"char": "人", "pinyin": "rén", "tone": 2, "emoji": "👤", "meaning": "人类，你我他", "words": ["人们", "大人", "人生"]},
                {"char": "你", "pinyin": "nǐ", "tone": 3, "emoji": "👉", "meaning": "称呼对方", "words": ["你的", "你好", "你们"]},
                {"char": "我", "pinyin": "wǒ", "tone": 3, "emoji": "👈", "meaning": "称呼自己", "words": ["我的", "我们", "自我"]},
                {"char": "他", "pinyin": "tā", "tone": 1, "emoji": "👉", "meaning": "称呼第三方", "words": ["他的", "他们", "他人"]}
            ],
            "text": "天地人，你我他",
            "sentences": [
                {"text": "我是小学生", "emoji": "🎒"},
                {"text": "你是我的好朋友", "emoji": "👫"},
                {"text": "他是我的同学", "emoji": "👨‍🎓"}
            ],
            "games": {}
        },
        {
            "id": "g1_u1_l2",
            "title": "2 金木水火土",
            "theme": "🔥 五行探险",
            "unlock_audio": "小兔子说：今天我们认识金、木、水、火、土五种神奇的东西！它们叫做'五行'！",
            "chars": [
                {"char": "一", "pinyin": "yī", "tone": 1, "emoji": "1️⃣", "meaning": "数字1", "words": ["一个", "第一", "一天"]},
                {"char": "二", "pinyin": "èr", "tone": 4, "emoji": "2️⃣", "meaning": "数字2", "words": ["二月", "第二", "二十"]},
                {"char": "三", "pinyin": "sān", "tone": 1, "emoji": "3️⃣", "meaning": "数字3", "words": ["三个", "三月", "三思"]},
                {"char": "四", "pinyin": "sì", "tone": 4, "emoji": "4️⃣", "meaning": "数字4", "words": ["四个", "四月", "四方"]},
                {"char": "五", "pinyin": "wǔ", "tone": 3, "emoji": "5️⃣", "meaning": "数字5", "words": ["五个", "五月", "五颜六色"]},
                {"char": "上", "pinyin": "shàng", "tone": 4, "emoji": "⬆️", "meaning": "位置在高处", "words": ["上面", "上学", "上午"]},
                {"char": "下", "pinyin": "xià", "tone": 4, "emoji": "⬇️", "meaning": "位置在低处", "words": ["下面", "下雨", "下午"]},
                {"char": "金", "pinyin": "jīn", "tone": 1, "emoji": "🪙", "meaning": "金属，金子", "words": ["金子", "金色", "黄金"]},
                {"char": "木", "pinyin": "mù", "tone": 4, "emoji": "🌳", "meaning": "树木，木头", "words": ["木头", "树木", "木瓜"]},
                {"char": "水", "pinyin": "shuǐ", "tone": 3, "emoji": "💧", "meaning": "水，流水", "words": ["水果", "喝水", "河水"]},
                {"char": "火", "pinyin": "huǒ", "tone": 3, "emoji": "🔥", "meaning": "火焰，着火", "words": ["火车", "大火", "着火"]},
                {"char": "土", "pinyin": "tǔ", "tone": 3, "emoji": "🪨", "meaning": "泥土，土地", "words": ["土地", "泥土", "国土"]}
            ],
            "text": "一二三四五，金木水火土。天地分上下，日月照今古。",
            "sentences": [
                {"text": "一二三四五", "emoji": "🔢"},
                {"text": "金木水火土", "emoji": "⚡"},
                {"text": "天上有太阳，地下有万物", "emoji": "🌍☀️"}
            ],
            "games": {}
        },
        {
            "id": "g1_u1_l3",
            "title": "3 口耳目手足",
            "theme": "🦸 超能五小宝",
            "unlock_audio": "小兔子说：我们身体有五个小宝贝，它们是口、耳、目、手、足，它们都有超能力！",
            "chars": [
                {"char": "口", "pinyin": "kǒu", "tone": 3, "emoji": "👄", "meaning": "嘴巴，说话吃饭", "words": ["口水", "门口", "人口"]},
                {"char": "耳", "pinyin": "ěr", "tone": 3, "emoji": "👂", "meaning": "耳朵，听声音", "words": ["耳朵", "木耳", "耳鸣"]},
                {"char": "目", "pinyin": "mù", "tone": 4, "emoji": "👁️", "meaning": "眼睛，看东西", "words": ["眼睛", "目光", "目的"]},
                {"char": "手", "pinyin": "shǒu", "tone": 3, "emoji": "✋", "meaning": "手，做事拿东西", "words": ["手足", "左手", "手指"]},
                {"char": "足", "pinyin": "zú", "tone": 2, "emoji": "🦶", "meaning": "脚，走路跑步", "words": ["手足", "足球", "足够"]},
                {"char": "站", "pinyin": "zhàn", "tone": 4, "emoji": "🧍", "meaning": "站立", "words": ["站立", "站队", "车站"]},
                {"char": "坐", "pinyin": "zuò", "tone": 4, "emoji": "🪑", "meaning": "坐下", "words": ["坐下", "请坐", "坐车"]}
            ],
            "text": "站如松，坐如钟。行如风，卧如弓。",
            "sentences": [
                {"text": "站如松，坐如钟", "emoji": "🧍‍♀️"},
                {"text": "口能说话，耳能听音", "emoji": "👄👂"},
                {"text": "手能写字，足能走路", "emoji": "✋🦶"}
            ],
            "games": {}
        },
        {
            "id": "g1_u1_l4",
            "title": "4 日月山川",
            "theme": "🏔️ 自然奇观",
            "unlock_audio": "小兔子说：大自然有很多神奇的东西，日、月、水、火、山、川、田、禾，它们构成了美丽的世界！",
            "chars": [
                {"char": "日", "pinyin": "rì", "tone": 4, "emoji": "☀️", "meaning": "太阳，白天", "words": ["日子", "日出", "日记"]},
                {"char": "月", "pinyin": "yuè", "tone": 4, "emoji": "🌙", "meaning": "月亮，晚上", "words": ["月亮", "月光", "月饼"]},
                {"char": "水", "pinyin": "shuǐ", "tone": 3, "emoji": "💧", "meaning": "流水，河水", "words": ["水果", "喝水", "河水"]},
                {"char": "火", "pinyin": "huǒ", "tone": 3, "emoji": "🔥", "meaning": "火焰，着火", "words": ["火车", "着火", "大火"]},
                {"char": "山", "pinyin": "shān", "tone": 1, "emoji": "⛰️", "meaning": "高山，大山", "words": ["山上", "高山", "山头"]},
                {"char": "川", "pinyin": "chuān", "tone": 1, "emoji": "🏞️", "meaning": "河流，河川", "words": ["山川", "四川", "川流不息"]},
                {"char": "田", "pinyin": "tián", "tone": 2, "emoji": "🌾", "meaning": "农田，种稻子", "words": ["田地", "农田", "禾田"]},
                {"char": "禾", "pinyin": "hé", "tone": 2, "emoji": "🌿", "meaning": "禾苗，稻子", "words": ["禾苗", "锄禾", "禾田"]}
            ],
            "text": "日月经天，江河行地",
            "sentences": [
                {"text": "日月经天，江河行地", "emoji": "☀️🌙"},
                {"text": "山清水秀", "emoji": "🏔️💧"},
                {"text": "春种一粒粟，秋收万颗子", "emoji": "🌾🍂"}
            ],
            "games": {}
        }
    ]
    
    units = [
        # 第一单元
        build_unit(1, "第一单元·识字", UNIT1_LESSONS),
        
        # 第二单元
        build_unit(2, "第二单元·汉语拼音", [
            {
                "id": "g1_u2_l1",
                "title": "a o e",
                "theme": "🎵 拼音精灵 - 单韵母",
                "unlock_audio": "拼音精灵说：今天我们学习三个拼音朋友：a、o、e！它们是拼音王国的基本成员！",
                "pinyin_groups": ["单韵母"],
                "pinyin_chars": [
                    {"pinyin": "a", "tone": 1, "emoji": "📣", "pronunciation": "嘴巴长大，a a a", "example_words": ["a", "mama", "baba"]},
                    {"pinyin": "o", "tone": 1, "emoji": "🐔", "pronunciation": "嘴巴圆圆的，o o o", "example_words": ["o", "bo", "po"]},
                    {"pinyin": "e", "tone": 1, "emoji": "🦢", "pronunciation": "嘴巴扁扁的，e e e", "example_words": ["e", "de", "te"]}
                ],
                "games": {},
                "sentences": [{"text": "a o e", "emoji": "🎵"}]
            },
            # 第二单元其他课文 - i u ü, b p m f, d t n l
            {
                "id": "g1_u2_l2",
                "title": "2 i u ü",
                "theme": "👄 嘴巴变形",
                "unlock_audio": "拼音精灵说：i、u、ü 三个小伙伴来了！它们的嘴巴形状不一样哦！",
                "pinyin_groups": ["单韵母 i u ü"],
                "pinyin_chars": [
                    {"pinyin": "i", "tone": 1, "emoji": "📎", "pronunciation": "牙齿对齐，i i i", "example_words": ["i", "mi", "li"]},
                    {"pinyin": "u", "tone": 1, "emoji": "🔵", "pronunciation": "嘴巴尖尖，u u u", "example_words": ["u", "mu", "lu"]},
                    {"pinyin": "ü", "tone": 1, "emoji": "🎱", "pronunciation": "嘴巴像鱼眼，ü ü ü", "example_words": ["ü", "nü", "lü"]}
                ],
                "games": {},
                "sentences": [{"text": "i u ü", "emoji": "👄"}]
            },
            {
                "id": "g1_u2_l3",
                "title": "3 b p m f",
                "theme": "🎱 泡泡球",
                "unlock_audio": "拼音精灵说：b、p、m、f 四个声母来啦！它们和韵母交朋友！",
                "pinyin_groups": ["声母 b p m f"],
                "pinyin_chars": [
                    {"pinyin": "b", "tone": 1, "emoji": "🎱", "pronunciation": "广播声，b b b", "example_words": ["ba", "bo", "bi"]},
                    {"pinyin": "p", "tone": 1, "emoji": "🎈", "pronunciation": "泼水声，p p p", "example_words": ["pa", "po", "pi"]},
                    {"pinyin": "m", "tone": 1, "emoji": "🧉", "pronunciation": "摸摸头，m m m", "example_words": ["ma", "mo", "mi"]},
                    {"pinyin": "f", "tone": 1, "emoji": "🔥", "pronunciation": "佛祖笑，f f f", "example_words": ["fa", "fo", "fu"]}
                ],
                "games": {},
                "sentences": [{"text": "b p m f", "emoji": "🎱"}]
            },
            {
                "id": "g1_u2_l4",
                "title": "4 d t n l",
                "theme": "🎺 小乐队",
                "unlock_audio": "拼音精灵说：d、t、n、l 四个声母组成了小乐队！",
                "pinyin_groups": ["声母 d t n l"],
                "pinyin_chars": [
                    {"pinyin": "d", "tone": 1, "emoji": "🥁", "pronunciation": "打鼓声，d d d", "example_words": ["da", "de", "di"]},
                    {"pinyin": "t", "tone": 1, "emoji": "🎺", "pronunciation": "吐气声，t t t", "example_words": ["ta", "te", "ti"]},
                    {"pinyin": "n", "tone": 1, "emoji": "📍", "pronunciation": "嗯嗯声，n n n", "example_words": ["na", "ne", "ni"]},
                    {"pinyin": "l", "tone": 1, "emoji": "🎻", "pronunciation": "啦啦啦，l l l", "example_words": ["la", "le", "li"]}
                ],
                "games": {},
                "sentences": [{"text": "d t n l", "emoji": "🎺"}]
            }
        ]),
        
        # 第三单元
        build_unit(3, "第三单元·汉语拼音", UNIT3_LESSONS),
        
        # 第四单元
        build_unit(4, "第四单元·汉语拼音", UNIT4_LESSONS),
        
        # 第五单元
        build_unit(5, "第五单元·阅读", UNIT5_LESSONS),
        
        # 第六单元
        build_unit(6, "第六单元·识字", UNIT6_LESSONS),
        
        # 第七单元
        build_unit(7, "第七单元·阅读", UNIT7_LESSONS),
        
        # 第八单元
        build_unit(8, "第八单元·阅读", UNIT8_LESSONS)
    ]
    
    # 构建完整数据
    full_data = {
        "grade": "一年级上册",
        "total_units": 8,
        "units": units,
        "config": {
            "api_type": "minimax",
            "tts_enabled": True,
            "voice_id": "friendly_kid",
            "theme": "forest_adventure",
            "avatar": "🐰 小兔子"
        }
    }
    
    return full_data


def main():
    print("开始生成一年级上册游戏化内容...")
    
    # 生成完整数据（强制重新生成，不保留旧数据）
    full_data = generate_full_gamified_content()
    
    # 保存到文件
    output_path = '/Users/apple/Documents/AI Project/EduPlay AI/data/教学资料/一年级语文_游戏化版_full.json'
    with open(output_path, 'w', encoding='utf-8') as f:
        json.dump(full_data, f, ensure_ascii=False, indent=2)
    
    print(f"✅ 已生成完整的游戏化内容！")
    print(f"📁 文件位置: {output_path}")
    print(f"📚 8个单元，全部课文游戏化完成！")
    
    # 统计
    total_lessons = sum(len(unit.get("lessons", [])) for unit in full_data["units"])
    print(f"\n📊 统计:")
    print(f"   总单元数: {len(full_data['units'])}")
    print(f"   总课文数: {total_lessons}")


if __name__ == "__main__":
    main()
