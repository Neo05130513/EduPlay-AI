/**
 * EduPlay AI - 课程数据加载器
 * 根据课文内容生成游戏所需的数据
 */

const LessonDataLoader = {
    // 缓存课程数据
    cache: {},
    
    // 加载课程数据
    async loadLessonData(grade, bookType = '语文') {
        const cacheKey = `${grade}_${bookType}`;
        
        if (this.cache[cacheKey]) {
            return this.cache[cacheKey];
        }
        
        // 尝试从sessionStorage加载
        const sessionData = sessionStorage.getItem('currentLesson');
        if (sessionData) {
            try {
                return JSON.parse(sessionData);
            } catch (e) {
                console.error('Failed to parse session data:', e);
            }
        }
        
        return null;
    },
    
    // 获取识字课的数据（用于看图认字、翻牌配对等）
    getCharLearnData(lesson) {
        if (!lesson || !lesson.chars) return [];
        
        return lesson.chars.map(char => ({
            char: char.char,
            pinyin: char.pinyin,
            emoji: char.emoji || this.getEmojiForChar(char.char),
            meaning: char.meaning,
            words: char.words || []
        }));
    },
    
    // 获取词汇课的数据（用于接水果、词语排列等）
    getVocabularyData(lesson) {
        const words = [];
        
        if (lesson.chars) {
            lesson.chars.forEach(char => {
                if (char.words) {
                    char.words.forEach(word => {
                        words.push({
                            word: word,
                            char: char.char,
                            pinyin: char.pinyin
                        });
                    });
                }
            });
        }
        
        // 去重
        const unique = [];
        const seen = new Set();
        words.forEach(w => {
            if (!seen.has(w.word)) {
                seen.add(w.word);
                unique.push(w);
            }
        });
        
        return unique;
    },
    
    // 获取阅读课的数据（用于跟读达人）
    getReadingData(lesson) {
        if (!lesson || !lesson.sentences) return [];
        
        return lesson.sentences.map(s => ({
            text: s.text,
            emoji: s.emoji || '📖'
        }));
    },
    
    // 根据课程类型获取游戏数据
    getGameData(lesson, gameType) {
        switch (gameType) {
            case 'char_select':
            case 'card_match':
                return this.getCharLearnData(lesson);
            
            case 'fruit_catch':
            case 'word_order':
                return this.getVocabularyData(lesson);
            
            case 'read_aloud':
                return this.getReadingData(lesson);
            
            default:
                return this.getCharLearnData(lesson);
        }
    },
    
    // 为汉字获取默认emoji
    getEmojiForChar(char) {
        const emojiMap = {
            '天': '☁️', '地': '🌍', '人': '👤', '日': '☀️', '月': '🌙',
            '水': '💧', '火': '🔥', '山': '⛰️', '口': '👄', '目': '👁️',
            '耳': '👂', '手': '✋', '足': '🦶', '心': '❤️', '大': '🙌',
            '小': '🐜', '上': '⬆️', '下': '⬇️', '白': '⚪', '云': '☁️',
            '雨': '🌧️', '风': '💨', '田': '🌾', '石': '🪨', '土': '🏔️',
            '木': '🌳', '草': '🌱', '花': '🌸', '虫': '🐛', '鱼': '🐟',
            '鸟': '🐦', '好': '👍', '我': '👈', '你': '👉', '他': '👆',
            '妈': '👩', '爸': '👨', '子': '👶', '女': '👧', '学': '📚',
            '校': '🏫', '生': '🎓', '书': '📖', '本': '📒', '笔': '✏️',
            '字': '🔤', '数': '🔢', '音': '🎵', '乐': '🎶', '画': '🎨'
        };
        return emojiMap[char] || '📝';
    },
    
    // 保存课程数据到sessionStorage
    saveLessonToSession(lesson) {
        sessionStorage.setItem('currentLesson', JSON.stringify(lesson));
    },
    
    // 从sessionStorage读取课程数据
    loadLessonFromSession() {
        const data = sessionStorage.getItem('currentLesson');
        if (data) {
            try {
                return JSON.parse(data);
            } catch (e) {
                return null;
            }
        }
        return null;
    }
};

// 一年级上册的静态数据（当无法加载JSON时使用）
const Grade1Data = {
    grade: '一年级上册',
    units: [
        {
            unit: 1,
            name: '第一单元·识字',
            lessons: [
                {
                    id: 'g1_u1',
                    title: '1 天地人',
                    chars: [
                        { char: '天', pinyin: 'tiān', emoji: '☁️', meaning: '天空', words: ['天上', '天气', '蓝天'] },
                        { char: '地', pinyin: 'dì', emoji: '🌍', meaning: '大地', words: ['地上', '土地', '地方'] },
                        { char: '人', pinyin: 'rén', emoji: '👤', meaning: '人类', words: ['人们', '大人', '人生'] },
                        { char: '你', pinyin: 'nǐ', emoji: '👉', meaning: '称呼对方', words: ['你的', '你好', '你们'] },
                        { char: '我', pinyin: 'wǒ', emoji: '👈', meaning: '称呼自己', words: ['我的', '我们'] },
                        { char: '他', pinyin: 'tā', emoji: '👉', meaning: '称呼第三方', words: ['他的', '他们'] }
                    ],
                    sentences: [
                        { text: '我是小学生', emoji: '🎒' },
                        { text: '你是我的好朋友', emoji: '👫' },
                        { text: '他是我的同学', emoji: '👨‍🎓' }
                    ]
                }
            ]
        },
        {
            unit: 2,
            name: '第二单元·拼音',
            lessons: []
        },
        {
            unit: 3,
            name: '第三单元·拼音',
            lessons: []
        },
        {
            unit: 4,
            name: '第四单元·拼音',
            lessons: []
        },
        {
            unit: 5,
            name: '第五单元·课文',
            lessons: [
                {
                    id: 'g1_u5',
                    title: '5 影子',
                    chars: [
                        { char: '影', pinyin: 'yǐng', emoji: '👤', meaning: '影子', words: ['影子', '电影'] },
                        { char: '前', pinyin: 'qián', emoji: '⬆️', meaning: '前面', words: ['前面', '前后', '前边'] },
                        { char: '后', pinyin: 'hòu', emoji: '⬇️', meaning: '后面', words: ['后面', '前后', '后边'] },
                        { char: '左', pinyin: 'zuǒ', emoji: '⬅️', meaning: '左边', words: ['左边', '左右'] },
                        { char: '右', pinyin: 'yòu', emoji: '➡️', meaning: '右边', words: ['右边', '左右'] },
                        { char: '它', pinyin: 'tā', emoji: '🔔', meaning: '称呼动物', words: ['它的', '它们'] }
                    ],
                    sentences: [
                        { text: '影子在前', emoji: '👤' },
                        { text: '影子在后', emoji: '👤' },
                        { text: '影子是我的好朋友', emoji: '👫' }
                    ]
                }
            ]
        },
        {
            unit: 6,
            name: '第六单元·课文',
            lessons: [
                {
                    id: 'g1_u6',
                    title: '7 小青蛙',
                    chars: [
                        { char: '青', pinyin: 'qīng', emoji: '🐸', meaning: '青色', words: ['青蛙', '青草'] },
                        { char: '晴', pinyin: 'qíng', emoji: '☀️', meaning: '晴天', words: ['晴天', '晴朗'] },
                        { char: '情', pinyin: 'qíng', emoji: '❤️', meaning: '感情', words: ['心情', '友情'] },
                        { char: '请', pinyin: 'qǐng', emoji: '🤝', meaning: '请求', words: ['请坐', '请问'] },
                        { char: '生', pinyin: 'shēng', emoji: '🌱', meaning: '出生', words: ['生日', '学生', '生活'] },
                        { char: '气', pinyin: 'qì', emoji: '💨', meaning: '气体', words: ['天气', '生气', '空气'] }
                    ],
                    sentences: [
                        { text: '天气真好', emoji: '☀️' },
                        { text: '小青蛙爱唱歌', emoji: '🐸' }
                    ]
                }
            ]
        },
        {
            unit: 7,
            name: '第七单元·课文',
            lessons: []
        },
        {
            unit: 8,
            name: '第八单元·课文',
            lessons: []
        }
    ]
};

// 导出让全局使用
window.LessonDataLoader = LessonDataLoader;
window.Grade1Data = Grade1Data;
