# Gia Phả AI

> Dựng lại **gia phả dòng họ Việt Nam** từ giấy tờ cũ, sổ họ, bia mộ, hoành phi —
> câu đối và phỏng vấn người già. OCR chữ Hán–Nôm, trích xuất tên + ngày tháng,
> ghép phả hệ theo vùng (Nguyễn Phúc, Lê Sỹ, Trần Đình, …).

**EN:** Reconstruction of Vietnamese clan genealogies (gia phả) from old documents,
clan books (sổ họ), gravestone rubbings, calligraphic plaques (hoành phi, câu đối)
and oral-history interviews with elders. Hán–Nôm OCR + Vietnamese name/date NER
+ region-aware lineage matching, packaged as a printed gia phả book and a
contribution app for descendants.

---

## Vì sao có sản phẩm này

Sau 1945 phần lớn gia phả Việt Nam đã thất tán: chiến tranh, cải cách ruộng đất,
"bài trừ mê tín dị đoan" 1955–1980, mối mọt, lụt lội. Đến thế hệ 7x–9x, một
dòng họ điển hình chỉ còn:

- 1–2 cuốn sổ họ chép tay, **chữ Hán–Nôm**, đã rách / ố / sai chính tả.
- Vài chục bia mộ — nhiều bia khắc Hán, một số đã mòn, một số bị di dời khi
  quy hoạch nghĩa trang.
- Hoành phi câu đối ở **nhà thờ họ** (từ đường) — chữ Hán, thường ghi đời tổ,
  hiệu tổ, năm dựng.
- 3–4 cụ trên 80 tuổi còn nhớ "cụ tổ đời thứ N đặt tên các con là…" — nguồn
  duy nhất nối các nhánh không có giấy tờ.

Hội đồng gia tộc lớn (Nguyễn Phúc tộc Huế, Lê Sỹ Hà Tĩnh, Trần Đình Nghệ An,
Ngô Đức Thanh Hóa…) sẵn sàng trả **5.000 USD – 50.000 USD** cho một quyển gia
phả in công phu (bìa da, mạ vàng, in song ngữ Hán–Việt, kèm cây phả hệ A0).
Hiện tại quy trình thủ công của một "thầy gia phả" mất **2–5 năm/quyển** và
hay sai vì người chép không đọc được Hán cổ.

Sản phẩm giải quyết bằng cách:

1. **Số hoá** mọi nguồn tư liệu: ảnh sổ họ, ảnh bia mộ (kèm GPS), ảnh hoành
   phi câu đối, ghi âm phỏng vấn cụ.
2. **OCR Hán–Nôm + ASR tiếng Việt** chuyên biệt cho thư pháp hành/khải/triện
   và phương ngữ Nghệ–Tĩnh / Huế / Nam Bộ.
3. **NER tên Việt** (họ + tên đệm chỉ chi + tên chính + tên huý + tên hèm),
   **chuẩn hoá ngày âm/dương lịch**, gắn địa danh cũ (tổng / xã / phủ) sang
   địa danh hiện tại (tỉnh / huyện / xã theo Nghị định 110/2025/NĐ-CP và đợt
   sáp nhập tỉnh 2025).
4. **Ghép phả hệ**: dựng đồ thị (Person × Marriage × Generation) và đề xuất
   liên kết "có thể là cùng người" giữa các nguồn, có điểm tin cậy + lý do.
5. **App đóng góp cho cháu con**: mỗi người trong dòng họ tự bổ sung vợ/chồng,
   con cháu, ảnh, giai thoại — hội đồng gia tộc duyệt.
6. **Xuất bản**: sinh PDF in (A4 + A0 cây phả hệ), song ngữ Hán–Việt với phiên
   âm Hán Việt + dịch nghĩa.

## Đối tượng khách hàng & mô hình kinh doanh

| Phân khúc | Quy mô dòng họ | Giá tham chiếu | Sản phẩm |
|---|---|---|---|
| Dòng họ vừa | 200–800 nhân khẩu | 120–250 triệu VND | Gia phả in 50–100 quyển + app cháu con (1 năm) |
| Dòng họ lớn | 1.000–5.000 nhân khẩu | 400 triệu – 1,2 tỷ VND | Gia phả 2 tập + cây phả hệ A0 + app vĩnh viễn |
| Hoàng tộc / quốc tộc | >5.000 nhân khẩu | 1–1,5 tỷ VND | Bản in hạn chế, dịch song ngữ Hán–Việt–Anh, bảo tàng số |
| App cháu con (B2C) | Cá nhân | 49–199k VND/năm | Tra cứu, đóng góp, in cây phả hệ gia đình |

Doanh thu cố lõi đến từ hội đồng gia tộc (B2B-ish, hợp đồng 1 lần + bảo trì
app). App cá nhân là kênh thu nhập phụ và là cách dòng họ tự phát triển dữ
liệu.

## Kiến trúc

```
apps/
  api/      NestJS — REST + OpenAPI, multi-clan (mỗi dòng họ = 1 tenant)
  web/      Next.js 14 — trình duyệt phả hệ, viewer Hán–Nôm, duyệt đóng góp
  worker/   BullMQ — hàng đợi OCR, NER, matching, render PDF gia phả
  ai/       FastAPI (Python) — Hán–Nôm OCR, Vietnamese NER, lineage matcher
packages/
  db/       Prisma schema (PostgreSQL) — Person, Marriage, Generation, Source…
  shared/   Zod schemas, types, kanji helpers, lịch âm ↔ dương
infra/
  docker/   Dockerfiles cho api/web/worker/ai
  terraform/ Skeleton AWS (RDS, ElastiCache, S3, ECS) — host trong VN
docs/
  architecture.md
  data-model.md      ← schema gia phả là phần khó nhất
  compliance.md      ← PDPD, Luật Hộ tịch, Luật Di sản văn hóa
  ocr-han-nom.md     ← pipeline OCR thư pháp
  business-model.md
```

### Tech stack

| Layer | Lựa chọn | Vì sao |
|---|---|---|
| Backend | NestJS 10 + Node 20 | DI / module map đẹp theo bounded context |
| AI service | FastAPI 0.115 + Python 3.11 | ML ecosystem (PaddleOCR, transformers, sentence-transformers) |
| DB | PostgreSQL 16 + `pg_trgm` + `ltree` | `ltree` cho cây phả hệ; `pg_trgm` cho tìm tên gần đúng |
| Search | Meilisearch | Tiếng Việt có dấu, gõ không dấu vẫn ra |
| Cache / queue | Redis 7 + BullMQ | OCR jobs nặng, cần retry + idempotency |
| Object store | S3-compatible (MinIO local) | Ảnh sổ họ / bia mộ / âm thanh phỏng vấn |
| Frontend | Next.js 14 + Tailwind + shadcn/ui | Family tree viz: D3 + react-flow |
| Auth | JWT access + refresh, OIDC bridge | VNeID dự kiến cho xác thực thành viên |
| Observability | pino + OpenTelemetry + Prometheus | Vendor-neutral |
| OCR Hán–Nôm | PaddleOCR + custom finetune | Khải, hành, triện (xem `docs/ocr-han-nom.md`) |
| NER tiếng Việt | underthesea + finetuned XLM-R | Tên người, ngày tháng, địa danh cổ |
| Lịch | `lunar-javascript` + bảng năm vua | Đối chiếu Tự Đức năm thứ X ↔ Dương lịch |

### Bounded contexts

- **Identity** — hội đồng gia tộc (tenant), trưởng họ, thành viên, role.
- **Clan** — siêu dữ liệu dòng họ: tên, vùng gốc, thuỷ tổ, các chi.
- **Person** — cá nhân: họ + tên đệm chi + tên chính + tên huý + tên hèm,
  ngày sinh / mất (âm + dương), tính chính xác (xác nhận / suy luận / tin đồn).
- **Marriage** — hôn nhân: vợ chính, vợ thứ, vợ kế, ngày cưới, con sinh ra.
- **Generation** — đời thứ N theo chi; dùng `ltree` để truy vấn tổ tiên / hậu duệ O(log).
- **Source** — nguồn tư liệu: sổ họ (ảnh trang), bia mộ (ảnh + GPS), hoành phi,
  phỏng vấn audio. Mỗi fact trong Person phải tham chiếu ≥ 1 Source.
- **OcrDocument** — tài liệu đã chạy OCR, các vùng chữ và transcript Hán–Nôm.
- **Contribution** — đóng góp từ cháu con: chờ duyệt → đã duyệt / bị từ chối.
- **Publication** — đơn hàng xuất bản: kiểu bìa, số quyển, file PDF cuối,
  trạng thái in.
- **Audit** — append-only log cho mọi sửa đổi fact (gia phả tranh chấp được).

## Tuân thủ pháp luật Việt Nam

Chi tiết trong [`docs/compliance.md`](docs/compliance.md). Tóm tắt:

- **Luật Hộ tịch 2014** (`ART-HOTICH-2014-04`) — không thay thế giấy khai
  sinh / khai tử. Hệ thống chỉ là **bản ghi gia tộc**, không có giá trị pháp lý
  về quan hệ huyết thống.
- **Nghị định 13/2023/NĐ-CP** về bảo vệ dữ liệu cá nhân (PDPD) —
  `ART-PDPD-2023-13`. Tên thật, ngày sinh, ảnh chân dung, mối quan hệ gia
  đình đều là dữ liệu cá nhân. Yêu cầu:
  - Đồng ý rõ ràng từ cá nhân còn sống trước khi công khai trong app.
  - Người đã mất → quyền do người thừa kế / trưởng họ thay mặt (theo luật
    dân sự về di sản nhân thân).
  - Có quy trình **rút lại đồng ý**, **xoá**, **chỉnh sửa** trong 72h.
- **Luật Di sản văn hóa 2001 sửa đổi 2009** (`ART-DSVH-2009-32`) — hoành phi,
  câu đối, sắc phong, bia đá có thể là **di vật / cổ vật**. Số hoá phục vụ
  bảo tồn được khuyến khích; **không** số hoá để buôn bán.
- **Nghị định 110/2025/NĐ-CP** về sáp nhập đơn vị hành chính 2025 — địa danh
  cũ trong sổ họ cần ánh xạ sang tỉnh / xã mới (xem `packages/shared/admin-divisions`).

## Chạy local

Yêu cầu: Docker, Node 20, pnpm 9, Python 3.11, uv hoặc pip.

```bash
cp .env.example .env
docker compose up -d postgres redis minio meilisearch

# Backend TS
pnpm install
pnpm db:migrate
pnpm db:seed
pnpm dev          # api: 4000, web: 3000, worker: detached

# AI service Python
cd apps/ai
uv sync           # hoặc: pip install -e ".[dev]"
uv run uvicorn app.main:app --reload --port 8001
```

- API: http://localhost:4000 — Swagger ở `/docs`
- Web: http://localhost:3000
- AI:  http://localhost:8001 — Swagger ở `/docs`
- MinIO console: http://localhost:9001
- Meilisearch: http://localhost:7700

## Trạng thái

Đây là **bộ khung sản xuất ban đầu** (production-ready scaffold). Các module
có signature đầy đủ, hợp đồng dữ liệu cố định, nhưng phần ML (mô hình OCR
Hán–Nôm đã finetune) cần dữ liệu huấn luyện riêng — xem `docs/ocr-han-nom.md`
cho roadmap.

## License

Mã nguồn: Apache-2.0. **Dữ liệu gia phả của từng dòng họ là tài sản riêng**
của hội đồng gia tộc đó; không thuộc license của repo này.
