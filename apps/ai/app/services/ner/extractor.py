"""Vietnamese-name NER + reign-era date normalization.

Two parts:

A. Name decomposition. Surface form "Nguyễn Phúc Bửu Long" decomposes to:
        surname = "Nguyễn"
        lineage_mid = "Phúc"           ← chỉ chi nhánh
        generational_mid = "Bửu"       ← chữ đệm theo đời (Mệnh Định Thiệu)
        given_name = "Long"
   This is hard because lineage_mid and generational_mid look identical
   to surnames of OTHER clans (e.g. "Phúc" could be lineage of Nguyễn Phúc
   OR a given name in another clan). We disambiguate by:
      - per-clan whitelist of known lineage-mid tokens
      - generational-poem dictionary (đế hệ thi, phiên hệ thi)
      - position heuristics

B. Date normalization. "Tự Đức năm thứ 22, tháng Giêng, ngày 15" →
   reign "Tự Đức" base year = 1848, year 22 = 1869 lunar →
   lunar 1869-01-15 → Gregorian 1869-02-25 (via `lunardate`).

This stub returns empty lists; the real implementation finetunes
XLM-RoBERTa on a hand-labelled clan-book corpus and applies the rules
above as a post-processor.
"""

from __future__ import annotations

from app.schemas.ner import NerRequest, NerResponse


REIGN_BASE_YEARS: dict[str, int] = {
    # Năm khởi đầu của niên hiệu (dương lịch tương ứng năm 1)
    "Gia Long": 1802,
    "Minh Mệnh": 1820,
    "Thiệu Trị": 1841,
    "Tự Đức": 1848,
    "Dục Đức": 1883,
    "Hiệp Hòa": 1883,
    "Kiến Phúc": 1883,
    "Hàm Nghi": 1885,
    "Đồng Khánh": 1885,
    "Thành Thái": 1889,
    "Duy Tân": 1907,
    "Khải Định": 1916,
    "Bảo Đại": 1926,
}


def reign_year_to_solar(reign: str, year_in_reign: int) -> int | None:
    base = REIGN_BASE_YEARS.get(reign)
    return base + year_in_reign - 1 if base else None


def extract_entities(_req: NerRequest) -> NerResponse:
    return NerResponse(names=[], dates=[], places=[])
