from app.schemas.match import MatchRequest, PersonRef
from app.services.match.scorer import score_candidates


def _p(**kw):
    base = dict(id="x", surname="Nguyễn", given_name="An", sex="MALE")
    base.update(kw)
    return PersonRef(**base)


def test_same_name_same_father_scores_high():
    q = _p(id="q", lineage_mid="Phúc", given_name="Văn An", father_id="f1", birth_year=1900)
    c1 = _p(id="c1", lineage_mid="Phúc", given_name="Văn An", father_id="f1", birth_year=1900)
    res = score_candidates(MatchRequest(query=q, candidates=[c1]))
    assert res.matches[0].person_id == "c1"
    assert res.matches[0].score > 0.7


def test_same_father_id_kicks_in():
    q = _p(id="q", given_name="Văn An", father_id="f1")
    c = _p(id="c", given_name="Văn Bình", father_id="f1")
    res = score_candidates(MatchRequest(query=q, candidates=[c]))
    assert res.matches, "father_match alone should yield a candidate"
    assert any(r.kind == "father_match" for r in res.matches[0].reasons)


def test_sex_mismatch_from_given_names_subtracts():
    q = _p(id="q", given_name="Văn", sex="MALE")
    c = _p(id="c", given_name="Thị", sex="FEMALE")
    res = score_candidates(MatchRequest(query=q, candidates=[c]))
    # Either no match or score is depressed by sex_mismatch reason.
    if res.matches:
        assert any(r.kind == "sex_mismatch" for r in res.matches[0].reasons)


def test_self_excluded():
    q = _p(id="x", given_name="An")
    c = _p(id="x", given_name="An")
    res = score_candidates(MatchRequest(query=q, candidates=[c]))
    assert res.matches == []
