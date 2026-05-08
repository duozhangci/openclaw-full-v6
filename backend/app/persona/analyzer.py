"""OpenClaw v6.3 - 人格分析器"""

from app.persona.builder import ZODIAC_TRAITS, ATTACHMENT_RULES


def analyze_compatibility(persona_a: dict, persona_b: dict) -> dict:
    """分析两人兼容性"""
    element_a = persona_a.get("zodiac_element", "air")
    element_b = persona_b.get("zodiac_element", "air")

    # 元素兼容性矩阵
    compatibility_matrix = {
        ("fire", "air"): 0.9, ("air", "fire"): 0.9,
        ("fire", "fire"): 0.7, ("earth", "earth"): 0.8,
        ("water", "water"): 0.8, ("air", "air"): 0.7,
        ("fire", "earth"): 0.4, ("earth", "fire"): 0.4,
        ("water", "fire"): 0.5, ("fire", "water"): 0.5,
        ("earth", "water"): 0.8, ("water", "earth"): 0.8,
        ("air", "water"): 0.6, ("water", "air"): 0.6,
        ("air", "earth"): 0.5, ("earth", "air"): 0.5,
    }

    base_score = compatibility_matrix.get((element_a, element_b), 0.5)

    # 依恋类型兼容性修正
    attach_a = persona_a.get("attachment_style", "secure")
    attach_b = persona_b.get("attachment_style", "secure")

    attach_bonus = {
        ("anxious", "secure"): 0.1,
        ("secure", "anxious"): 0.1,
        ("secure", "secure"): 0.15,
        ("avoidant", "anxious"): -0.15,
        ("anxious", "avoidant"): -0.15,
        ("fearful", "secure"): 0.05,
    }
    bonus = attach_bonus.get((attach_a, attach_b), 0.0) + attach_bonus.get((attach_b, attach_a), 0.0)

    final_score = round(min(max(base_score + bonus, 0.1), 1.0), 2)

    return {
        "compatibility_score": final_score,
        "element_match": f"{element_a} × {element_b}",
        "attachment_match": f"{attach_a} × {attach_b}",
        "advice": _compatibility_advice(final_score),
    }


def _compatibility_advice(score: float) -> str:
    """兼容性建议"""
    if score >= 0.8:
        return "天生一对，好好珍惜"
    elif score >= 0.6:
        return "互补潜力大，需要磨合"
    elif score >= 0.4:
        return "需要更多理解和耐心"
    else:
        return "挑战较大，但并非不可能"


def predict_behavior(persona: dict, situation: str) -> dict:
    """预测行为倾向"""
    behavior = persona.get("behavior_profile", {})
    reactivity = behavior.get("emotional_reactivity", 0.5)
    impulsivity = behavior.get("impulsivity", 0.5)

    situation_lower = situation.lower()

    # 基于人格预测行为
    if any(w in situation_lower for w in ["吵架", "冲突", "生气"]):
        return {
            "likely_action": "confront" if reactivity > 0.7 else "withdraw" if reactivity < 0.3 else "process",
            "intensity": round(reactivity * impulsivity, 2),
            "recovery_time_hours": round(24 * (1 - reactivity + 0.5), 1),
        }
    elif any(w in situation_lower for w in ["冷淡", "不回", "消失"]):
        return {
            "likely_action": "chase" if behavior.get("communication_tendency") == "high" else "wait",
            "intensity": round(reactivity, 2),
            "recovery_time_hours": round(48 * reactivity, 1),
        }
    else:
        return {
            "likely_action": "engage",
            "intensity": 0.5,
            "recovery_time_hours": 12,
        }