"""OpenClaw v6.3 - 风险引擎"""

RISK_FACTORS = {
    "recent_conflict": 0.35,
    "ignored_messages": 0.25,
    "withdrawal_signs": 0.20,
    "negative_history": 0.15,
    "urgency_mismatch": 0.05,
}


def risk(data: dict, memory: dict, persona: dict) -> dict:
    """风险评估"""
    context = (data.get("message", "") + " " + (data.get("context", "") or "")).lower()

    scores = {}
    scores["recent_conflict"] = _conflict_score(context, memory)
    scores["ignored_messages"] = _ignored_score(memory)
    scores["withdrawal_signs"] = _withdrawal_score(context)
    scores["negative_history"] = _history_score(memory)
    scores["urgency_mismatch"] = _urgency_mismatch(data, persona)

    total = sum(scores[f] * RISK_FACTORS[f] for f in RISK_FACTORS)
    level = _determine_level(total)

    # 人格修正
    risk_tolerance = persona.get("decision_bias", {}).get("risk_tolerance", 0.5)
    if risk_tolerance < 0.3:
        level = _bump_risk(level)  # 低风险容忍 → 风险升级

    return {
        "level": level,
        "total_score": round(total, 3),
        "factors": scores,
        "mitigations": _mitigations(level, scores),
        "confidence": round(_risk_confidence(scores), 2),
    }


def _conflict_score(context, memory):
    words = ["吵架", "分手", "冲突", "生气", "不理", "冷战"]
    score = sum(1 for w in words if w in context) / len(words)
    return min(score + memory.get("recent_conflicts", 0) * 0.1, 1.0)

def _ignored_score(memory):
    return min(memory.get("ignored_count_3d", 0) / 5.0, 1.0)

def _withdrawal_score(context):
    words = ["不想说", "算了", "无所谓", "嗯", "哦", "别管我"]
    return min(sum(1 for w in words if w in context) / 3.0, 1.0)

def _history_score(memory):
    return min(memory.get("negative_ratio", 0.0), 1.0)

def _urgency_mismatch(data, persona):
    urgency = data.get("urgency") or 0.5
    intimacy = persona.get("decision_bias", {}).get("risk_tolerance", 0.5)
    return min(abs(urgency - intimacy) * urgency, 1.0)

def _determine_level(total):
    if total < 0.2: return "low"
    if total < 0.4: return "medium"
    if total < 0.7: return "high"
    return "critical"

def _bump_risk(level):
    return {"low": "medium", "medium": "high", "high": "critical", "critical": "critical"}[level]

def _mitigations(level, scores):
    m = []
    if scores.get("recent_conflict", 0) > 0.5: m.append("等待冲突冷却")
    if scores.get("ignored_messages", 0) > 0.5: m.append("降低消息频率")
    if scores.get("withdrawal_signs", 0) > 0.5: m.append("避免追问")
    if level == "high": m.append("建议第三方调解")
    return m

def _risk_confidence(scores):
    non_zero = sum(1 for v in scores.values() if v > 0)
    return min(non_zero / 3.0 + 0.3, 1.0)