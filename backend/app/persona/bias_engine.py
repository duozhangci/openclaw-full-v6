"""OpenClaw v6.3 - 偏置引擎"""

from app.persona.builder import ATTACHMENT_RULES


def apply_bias(policy_result: dict, persona: dict) -> dict:
    """
    基于人格偏置调整策略
    不同依恋类型的人需要不同的行动策略
    """
    attachment = persona.get("attachment_style", "secure")
    bias = persona.get("decision_bias", {})
    behavior = persona.get("behavior_profile", {})

    action = policy_result.get("action", "WAIT")
    risk_tolerance = bias.get("risk_tolerance", 0.5)
    msg_freq = bias.get("message_frequency", 0.5)
    patience = bias.get("patience_level", 0.5)

    # 依恋类型修正
    if attachment == "anxious":
        # 焦虑型：倾向于过度联系，需要降温建议
        if action == "MESSAGE":
            if policy_result.get("confidence", 0.5) < 0.7:
                action = "WAIT"
                policy_result["bias_note"] = "焦虑型偏置：降低消息频率建议等待"

    elif attachment == "avoidant":
        # 回避型：倾向于回避，需要鼓励适度联系
        if action == "WAIT":
            if risk_tolerance > 0.5:
                action = "SOFT_TOUCH"
                policy_result["bias_note"] = "回避型偏置：在可接受风险下建议轻度接触"

    elif attachment == "fearful":
        # 恐惧型：矛盾，需要极温和的建议
        if action == "MESSAGE":
            action = "SOFT_TOUCH"
            policy_result["bias_note"] = "恐惧型偏置：改为轻触式接触"

    # 耐心修正
    if patience < 0.3 and action == "WAIT":
        policy_result["patience_warning"] = "耐心较低，等待可能很煎熬"

    # 消息频率修正
    if msg_freq > 0.8:
        policy_result["frequency_warning"] = "联系频率偏高，注意给对方空间"

    policy_result["action"] = action
    policy_result["bias_applied"] = True
    return policy_result


def calculate_urgency(data: dict, persona: dict) -> float:
    """计算紧急程度"""
    base_urgency = data.get("urgency") or 0.5
    reactivity = persona.get("behavior_profile", {}).get("emotional_reactivity", 0.5)

    # 高情绪反应性 → 感觉更紧急
    adjusted = base_urgency * (0.7 + reactivity * 0.3)
    return round(min(adjusted, 1.0), 2)