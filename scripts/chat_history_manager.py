#!/usr/bin/env python3
"""
聊天记录管理脚本
用于保存和恢复 AI 助手的对话历史

使用方法：
  python3 scripts/chat_history_manager.py save <文件描述>   # 保存当前聊天记录
  python3 scripts/chat_history_manager.py load              # 列出所有聊天记录
  python3 scripts/chat_history_manager.py load <文件名>     # 读取指定聊天记录
  python3 scripts/chat_history_manager.py list              # 列出所有聊天记录
"""

import os
import json
import sys
from datetime import datetime
from pathlib import Path

CHAT_HISTORY_DIR = Path(__file__).parent.parent / "docs" / "project_memory" / "chat_history"
CONTEXT_USAGE_THRESHOLD = 0.75  # 上下文使用率达到75%时提示保存


def ensure_dir():
    """确保目录存在"""
    CHAT_HISTORY_DIR.mkdir(parents=True, exist_ok=True)


def save_chat_history(description: str = "", user_content: str = "", assistant_content: str = ""):
    """
    保存聊天记录
    
    参数:
        description: 对话内容的简要描述
        user_content: 用户消息（从上下文提取的关键内容）
        assistant_content: AI回复（从上下文提取的关键内容）
    """
    ensure_dir()
    
    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    filename = f"chat_{timestamp}.json"
    filepath = CHAT_HISTORY_DIR / filename
    
    data = {
        "timestamp": datetime.now().isoformat(),
        "description": description,
        "user_content": user_content,
        "assistant_content": assistant_content
    }
    
    with open(filepath, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
    
    print(f"✅ 聊天记录已保存: {filename}")
    return filename


def list_chat_histories():
    """列出所有聊天记录"""
    ensure_dir()
    
    files = sorted(CHAT_HISTORY_DIR.glob("chat_*.json"), reverse=True)
    
    if not files:
        print("📭 暂无聊天记录")
        return []
    
    print(f"\n📚 聊天记录列表 (共 {len(files)} 条):\n")
    for f in files:
        with open(f, "r", encoding="utf-8") as fp:
            data = json.load(fp)
            dt = datetime.fromisoformat(data["timestamp"]).strftime("%Y-%m-%d %H:%M")
            desc = data.get("description", "")[:50]
            print(f"  {f.name} | {dt} | {desc}")
    print()
    return files


def load_chat_history(filename=None):
    """
    读取聊天记录
    
    参数:
        filename: 文件名，如果为None则读取最新的
    """
    ensure_dir()
    
    if filename is None:
        files = sorted(CHAT_HISTORY_DIR.glob("chat_*.json"), reverse=True)
        if files:
            filename = files[0].name
        else:
            print("📭 暂无聊天记录")
            return None
    
    filepath = CHAT_HISTORY_DIR / filename
    if not filepath.exists():
        print(f"❌ 文件不存在: {filename}")
        return None
    
    with open(filepath, "r", encoding="utf-8") as f:
        data = json.load(f)
    
    print(f"\n{'='*60}")
    print(f"📅 {data['timestamp']}")
    if data.get("description"):
        print(f"📝 {data['description']}")
    print(f"{'='*60}\n")
    
    if data.get("user_content"):
        print("👤 用户:\n")
        print(data["user_content"])
        print()
    
    if data.get("assistant_content"):
        print("🤖 AI:\n")
        print(data["assistant_content"])
        print()
    
    return data


def generate_context_summary():
    """
    生成当前上下文的摘要，用于保存到聊天记录
    这个函数需要手动调用，传入当前对话的关键内容
    """
    return {
        "project_state": "需要从 01_项目总状态.md 等文件读取",
        "last_work": "需要手动描述",
        "next_steps": "需要手动描述"
    }


if __name__ == "__main__":
    if len(sys.argv) < 2:
        print(__doc__)
        sys.exit(1)
    
    command = sys.argv[1].lower()
    
    if command == "save":
        description = sys.argv[2] if len(sys.argv) > 2 else ""
        # 尝试从标准输入读取内容
        user_content = ""
        assistant_content = ""
        
        # 如果有第三个参数，尝试读取文件
        if len(sys.argv) > 3:
            try:
                with open(sys.argv[3], "r", encoding="utf-8") as f:
                    content = f.read()
                    # 简单判断是用户还是AI内容
                    if "user" in sys.argv[3].lower():
                        user_content = content
                    else:
                        assistant_content = content
            except:
                pass
        
        save_chat_history(description, user_content, assistant_content)
    
    elif command == "load":
        filename = sys.argv[2] if len(sys.argv) > 2 else None
        load_chat_history(filename)
    
    elif command == "list":
        list_chat_histories()
    
    else:
        print(f"未知命令: {command}")
        print(__doc__)
        sys.exit(1)
