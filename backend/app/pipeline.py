"""OpenClaw v6.3 - 核心决策 Pipeline"""

from app.persona.builder import build_persona
from app.engines.classifier import classify
from app.engines.emotion import emotion
from app.engines.timing import timing
from app.engines.risk import risk
from app.engines.policy import policy
from app.memory.retriever import retrieve_memory


def run_pipeline(data: dict) -> dict:
    """
    关系智能决策主流程
    输入: 原始请求数据
    输出: 人格画像 + 关系分类 + 情绪 + 时机 + 风险 + 策略 + 消息
    """
    # 1. 人格建模
    persona = build_persona(data)

    # 2. 记忆检索
    memory = retrieve_memory(data, persona)

    # 3. 关系分类
    rtc = classify(data, memory, persona)

    # 4. 情绪分析
    emo = emotion(data, memory, persona)

    # 5. 时机分析
    tim = timing(data, memory, persona)

    # 6. 风险评估
    rk = risk(data, memory, persona)

    # 7. 策略选择
    pol = policy(rk, tim, rtc, persona)

    return {
        "persona": persona,
        "relationship_type": rtc,
        "emotion": emo,
        "timing": tim,
        "risk": rk,
        "policy": pol,
        "decision": pol,
    }