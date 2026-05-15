from __future__ import annotations

from typing import Literal

from pydantic import BaseModel


class NerRequest(BaseModel):
    text: str
    # "han_viet" = đầu vào là phiên âm Hán Việt (sổ họ cũ).
    # "vi" = Quốc Ngữ hiện đại (phỏng vấn đã ASR).
    variant: Literal["han_viet", "vi"] = "vi"


class NameSpan(BaseModel):
    start: int
    end: int
    surface: str
    surname: str | None = None
    lineage_mid: str | None = None
    generational_mid: str | None = None
    given_name: str | None = None
    birth_name: str | None = None     # tên huý
    posthumous_name: str | None = None # tên hèm
    confidence: float


class DateSpan(BaseModel):
    start: int
    end: int
    surface: str
    # Năm vua: vd "Tự Đức năm thứ 22"
    reign_title: str | None = None
    reign_year: int | None = None
    lunar_year: int | None = None
    lunar_month: int | None = None
    lunar_day: int | None = None
    solar_iso: str | None = None      # ISO yyyy-mm-dd nếu giải được
    confidence: float


class PlaceSpan(BaseModel):
    start: int
    end: int
    surface: str
    # Địa danh cũ: "phủ Hoài Đức", "tổng Thượng Phúc", "xã Trung Văn"
    historical: str | None = None
    # Mã hành chính hiện tại sau sáp nhập 2025
    province_code: str | None = None
    district_code: str | None = None
    ward_code: str | None = None
    confidence: float


class NerResponse(BaseModel):
    names: list[NameSpan]
    dates: list[DateSpan]
    places: list[PlaceSpan]
