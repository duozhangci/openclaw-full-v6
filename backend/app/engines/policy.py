"""OpenClaw v6.3 - 策略引擎"""

from app.persona.bias_engine import apply_bias

# 核心决策逻辑
def decision(risk: dict, timing: dict) -> str:
    """核心决策规则"""
    risk_level = risk.get("level", "medium")
    window_score = timing.get("window_score", 0.5)

    if risk_level in ("high", "critical"):
        return "WAIT"

    if window_score < 0.4:
        return "WAIT"

    return "SOFT_TOUCH"


# 策略矩阵
POLICY_MATRIX = {
    # (风险, 时机) → 行动
    ("low", "active_engage"): "MESSAGE",
    ("low", "stable"): "MESSAGE",
    ("low", "cooling"): "SOFT_TOUCH",
    ("low", "recovery"): "MESSAGE",
    ("low", "frozen"): "WAIT",
    ("medium", "active_engage"): "SOFT_TOUCH",
    ("medium", "stable"): "WAIT",
    ("medium", "cooling"): "WAIT",
    ("medium", "recovery"): "SOFT_TOUCH",
    ("medium", "frozen"): "BACK_OFF",
    ("high", "active_engage"): "WAIT",
    ("high", "stable"): "BACK_OFF",
    ("high", "cooling"): "BACK_OFF",
    ("high", "recovery"): "WAIT",
    ("high", "frozen"): "BACK_OFF",
    ("critical", "*"): "WAIT",
}


def policy(risk: dict, timing: dict, rtc: dict, persona: dict) -> dict:
    """策略选择"""
    risk_level = risk.get("level", "medium")
    timing_phase = timing.get("phase", "stable")

    # 查矩阵
    action = POLICY_MATRIX.get((risk_level, timing_phase))
    if action is None:
        action = POLICY_MATRIX.get((risk_level, "*"), "WAIT")

    # 亲密度修正
    intimacy = rtc.get("intimacy_score", 0.5)
    if intimacy > 0.7 and action == "WAIT" and risk_level == "low":
        action = "SOFT_TOUCH"
    if intimacy < 0.3 and action in ("MESSAGE", "SOFT_TOUCH") and risk_level != "low":
        action = "WAIT"

    result = {
        "action": action,
        "reason": _action_reason(action, risk_level, timing_phase),
        "confidence": round((risk.get("confidence", 0.5) + timing.get("window_score", 0.5)) / 2, 2),
        "cooldown_hours": timing.get("cooldown_remaining_hours", 0),
    }

    # 人格偏置修正
    if persona:
        result = apply_bias(result, persona)

    return result


def _action_reason(action, risk, timing):
    reasons = {
        "MESSAGE": "风险低时机好，可以主动联系",
        "SOFT_TOUCH": "轻轻试探，低压力接触",
        "WAIT": "时机不成熟，建议等待",
        "BACK_OFF": "风险较高，主动退让给对方空间",
        "DIRECT_CALL": "低风险+回暖期，适合直接联系",
    }
    return reasons.get(action, f"基于{risk}风险和{timing}时机的建议")