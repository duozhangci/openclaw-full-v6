"""OpenClaw v6.3 - 消息生成"""

TEMPLATES = {
    "casual_check_in": [
        "嘿，最近怎么样？",
        "突然想到你，来看看～",
        "今天有什么有趣的事吗？",
        "好久没聊了，最近还好吗？",
    ],
    "light_share": [
        "看到一个好笑的东西，想到了你 😄",
        "今天天气不错，适合出去走走",
        "分享一首最近单曲循环的歌 🎵",
    ],
    "caring_question": [
        "忙完了吗？别忘了休息",
        "最近压力大吗？要不要聊聊",
        "今天有好好吃饭吗？",
    ],
    "recovery_probe": [
        "好久不见，最近还好吗？",
        "不知道你还记不记得我 😅",
        "嗯...就是想问一下你好不好",
    ],
    "soft_touch": [
        "看到一个好玩的东西",
        "想起你之前说过的那个",
        "只是路过打个招呼",
    ],
}


def generate_message(data: dict, emotion: dict, timing: dict, policy_result: dict, persona: dict) -> str:
    """生成低压消息"""
    emotion_primary = emotion.get("primary", "neutral")
    timing_phase = timing.get("phase", "stable")

    category = _select_category(emotion_primary, timing_phase)
    import random
    templates = TEMPLATES.get(category, TEMPLATES["casual_check_in"])
    return random.choice(templates)


def _select_category(emotion, timing_phase):
    if timing_phase == "recovery": return "recovery_probe"
    if emotion in ("negative", "volatile"): return "caring_question"
    if timing_phase in ("cooling", "frozen"): return "soft_touch"
    if emotion == "positive": return "light_share"
    return "casual_check_in"