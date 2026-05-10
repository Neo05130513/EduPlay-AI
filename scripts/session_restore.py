#!/usr/bin/env python3
"""
会话恢复脚本 - 在开始新对话前运行
自动读取项目状态和上次聊天记录
"""

import json
from pathlib import Path
from datetime import datetime

PROJECT_MEMORY_DIR = Path(__file__).parent.parent / "docs" / "project_memory"
CHAT_HISTORY_DIR = PROJECT_MEMORY_DIR / "chat_history"


def load_project_state():
    """加载项目状态文件"""
    print("=" * 60)
    print("📚 项目状态")
    print("=" * 60)

    state_file = PROJECT_MEMORY_DIR / "01_项目总状态.md"
    if state_file.exists():
        with open(state_file, "r", encoding="utf-8") as f:
            content = f.read()
            # 只打印前80行作为摘要
            lines = content.split("\n")[:80]
            print("\n".join(lines))
            print(f"\n... (完整内容见 {state_file})")
    else:
        print("❌ 未找到项目状态文件")

    print()


def load_progress():
    """加载当前进度"""
    print("=" * 60)
    print("📍 当前处理进度")
    print("=" * 60)

    progress_file = PROJECT_MEMORY_DIR / "03_当前处理进度.md"
    if progress_file.exists():
        with open(progress_file, "r", encoding="utf-8") as f:
            content = f.read()
            lines = content.split("\n")
            for line in lines[:50]:
                print(line)
    else:
        print("❌ 未找到进度文件")

    print()


def load_latest_chat():
    """加载最近的聊天记录"""
    print("=" * 60)
    print("💬 最近聊天记录")
    print("=" * 60)

    files = sorted(CHAT_HISTORY_DIR.glob("chat_*.json"), reverse=True)

    if not files:
        print("📭 暂无聊天记录")
        print()
        return

    latest = files[0]
    with open(latest, "r", encoding="utf-8") as f:
        data = json.load(f)

    dt = datetime.fromisoformat(data["timestamp"]).strftime("%Y-%m-%d %H:%M")
    print(f"📅 {dt}")
    if data.get("description"):
        print(f"📝 {data['description']}")
    print()

    if data.get("user_content"):
        print("👤 用户:")
        print(data["user_content"][:1000])
        print()

    if data.get("assistant_content"):
        print("🤖 AI 助手:")
        print(data["assistant_content"][:1500])
        print()

    print(f"(完整记录见: {latest.name})")
    print()


def main():
    print("\n" + "=" * 60)
    print("🎓 EduPlay AI - 会话恢复")
    print("=" * 60 + "\n")

    load_project_state()
    load_progress()
    load_latest_chat()

    print("=" * 60)
    print("✅ 以上是项目当前状态和上次工作进度")
    print("=" * 60)
    print()


if __name__ == "__main__":
    main()
