"""OpenClaw v6.3 - 主入口"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api import router

app = FastAPI(
    title="OpenClaw v6.3",
    description="Relationship Intelligence Operating System",
    version="6.3.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(router)


@app.get("/health")
def health():
    return {"status": "ok", "service": "openclaw-v6.3", "version": "6.3.0"}