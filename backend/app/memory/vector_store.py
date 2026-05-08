"""OpenClaw v6.3 - Vector Store"""

import json
import numpy as np
from pathlib import Path
from memory.embedder import embed_text

try:
    import faiss
    FAISS_AVAILABLE = True
except ImportError:
    FAISS_AVAILABLE = False


class VectorStore:
    def __init__(self, dim: int = 768, db_path: str = "data/vector_db/index.bin"):
        self.dim = dim
        self.db_path = Path(db_path)
        self.id_map_path = self.db_path.parent / "id_map.json"
        if FAISS_AVAILABLE and self.db_path.exists():
            self.index = faiss.read_index(str(self.db_path))
        elif FAISS_AVAILABLE:
            self.index = faiss.IndexFlatL2(dim)
        else:
            self.index = None
        self.id_map = self._load_id_map()

    def add(self, vector: list, memory_id: str, metadata: dict = None):
        vec_np = np.array([vector], dtype=np.float32)
        idx = len(self.id_map)
        self.id_map[str(idx)] = {"id": memory_id, "metadata": metadata or {}}
        if self.index is not None:
            self.index.add(vec_np)
        self._save()
        return idx

    def search(self, query_vec: list, k: int = 5):
        query_np = np.array([query_vec], dtype=np.float32)
        if self.index is not None and FAISS_AVAILABLE:
            distances, indices = self.index.search(query_np, k)
            return [{"id": self.id_map.get(str(i), {}).get("id", f"mem_{i}"),
                      "score": float(1.0 / (1.0 + d)), "distance": float(d),
                      "metadata": self.id_map.get(str(i), {}).get("metadata", {})}
                     for i, d in zip(indices[0], distances[0]) if i != -1]
        return []

    def _save(self):
        if self.index is not None and FAISS_AVAILABLE:
            self.db_path.parent.mkdir(parents=True, exist_ok=True)
            faiss.write_index(self.index, str(self.db_path))
        with open(self.id_map_path, "w") as f:
            json.dump(self.id_map, f, ensure_ascii=False, indent=2)

    def _load_id_map(self):
        if self.id_map_path.exists():
            with open(self.id_map_path) as f:
                return json.load(f)
        return {}

    @property
    def size(self):
        return len(self.id_map)