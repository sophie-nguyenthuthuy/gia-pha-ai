from __future__ import annotations

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    env: str = "development"
    log_level: str = "info"
    allowed_origins: list[str] = ["*"]

    # Object storage — read source images
    s3_endpoint: str = "http://localhost:9000"
    s3_region: str = "ap-southeast-1"
    s3_access_key: str = "giapha"
    s3_secret_key: str = "giapha-dev-secret"
    s3_bucket_sources: str = "giapha-sources"
    s3_bucket_derived: str = "giapha-derived"

    # Models
    han_nom_model_path: str = "/models/han_nom_ocr"
    han_nom_model_version: str = "v0.1-stub"
    vi_ner_model_path: str = "/models/vi_ner"
    embedding_model: str = "intfloat/multilingual-e5-large"

    # Inference
    ocr_confidence_threshold: float = 0.55
    match_top_k: int = 10
    match_score_threshold: float = 0.50


settings = Settings()
