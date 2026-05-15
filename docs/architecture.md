# Kiến trúc — Gia Phả AI

## Tổng quan

```
┌─────────────┐  HTTPS   ┌──────────────┐ gRPC/REST ┌────────────┐
│  Next.js    │ ───────► │  NestJS API  │ ────────► │  FastAPI   │
│  (web)      │ ◄─────── │  (apps/api)  │ ◄──────── │  (apps/ai) │
└─────────────┘   JSON   └──────┬───────┘   JSON    └────┬───────┘
                                │                       │
                                ▼                       │
                        ┌──────────────┐                │
                        │  Postgres 16 │                │
                        │  (ltree,trgm)│                │
                        └──────┬───────┘                │
                               │                        │
        ┌──────────────────────┼────────────────────────┘
        ▼                      ▼
┌──────────────┐       ┌──────────────┐
│  S3 / MinIO  │       │  Redis +     │       ┌────────────────┐
│  sources/    │       │  BullMQ      │ ◄──── │ apps/worker    │
│  derived/    │       │              │       │  - ocr job     │
│  publi.../   │       └──────────────┘       │  - render job  │
└──────────────┘                              └────────────────┘
```

## Vì sao tách `apps/ai` (Python) khỏi `apps/api` (Node)?

OCR Hán–Nôm và NER tiếng Việt dùng PaddleOCR + Hugging Face transformers
+ underthesea — bắt buộc Python. Đặt cùng nguồn NestJS sẽ kéo theo polyglot
build và Dockerfile khổng lồ. Tách ra cho phép:

- Scale GPU riêng: `apps/ai` cần GPU; `apps/api` chỉ CPU.
- Cold start nhanh: model load lazy trong `apps/ai`, không chặn API.
- Triển khai độc lập: cập nhật mô hình OCR không cần rebuild API.

Hợp đồng giữa hai service là REST với Pydantic ↔ Zod tương đương (xem
`packages/shared/src/schemas.ts` và `apps/ai/app/schemas/`).

## Đa-tenant

Một deployment có thể phục vụ nhiều `ClanCouncil`. Mỗi row có cột `councilId`.
Ba lớp phòng thủ:

1. **JWT claim** chứa `councilId`; mọi token rò rỉ chỉ tới được 1 dòng họ.
2. **`ClanScopeGuard`** (apps/api): so sánh JWT vs URL/query.
3. **Postgres RLS**: policy `USING (council_id = current_setting('app.council_id'))`
   — kích hoạt bằng `SET LOCAL` trong `prisma.$transaction` (xem
   `apps/api/src/common/db/tenant.middleware.ts` — TODO).

## Cây phả hệ — vì sao ltree?

Một dòng họ lớn có 10.000–50.000 nhân khẩu, sâu 15–20 đời. Các truy vấn
nóng:

- "Toàn bộ hậu duệ của cụ tổ X" — `WHERE lineage_path <@ '1.3.7'` (O log n).
- "Tất cả tổ tiên của một người" — `WHERE lineage_path @> 'p.lineage_path'`.
- "Anh chị em ruột" — cùng `father_id`, sắp theo `birth_order`.

Với recursive CTE trên `(father_id)` ta cũng làm được, nhưng chậm cho cây
sâu và phải code lại cho từng query. ltree cộng với GIST index giải quyết
trong 1 expression.

## OCR async — vì sao BullMQ?

- OCR 1 trang sổ họ trung bình 5–30 giây trên CPU, 1–3 giây trên GPU.
- Một dòng họ tải lên 200–800 trang trong lần số hoá đầu.
- Cần retry exponential khi `apps/ai` rớt model lần đầu.

BullMQ + Redis cho ta queue durable, dashboard (`bull-board`) cho ops xem
job, và priority — trang nào có ảnh chất lượng tốt chạy trước.

## Quan sát hệ thống

- **Logs**: pino → stdout JSON, hành trình bằng `traceId` (`AsyncLocalStorage`).
- **Metrics**: Prometheus `/metrics` trên cả `apps/api` (qua `@willsoto/nestjs-prometheus`)
  và `apps/ai` (qua `prometheus-client`).
- **Traces**: OpenTelemetry OTLP, host trong nước (Jaeger / Tempo).
- **Bull-board**: nội bộ ở `/admin/queues`, RBAC chỉ OPERATOR/TRUONG_HO.

## Triển khai mục tiêu

- **MVP**: 1 VPS ở Hà Nội + S3 (MinIO/Vultr/CMC) — đủ cho 5–10 dòng họ
  pilot. ~$120/tháng.
- **Heritage**: tách `apps/ai` lên GPU (RunPod / VAST / FPT AI Cloud) —
  ~$0.40/h spot khi chạy batch OCR; offline ngoài batch.

Mọi dữ liệu PII tại VN (data-residency theo NĐ 13/2023 Điều 26 —
`ART-PDPD-2023-13-26`).
