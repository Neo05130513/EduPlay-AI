/**
 * EduPlay AI - 游戏引擎
 * 根据课文类型自动加载对应的游戏
 */

const GameEngine = {
    // 游戏类型定义
    GAME_TYPES: {
        // 识字课 - 学习单个汉字
        CHAR_LEARN: 'char_learn',
        // 拼音课 - 学习拼音
        PINYIN: 'pinyin',
        // 阅读课 - 学习句子和短文
        READING: 'reading',
        // 词汇课 - 学习词语
        VOCABULARY: 'vocabulary',
        // 复习课 - 综合复习
        REVIEW: 'review'
    },

    // 游戏映射
    GAME_MAPPING: {
        'char_learn': [
            { id: 'char_select', name: '看图认字', desc: '看图片选汉字', file: 'game_char_select.html', icon: '👀' },
            { id: 'card_match', name: '翻牌配对', desc: '字和拼音配对', file: 'game_card_match.html', icon: '🃏' },
            { id: 'fruit_catch', name: '接水果', desc: '接住正确的字', file: 'game_fruit_catch.html', icon: '🍎' }
        ],
        'pinyin': [
            { id: 'fruit_catch', name: '接水果', desc: '接住正确拼音', file: 'game_fruit_catch.html', icon: '🍎' },
            { id: 'word_order', name: '词语排列', desc: '拼音排序练习', file: 'game_word_order.html', icon: '📝' }
        ],
        'reading': [
            { id: 'read_aloud', name: '跟读达人', desc: '跟读练习口语', file: 'game_read_aloud.html', icon: '🎙️' },
            { id: 'card_match', name: '翻牌配对', desc: '句型和图片配对', file: 'game_card_match.html', icon: '🃏' }
        ],
        'vocabulary': [
            { id: 'fruit_catch', name: '接水果', desc: '接住正确词语', file: 'game_fruit_catch.html', icon: '🍎' },
            { id: 'word_order', name: '词语排列', desc: '排列词语顺序', file: 'game_word_order.html', icon: '📝' },
            { id: 'card_match', name: '翻牌配对', desc: '词语和意思配对', file: 'game_card_match.html', icon: '🃏' }
        ],
        'review': [
            { id: 'warehouse_sort', name: '仓库整理', desc: '整理物品学习分类', file: 'game_warehouse_sort.html', icon: '📦' },
            { id: 'measure_layout', name: '测量布置', desc: '选合适长度完成布置', file: 'game_measure_layout.html', icon: '📏' },
            { id: 'campus_guide', name: '校园小导游', desc: '按路线把伙伴带到目标点', file: 'game_campus_guide.html', icon: '🧭' },
            { id: 'camp_supply', name: '营地补给', desc: '补齐资源学习够不够与差多少', file: 'game_camp_supply.html', icon: '🎒' },
            { id: 'char_select', name: '看图认字', desc: '综合认字练习', file: 'game_char_select.html', icon: '👀' },
            { id: 'fruit_catch', name: '接水果', desc: '综合接水果', file: 'game_fruit_catch.html', icon: '🍎' },
            { id: 'card_match', name: '翻牌配对', desc: '综合配对练习', file: 'game_card_match.html', icon: '🃏' }
        ]
    },

    /**
     * 根据课文类型获取推荐游戏
     */
    getGamesForLessonType(lessonType) {
        const games = this.GAME_MAPPING[lessonType] || this.GAME_MAPPING['review'];
        return games;
    },

    /**
     * 根据游戏ID获取游戏信息
     */
    getGameInfo(gameId) {
        for (const typeGames of Object.values(this.GAME_MAPPING)) {
            const game = typeGames.find(g => g.id === gameId);
            if (game) return game;
        }
        return null;
    },

    /**
     * 启动游戏
     */
    startGame(gameId, callback) {
        const game = this.getGameInfo(gameId);
        if (!game) {
            console.error('游戏不存在:', gameId);
            return;
        }
        
        // 跳转到游戏页面
        window.location.href = game.file;
    },

    /**
     * 获取课文类型
     */
    detectLessonType(lesson) {
        // 根据课文内容自动判断类型
        if (lesson.text && lesson.sentences && lesson.sentences.length > 0) {
            return this.GAME_TYPES.READING;
        }
        if (lesson.chars && lesson.chars.length > 0 && !lesson.text) {
            return this.GAME_TYPES.CHAR_LEARN;
        }
        if (lesson.words && lesson.words.length > 0) {
            return this.GAME_TYPES.VOCABULARY;
        }
        if (lesson.pinyin && lesson.pinyin.length > 0) {
            return this.GAME_TYPES.PINYIN;
        }
        return this.GAME_TYPES.REVIEW;
    },

    /**
     * 生成游戏选择界面HTML
     */
    renderGameSelector(lessonType, containerId) {
        const games = this.getGamesForLessonType(lessonType);
        const container = document.getElementById(containerId);
        
        if (!container) return;
        
        let html = '<div class="game-grid">';
        
        games.forEach((game, index) => {
            const tag = index === 0 ? '<span class="tag tag-recommended">推荐</span>' : '';
            html += `
                <div class="game-card" onclick="GameEngine.startGame('${game.id}')">
                    <div class="icon">${game.icon}</div>
                    <div class="name">${game.name}</div>
                    <div class="desc">${game.desc}</div>
                    ${tag}
                </div>
            `;
        });
        
        html += '</div>';
        container.innerHTML = html;
    },

    /**
     * 加载课程数据并启动游戏
     */
    loadAndPlay(lessonData, gameId) {
        // 将课程数据保存到sessionStorage
        sessionStorage.setItem('currentLesson', JSON.stringify(lessonData));
        this.startGame(gameId);
    }
};

// 导出到全局
window.GameEngine = GameEngine;
