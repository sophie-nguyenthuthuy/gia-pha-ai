# Tuân thủ pháp luật Việt Nam — Gia Phả AI

Tài liệu này tổng hợp các quy định pháp luật liên quan tới việc số hoá và
lưu trữ gia phả dòng họ. Mỗi điều khoản gắn một mã định danh ổn định
(`ART-…`) để liên kết từ code/log/PR.

## 1. Bảo vệ dữ liệu cá nhân — Nghị định 13/2023/NĐ-CP

Mã: `ART-PDPD-2023-13`. Hiệu lực 01/07/2023.

Tên thật, năm sinh, ảnh chân dung, mối quan hệ huyết thống — **đều** là dữ
liệu cá nhân theo Điều 2.1 và 2.2. Dữ liệu của người đã mất vẫn được bảo
vệ "ở mức cần thiết để bảo vệ phẩm giá và quyền của thân nhân" (Điều 4).

### Nghĩa vụ vận hành

| Điều khoản | Yêu cầu hệ thống đáp ứng |
|---|---|
| Điều 11 — Đồng ý | `ConsentRecord` cho mỗi người còn sống; không hiện trên web nếu không có consent. Form đồng ý bằng tiếng Việt, in được. |
| Điều 14 — Rút lại đồng ý | Endpoint `DELETE /api/persons/:id/consent` xoá field public; data vẫn lưu cho clan use offline. |
| Điều 18 — Quyền truy cập / sao / chỉnh sửa | Export JSON + CSV; cập nhật qua `Contribution`. |
| Điều 19 — Quyền xoá | Hard delete sau 30 ngày grace; trong 30 ngày chỉ soft-delete để recover khi nhầm. |
| Điều 26 — Lưu trữ trong nước | DB + S3 đặt tại DC Việt Nam (FPT/CMC/Viettel IDC). Backup không xuất biên. |
| Điều 38 — DPIA | Bắt buộc; mẫu trong `docs/dpia-template.md`. |
| Điều 43 — Báo cáo vi phạm | 72h tới Bộ Công an A05 nếu rò rỉ. Runbook ở `docs/incident-response.md`. |

### Quyết định kiến trúc rút ra

- **Người sống cần consent rõ ràng**. Mặc định `isLiving=true` ẩn họ tên + ảnh
  ngoài hội đồng cho tới khi user check vào form consent.
- **Người mất**: hiển thị mặc định cho thành viên dòng họ, nhưng phải có
  flag `displayPubliclyAllowed` ở `Clan` level — trưởng họ quyết.
- **Audit log**: ai xem hồ sơ ai, ghi lại; user có quyền yêu cầu log của
  chính mình (Điều 9.1 — "quyền được biết").

## 2. Luật Hộ tịch 2014

Mã: `ART-HOTICH-2014-04`. Đặc biệt Điều 4 (giá trị pháp lý chỉ thuộc về
sổ hộ tịch nhà nước).

→ **Hệ thống Gia Phả AI KHÔNG thay thế giấy khai sinh, khai tử, kết hôn.**
Mọi trang xuất ra phải có footer: *"Đây là bản ghi gia tộc, không có giá
trị pháp lý về quan hệ huyết thống. Để xác lập pháp lý, xin liên hệ UBND
cấp xã."*

## 3. Luật Di sản văn hóa 2001 (sửa đổi 2009)

Mã: `ART-DSVH-2009-32`.

Hoành phi, câu đối, sắc phong, bia đá có thể được xếp hạng **di vật** /
**cổ vật** / **bảo vật quốc gia**. Số hoá phục vụ bảo tồn được khuyến
khích (Điều 32, Điều 41) **nhưng**:

- Không số hoá để buôn bán → chính sách `Source.shareKind` không có giá trị
  `SALE` hay `EXPORT_OFFER`.
- Khi nguồn được hội đồng đánh dấu là di vật xếp hạng, ảnh gốc chỉ tải về
  được cho user có role `COUNCIL` trở lên.

## 4. Sáp nhập đơn vị hành chính 2025 — NĐ 110/2025/NĐ-CP

Mã: `ART-HCQG-2025-110`. Hiệu lực 01/07/2025.

Tên tỉnh / huyện / xã trong sổ họ chép trước 2025 cần ánh xạ sang đơn vị
hiện tại. Bảng tham chiếu ở `packages/shared/admin-divisions.ts`; bundle
JSON load lazy do bộ Nội Vụ phát hành tự động.

Trong UI, hiển thị **song song**: "phủ Hoài Đức (xưa) → xã Trung Văn,
Hà Nội (nay)". Người dùng vẫn search theo tên cũ.

## 5. Luật Sở hữu trí tuệ (sửa đổi 2022)

Mã: `ART-IP-2022-07-VBHN`.

Sổ họ chép tay > 75 năm sau khi tác giả mất là **public domain**
(Điều 27.1). Sổ chép sau 1950 có thể vẫn được bảo hộ — cần xác minh.
Khi không rõ, mặc định **chỉ chia sẻ trong nội bộ dòng họ**, không public.

Hoành phi câu đối: tác giả là vô danh đại đa số → coi như folklore, không
có chủ thể quyền. Tuy nhiên nhà thờ họ là cơ sở thờ tự — ảnh chụp cần
được sự đồng ý của ban trị sự (không phải vấn đề luật, là vấn đề lễ
nghĩa, vẫn ghi vào `Source.recordedBy`).

## 6. Thanh toán

Mã: `ART-NHTT-2024-52` (TT 52/2024/TT-NHNN về thanh toán nội địa).

- Thanh toán bằng VND duy nhất; không hỗ trợ crypto.
- Phương thức: VNPay, MoMo, ZaloPay, chuyển khoản qua QR VietQR.
- Hoá đơn điện tử bắt buộc (NĐ 123/2020/NĐ-CP — `ART-HDDT-2020-123`); sinh
  qua tích hợp Misa / Viettel eInvoice.

## 7. Bản đồ điều khoản → code

| Mã | File / hàm |
|---|---|
| ART-PDPD-2023-13-11 | `packages/db/prisma/schema.prisma` ConsentRecord |
| ART-PDPD-2023-13-14 | `apps/api/src/modules/identity/consent.controller.ts` (TODO) |
| ART-PDPD-2023-13-26 | `infra/terraform/` data residency = ap-southeast-1 only |
| ART-HOTICH-2014-04 | `apps/web/src/components/publication-footer.tsx` (TODO) |
| ART-DSVH-2009-32 | `apps/api/src/modules/source/heritage-policy.ts` (TODO) |
| ART-HCQG-2025-110 | `packages/shared/src/admin-divisions.ts` |
