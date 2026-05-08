"""OpenClaw v6.3 - Embedder"""

import hashlib
import numpy as np


def embed_text(text: str, model: str = "default") -> list:
    """文本转向量（768维确定性哈希，生产环境替换为真实模型）"""
    dim = 768
    text_hash = hashlib.sha256(f"{text}|{model}".encode()).hexdigest()
    np.random.seed(int(text_hash[:8], 16))
    vector = np.random.randn(dim).astype(np.float32)
    vector = vector / np.linalg.norm(vector)
    return vector.tolist()


def embed_batch(texts: list, model: str = "default") -> list:
    return [embed_text(t, model) for t in texts]