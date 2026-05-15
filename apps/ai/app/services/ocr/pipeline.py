"""Hán–Nôm OCR pipeline.

The full pipeline (see docs/ocr-han-nom.md) is:

    1. Fetch image from S3.
    2. Preprocess:
        - Auto-rotate (EXIF + Hough lines)
        - Deskew columns (calligraphy is vertical, R→L)
        - Sauvola binarization (handles ink bleed on rice paper)
        - Patch-based denoise for gravestone moss / lichen
    3. Layout: column-detector (vertical projection profile) → per-column
       character box detector (a DBNet head fine-tuned on Hán cursive).
    4. Recognition: per-char SVTR + a CTC head, vocabulary = CJK Unified
       Ideographs + Chữ Nôm range U+2A700–U+2EE5D + a private-use block
       for province-specific Nôm we collect.
    5. Post-processing:
        - Re-order top-to-bottom, right-to-left.
        - Constrained beam search using a Hán–Nôm bigram LM trained on
          digitized clan books to boost name & date phrases.
    6. Transliteration: Hán → Hán Việt via a curated dictionary (see
       app/data/han_viet.json), with disambiguation by context.
    7. Translation: a small T5-style model fine-tuned on parallel
       Hán↔Quốc Ngữ clan-book text for the Vietnamese gloss.

This module returns a stub response until model weights are vendored
into /models. The contract (`OcrResponse`) is stable; the caller
(NestJS worker) is unchanged when we ship real weights.
"""

from __future__ import annotations

from app.core.config import settings
from app.schemas.ocr import OcrRegion, OcrRequest, OcrResponse


def run_ocr(req: OcrRequest) -> OcrResponse:
    # TODO: implement the steps above. For now a deterministic stub
    # so downstream contracts can be tested end-to-end.
    sample_region = OcrRegion(
        x=120, y=80, width=64, height=320,
        read_order=1,
        text_han="阮福族譜",
        text_han_viet="Nguyễn Phúc tộc phả",
        text_vietnamese="Gia phả họ Nguyễn Phúc",
        confidence=0.0,
    )
    return OcrResponse(
        pipeline=req.pipeline,
        model_version=settings.han_nom_model_version,
        mean_confidence=0.0,
        raw_han="阮福族譜",
        transliteration="Nguyễn Phúc tộc phả" if req.transliterate else None,
        vietnamese="Gia phả họ Nguyễn Phúc" if req.transliterate else None,
        regions=[sample_region],
    )
