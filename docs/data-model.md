# Data model — Gia Phả AI

Phần này giải thích các quyết định mô hình quan trọng. Schema authoritative
ở [`packages/db/prisma/schema.prisma`](../packages/db/prisma/schema.prisma).

## Person.naming — sáu trường tên

Hệ thống nước ngoài (FamilySearch, Ancestry) mặc định 2 trường:
`given_name` + `surname`. Áp dụng cho Việt Nam sẽ mất 4 mảnh thông tin
quan trọng cho gia phả:

| Trường | Nghĩa | Ví dụ |
|---|---|---|
| `surname` | Họ | "Nguyễn" |
| `lineageMid` | Tên đệm chỉ chi | "Phúc" (Nguyễn Phúc — Huế) |
| `generationalMid` | Tên đệm theo đời | "Bửu" trong "Nguyễn Phúc **Bửu** Long" |
| `givenName` | Tên chính | "Long" |
| `birthName` | Tên huý | "Tường" — kiêng sau khi cụ mất |
| `posthumousName` | Tên hèm | "Hậu Đạo" — dùng cúng giỗ |

`generationalMid` được quy định bởi **đế hệ thi / phiên hệ thi** — bài thơ
20 chữ vua đặt, mỗi đời 1 chữ. Vd. triều Nguyễn:

> Miên Hồng Ưng Bửu Vĩnh / Bảo Quý Định Long Trường / …

Hai người **cùng dòng họ, cùng đời** sẽ có cùng `generationalMid` — đây là
tín hiệu mạnh thứ hai sau `father_id` cho lineage matcher (xem
[`apps/ai/app/services/match/scorer.py`](../apps/ai/app/services/match/scorer.py)).

## Person.dates — âm + dương

Sổ họ ghi:

> "Cụ sinh ngày 15 tháng Giêng năm Tự Đức thứ 22, mất ngày 7 tháng Ba năm
> Khải Định thứ 4."

Pipeline chuẩn hoá ngày:

```
"Tự Đức 22" → reignYearToSolar() → 1869 (năm âm)
"15 tháng Giêng" + 1869 → lunarToSolar() → 1869-02-25 (dương)
```

Sau khi giải, lưu **cả ba**:

- `birthDateRaw` — chuỗi gốc, để audit
- `birthDateSolar` — `DATE` dương lịch
- `birthDateLunar` — chuỗi `"ÂL YYYY-MM-DD"` (lunar không có DATE type chuẩn)

Tất cả các trường ngày đi kèm `Certainty` enum để biết "đây là dữ liệu cứng
hay suy luận". Một trường `CONFIRMED` cần ≥2 nguồn đối chiếu (xem
`PersonFactSource`).

## Marriage — đa thê

Thời phong kiến hôn nhân nhiều vợ là chuẩn cho gia tộc lớn. Không thể nhồi
vào Person.spouseId. `Marriage` table:

- 1 hàng = 1 cuộc hôn nhân.
- `wifeOrder = 1` → chính thất, 2,3,… → thứ thất / kế thất.
- Con sinh ra trong từng cuộc hôn nhân được phân biệt qua `Person.motherId`,
  không qua hôn nhân — vì có trường hợp con ngoài hôn thú vẫn được ghi vào
  gia phả (do mẹ là người trong họ hoặc do trưởng họ quyết).

## ltree cho cây phả hệ

`Person.lineagePath` là chuỗi `ltree` từ thuỷ tổ. Ví dụ:

```
1            ← thuỷ tổ
1.1          ← con cả
1.1.3        ← cháu thứ 3 của con cả
1.2.1.4      ← chắt thứ 4 của cháu cả của con thứ 2
```

Trigger Postgres sẽ tự cập nhật `lineagePath` khi `fatherId` thay đổi
(xem migration `00000000000001_lineage_path_trigger`). Lý do để DB tính
chứ không phải app:

- Atomicity: thay `fatherId` của 1 người = update path của TẤT CẢ hậu duệ.
- Tránh divergence khi worker và API cùng ghi.

## PersonFactSource — vì sao M-N với fact descriptor?

Một fact (vd. "An sinh năm 1869") có thể được support bởi sổ họ chi giáp,
bia mộ, và một bài phỏng vấn cụ Bốn. Khi cụ Bốn nhớ sai năm, ta cần biết
fact đó đang dựa vào nguồn nào.

```
PersonFactSource:
  personId        → An
  sourceId        → "Sổ họ chi giáp 1923"
  factKey         → "birthDate"
  excerpt         → "Tự Đức 22, tháng Giêng, ngày 15"
  pageRef         → "trang 47, dòng 12"
  ocrRegionId     → id của vùng OCR để click highlight
```

Reviewer mở person trên web thấy ngay từng fact đến từ đâu, click vào sẽ
nhảy đến đúng vùng ảnh sổ họ.

## Snapshot cho Publication

Khi đặt in, snapshot toàn bộ dữ liệu của clan đó thành JSON immutable
(`Publication.snapshotS3Key`). Lý do: sau khi sách in xong, người ta sẽ
tiếp tục bổ sung gia phả số. Bản giấy phải có "ngày chốt dữ liệu" rõ ràng;
nếu tranh chấp, dùng snapshot làm bằng chứng.

## RLS scope

Mọi bảng có `councilId` (trừ `Session`, vì JWT đã ràng buộc qua user).
Postgres RLS policy mặc định:

```sql
CREATE POLICY tenant_isolation ON "Person"
  USING (council_id = current_setting('app.council_id')::uuid);
```

NestJS middleware đặt `SET LOCAL app.council_id = '<jwt.councilId>'` trong
mỗi transaction. Không tin tuyệt đối vào RLS — vẫn lọc trong query — nhưng
RLS là lưới an toàn cuối nếu có bug ở app layer.
