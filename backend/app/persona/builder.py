"""OpenClaw v6.3 - 人格建模"""

from datetime import datetime


# 12 星座特征映射
ZODIAC_TRAITS = {
    "aries":       {"element": "fire",  "reactivity": 0.9, "impulsivity": 0.9, "patience": 0.2},
    "taurus":      {"element": "earth", "reactivity": 0.3, "impulsivity": 0.2, "patience": 0.9},
    "gemini":      {"element": "air",   "reactivity": 0.7, "impulsivity": 0.6, "patience": 0.4},
    "cancer":      {"element": "water", "reactivity": 0.8, "impulsivity": 0.3, "patience": 0.6},
    "leo":         {"element": "fire",  "reactivity": 0.7, "impulsivity": 0.7, "patience": 0.3},
    "virgo":       {"element": "earth", "reactivity": 0.4, "impulsivity": 0.2, "patience": 0.8},
    "libra":       {"element": "air",   "reactivity": 0.5, "impulsivity": 0.4, "patience": 0.6},
    "scorpio":     {"element": "water", "reactivity": 0.9, "impulsivity": 0.5, "patience": 0.7},
    "sagittarius": {"element": "fire",  "reactivity": 0.6, "impulsivity": 0.8, "patience": 0.3},
    "capricorn":   {"element": "earth", "reactivity": 0.3, "impulsivity": 0.2, "patience": 0.9},
    "aquarius":    {"element": "air",   "reactivity": 0.5, "impulsivity": 0.6, "patience": 0.5},
    "pisces":      {"element": "water", "reactivity": 0.8, "impulsivity": 0.3, "patience": 0.7},
}

# 依恋类型推断规则
ATTACHMENT_RULES = {
    "anxious":    {"message_freq": 0.9, "risk_tolerance": 0.2, "overthinking": 0.9},
    "secure":    {"message_freq": 0.5, "risk_tolerance": 0.7, "overthinking": 0.3},
    "avoidant":  {"message_freq": 0.2, "risk_tolerance": 0.8, "overthinking": 0.5},
    "fearful":   {"message_freq": 0.4, "risk_tolerance": 0.1, "overthinking": 0.9},
}


def build_persona(data: dict) -> dict:
    """
    构建人格画像
    综合星座、生日、行为特征推断依恋类型和决策偏置
    """
    name = data.get("name", "Unknown")
    birth_date = data.get("birth_date", "2000-01-01")

    # 星座推断
    zodiac = infer_zodiac(birth_date)
    zodiac_trait = ZODIAC_TRAITS.get(zodiac, ZODIAC_TRAITS["libra"])

    # 依恋类型推断
    attachment = infer_attachment(data, zodiac_trait)

    # 行为画像
    behavior = build_behavior_profile(data, zodiac_trait, attachment)

    # 决策偏置
    decision_bias = build_decision_bias(behavior, attachment)

    return {
        "name": name,
        "birth_date": birth_date,
        "zodiac": zodiac,
        "zodiac_element": zodiac_trait["element"],
        "attachment_style": attachment,
        "behavior_profile": behavior,
        "decision_bias": decision_bias,
    }


def infer_zodiac(birth_date: str) -> str:
    """从生日推断星座"""
    try:
        dt = datetime.strptime(birth_date, "%Y-%m-%d")
        month, day = dt.month, dt.day
    except (ValueError, TypeError):
        return "libra"  # 默认

    zodiac_dates = [
        ("capricorn", 1, 19), ("aquarius", 1, 20), ("pisces", 2, 19),
        ("aries", 2, 20), ("taurus", 3, 20), ("gemini", 4, 20),
        ("cancer", 5, 21), ("leo", 6, 22), ("virgo", 7, 23),
        ("libra", 8, 23), ("scorpio", 9, 23), ("sagittarius", 10, 22),
        ("capricorn", 11, 22),
    ]

    for sign, m, d in zodiac_dates:
        if (month == m and day >= d) or (month == m + 1 and day < d):
            # 简化处理
            pass

    # 简化版
    zodiac_by_month = [
        "capricorn", "aquarius", "pisces", "aries", "taurus", "gemini",
        "cancer", "leo", "virgo", "libra", "scorpio", "sagittarius"
    ]
    return zodiac_by_month[month - 1] if 1 <= month <= 12 else "libra"


def infer_attachment(data: dict, zodiac_trait: dict) -> str:
    """推断依恋类型"""
    context = (data.get("message", "") + " " + (data.get("context", "") or "")).lower()

    # 关键词推断
    anxious_words = ["焦虑", "担心", "怕失去", "不停地想", "为什么不回", "总是等"]
    avoidant_words = ["不需要", "独立", "算了", "无所谓", "一个人挺好", "别烦"]
    fearful_words = ["矛盾", "想靠近又怕", "不配", "不够好", "被抛弃"]

    anxious_score = sum(1 for w in anxious_words if w in context)
    avoidant_score = sum(1 for w in avoidant_words if w in context)
    fearful_score = sum(1 for w in fearful_words if w in context)

    # 星座修正
    if zodiac_trait["element"] == "water":
        anxious_score += 0.3
    elif zodiac_trait["element"] == "earth":
        avoidant_score += 0.2
    elif zodiac_trait["element"] == "fire":
        anxious_score += 0.1

    scores = {
        "anxious": anxious_score,
        "secure": max(0.5, 1.0 - max(anxious_score, avoidant_score, fearful_score)),
        "avoidant": avoidant_score,
        "fearful": fearful_score,
    }

    return max(scores, key=scores.get)


def build_behavior_profile(data: dict, zodiac_trait: dict, attachment: str) -> dict:
    """构建行为画像"""
    attachment_data = ATTACHMENT_RULES.get(attachment, ATTACHMENT_RULES["secure"])

    return {
        "emotional_reactivity": round(zodiac_trait["reactivity"] * 0.6 + attachment_data.get("overthinking", 0.5) * 0.4, 2),
        "impulsivity": round(zodiac_trait["impulsivity"], 2),
        "overthinking": round(attachment_data.get("overthinking", 0.5), 2),
        "communication_tendency": "high" if attachment == "anxious" else "medium" if attachment == "secure" else "low",
        "conflict_style": "confront" if zodiac_trait["element"] == "fire" else "avoid" if zodiac_trait["element"] == "earth" else "compromise",
        "patience_level": round(zodiac_trait["patience"], 2),
    }


def build_decision_bias(behavior: dict, attachment: str) -> dict:
    """构建决策偏置"""
    attachment_data = ATTACHMENT_RULES.get(attachment, ATTACHMENT_RULES["secure"])

    return {
        "risk_tolerance": round(attachment_data.get("risk_tolerance", 0.5), 2),
        "message_frequency": round(attachment_data.get("message_freq", 0.5), 2),
        "patience_level": behavior.get("patience_level", 0.5),
        "directness": round(behavior.get("impulsivity", 0.5), 2),
        "empathy_weight": round(1.0 - behavior.get("emotional_reactivity", 0.5), 2),
    }