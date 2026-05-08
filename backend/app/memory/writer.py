"""OpenClaw v6.3 - Memory Writer"""

import json
import time
from pathlib import Path

MEMORY_PATH = Path("data/memory.json")


def load_memory() -> dict:
    if MEMORY_PATH.exists():
        with open(MEMORY_PATH, "r", encoding="utf-8") as f:
            return json.load(f)
    return {"entries": [], "config": {}, "stats": {}}


def save_memory(memory: dict):
    MEMORY_PATH.parent.mkdir(parents=True, exist_ok=True)
    with open(MEMORY_PATH, "w", encoding="utf-8") as f:
        json.dump(memory, f, ensure_ascii=False, indent=2)


def write_memory(content: str, category: str = "general", tags: list = None, source: str = "manual", metadata: dict = None) -> dict:
    memory = load_memory()
    entry = {
        "id": f"mem_{int(time.time() * 1000)}",
        "content": content, "category": category,
        "tags": tags or [], "source": source,
        "timestamp": time.time(), "metadata": metadata or {},
    }
    memory["entries"].append(entry)
    save_memory(memory)
    return entry