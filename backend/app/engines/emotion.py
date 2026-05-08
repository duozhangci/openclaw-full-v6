"""OpenClaw v6.3 - 情绪引擎"""

from app.engines.classifier import RELATIONSHIP_TYPES

EMOTION_KEYWORDS = {
    "positive":   ["开心", "高兴", "谢谢", "喜欢", "爱你", "棒", "好的", "😊", "❤️"],
    "negative":   ["生气", "烦", "讨厌", "滚", "不想", "分手", "别烦我", "算了"],
    "volatile":   ["为什么", "到底", "你总是", "每次都", "又来了", "能不能"],
    "withdrawn":  ["嗯", "哦", "随便", "无所谓", "不想说", "没事"],
    "longing":    ["想你", "好想", "什么时候见", "多久没见", "怀念"],
}


def emotion(data: dict, memory: dict, persona: dict) -> dict:
    """情绪分析"""
    context = (data.get("message", "") + " " + (data.get("context", "") or "")).lower()

    # 关键词匹配
    scores = {}
    for tone, keywords in EMOTION_KEYWORDS.items():
        scores[tone] = sum(1 for kw in keywords if kw in context)

    # 取最高分
    if max(scores.values(), default=0) > 0:
        primary = max(scores, key=scores.get)
        confidence = scores[primary] / max(sum(scores.values()), 1)
    else:
        primary = "neutral"
        confidence = 0.5

    # 记忆修正
    emotion_trend = memory.get("emotion_trend", "neutral")
    if emotion_trend != "neutral" and confidence < 0.6:
        primary = emotion_trend
        confidence = 0.55

    # 人格修正
    reactivity = persona.get("behavior_profile", {}).get("emotional_reactivity", 0.5)
    intensity = _calculate_intensity(scores, reactivity)

    return {
        "primary": primary,
        "confidence": round(confidence, 2),
        "intensity": round(intensity, 2),
        "scores": scores,
        "trend": emotion_trend,
    }


def _calculate_intensity(scores: dict, reactivity: float) -> float:
    """计算情绪强度"""
    total = sum(scores.values())
    if total == 0:
        return round(0.3 * reactivity, 2)
    max_score = max(scores.values())
    return round(min(max_score / max(total, 2) * reactivity, 1.0), 2)