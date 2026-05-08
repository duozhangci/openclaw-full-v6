"""OpenClaw v6.3 - 时机引擎"""

TIMING_PHASES = {
    "active_engage": {"window_score": 0.9, "label": "主动接触期"},
    "stable":        {"window_score": 0.7, "label": "稳定期"},
    "cooling":        {"window_score": 0.4, "label": "降温期"},
    "recovery":       {"window_score": 0.6, "label": "回暖期"},
    "frozen":         {"window_score": 0.1, "label": "冰封期"},
}


def timing(data: dict, memory: dict, persona: dict) -> dict:
    """时机分析"""
    context = (data.get("message", "") + " " + (data.get("context", "") or "")).lower()

    # 从上下文推断时机
    phase = _infer_phase(context, memory, persona)
    phase_info = TIMING_PHASES.get(phase, TIMING_PHASES["stable"])

    # 交互频率修正
    interaction_count = memory.get("interaction_count_7d", 5)
    freq_modifier = _frequency_modifier(interaction_count)

    # 冷却时间
    hours_since = memory.get("hours_since_last_interaction", 24)
    cooldown = max(0, _cooldown_hours(phase) - hours_since)

    # 人格修正
    patience = persona.get("decision_bias", {}).get("patience_level", 0.5)
    if patience < 0.3 and cooldown > 12:
        cooldown = max(0, cooldown * 0.7)  # 低耐心缩短等待

    window_score = round(phase_info["window_score"] + freq_modifier, 2)
    window_score = max(0.0, min(window_score, 1.0))

    return {
        "phase": phase,
        "phase_label": phase_info["label"],
        "window_score": window_score,
        "frequency_modifier": round(freq_modifier, 2),
        "cooldown_remaining_hours": round(cooldown, 1),
        "recommendation": _phase_recommendation(phase),
    }


def _infer_phase(context: str, memory: dict, persona: dict) -> str:
    """从上下文推断时机阶段"""
    if any(w in context for w in ["好想", "想你", "什么时候见", "好久没"]):
        return "recovery"
    if any(w in context for w in ["冷淡", "不回", "消失", "冷战"]):
        return "cooling"
    if any(w in context for w in ["开心", "一起", "哈哈", "😊"]):
        return "active_engage"
    if any(w in context for w in ["算了", "无所谓", "不要联系"]):
        return "frozen"

    # 记忆修正
    hours = memory.get("hours_since_last_interaction", 24)
    if hours > 72:
        return "frozen"
    if hours > 24:
        return "cooling"
    return "stable"


def _frequency_modifier(count: int) -> float:
    if count > 20: return -0.3
    if count > 10: return 0.0
    if count > 3:  return 0.2
    return 0.5


def _cooldown_hours(phase: str) -> float:
    return {"active_engage": 1, "stable": 4, "cooling": 24, "recovery": 48, "frozen": 168}.get(phase, 12)


def _phase_recommendation(phase: str) -> str:
    return {
        "active_engage": "现在是好时机，可以主动联系",
        "stable": "时机平稳，保持正常节奏",
        "cooling": "对方需要空间，建议等待",
        "recovery": "关系回暖，轻轻试探",
        "frozen": "关系冰封，不建议行动",
    }.get(phase, "保持观察")