from __future__ import annotations

from fastapi import APIRouter

from app.schemas.ner import NerRequest, NerResponse
from app.services.ner.extractor import extract_entities

router = APIRouter()


@router.post("/extract", response_model=NerResponse)
def extract(req: NerRequest) -> NerResponse:
    """Extract Vietnamese names, dates, and historical places from text.

    Names are decomposed into the 6 traditional parts (surname, lineageMid,
    generationalMid, givenName, birthName, posthumousName) — see
    docs/data-model.md §Person.naming.

    Dates handle reign-era format ("Tự Đức năm thứ 22, tháng Giêng, ngày 15")
    by looking up the reign-to-Gregorian table and converting lunar to
    solar via `lunardate`.

    Places are mapped from historical units (phủ, tổng, xã) to current
    province/district/ward codes after the 2025 mergers
    (Nghị định 110/2025/NĐ-CP).
    """
    return extract_entities(req)
