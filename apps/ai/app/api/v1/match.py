from __future__ import annotations

from fastapi import APIRouter

from app.schemas.match import MatchRequest, MatchResponse
from app.services.match.scorer import score_candidates

router = APIRouter()


@router.post("/person", response_model=MatchResponse)
def match_person(req: MatchRequest) -> MatchResponse:
    """Rank candidate Persons that may be the same individual as `query`.

    Combines deterministic name-distance features with structural cues:
      - name_exact (1.00) / name_phonetic (0.70) / name_partial (0.40)
      - same lineage_mid in same clan (+0.30)
      - same generational_mid + adjacent generation (+0.20)
      - birth year overlap within ±3y (+0.30)
      - same father_id (+0.50, strong)
      - same birth_order within sibling group (+0.20)
      - sex match (+0.10)
      - sex mismatch when names are gendered (−0.50)

    See `services/match/scorer.py` for the exact weighting.
    """
    return score_candidates(req)
