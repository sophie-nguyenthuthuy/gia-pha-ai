from __future__ import annotations

from typing import Literal

from pydantic import BaseModel, Field


Pipeline = Literal[
    "han_nom_calligraphy",   # khải / hành / triện trên sổ họ, hoành phi, bia
    "vi_modern_handwriting", # sổ họ chép tay Quốc Ngữ thế kỷ 20
    "vi_typed",              # tài liệu đánh máy / in
]


class OcrRequest(BaseModel):
    s3_key: str = Field(..., description="Key trong bucket sources")
    pipeline: Pipeline
    # Khi True → đính kèm phiên âm Hán Việt + nghĩa Quốc Ngữ cho từng region
    transliterate: bool = True


class OcrRegion(BaseModel):
    x: int
    y: int
    width: int
    height: int
    read_order: int
    text_han: str
    text_han_viet: str | None = None
    text_vietnamese: str | None = None
    confidence: float


class OcrResponse(BaseModel):
    pipeline: Pipeline
    model_version: str
    mean_confidence: float
    raw_han: str
    transliteration: str | None = None
    vietnamese: str | None = None
    regions: list[OcrRegion]
