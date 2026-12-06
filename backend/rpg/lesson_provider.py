"""The same Flash deployment writes lessons and reviews their questions."""
import os

from matching_agent.llm import DeepSeekClient


def lesson_enabled() -> bool:
    return bool(os.getenv("DEEPSEEK_API_KEY") or os.getenv("DASHSCOPE_API_KEY")) and os.getenv("EDUGAME_MODE", "live").strip().lower() == "live"


def lesson_client():
    if lesson_enabled():
        return DeepSeekClient()
    return None
