"""OpenClaw v6.3 - API 路由"""

from fastapi import APIRouter
from pydantic import BaseModel, Field
from typing import Optional
from app.pipeline import run_pipeline
from app.persona.builder import build_persona
from app.memory.retriever import retrieve_memory, search_memory, store_memory
from app.memory.vector_store import VectorStore

router = APIRouter(prefix="/api")
vector_db = VectorStore()


class AnalyzeRequest(BaseModel):
    """分析请求"""
    name: str = Field(..., description="用户名")
    birth_date: str = Field(..., description="生日 YYYY-MM-DD")
    message: str = Field(..., description="当前情境描述")
    target_id: Optional[str] = Field(None, description="对方 ID")
    context: Optional[str] = Field(None, description="额外上下文")
    urgency: Optional[float] = Field(None, ge=0, le=1, description="紧急程度")


class StoreMemoryRequest(BaseModel):
    """存储记忆请求"""
    content: str = Field(..., description="记忆内容")
    category: str = Field("general", description="分类")
    tags: list[str] = Field(default_factory=list, description="标签")
    source: str = Field("manual", description="来源")


class SearchMemoryRequest(BaseModel):
    """搜索记忆请求"""
    query: str = Field(..., description="搜索查询")
    k: int = Field(5, description="返回数量")


@router.post("/analyze")
def analyze(req: AnalyzeRequest):
    """完整关系分析"""
    data = req.dict()
    result = run_pipeline(data)
    return result


@router.post("/persona")
def get_persona(req: AnalyzeRequest):
    """构建人格画像"""
    data = req.dict()
    persona = build_persona(data)
    return {"persona": persona}


@router.post("/memory/store")
def api_store_memory(req: StoreMemoryRequest):
    """存储记忆"""
    from app.memory.embedder import embed_text
    vector = embed_text(req.content)
    idx = vector_db.add(vector, f"mem_{vector_db.size}", {
        "content": req.content,
        "category": req.category,
        "tags": req.tags,
    })
    entry = store_memory(
        content=req.content,
        category=req.category,
        tags=req.tags,
        source=req.source,
    )
    return {"success": True, "id": entry.get("id", f"v{idx}"), "vector_index": idx}


@router.post("/memory/search")
def api_search_memory(req: SearchMemoryRequest):
    """语义搜索记忆"""
    results = search_memory(req.query, k=req.k)
    return {"results": results, "count": len(results)}


@router.get("/relationship-types")
def list_relationship_types():
    """列出所有关系类型"""
    from app.engines.classifier import RELATIONSHIP_TYPES
    return {"types": list(RELATIONSHIP_TYPES.keys())}


@router.get("/risk-levels")
def list_risk_levels():
    """列出所有风险等级"""
    return {"levels": ["low", "medium", "high", "critical"]}


@router.get("/persona/traits")
def list_persona_traits():
    """列出人格特征维度"""
    return {
        "behavior_profile": [
            "emotional_reactivity", "impulsivity", "overthinking",
            "communication_tendency", "conflict_style", "attachment_pattern"
        ],
        "decision_bias": [
            "risk_tolerance", "message_frequency", "patience_level",
            "directness", "empathy_weight"
        ],
        "zodiac_signs": [
            "aries", "taurus", "gemini", "cancer", "leo", "virgo",
            "libra", "scorpio", "sagittarius", "capricorn", "aquarius", "pisces"
        ]
    }