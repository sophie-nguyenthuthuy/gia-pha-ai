"""Gia Phả AI service — FastAPI entrypoint.

Three responsibilities:

1. Hán–Nôm OCR for clan books, gravestones, hoành phi câu đối.
2. Vietnamese NER + date normalization (âm ↔ dương) for transcripts.
3. Lineage matcher: given a Person, propose candidate "same individual"
   matches inside the same clan, scored 0–1 with a list of reasons.

The service is stateless. All model weights live in /models (mounted) or
on S3; they are loaded lazily on first call so cold start is fast.
"""

from __future__ import annotations

from contextlib import asynccontextmanager
from typing import AsyncIterator

import structlog
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from prometheus_client import make_asgi_app

from app.api.v1 import health, match, ner, ocr
from app.core.config import settings
from app.core.logging import configure_logging

configure_logging()
log = structlog.get_logger()


@asynccontextmanager
async def lifespan(_: FastAPI) -> AsyncIterator[None]:
    log.info("ai.startup", env=settings.env, log_level=settings.log_level)
    yield
    log.info("ai.shutdown")


app = FastAPI(
    title="Gia Phả AI",
    description="Hán–Nôm OCR + Vietnamese NER + lineage matching for Vietnamese clan genealogies",
    version="0.1.0",
    lifespan=lifespan,
    default_response_class=None,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health.router, tags=["health"])
app.include_router(ocr.router, prefix="/v1/ocr", tags=["ocr"])
app.include_router(ner.router, prefix="/v1/ner", tags=["ner"])
app.include_router(match.router, prefix="/v1/match", tags=["match"])

app.mount("/metrics", make_asgi_app())
