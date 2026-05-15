# OCR Hán–Nôm — pipeline & roadmap

Phần khó nhất của sản phẩm. Tài liệu này giải thích bài toán, pipeline, và
roadmap đưa model lên production.

## Bài toán

Các nguồn cần OCR:

1. **Sổ họ chép tay** — giấy điều / giấy dó, chữ khải hoặc hành thư, mật
   độ 20–60 ký tự/trang. Mực có thể loang, mối mọt cắn chữ.
2. **Bia mộ** — chữ Hán khải khắc đá, một số bia 200+ năm tuổi đã mòn,
   rêu phủ, hoặc bị sơn lại tuỳ tiện.
3. **Hoành phi câu đối** — chữ Hán khải lớn (1 chữ ≈ 20×20cm) sơn son
   thiếp vàng. Đặt trên cao trong từ đường, chụp dưới góc xiên.
4. **Sắc phong** — chữ Hán triện + khải, có rồng phượng nền, dấu mộc đỏ.

Đặc thù khó hơn OCR tiếng Trung hiện đại:

- **Chữ Nôm**: vài ngàn ký tự không có trong Unicode CJK; phải dùng khối
  CJK Extension B-G (U+20000–U+3134F) + private-use block riêng cho biến
  thể địa phương.
- **Thư pháp**: khải, hành, triện — viền chữ không đều, một chữ có nhiều
  biến thể nét.
- **Layout**: viết dọc, đọc trên→dưới, phải→trái. OCR engine mặc định
  giả định trái→phải, sai 100%.
- **Dataset hạn chế**: không có dataset Hán–Nôm chú thích quy mô lớn
  miễn phí; phải tự xây.

## Pipeline

```
S3 image
   │
   ▼
[1] Preprocess
     - EXIF rotate
     - Hough lines deskew
     - Sauvola adaptive binarization
     - patch-based denoise (gravestone moss)
   │
   ▼
[2] Layout segmentation
     - Column detector (vertical projection profile + DBNet head)
     - Per-column char bbox detector (DBNet fine-tuned)
   │
   ▼
[3] Recognition
     - SVTR backbone + CTC head
     - Vocab: CJK Unified + CJK Ext B-G + Việt Nôm PUA
     - Beam search w/ Hán–Nôm bigram LM
   │
   ▼
[4] Reading order: top→bottom, right→left
   │
   ▼
[5] Transliteration: Hán → Hán Việt
     - Dictionary lookup (app/data/han_viet.json)
     - Context disambiguation: small T5 head
   │
   ▼
[6] Translation: Hán → Quốc Ngữ
     - Fine-tuned T5 on parallel Hán↔Việt clan-book corpus
   │
   ▼
OcrResponse {regions[], rawHan, transliteration, vietnamese}
```

## Đối tượng so sánh

| Engine | Phù hợp | Vấn đề |
|---|---|---|
| Google Cloud Vision | OCR sạch, nhanh | Hán Nôm không hỗ trợ; gửi dữ liệu nhạy cảm ra ngoài VN (vi phạm `ART-PDPD-2023-13-26`) |
| Tesseract `chi_tra` | Free, offline | Accuracy < 60% trên thư pháp |
| PaddleOCR `ch` | Free, base accuracy OK | Cần finetune cho Nôm + thư pháp |
| TrOCR (Microsoft) | Mạnh handwriting | Vocab CJK Ext yếu, cần retrain |
| EasyOCR | Đơn giản | Layout dọc kém |

→ **Chọn PaddleOCR + custom heads**, tự host trong DC Việt Nam.

## Roadmap dữ liệu

**Phase 0** (M1–M2): Pipeline khung như stub trong
`apps/ai/app/services/ocr/pipeline.py`. Dùng PaddleOCR vanilla `ch` để
demo end-to-end với accuracy mong đợi 40–55%.

**Phase 1** (M3–M5): Thu thập 5.000 trang sổ họ + 1.000 bia đã có
transcript chuẩn (từ Viện Hán Nôm, các luận văn). Finetune SVTR head.
Mục tiêu accuracy 75%.

**Phase 2** (M6–M9): Thu thập từ chính khách hàng. Mỗi dòng họ pilot
đóng góp ảnh + transcript đã được cụ đọc. Active learning: model
high-confidence regions tự duyệt; low-confidence vào hàng đợi review.
Mục tiêu accuracy 85% trên sổ họ thường gặp.

**Phase 3** (M9+): Mô hình riêng cho từng triều (Lê / Tây Sơn / Nguyễn)
vì kiểu chữ khác nhau.

## Đánh giá

Metric chính = **CER (Character Error Rate)** theo từng pipeline:

```
metrics/
  han_nom_calligraphy_cer
  vi_modern_handwriting_cer
  vi_typed_cer
```

Mục tiêu sản phẩm sẵn sàng bán:

- `han_nom_calligraphy_cer` < 15%
- `vi_modern_handwriting_cer` < 10%
- `vi_typed_cer` < 3%

Bên cạnh đó, theo dõi tỉ lệ region được reviewer chỉnh sửa (proxy cho
trust của hội đồng gia tộc).

## Vấn đề lễ nghĩa

- Sổ họ cũ là **bản gốc duy nhất** với nhiều dòng họ. Chụp xong phải
  trả ngay; không mang sách ra khỏi từ đường nếu trưởng họ không
  đồng ý.
- Một số dòng họ kiêng việc đọc to tên huý các cụ. UI có toggle
  "ẩn tên huý" — mặc định ẩn cho trang public.
- Bia mộ: trước khi rọi đèn / dùng phấn để tăng tương phản, cần xin
  phép. Không bao giờ chà xát bia đá.
