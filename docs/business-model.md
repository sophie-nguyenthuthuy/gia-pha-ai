# Mô hình kinh doanh — Gia Phả AI

## Phân khúc khách hàng

### A. Hội đồng gia tộc lớn (B2B-ish) — doanh thu chính

Mua một lần với mục tiêu **in một quyển gia phả công phu** + duy trì app
cho con cháu đóng góp.

| Tier | Quy mô dòng họ | Sản phẩm | Giá tham chiếu (VND) | Lý do giá |
|---|---|---|---|---|
| Vừa | 200–800 nhân khẩu | Gia phả softcover 100 quyển + cây phả hệ A0 + app 1 năm | 120–250 triệu | OCR 50–150 trang sổ họ; in 100 quyển ~30tr |
| Lớn | 1.000–5.000 | Hardcover 2 tập, 200 quyển + A0 + app vĩnh viễn | 400tr–1,2 tỷ | OCR 500+ trang; in deluxe ~200tr; app 5 năm 100tr |
| Quốc tộc / hoàng tộc | >5.000 | Bản giới hạn bìa da, song ngữ Hán–Việt–Anh, bảo tàng số 3D | 1–1,5 tỷ | Nghiên cứu sử song song; dịch tiếng Anh; bảo tàng số |

Vòng bán hàng:

1. **Tiếp cận**: qua thầy gia phả truyền thống (60+ tuổi) — chia commission
   15%. Họ là người dòng họ tin.
2. **Khảo sát**: 1–2 buổi tại từ đường, chụp + đo lường nguồn.
3. **POC**: số hoá 50–100 trang ưu tiên + 1 chương mẫu in. Free.
4. **Hợp đồng**: chia 3 đợt — 30% ký, 40% giao bản thử, 30% giao bản in.
5. **Duy trì**: 24 tháng support; sau đó plan bảo trì 5–15 triệu/năm.

### B. Cháu con — B2C, subscription

App mobile + web cho cá nhân. Giá:

- Free: xem cây phả hệ của chính mình + dòng họ mình.
- Plus 49k/tháng hoặc 490k/năm: tải về quyển PDF mini gia đình mình, in
  cây phả hệ A3.
- Family 99k/tháng: tới 10 thành viên trong cùng gia đình.

Mục đích B2C: kênh chuyển đổi → khi 1 user thấy gia phả dòng họ mình
chưa có trên hệ thống, họ rủ trưởng họ liên hệ (B2B lead).

### C. Bảo tàng & Viện Hán Nôm

Cấp phép OCR engine + dataset annotated cho mục đích nghiên cứu. Pricing
theo project, thường 50–200 triệu/năm. Đây cũng là **kênh thu thập dữ liệu
training** quan trọng cho phase 1–2.

## Chi phí đơn vị

| Khoản | Vừa | Lớn | Heritage |
|---|---|---|---|
| Đi lại + khảo sát + chụp | 8tr | 25tr | 80tr |
| OCR + NER + matching (compute) | 3tr | 12tr | 35tr |
| Reviewer Hán Nôm (con người) | 15tr | 60tr | 200tr |
| Typeset + dàn trang | 10tr | 30tr | 120tr |
| In + đóng quyển | 20tr | 70tr | 250tr |
| App SaaS 1 năm (hosting + support) | 6tr | 20tr | 50tr |
| **Tổng cost** | **62tr** | **217tr** | **735tr** |
| **Giá bán điển hình** | 150tr | 700tr | 1,3 tỷ |
| **Gross margin** | ~59% | ~69% | ~43% |

Heritage tier margin thấp hơn vì có nghiên cứu sử + dịch tiếng Anh — đây
là sản phẩm "showcase", chấp nhận margin thấp để có case study.

## Định vị

**Không cạnh tranh với Ancestry.com**. Ancestry là cây phả hệ cá nhân
hướng phương Tây. Gia Phả AI là **kỷ vật in trên giấy** mà hội đồng gia
tộc đặt chung tâm vào, app chỉ là phụ phẩm.

Đối thủ thật là thầy gia phả truyền thống:

| | Thầy gia phả | Gia Phả AI |
|---|---|---|
| Thời gian | 2–5 năm | 6–12 tháng |
| Giá | 200tr–2 tỷ | 120tr–1,5 tỷ |
| Đọc Hán cổ | Cụ giỏi thì 90%, cụ kém thì 40% | OCR ~85% + reviewer Hán cổ kiểm |
| Lưu trữ | Quyển in duy nhất | Quyển in + app + backup S3 |
| Đóng góp tiếp | Khó (phải gặp cụ chép tay) | App tự đóng góp |
| Lễ nghĩa | Cụ hiểu sâu | Phải làm việc với cụ hướng dẫn |

→ Chiến lược: **đi cùng** chứ không thay thầy gia phả. Chia revenue 15%,
cụ giữ vai trò "chứng giám" đảm bảo dòng họ tin.

## Mốc doanh thu mục tiêu

- **Năm 1**: 10 dòng họ pilot (8 vừa + 2 lớn) — doanh thu ~2,5 tỷ.
- **Năm 2**: 40 dòng họ — doanh thu ~12 tỷ; bắt đầu B2C subscription
  có ý nghĩa (~500 triệu / năm).
- **Năm 3**: 120 dòng họ + 5 hoàng tộc / quốc tộc, doanh thu ~45 tỷ.

Là sản phẩm "long-tail": tổng số dòng họ Việt Nam có gia phả truyền thống
ước tính ~8.000–12.000 trên cả nước (xã hội học từ các viện nghiên cứu
gia tộc). TAM ước tính 4.000–6.000 tỷ VND theo giá hiện tại.
