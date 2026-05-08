"""OpenClaw v6.3 - 关系分类器"""

RELATIONSHIP_TYPES = {
    "partner":       {"intimacy": 0.9, "conflict_tolerance": 0.3, "keywords": ["恋爱", "恋人", "男朋友", "女朋友", "老公", "老婆"]},
    "family":        {"intimacy": 0.8, "conflict_tolerance": 0.7, "keywords": ["妈妈", "爸爸", "家人", "亲戚"]},
    "close_friend":  {"intimacy": 0.7, "conflict_tolerance": 0.5, "keywords": ["闺蜜", "兄弟", "好朋友"]},
    "colleague":     {"intimacy": 0.3, "conflict_tolerance": 0.4, "keywords": ["同事", "领导", "老板"]},
    "acquaintance":  {"intimacy": 0.2, "conflict_tolerance": 0.6, "keywords": ["认识", "不太熟"]},
    "professional":  {"intimacy": 0.1, "conflict_tolerance": 0.8, "keywords": ["医生", "律师", "老师"]},
    "stranger":      {"intimacy": 0.05, "conflict_tolerance": 0.9, "keywords": []},
}


def classify(data: dict, memory: dict, persona: dict) -> dict:
    """分类关系类型"""
    # 1. 记忆优先
    if memory.get("relationship_type"):
        rt = memory["relationship_type"]
        return _build_result(rt, "memory", persona)

    # 2. 上下文关键词推断
    context = (data.get("message", "") + " " + (data.get("context", "") or "")).lower()
    best_type = "stranger"
    best_score = 0

    for rt, info in RELATIONSHIP_TYPES.items():
        score = sum(1 for kw in info["keywords"] if kw in context)
        if score > best_score:
            best_score = score
            best_type = rt

    # 3. 人格修正
    attachment = persona.get("attachment_style", "secure")
    if attachment == "anxious" and best_type in ("acquaintance", "stranger"):
        best_type = "close_friend"  # 焦虑型倾向于高估亲密度

    confidence = min(best_score / 3.0, 1.0) if best_score > 0 else 0.3
    return _build_result(best_type, "inferred", persona, confidence)


def _build_result(rt: str, source: str, persona: dict, confidence: float = 0.8) -> dict:
    """构建分类结果"""
    info = RELATIONSHIP_TYPES.get(rt, RELATIONSHIP_TYPES["stranger"])
    attachment = persona.get("attachment_style", "secure")

    # 依恋类型修正亲密度和冲突容忍度
    intimacy = info["intimacy"]
    conflict_tolerance = info["conflict_tolerance"]

    if attachment == "anxious":
        intimacy = min(intimacy + 0.1, 1.0)
        conflict_tolerance = max(conflict_tolerance - 0.1, 0.1)
    elif attachment == "avoidant":
        intimacy = max(intimacy - 0.1, 0.0)
        conflict_tolerance = min(conflict_tolerance + 0.1, 1.0)

    return {
        "type": rt,
        "confidence": round(confidence, 2),
        "source": source,
        "intimacy_score": round(intimacy, 2),
        "conflict_tolerance": round(conflict_tolerance, 2),
    }