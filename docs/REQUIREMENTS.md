# YÊU CẦU DỰ ÁN — Website demo OANH THƯ Spa-Phun Thêu-Nail

> Nguồn: **Phiếu Dev 78** (file `oanh-thu-spa-phun-theu-nail.pdf`, 2 trang), do sale ghi.
> Đây là **nguồn sự thật duy nhất** về nội dung & phạm vi. Mọi thay đổi phạm vi phải cập nhật file này trước (xem mục 9).

---

## 1. Thông tin phiếu

| Trường | Giá trị |
|---|---|
| STT phiếu | 78 |
| Mã DN (file sale) | DN0083 |
| Sale phụ trách | Khánh Duy |
| Ngày giao hồ sơ | 26/11/2026 |
| **Hạn giao demo** | **26/11/2026** (trùng ngày giao hồ sơ → làm gấp) |
| Ngày gửi khách | _(trống)_ |
| Phản hồi của khách | _(trống)_ |
| Ưu tiên (GĐ chọn) | _(trống)_ |
| Nhắc | _(trống)_ |

**Các ô vàng dev phải điền trên phiếu** (phiếu ghi "3 ô vàng" nhưng thực tế có **4 ô**):

1. Dev phụ trách (chọn tên)
2. Trạng thái demo (chọn)
3. Link demo (dán link)
4. Trạng thái gửi sale (chọn) — chọn **"Xong - chờ sale gửi"** thì phiếu tự đóng.

> Chỉ chọn "Xong - chờ sale gửi" khi demo đã đạt toàn bộ **Definition of Done** ở mục 8.

---

## 2. Thông tin doanh nghiệp

| Trường | Giá trị | Ghi chú khi dùng trên web |
|---|---|---|
| Tên doanh nghiệp | **OANH THƯ Spa-Phun Thêu-Nail** | Viết đúng chính tả, giữ "OANH THƯ" in hoa trong logo/brand |
| Ngành | Spa / Thẩm mỹ / Làm đẹp | |
| Tỉnh / TP | "Vũng Tàu Hồ Chí Minh" | Từ 01/07/2025 Vũng Tàu thuộc TP. Hồ Chí Minh → hiển thị **"Vũng Tàu, TP. Hồ Chí Minh"**. Địa chỉ số nhà/đường **chưa có** → lấy từ Google Maps, đánh dấu chờ xác nhận |
| Người liên hệ | Oanh Thư (chủ tiệm, trực tiếp làm) | |
| SĐT / Zalo | **0765876999** | Hiển thị `0765 876 999`; link gọi `tel:0765876999`; Zalo `https://zalo.me/0765876999` |
| Facebook Page | https://www.facebook.com/profile.php?id=61595225941960 | Trong PDF link bị ngắt dòng — đây là link đã ghép đầy đủ |
| Messenger | `https://m.me/61595225941960` | **Suy ra từ ID Facebook, chưa kiểm chứng** — phải test mở được trước khi giao |
| Google Maps | https://maps.app.goo.gl/v1uZJNQPGzziZNNt5 | Dùng cho nút "Chỉ đường" + iframe bản đồ |
| Website hiện tại | Không có | |
| Khách đồng ý xem demo | Có | |
| Ngôn ngữ | **Tiếng Việt** (chỉ 1 ngôn ngữ) | |
| Logo (Drive) | https://drive.google.com/drive/u/0/folders/1_h9SAkM6cF3lnEPsz5LvfwY5q1LZKVjT | Cùng 1 thư mục với ảnh tư liệu. Bản local: `public/images/main-logo.jpg`, `public/images/temp-logo.png` |
| Ảnh / tư liệu (Drive) | (cùng link trên) | Bản local: `public/images/library/` (81 ảnh tải từ Facebook, tên file chưa phân loại) |

---

## 3. Mục tiêu website

- Phiếu ghi: **"Bán hàng"**. Vì đây là tiệm dịch vụ (không bán sản phẩm vật lý), "bán hàng" được hiểu là **chuyển đổi khách → đặt lịch / gọi / nhắn tin**.
- ⇒ **Không làm giỏ hàng, thanh toán online** (phiếu không yêu cầu).
- Mọi section phải dẫn về một hành động: **Đặt lịch · Gọi · Zalo · Messenger · Chỉ đường**.

## 4. Khách hàng mục tiêu

Nữ **18–45 tuổi** ở **TP. Vũng Tàu**:
- Khách quanh khu vực tiệm
- Nhân viên văn phòng
- Chị em cần làm đẹp **trước dịp lễ, đi chơi**

⇒ Hệ quả thiết kế: **mobile-first** (khách chủ yếu vào từ điện thoại/Facebook/Zalo), chữ dễ đọc, nút bấm to, giọng văn gần gũi, xưng hô "chị/em" hoặc "bạn" nhất quán.

## 5. Dịch vụ chính (đúng 5 nhóm, giữ đúng thứ tự)

| # | Nhóm dịch vụ (tên theo phiếu) |
|---|---|
| 1 | Phun thêu mày – mí – môi |
| 2 | Chăm sóc da, nặn mụn |
| 3 | Gội đầu dưỡng sinh |
| 4 | Nail, makeup, triệt lông body |
| 5 | Nhuộm, duỗi tóc |

- Bảng giá và danh sách dịch vụ trong form đặt lịch **phải dùng chung 5 nhóm này** (một nguồn dữ liệu).
- Nhóm 4 gom 3 dịch vụ khác nhau (nail / makeup / triệt lông body) — trong bảng giá được tách thành các dòng con, nhưng **vẫn nằm dưới nhóm 4**.

## 6. Điểm mạnh / khác biệt (USP)

1. **Làm đẹp trọn gói ở một chỗ**: mày môi, da, gội, nail, tóc.
2. **Chủ tiệm trực tiếp làm**, tiệm nhỏ, gần gũi.
3. **Khách đông dịp lễ** (theo bài đăng Facebook ngày 24/11) → dùng làm lý do "đặt lịch sớm", **không** chế số liệu cụ thể.

## 7. Thiết kế & chức năng

### 7.1 Màu & phong cách
- **Trắng + hồng**, lấy theo nội thất tiệm: ghế trắng, ghế đỏ hồng, trang trí hồng.
- Phong cách: **nhẹ nhàng, nữ tính, gần gũi**.
- Website tham khảo khách thích: _(trống)_ → dev tự chọn, bám đúng mô tả trên.
- **Đã chốt (27/11/2026)** – chi tiết ở `CLAUDE.md` mục 4.1–4.2:
  - Style: Soft UI Evolution + Conversion-Optimized (không gây áp lực) làm chính; Bento Grid cho Dịch vụ; mượn bố cục Trước/Sau của Trust & Authority; Micro-interactions; Accessible & Ethical làm nền.
  - Bảng màu (đề xuất dựa trên nội thất, đã đo tương phản): `#FFFFFF` · blush `#FDF0F4` · pink `#F4B6C8` (chỉ trang trí) · rose `#C2416C` (nút) · rose-deep `#B03A62` (chữ nhấn/giá) · ink `#3A2A30` · muted `#7A6168`.
  - ⚠ Khi có ảnh nội thất và logo gốc chất lượng cao: đối chiếu lại màu rose với màu ghế đỏ hồng thật, cập nhật mục này + nhật ký.

### 7.2 Chức năng bắt buộc (7 mục theo phiếu)

| # | Chức năng | Yêu cầu tối thiểu |
|---|---|---|
| F1 | **Bảng giá theo nhóm dịch vụ** | Chia theo 5 nhóm ở mục 5; dễ xem trên mobile (tab/accordion) |
| F2 | **Đặt lịch hẹn: chọn dịch vụ, ngày giờ** | Trường: họ tên, SĐT (validate số VN), dịch vụ (theo 5 nhóm), ngày, giờ, ghi chú. Không cho chọn ngày quá khứ. Xem cách xử lý gửi form ở `CLAUDE.md` |
| F3 | **Ảnh trước/sau** phun mày môi, chăm sóc da | Chỉ dùng ảnh **thật sự** là trước/sau. Nếu thư viện không có cặp trước/sau → để khung placeholder ghi rõ "chờ ảnh từ tiệm", không ghép ảnh giả |
| F4 | **Nút Gọi, Zalo, Messenger** | Nổi cố định (floating) trên mọi màn hình, không che nội dung/nút submit |
| F5 | **Google Maps** | Bản đồ nhúng + nút "Chỉ đường" mở link Maps ở mục 2 |
| F6 | **Mục ưu đãi** | Section riêng. Nội dung ưu đãi **chưa có** → dùng ưu đãi mẫu, đánh dấu DEMO |
| F7 | Ngôn ngữ Tiếng Việt | Toàn bộ UI, thông báo lỗi, metadata, `lang="vi"` |

### 7.3 Cấu trúc trang gợi ý (1 trang, cuộn dọc)
Header (logo + menu + nút Đặt lịch) → Hero → Giới thiệu/USP → Dịch vụ (5 nhóm) → Bảng giá (F1) → Trước/Sau (F3) → Ưu đãi (F6) → Thư viện ảnh tiệm _(ngoài phiếu, tuỳ chọn)_ → Đặt lịch (F2) → Liên hệ + Bản đồ (F5) → Footer. Floating buttons (F4) toàn trang.

## 8. Definition of Done (trước khi chọn "Xong - chờ sale gửi")

- [ ] Đủ F1–F7, đủ 5 nhóm dịch vụ, đủ 3 USP.
- [ ] Tên tiệm, SĐT, link FB/Zalo/Maps đúng 100% với mục 2; đã bấm thử từng link.
- [ ] Hiển thị tốt ở 360px, 390px, 768px, 1280px; không cuộn ngang.
- [ ] Không còn dấu vết template/dự án cũ (title "Booking Homestay", "Create Next App", màu be `#EFE8DC`...).
- [ ] `npm run lint` và `npm run build` chạy sạch.
- [ ] Mọi nội dung giả định đã nằm trong danh sách mục 10 và được đánh dấu DEMO trong code.
- [ ] Đã deploy, có link demo để dán vào ô vàng.

## 9. Quy trình thay đổi yêu cầu
1. Yêu cầu mới từ sale/khách → cập nhật file này (thêm dòng vào **Nhật ký thay đổi** cuối file) **trước** khi code.
2. Tính năng ngoài phiếu phải ghi rõ "(ngoài phiếu)" và không được làm chậm các mục bắt buộc.

## 10. Thông tin còn thiếu / giả định (phải hỏi sale trước khi lên bản chính thức)

| # | Thiếu | Cách xử lý trong demo |
|---|---|---|
| 1 | Bảng giá thực tế | Giá mẫu, đánh dấu DEMO, có dòng "Giá tham khảo — liên hệ để báo giá chính xác" |
| 2 | Giờ mở cửa | Giờ mẫu, đánh dấu DEMO |
| 3 | Địa chỉ chi tiết | Lấy từ Google Maps nếu xem được; nếu không, chỉ ghi "Vũng Tàu, TP. Hồ Chí Minh" |
| 4 | Nội dung ưu đãi | Ưu đãi mẫu, đánh dấu DEMO |
| 5 | Ảnh trước/sau | 29/11: dùng 13 cặp ảnh trong `public/images/beforeafter` (ảnh ghép sẵn, **không thuộc** kho ảnh Facebook của tiệm, có ảnh mang chữ tiếng Anh "Before/After") – gắn nhãn "Ảnh minh hoạ" + DEMO. Cần tiệm xác nhận nguồn/quyền dùng, hoặc gửi ảnh trước/sau thật của khách đồng ý chia sẻ. Nhóm Gội đầu chưa có ảnh nên tab ẩn |
| 6 | Giới thiệu tiệm / câu chuyện chủ tiệm | Viết ngắn dựa trên USP, không bịa số năm kinh nghiệm, chứng chỉ, giải thưởng |
| 7 | Đánh giá khách hàng | **Không** tạo review giả có tên người thật. Nếu cần, dùng ảnh chụp bình luận thật từ Facebook hoặc bỏ section |
| 8 | Link Messenger | Suy ra từ ID, phải test |
| 8b | **Ghim Google Maps của tiệm** | Link sale đưa (`maps.app.goo.gl/v1uZJNQPGzziZNNt5`) chỉ mở ra **"Vũng Tàu, Hồ Chí Minh" chung** (tâm thành phố 10.3394, 107.0835), không phải vị trí tiệm. Demo tạm nhúng toạ độ này — cần xin link ghim đúng của tiệm |
| 8c | Ảnh cho nhóm 4 (Nail, makeup, triệt lông) và nhóm 5 (Nhuộm, duỗi tóc) | Kho ảnh không có ảnh đạt chuẩn (chỉ có ảnh camera an ninh). 27/11: khách gửi 2 ảnh (`triet-long-minh-hoa.jpg` – gốc chỉ 356×505, `nhuom-toc-minh-hoa.jpg`), đang gắn nhãn "Ảnh minh hoạ" vì chưa xác nhận chụp tại tiệm (28/11: khách yêu cầu bỏ nhãn trên carousel Dịch vụ; Bảng giá vẫn giữ). Ảnh 1 có logo trên áo kỹ thuật viên – cần xác nhận quyền dùng. Nên xin ảnh thật/bản độ phân giải cao |
| 8d | Bảng hiệu trong ảnh tiệm ghi "Thư Beauty" | Khác tên trên phiếu ("OANH THƯ"). 28/11: ảnh slider Hero số 4 (`hero4.png`) để lộ bảng hiệu này (không cắt được vì sẽ mất đầu kỹ thuật viên), dòng chữ phụ trên bảng hiệu trong ảnh bị méo ("Phun Mày mày") — hỏi sale xem đây là tên cũ hay chi nhánh |
| 8e | Ảnh slider Hero `hero2/3/4.png` có dấu ✦ của Gemini ở góc phải dưới | Ảnh đã qua chỉnh sửa AI (làm nét / mở rộng khung). Cần tiệm xác nhận là ảnh thật tại tiệm chỉ được chỉnh, không phải ảnh dựng; nếu có bản gốc chưa qua AI thì nên thay. Dấu ✦ thường bị cắt khỏi khung khi phủ màn hình nhưng không cố ý xoá |
| 9 | Đặt lịch gửi về đâu | Demo không có backend; xem `CLAUDE.md` |
| 10 | Lưu ý / điều cần tránh | Phiếu để trống → áp dụng mặc định trong `CLAUDE.md` |

---

## Nhật ký thay đổi
| Ngày | Người | Nội dung |
|---|---|---|
| 27/11/2026 | Dev | Tạo tài liệu từ Phiếu Dev 78 |
| 27/11/2026 | Dev | Dựng landing page 10 section theo brief thiết kế Trắng – Hồng phấn. Thêm section "Thư viện không gian" (ngoài phiếu). Chọn 8 ảnh từ kho (loại toàn bộ ảnh camera an ninh / ảnh dính sticker lớn), ảnh môi 906490253 xoay 90°. Logo dựng lại bằng chữ (ấn phẩm gốc `main-logo.jpg` là banner ngang) |
| 27/11/2026 | Dev | Áp hệ style đã chốt cho toàn bộ section: đổi bảng màu sang rose `#C2416C` / rose-deep `#B03A62` (màu cũ `#D94E6F` chỉ đạt 3.99:1 với chữ trắng, chưa đủ 4.5:1), Dịch vụ chuyển sang Bento, Trước/Sau dạng so sánh 2 nửa, thêm CTA cho Giới thiệu / Trước-Sau / Không gian, bỏ câu khan hiếm "Số suất giới hạn" ở Ưu đãi, nâng chữ lên ≥ 16px, thêm skip link, focus 3px, phản hồi form (hasFeedback, Đang gửi…, Đã sao chép) |
| 27/11/2026 | Dev | Rà "AI slop" toàn trang: bỏ eyebrow lặp tiêu đề, tiêu đề căn trái chia 2 cột; Giới thiệu đổi từ 3 thẻ icon sang ảnh thật + danh sách; Hero bỏ hoạ tiết/chip nổi/icon cuộn; Dịch vụ bỏ hình minh hoạ, thêm hạng mục tách từ tên nhóm trên phiếu; Trước/Sau bỏ tay nắm giả, giảm khung trống; Ưu đãi bỏ hoạ tiết, nút phụ; bỏ hiệu ứng cuộn & vòng sóng nhấp nháy; chú thích ảnh Hero đổi thành "Ảnh thật tại tiệm" (chưa xác minh người trong ảnh là chủ tiệm) |
| 27/11/2026 | Dev | Làm lại theo ảnh mẫu khách gửi: Header 2 trạng thái (trong Hero cuộn theo trang, trong suốt, không viền; ngoài Hero cố định nền trắng, menu ra giữa); Hero tiêu đề 2 tầng + ảnh mảnh ghép; Giới thiệu "VỀ TIỆM" chữ lớn + ảnh nửa phải; Dịch vụ thành carousel chạy theo cuộn với thẻ phụ xoay 3D; Bảng giá dạng poster (banner + ribbon), giữ tab; Không gian dạng collage tạp chí. Sửa lỗi viền hồng header do CSS toàn cục nằm ngoài layer |
| 27/11/2026 | Dev | Ưu đãi làm lại theo ảnh mẫu voucher: 3 cặp phiếu xếp dọc, hover/chạm để đưa phiếu chi tiết ra trước |
| 27/11/2026 | Dev | Gắn 2 ảnh khách gửi cho thẻ Dịch vụ 4 và 5 (nhãn "Ảnh minh hoạ"); thử tạo ảnh AI qua Pollinations miễn phí nhưng chất lượng kém (ngón tay biến dạng, có watermark) nên không dùng |
| 27/11/2026 | Dev | Ưu đãi: phiếu kiểu danh thiếp chia 2 cột; khách chọn giữ 2 ưu đãi ("Lần đầu trải nghiệm", "Đi cùng hội bạn"). Giới thiệu: đổi ảnh khác Hero (928837648, đã cắt bỏ ảnh chèn + sticker), ảnh sang trái, chữ sang phải |
| 27/11/2026 | Dev | Ưu đãi: phiếu sau thành tấm liền (bỏ cuống/nét đứt); hover → phiếu chi tiết bay ra giữa màn hình kèm nền tối |
| 27/11/2026 | Dev | Ưu đãi: phiếu nổi bồng bềnh rõ hơn (16px, ±1,2°, 2 tấm lệch nhịp), rời chuột đóng ngay. Hero: tiêu đề dùng hiệu ứng FoldText (React Bits) theo yêu cầu khách → thêm dependency `gsap` (ngoại lệ rule "không thêm thư viện animation"). Header mobile: menu mở phủ toàn màn hình + khoá cuộn trang |
| 27/11/2026 | Dev | Hero làm lại theo ảnh mẫu khách gửi ("Skin care"): ảnh môi thật phủ mép trên, mép dưới loang vệt cọ; logo giữa (desktop); tiêu đề "Đẹp hơn / mỗi ngày" + đường kẻ dọc + mô tả, SĐT, icon FB/Zalo/Messenger, nút đặt lịch. Bỏ ảnh mảnh ghép. Ảnh môi này cũng đang dùng ở section Trước/Sau |
| 27/11/2026 | Dev | Hero: đổi ảnh mép trên sang ảnh toàn cảnh tiệm khách gửi (`hero-banner.png`), cắt quanh kỹ thuật viên đang chăm sóc da cho khách, bỏ phần bảng hiệu "Thu Beauty". Header: menu luôn ở giữa kể cả khi đang ở Hero (khách yêu cầu) |
| 27/11/2026 | Dev | Giới thiệu làm lại theo bố cục Hero cũ (khách gửi code mẫu): chữ trái ("Tiệm nhỏ xinh của / Oanh Thư" + mô tả + 3 USP + nút đặt lịch), ảnh mảnh ghép phải. Tách ảnh mảnh ghép thành component dùng chung `PhotoMosaic`. Bỏ chữ ký script tên chủ tiệm (tên đã thành tiêu đề) |
| 27/11/2026 | Dev | Bảng giá làm lại theo poster mẫu khách gửi: tiêu đề "BẢNG / GIÁ" chữ lớn, nhãn nhóm dạng viên thuốc, ảnh dịch vụ khung vòm/tròn xen kẽ theo tab; giữ nguyên thanh tab và cơ chế chuyển tab. Bỏ banner ảnh mi tối màu |
| 27/11/2026 | Dev | Nới khung nội dung toàn trang từ 1200px lên 1920px, lề co giãn 16–96px (khách không muốn khoảng trống 2 mép trên màn lớn); giới hạn bề rộng lưới phiếu ưu đãi (1240px) và mảnh ghép Giới thiệu |
| 27/11/2026 | Dev | Giới thiệu: bỏ khoảng trống giữa chữ và ảnh trên màn lớn – mảnh ghép nằm sát khối chữ, rộng theo màn (≤ 820px, cao gần bằng màn hình); chữ to hơn và rộng tới 680px từ 1280px |
| 27/11/2026 | Dev | Bảng giá: tiêu đề "BẢNG GIÁ" gộp 1 dòng, bỏ nhãn "Giá tham khảo theo nhóm dịch vụ" (khách yêu cầu) – dòng "[DEMO] Giá mẫu… báo giá chính xác" cuối bảng vẫn giữ |
| 27/11/2026 | Dev | Ưu đãi: tiêu đề và mô tả xếp 2 dòng, căn giữa ngang (khách yêu cầu); thêm tuỳ chọn `center` cho `SectionHeading` |
| 27/11/2026 | Dev | Bảng giá: ảnh dịch vụ thêm hiệu ứng phản chiếu theo ReflectiveCard (React Bits) – tự chuyển thể phần nghiêng 3D + vệt lóa sang ảnh thật (`ReflectiveFrame`), không cài bản gốc (thẻ kim loại WebGL không hiện ảnh, kèm huy hiệu "Verified", thêm 2 thư viện icon). Bỏ khoảng trống giữa: cột giá ≤ 600px, cụm giá + ảnh căn giữa, ảnh to hơn |
| 27/11/2026 | Dev | Hero mobile: ảnh mép trên giãn lấp phần cao còn thừa (tối thiểu 34svh) thay vì cao cố định – bỏ khoảng trắng thừa giữa Hero và Giới thiệu; desktop không đổi |
| 28/11/2026 | Dev | Dịch vụ: đổi carousel chạy theo cuộn (sticky) sang coverflow kéo/vuốt theo mẫu motion-plus khách gửi – tự viết lại hiệu ứng, không thêm thư viện; thêm nút ‹ › và phím mũi tên |
| 28/11/2026 | Dev | Dịch vụ: carousel coverflow chạy lại theo cuộn trang (sticky, tự chuyển thẻ kế tiếp kèm hiệu ứng trượt); tiêu đề căn giữa, nội dung thẻ chuyển xuống dưới carousel và căn giữa; bỏ nhãn "Ảnh minh hoạ" trên thẻ 4, 5 (khách yêu cầu) |
| 28/11/2026 | Dev | Hero làm lại theo ảnh mẫu khách gửi: ảnh tiệm phủ toàn màn chạy slider 4 ảnh (hero1–4), mỗi ảnh 5s có zoom nhẹ, thanh tiến trình 4 chặng ở đáy, thẻ thông tin ảnh bên phải, nút tạm dừng; header trong Hero chuyển chữ trắng. Ảnh 1 cắt lại từ bản gốc `hero-banner.png` (hero1.jpg chỉ 1400×420, vỡ khi phủ màn). Ảnh 2–4 có dấu Gemini (mục 10 – 8e) |
| 29/11/2026 | Dev | Giới thiệu: đổi ảnh mảnh ghép bên phải sang ảnh phun môi tại tiệm (gốc 911053073 → `phun-moi-ky-thuat-vien.jpg`), giữ nguyên bố cục ô; bỏ phóng rộng 110% vì chủ thể đã nằm giữa ảnh |
| 29/11/2026 | Dev | Trước/Sau làm lại theo mẫu code khách gửi: tab dịch vụ + khung so sánh kéo được + chú thích ca + danh sách ca. Dùng 13 cặp ảnh từ `public/images/beforeafter` (tách thành cặp 4:5, cắt bỏ chữ in sẵn), loại 7 ảnh (ngoài 5 nhóm, ảnh "sau" có trang điểm, vỡ nét, lộn ngược). Ảnh chưa xác minh là khách của tiệm → nhãn "Ảnh minh hoạ" (mục 10 – 5) |
| 29/11/2026 | Dev | Bảng giá: bỏ khung trắng quanh thẻ hồng – section nền blush tràn viền, kẻ đường hồng mảnh ở mép trên để tách khỏi Dịch vụ; Trước/Sau đổi sang nền trắng để giữ luân phiên trắng ↔ hồng (khách chọn) |
| 29/11/2026 | Dev | Trước/Sau: tiêu đề "Hình ảnh trước – sau" và thanh tab căn giữa ngang (khách yêu cầu) |
| 29/11/2026 | Dev | Không gian làm lại theo ảnh mẫu bìa sau tạp chí khách gửi: tiêu đề lớn căn giữa, 3 cột ảnh so le, ảnh lớn ở giữa; thêm 2 ảnh thật chưa dùng (`cham-soc-da-ao-xanh.jpg`, `moi-sau-phun.jpg`) cho đủ 8 khung; bỏ khung màu lệch + chữ xoay dọc. Hero desktop giới hạn cao tối đa 900px (khách yêu cầu – màn lớn không để Hero chiếm quá cao) |
