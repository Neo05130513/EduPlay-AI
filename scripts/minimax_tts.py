"""
MiniMax API 集成模块
用于EduPlay AI的语音合成（TTS）功能

使用方式：
1. 设置环境变量 MINIMAX_API_KEY
2. 调用 tts_speak(text) 获取语音URL
3. 在HTML中播放音频

示例：
    from minimax_tts import tts_speak, speak_text
    audio_url = tts_speak("今天我们学习'天地人'")
    # 或直接播放
    speak_text("太棒了！")
"""

import os
import json
import base64
import hashlib
import hmac
import time
from urllib.parse import urlencode
from typing import Optional
import urllib.request
import urllib.parse

# MiniMax API 配置
MINIMAX_API_KEY = os.environ.get("MINIMAX_API_KEY")
MINIMAX_API_URL = "https://api.minimax.chat/v1"
MINIMAX_TTS_ENDPOINT = f"{MINIMAX_API_URL}/t2a_pro"

# 默认语音参数（儿童友好）
DEFAULT_VOICE = {
    "voice_id": "male-qn-qingse",  # 清澈男声
    "speed": 0.85,  # 稍慢，便于儿童理解
    "pitch": 1.1,   # 稍高，活泼可爱
    "volume": 1.0,
}

# 预定义的语音类型
VOICE_PRESETS = {
    "friendly": "male-qn-qingse",      # 友好男声
    "cute": "female-qn-qinger",        # 可爱女声
    "story": "male-qn-qingse",         # 讲故事
    "teach": "female-qn-qinger",       # 教学
    "encourage": "male-qn-qingse",     # 鼓励
    "correct": "male-qn-qingse",       # 正确反馈
    "wrong": "male-qn-qingse",         # 错误提示
}


def get_signature(secret_key: str, salt: str, cur_time: int) -> str:
    """生成MiniMax API签名"""
    sign_str = f"{secret_key}{salt}{cur_time}"
    return hashlib.sha256(sign_str.encode()).hexdigest()


def tts_speak(text: str, voice_id: Optional[str] = None, preset: Optional[str] = None) -> dict:
    """
    调用MiniMax TTS API生成语音
    
    Args:
        text: 要转换的文本
        voice_id: 语音ID（可选）
        preset: 预设类型（friendly/cute/story/teach/encourage/correct/wrong）
    
    Returns:
        dict: {
            "success": bool,
            "audio_url": str or None,  # 临时音频URL
            "local_path": str or None,    # 本地保存路径
            "error": str or None
        }
    """
    if not MINIMAX_API_KEY:
        return {
            "success": False,
            "audio_url": None,
            "local_path": None,
            "error": "API密钥未设置，请设置环境变量 MINIMAX_API_KEY"
        }
    
    # 选择语音
    if preset and preset in VOICE_PRESETS:
        voice_id = VOICE_PRESETS[preset]
    elif not voice_id:
        voice_id = DEFAULT_VOICE["voice_id"]
    
    # 构建请求 - 使用 t2a_pro 端点
    url = MINIMAX_TTS_ENDPOINT
    
    headers = {
        "Content-Type": "application/json",
        "Authorization": f"Bearer {MINIMAX_API_KEY}"
    }
    
    data = {
        "model": "speech-01",
        "text": text,
        "voice_id": voice_id,
        "voice_setting": {
            "speed": 1.0,
            "pitch": 1.0,
            "volume": 1.0
        },
        "audio_setting": {
            "sample_rate": 32000,
            "format": "mp3"
        }
    }
    
    try:
        req = urllib.request.Request(
            url,
            data=json.dumps(data).encode("utf-8"),
            headers=headers,
            method="POST"
        )
        
        with urllib.request.urlopen(req, timeout=30) as response:
            result = json.loads(response.read().decode("utf-8"))
            
            # 检查余额错误
            base_resp = result.get("base_resp", {})
            if base_resp.get("status_code") == 1008:
                return {
                    "success": False,
                    "audio_url": None,
                    "local_path": None,
                    "error": "账户余额不足，请充值"
                }
            
            audio_file = result.get("audio_file", "")
            if audio_file:
                return {
                    "success": True,
                    "audio_url": audio_file,
                    "local_path": None,
                    "error": None
                }
            else:
                return {
                    "success": False,
                    "audio_url": None,
                    "local_path": None,
                    "error": f"API错误: {base_resp.get('status_msg', '未知错误')}"
                }
                
    except Exception as e:
        return {
            "success": False,
            "audio_url": None,
            "local_path": None,
            "error": str(e)
        }


def speak_text(text: str, preset: str = "friendly") -> str:
    """
    生成语音并返回HTML音频标签
    
    Args:
        text: 要说的文本
        preset: 预设类型
    
    Returns:
        str: HTML音频标签字符串
    """
    result = tts_speak(text, preset=preset)
    
    if result["success"] and result["audio_url"]:
        return f'<audio src="{result["audio_url"]}" autoplay></audio>'
    else:
        # 如果API不可用，返回空字符串
        print(f"TTS Error: {result['error']}")
        return ""


def generate_audio_batch(texts: list, preset: str = "friendly") -> list:
    """
    批量生成语音
    
    Args:
        texts: 文本列表
        preset: 预设类型
    
    Returns:
        list: 结果列表，每个元素包含 {text, audio_url, success}
    """
    results = []
    for text in texts:
        result = tts_speak(text, preset=preset)
        results.append({
            "text": text,
            "audio_url": result.get("audio_url"),
            "success": result["success"]
        })
        # 避免请求过快
        time.sleep(0.3)
    
    return results


# ==================== 预定义语音内容 ====================

# 欢迎语
WELCOME_AUDIO = "欢迎来到EduPlay AI！今天我们要一起学习好多好多有趣的知识！"

# 正确反馈
CORRECT_FEEDBACKS = [
    "太棒了！🎉 你真是个小天才！",
    "正确！🎉 你太厉害了！",
    "太聪明了！🌟 一学就会！",
    "哇！你好棒！🎊 继续加油！",
    "正确！💯 你真是个小学霸！"
]

# 错误引导
WRONG_FEEDBACKS = [
    "没关系！💪 再想一想！",
    "别灰心！🌈 再试一次！",
    "慢慢来！🐢 你可以的！",
    "再想想！🤔 答案就在眼前！",
    "加油！🚀 你一定能答对！"
]

# 关卡完成
LEVEL_COMPLETE = [
    "恭喜你！🎊 这一关通过了！",
    "太厉害了！🏆 你真棒！",
    "完美！✨ 继续下一关！"
]

# 课程完成
LESSON_COMPLETE = [
    "太棒了！🎉 你完成了这节课！",
    "哇！你真厉害！🌟 学完啦！",
    "恭喜你！🎊 知识又增长了！"
]


def get_random_feedback(is_correct: bool) -> str:
    """获取随机反馈"""
    import random
    if is_correct:
        return random.choice(CORRECT_FEEDBACKS)
    else:
        return random.choice(WRONG_FEEDBACKS)


def generate_lesson_audio(lesson_data: dict) -> dict:
    """
    为一节课生成所有需要的语音
    
    Args:
        lesson_data: 课程数据字典
    
    Returns:
        dict: 包含所有语音URL的字典
    """
    audio_urls = {}
    
    # 1. 解锁语音（欢迎语）
    unlock_text = lesson_data.get("unlock_audio", "")
    if unlock_text:
        result = tts_speak(unlock_text, preset="teach")
        audio_urls["unlock"] = result.get("audio_url")
    
    # 2. 学习目标
    knowledge = lesson_data.get("knowledge", [])
    for i, k in enumerate(knowledge):
        result = tts_speak(f"学习目标{i+1}：{k}", preset="teach")
        audio_urls[f"goal_{i}"] = result.get("audio_url")
    
    # 3. 生成题目语音
    games = lesson_data.get("games", {})
    for level_name, level_data in games.items():
        questions = level_data.get("questions", [])
        for i, q in enumerate(questions):
            # 问题
            q_audio = tts_speak(q.get("audio", q.get("q", "")), preset="teach")
            audio_urls[f"{level_name}_q_{i}"] = q_audio.get("audio_url")
            
            # 正确反馈
            good_audio = tts_speak(q.get("feedback_good", "太棒了！"), preset="correct")
            audio_urls[f"{level_name}_good_{i}"] = good_audio.get("audio_url")
            
            # 错误反馈
            bad_audio = tts_speak(q.get("feedback_bad", "再想想！"), preset="encourage")
            audio_urls[f"{level_name}_bad_{i}"] = bad_audio.get("audio_url")
    
    return audio_urls


# ==================== 备用方案 ====================

def get_web_speech_synthesis_js() -> str:
    """
    返回使用Web Speech API的JavaScript代码
    作为没有API密钥时的备用方案
    """
    return """
    // Web Speech API 语音合成（备用方案）
    const synth = window.speechSynthesis;
    const voices = [];
    
    function loadVoices() {
        voices.length = 0;
        const allVoices = synth.getVoices();
        // 优先选择中文语音
        allVoices.forEach(v => {
            if (v.lang.includes('zh')) {
                voices.push(v);
            }
        });
        if (voices.length === 0) {
            voices.push(...allVoices);
        }
    }
    
    loadVoices();
    if (speechSynthesis.onvoiceschanged !== undefined) {
        speechSynthesis.onvoiceschanged = loadVoices;
    }
    
    function speak(text, lang = 'zh-CN') {
        return new Promise((resolve, reject) => {
            if (!synth) {
                reject(new Error('Speech synthesis not supported'));
                return;
            }
            
            const utterance = new SpeechSynthesisUtterance(text);
            utterance.lang = lang;
            utterance.rate = 0.85;
            utterance.pitch = 1.1;
            
            // 选择语音
            const chineseVoice = voices.find(v => v.lang.includes('zh'));
            if (chineseVoice) {
                utterance.voice = chineseVoice;
            }
            
            utterance.onend = () => resolve();
            utterance.onerror = (e) => reject(e);
            
            synth.speak(utterance);
        });
    }
    
    // 预定义音效
    const sounds = {
        correct: '🎉',
        wrong: '💪',
        levelUp: '⭐',
        complete: '🎊'
    };
    
    // 显示文字+语音的函数
    async function showAndSpeak(text, showElement) {
        if (showElement) {
            showElement.textContent = text;
        }
        try {
            await speak(text);
        } catch (e) {
            console.log('TTS not available, showing text only');
        }
    }
    """


if __name__ == "__main__":
    # 测试代码
    print("=" * 50)
    print("MiniMax TTS API 测试")
    print("=" * 50)
    
    if not MINIMAX_API_KEY:
        print("⚠️ 警告：未设置 MINIMAX_API_KEY 环境变量")
        print("请运行：export MINIMAX_API_KEY='your_api_key'")
        print()
        print("使用Web Speech API作为备用方案...")
        print(get_web_speech_synthesis_js()[:200] + "...")
    else:
        print("✅ API密钥已设置")
        print()
        
        # 测试语音合成
        test_text = "欢迎来到EduPlay AI！今天我们学习'天地人'！"
        print(f"测试文本: {test_text}")
        print()
        
        result = tts_speak(test_text, preset="teach")
        if result["success"]:
            print(f"✅ 语音生成成功!")
            print(f"音频URL: {result['audio_url']}")
        else:
            print(f"❌ 语音生成失败: {result['error']}")
