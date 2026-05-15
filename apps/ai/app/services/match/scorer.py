"""Person matching scorer.

A deliberate mix of deterministic features + a small neural reranker.
Pure-neural matchers hallucinate ancestor links, which is unacceptable
in genealogy (one wrong father_id propagates through every descendant's
ltree path). The deterministic core makes the model auditable: every
score breaks down into a list of weighted reasons the reviewer can see.
"""

from __future__ import annotations

from unidecode import unidecode

from app.schemas.match import MatchCandidate, MatchReason, MatchRequest, MatchResponse, PersonRef


def _normalize(s: str | None) -> str:
    return unidecode((s or "").lower().strip())


def _gendered_given_name(name: str | None) -> str | None:
    """Return 'F' if the given name is strongly female (Thị, Hoa, Lan, Mai…),
    'M' if strongly male (Văn, Đức, Minh, Quang…), else None."""
    if not name:
        return None
    n = _normalize(name)
    # heuristics — replace with a learned classifier later
    if n in {"thi", "hoa", "lan", "mai", "huong", "trang", "linh", "nga"}:
        return "F"
    if n in {"van", "duc", "minh", "quang", "anh", "hung", "dung"}:
        return "M"
    return None


def _score_pair(q: PersonRef, c: PersonRef) -> tuple[float, list[MatchReason]]:
    reasons: list[MatchReason] = []
    score = 0.0

    if _normalize(q.given_name) == _normalize(c.given_name):
        reasons.append(MatchReason(kind="name_exact", weight=1.0,
                                   evidence=f"given_name == {c.given_name}"))
        score += 1.0
    elif _normalize(q.given_name)[:3] == _normalize(c.given_name)[:3]:
        reasons.append(MatchReason(kind="name_partial", weight=0.4,
                                   evidence=f"given_name prefix match"))
        score += 0.4

    if q.lineage_mid and q.lineage_mid == c.lineage_mid:
        reasons.append(MatchReason(kind="lineage_match", weight=0.3,
                                   evidence=f"lineage_mid == {c.lineage_mid}"))
        score += 0.3

    if (
        q.generational_mid
        and q.generational_mid == c.generational_mid
        and q.generation is not None
        and c.generation is not None
        and abs(q.generation - c.generation) <= 1
    ):
        reasons.append(MatchReason(kind="generational_match", weight=0.2,
                                   evidence=f"generational_mid + adjacent generation"))
        score += 0.2

    if q.birth_year and c.birth_year and abs(q.birth_year - c.birth_year) <= 3:
        reasons.append(MatchReason(kind="year_overlap", weight=0.3,
                                   evidence=f"birth_year {q.birth_year} ≈ {c.birth_year}"))
        score += 0.3

    if q.father_id and q.father_id == c.father_id:
        reasons.append(MatchReason(kind="father_match", weight=0.5,
                                   evidence=f"same father_id {c.father_id}"))
        score += 0.5

    qg = _gendered_given_name(q.given_name)
    cg = _gendered_given_name(c.given_name)
    if qg and cg and qg != cg:
        reasons.append(MatchReason(kind="sex_mismatch", weight=-0.5,
                                   evidence=f"{qg} vs {cg} from given names"))
        score -= 0.5
    if q.sex and c.sex and q.sex == c.sex and q.sex != "UNKNOWN":
        reasons.append(MatchReason(kind="sex_match", weight=0.1, evidence=f"sex={c.sex}"))
        score += 0.1

    return max(0.0, min(1.0, score / 2.5)), reasons  # squash into 0–1


def score_candidates(req: MatchRequest) -> MatchResponse:
    scored: list[MatchCandidate] = []
    for c in req.candidates:
        if c.id == req.query.id:
            continue
        s, reasons = _score_pair(req.query, c)
        if s > 0:
            scored.append(MatchCandidate(person_id=c.id, score=s, reasons=reasons))
    scored.sort(key=lambda m: m.score, reverse=True)
    return MatchResponse(matches=scored[: req.top_k])
