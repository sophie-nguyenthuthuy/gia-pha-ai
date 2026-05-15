# giapha-ai — FastAPI service

Python service cho OCR Hán–Nôm, NER tiếng Việt và lineage matching.

## Chạy

```bash
cp ../../.env.example .env
uv sync                    # hoặc: pip install -e ".[dev]"
uv run uvicorn app.main:app --reload --port 8001
```

Swagger: http://localhost:8001/docs
Health: http://localhost:8001/health
Metrics: http://localhost:8001/metrics

## Endpoints

| Method | Path | Mục đích |
|---|---|---|
| GET | `/health` | Liveness + model version |
| POST | `/v1/ocr/run` | OCR ảnh từ S3 (sổ họ, bia mộ, hoành phi) |
| POST | `/v1/ner/extract` | NER tên + ngày + địa danh từ transcript |
| POST | `/v1/match/person` | Gợi ý "có thể là cùng người" |

## Test

```bash
uv run pytest
uv run ruff check .
uv run mypy app
```

## Model weights

Để ngoài repo. Mount vào `/models` khi chạy container, hoặc S3 prefix
`s3://giapha-models/`. Xem `app/core/config.py`.
