from __future__ import annotations

import structlog
from fastapi import APIRouter

from app.schemas.ocr import OcrRequest, OcrResponse
from app.services.ocr.pipeline import run_ocr

router = APIRouter()
log = structlog.get_logger()


@router.post("/run", response_model=OcrResponse)
def run(req: OcrRequest) -> OcrResponse:
    """Run an OCR pipeline on an image stored in S3.

    Three pipelines:
    - `han_nom_calligraphy` — clan books, gravestones, hoành phi câu đối.
      Pipeline: deskew → binarize (Sauvola) → column segmentation
      (top-to-bottom, right-to-left) → character recognition (PaddleOCR
      with a custom Hán–Nôm head fine-tuned on Việt Nam Quốc gia 漢喃 corpus).
    - `vi_modern_handwriting` — 20th-century clan-book handwriting in
      Quốc Ngữ. Pipeline: TrOCR fine-tuned on Vietnamese cursive.
    - `vi_typed` — typed/printed documents. PaddleOCR vi_typed default.

    The result includes per-region bounding boxes for click-highlight on
    the web viewer, plus an aggregated transcript with Hán Việt
    transliteration and a Vietnamese gloss if `transliterate=True`.
    """
    log.info("ocr.start", s3_key=req.s3_key, pipeline=req.pipeline)
    result = run_ocr(req)
    log.info(
        "ocr.done",
        s3_key=req.s3_key,
        pipeline=req.pipeline,
        n_regions=len(result.regions),
        mean_conf=result.mean_confidence,
    )
    return result
