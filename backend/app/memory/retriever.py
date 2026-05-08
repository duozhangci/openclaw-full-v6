"""OpenClaw v6.3 - Retriever"""

from memory.vector_store import VectorStore
from memory.embedder import embed_text
from memory.writer import load_memory
import json


class Retriever:
    def __init__(self, store: VectorStore):
        self.store = store

    def retrieve(self, query: str, k: int = 5, threshold: float = 0.3) -> list:
        query_vec = embed_text(query)
        results = self.store.search(query_vec, k=k)
        return [r for r in results if r["score"] >= threshold]

    def retrieve_recent(self, k: int = 10) -> list:
        memory = load_memory()
        entries = memory.get("entries", [])[-k:]
        return [{"id": e.get("id", ""), "content": e.get("content", ""), "category": e.get("category", "")} for e in entries]


def retrieve_memory(data: dict, persona: dict = None) -> dict:
    """检索相关记忆"""
    memory = load_memory()
    relevant = {}
    for key in ["relationship_type", "emotion_trend", "interaction_count_7d",
                 "hours_since_last_interaction", "ignored_count_3d", "negative_ratio"]:
        if key in memory:
            relevant[key] = memory[key]
    pair_key = f"{data.get('user_id', '')}:{data.get('target_id', '')}"
    if pair_key in memory.get("pairs", {}):
        relevant.update(memory["pairs"][pair_key])
    return relevant


def search_memory(query: str, k: int = 5) -> list:
    """语义搜索记忆"""
    store = VectorStore()
    retriever = Retriever(store)
    return retriever.retrieve(query, k=k)


def store_memory(content: str, category: str = "general", tags: list = None, source: str = "manual") -> dict:
    """存储记忆"""
    import time
    memory = load_memory()
    entry = {
        "id": f"mem_{int(time.time() * 1000)}",
        "content": content, "category": category,
        "tags": tags or [], "source": source, "timestamp": time.time(),
    }
    memory.setdefault("entries", []).append(entry)
    path = __import__("pathlib").Path("data/memory.json")
    path.parent.mkdir(parents=True, exist_ok=True)
    with open(path, "w", encoding="utf-8") as f:
        json.dump(memory, f, ensure_ascii=False, indent=2)
    return entry