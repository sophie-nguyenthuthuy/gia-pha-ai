from fastapi import APIRouter

from app.core.config import settings

router = APIRouter()


@router.get("/health")
def health() -> dict[str, str | bool]:
    return {
        "ok": True,
        "service": "giapha-ai",
        "env": settings.env,
        "han_nom_model": settings.han_nom_model_version,
    }
