from __future__ import annotations

from pydantic import BaseModel, Field


class PersonRef(BaseModel):
    id: str
    surname: str
    lineage_mid: str | None = None
    generational_mid: str | None = None
    given_name: str
    birth_name: str | None = None
    sex: str
    birth_year: int | None = None
    death_year: int | None = None
    father_id: str | None = None
    mother_id: str | None = None
    generation: int | None = None


class MatchRequest(BaseModel):
    query: PersonRef
    candidates: list[PersonRef] = Field(default_factory=list)
    top_k: int = 10


class MatchReason(BaseModel):
    kind: str  # "name_exact" | "name_phonetic" | "year_overlap" | "father_match" | "birth_order"
    weight: float
    evidence: str


class MatchCandidate(BaseModel):
    person_id: str
    score: float
    reasons: list[MatchReason]


class MatchResponse(BaseModel):
    matches: list[MatchCandidate]
