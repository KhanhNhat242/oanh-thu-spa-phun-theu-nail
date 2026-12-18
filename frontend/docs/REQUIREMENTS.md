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
| F2 | **Đặt lịch hẹn: chọn dịch vụ, ngày giờ** | Trường: họ tên, SĐT (validate số VN), dịch vụ (theo 5 nhóm), ngày, giờ, ghi chú. Không cho chọn ngày quá khứ. Từ 03/12 lịch hẹn được lưu trên server để admin xem (mục 7.4 – C6). Xem cách xử lý gửi form ở `CLAUDE.md` |
| F3 | **Ảnh trước/sau** phun mày môi, chăm sóc da | Chỉ dùng ảnh **thật sự** là trước/sau. Nếu thư viện không có cặp trước/sau → để khung placeholder ghi rõ "chờ ảnh từ tiệm", không ghép ảnh giả |
| F4 | **Nút Gọi, Zalo, Messenger** | Nổi cố định (floating) trên mọi màn hình, không che nội dung/nút submit |
| F5 | **Google Maps** | Bản đồ nhúng + nút "Chỉ đường" mở link Maps ở mục 2 |
| F6 | **Mục ưu đãi** | Section riêng. Nội dung ưu đãi **chưa có** → dùng ưu đãi mẫu, đánh dấu DEMO |
| F7 | Ngôn ngữ Tiếng Việt | Toàn bộ UI, thông báo lỗi, metadata, `lang="vi"` |

### 7.4 CMS quản trị nội dung _(ngoài phiếu – thêm 03/12/2026 theo yêu cầu dev/khách)_

| # | Chức năng | Yêu cầu |
|---|---|---|
| C1 | **Trang đăng nhập admin** (`/admin/login`) | 1 tài khoản, khai báo bằng biến môi trường (`ADMIN_USERNAME`, `ADMIN_PASSWORD_HASH`, `SESSION_SECRET` – xem `.env.example`). Phiên là cookie httpOnly ký HMAC, hết hạn 8 giờ; tick "Ghi nhớ đăng nhập trong 10 ngày" → giữ đăng nhập 10 ngày kể từ lúc đăng nhập (không tự gia hạn), hết hạn bắt buộc nhập lại tài khoản + mật khẩu. Sai mật khẩu 5 lần / 15 phút → khoá tạm theo IP. Không có đăng ký, quên mật khẩu. Mở trang đăng nhập là gọi `/api/health` để đánh thức backend (Render free ngủ sau ~15 phút); chờ quá 6 giây thì báo "máy chủ đang khởi động". Nút "Đăng nhập nhanh" cho tester (thêm lại 18/12): đăng nhập bằng `NEXT_PUBLIC_TESTER_USERNAME` / `NEXT_PUBLIC_TESTER_PASSWORD`, nút luôn hiện, chưa khai báo thì bấm vào báo "Chưa cấu hình tài khoản tester" – tài khoản lộ trong mã nguồn trang nên để trống ở bản giao khách |
| C2 | **Trang quản trị** (`/admin`) – **sửa trực tiếp trên giao diện** (03/12) | Tab trái: Thông tin tiệm & liên hệ (Header + Liên hệ + Footer), Hero, Giới thiệu, Dịch vụ, Bảng giá, Trước – sau, Ưu đãi, Không gian, Đặt lịch, Thùng rác. Bên phải hiển thị CHÍNH section đó của landing page (iframe `/admin/preview`): chữ gõ trực tiếp (viền nét đứt); bấm ảnh → khung nổi đổi ảnh (tải lên JPG/PNG/WebP ≤ 8MB, tự nén ≤ 1920px sang WebP, hoặc chọn ảnh có sẵn) + mô tả ảnh + tâm ảnh; bấm giá / nút Zalo, Facebook, bản đồ → khung nổi sửa số / link; mỗi mục danh sách có thanh công cụ: tay nắm ≡ (giữ và kéo để đổi thứ tự, hoặc phím mũi tên), 👁 hiện/ẩn, 🗑 xoá, và nút "Thêm…". Nút xem Máy tính / Điện thoại (khung tỉ lệ iPhone 16 Pro Max 440×956, thu nhỏ cho vừa vùng xem trước). Không còn form nhập liệu. Lưu xong trang chủ cập nhật ngay |
| C3 | **Cảnh báo chưa lưu** | Đang sửa dở mà chuyển tab → modal: "Lưu và chuyển" / "Không lưu" / "Ở lại". Đóng/tải lại trình duyệt khi chưa lưu → hộp cảnh báo của trình duyệt |
| C4 | **Xoá mềm + Thùng rác** | Xoá một phần tử (ảnh slider, USP, nhóm/dòng giá, ca trước – sau, ưu đãi, ảnh không gian, bước đặt lịch) → chuyển vào tab "Thùng rác", khôi phục về đúng vị trí cũ trong **30 ngày**; quá hạn tự xoá vĩnh viễn (chạy khi server khởi động, mỗi 6 giờ và mỗi lần mở trang quản trị). Có "Xoá vĩnh viễn" từng mục và "Dọn sạch thùng rác" |
| C5 | **Số mục hiển thị cố định** (03/12) | Mỗi danh sách trên trang chủ hiện ĐÚNG số mục mặc định (Hero 4 ảnh, Giới thiệu 3 điểm mạnh, Dịch vụ 5, danh mục Bảng giá 5, danh mục Trước – sau 5, Ưu đãi 2, Không gian 8 ảnh, Đặt lịch 3 bước; Trước – sau theo từng nhóm dịch vụ – nhóm chưa có ca mặc định được hiện 1; Bảng giá theo từng nhóm con / dòng giá – nhóm con mới theo nhóm dài nhất cùng dịch vụ). Thêm mục khi đã đủ → mục mới ẩn sẵn; admin bấm biểu tượng con mắt để chọn mục nào hiện (mục ẩn hiển thị mờ trong trang quản trị). Không lưu được nếu chọn thiếu (vd. 3/4). Xoá mục đang hiện → mục ẩn đầu tiên tự lên thay. Logic chung: `lib/cms/visibility.ts` |

| C6 | **Lịch hẹn khách gửi** (03/12 – thay quy định cũ "form không lưu dữ liệu") | Form Đặt lịch gửi lên server của tiệm (API công khai `POST /api/bookings` của backend CMS, kiểm tra lại toàn bộ dữ liệu: họ tên, SĐT di động 10 số đầu 03 / 05 / 07 / 08 / 09 (từ 18/12), 1 trong 5 nhóm dịch vụ, ngày ≥ hôm nay theo giờ Việt Nam, giờ trong khung mở cửa; mỗi IP tối đa 5 lần / 10 phút; gửi trùng SĐT + ngày + giờ không tạo bản ghi mới). Lưu vào `content/bookings.json`, **không** gửi cho bên thứ ba. Trang quản trị có tab "Lịch hẹn": danh sách (mới gửi lên đầu, số lịch "Mới" trên tab, tự cập nhật mỗi phút), tìm theo tên / SĐT, lọc theo trạng thái và ngày hẹn, bấm gọi / Zalo, trạng thái Mới → Đã liên hệ → Hoàn thành / Đã huỷ; lịch còn "Mới" mà đã qua ngày hẹn tự hiện **"Quá hạn"** (17/12 – có bộ lọc riêng, không tính vào số "Mới", tính từ ngày hẹn nên không lưu database), xoá (vào Thùng rác 30 ngày), xuất file Excel `.xlsx` (từ 18/12 thay CSV – tự tạo trên trình duyệt `lib/xlsx.ts`, không thêm thư viện; cột rộng theo nội dung, dòng tiêu đề cố định + bộ lọc, mọi ô dạng chữ nên SĐT giữ số 0 đầu). Họ tên chỉ nhận chữ cái (có dấu), khoảng trắng, dấu chấm / gạch nối / nháy đơn, ít nhất 2 chữ cái (chặn HTML, emoji, số). Lịch hẹn tự xoá vĩnh viễn **90 ngày sau ngày hẹn** (dữ liệu cá nhân – không giữ lâu hơn cần thiết). Form báo cho khách biết thông tin chỉ dùng để liên hệ xác nhận và tự xoá sau 90 ngày |

- **Giới hạn giữ nguyên phạm vi phiếu**: form Đặt lịch, Ưu đãi, Footer luôn dùng đúng 5 nhóm dịch vụ của phiếu theo thứ tự phiếu (`lib/cms/services.ts` – nhóm bị xoá khỏi carousel thì lấy dữ liệu mặc định). **Ngoại lệ (khách chọn 03/12, lệch phiếu)**: carousel Dịch vụ là danh sách tự do – admin thêm / sửa tên / xoá / kéo đổi thứ tự mọi dịch vụ kể cả 5 nhóm gốc; trang chủ hiện đúng 5 dịch vụ, thêm dịch vụ thứ 6 trở đi phải chọn 5 dịch vụ nào hiện; dịch vụ thêm mới CHỈ hiện ở carousel (không có bảng giá, không vào form đặt lịch). Đổi tên nhóm gốc thì tên mới hiện cả ở form Đặt lịch. **Bảng giá (03/12)**: danh mục (tab) là danh sách riêng `pricing.categories` – admin thêm / sửa tên / đổi ảnh / xoá / kéo đổi thứ tự; trang chủ hiện đúng 5 danh mục; danh mục mới chỉ có ở Bảng giá. Mặc định khởi tạo từ 5 nhóm phiếu. **Trước – sau (03/12)**: tương tự – danh mục (tab) riêng `beforeAfter.categories`, mỗi ca gắn `categoryId`; admin thêm / sửa tên / xoá / kéo đổi thứ tự; trang chủ hiện đúng 5 danh mục và chỉ hiện tab có ca; không xoá được danh mục còn ca. ⚠ Admin có thể làm carousel lệch tên/thứ tự so với phiếu – cần sale xác nhận trước khi giao. Slider Hero cần ≥ 1 ảnh. Form Đặt lịch lưu lịch hẹn trên server của tiệm (C6), **không** gửi dữ liệu khách cho bên thứ ba.
- **Lưu trữ (từ 04/12)**: backend NestJS riêng (thư mục `backend-cms/` cùng repo từ 13/12 – trước là repo `oanh-thu-spa-phun-theu-nail-backend-cms`; MongoDB) – nội dung, thùng rác, lịch hẹn (dữ liệu cá nhân, không sao lưu ra ngoài), ảnh tải lên (từ 18/12 lưu trong MongoDB – collection `cms_media`, không lưu trên đĩa vì đĩa Render free bị xoá khi server ngủ / khởi động lại / deploy; phục vụ qua `/media/...`, frontend chuyển tiếp bằng rewrite). Frontend chỉ còn giao diện, gọi API ở `NEXT_PUBLIC_API_URL` (mặc định `https://oanh-thu-spa-phun-theu-nail-backend-cms.onrender.com`).
- **Hệ quả triển khai**: frontend deploy được ở bất kỳ đâu (kể cả Vercel). Backend phải khai báo origin của frontend trong `CORS_ORIGINS`. Đăng nhập admin dùng token Bearer (cookie không gửi được giữa 2 tên miền) – lưu ở sessionStorage, tick ghi nhớ → localStorage. Admin lưu / xoá / khôi phục xong, trang quản trị báo Next xoá cache nội dung (`refreshSiteAction` → `updateTag`) nên trang chủ cập nhật ngay; nếu báo thất bại (hoặc nội dung đổi không qua trang quản trị) thì tối đa 1 giờ (cache `hours`); backend không phản hồi trong 60 giây → trang chủ tạm dùng nội dung mặc định `data/*.ts`.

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
| 8c | Ảnh cho nhóm 4 (Nail, makeup, triệt lông) và nhóm 5 (Nhuộm, duỗi tóc) | 18/12: carousel Dịch vụ thẻ 4 đổi sang ảnh thật tại tiệm `laser-ky-thuat-vien.jpg` (kỹ thuật viên cầm máy laser – chưa xác minh là máy triệt lông; vẫn chưa có ảnh nail / makeup). Kho ảnh không có ảnh đạt chuẩn (chỉ có ảnh camera an ninh). 27/11: khách gửi 2 ảnh (`triet-long-minh-hoa.jpg` – gốc chỉ 356×505, `nhuom-toc-minh-hoa.jpg`), đang gắn nhãn "Ảnh minh hoạ" vì chưa xác nhận chụp tại tiệm (28/11: khách yêu cầu bỏ nhãn trên carousel Dịch vụ; Bảng giá vẫn giữ). Ảnh 1 có logo trên áo kỹ thuật viên – cần xác nhận quyền dùng. Nên xin ảnh thật/bản độ phân giải cao |
| 8d | Bảng hiệu trong ảnh tiệm ghi "Thư Beauty" | Khác tên trên phiếu ("OANH THƯ"). 28/11: ảnh slider Hero số 4 (`hero4.png`) để lộ bảng hiệu này (không cắt được vì sẽ mất đầu kỹ thuật viên), dòng chữ phụ trên bảng hiệu trong ảnh bị méo ("Phun Mày mày") — hỏi sale xem đây là tên cũ hay chi nhánh |
| 8e | Ảnh slider Hero `hero2/3/4.png` có dấu ✦ của Gemini ở góc phải dưới | Ảnh đã qua chỉnh sửa AI (làm nét / mở rộng khung). Cần tiệm xác nhận là ảnh thật tại tiệm chỉ được chỉnh, không phải ảnh dựng; nếu có bản gốc chưa qua AI thì nên thay. Dấu ✦ thường bị cắt khỏi khung khi phủ màn hình nhưng không cố ý xoá |
| 9 | Đặt lịch gửi về đâu | 03/12: lưu trên server, admin xem ở tab "Lịch hẹn" (mục 7.4 – C6). Chưa có thông báo tức thì (Zalo / email) – nếu tiệm cần thì phải cập nhật tài liệu này trước |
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
| 03/12/2026 | Dev | Thêm CMS (ngoài phiếu, mục 7.4): trang đăng nhập admin, trang quản trị chữ + ảnh theo tab, modal xác nhận lưu khi chuyển tab, xoá mềm vào Thùng rác giữ 30 ngày rồi tự xoá vĩnh viễn. Nội dung chuyển sang `content/content.json` (khởi tạo từ `data/*.ts`); thêm dependency `sharp` để nén ảnh tải lên. Sửa `CLAUDE.md` mục 1, 2, 5, 6 cho phù hợp |
| 03/12/2026 | Dev | Trang đăng nhập admin: thêm ô "Ghi nhớ đăng nhập trong 10 ngày" (mục 7.4 – C1) |
| 03/12/2026 | Dev | Trang quản trị làm lại: bỏ form, sửa trực tiếp trên bản sao section của landing page (iframe `/admin/preview`), khung nổi cho ảnh / giá / link, nút xem Máy tính / Điện thoại; gộp tab Liên hệ & chân trang vào Thông tin tiệm. Section nhận nội dung qua props + bọc chữ/ảnh bằng `components/cms/edit.tsx` (trang chủ không đổi giao diện). Phát hiện lỗi có từ trước: trang chủ không render sẵn trên server (React chuyển sang render ở trình duyệt – "server render was aborted with a request to render on the client") – chưa sửa, cần xử lý riêng vì ảnh hưởng SEO |
| 03/12/2026 | Dev | CMS: số mục hiển thị trên trang chủ cố định bằng số mục mặc định cho mọi danh sách (mục 7.4 – C5); thêm mục mới thì chọn mục nào hiện (trường `hidden`). Hero: nhãn + chú thích ảnh slider sửa trực tiếp trên thanh tiến trình |
| 03/12/2026 | Dev | CMS: thay 2 nút ‹ › đổi thứ tự bằng tay nắm 3 gạch – giữ và kéo phần tử lên/xuống (tự viết bằng Pointer Events, không thêm thư viện; vẫn dùng được phím mũi tên) |
| 03/12/2026 | Dev | CMS – Dịch vụ (ngoài phiếu, khách chọn "mở hoàn toàn"): carousel thêm / sửa tên / xoá / kéo đổi thứ tự dịch vụ, hiện đúng 5 dịch vụ (chọn 5 trên tổng số). Dịch vụ mới chỉ hiện ở carousel; Bảng giá, Đặt lịch, Trước – sau, Ưu đãi, Footer giữ 5 nhóm của phiếu (`fixedServices`). Lệch quy tắc "5 nhóm cố định" cũ – đã sửa mục 7.4 và CLAUDE.md mục 1, 2 |
| 03/12/2026 | Dev | CMS – Bảng giá: giá phải lớn hơn 0đ mới lưu được (dòng mới thêm hiện "Nhập giá" viền đỏ); bỏ ô "Đơn vị" trong khung sửa giá (đơn vị có sẵn trong dữ liệu vẫn hiển thị); thanh công cụ dòng giá / nhóm con luôn hiện, dòng giá đặt ở đầu dòng bên trái |
| 03/12/2026 | Dev | CMS – Bảng giá: thêm / sửa (tên, ảnh) / xoá / kéo đổi thứ tự danh mục (tab), hiện đúng 5 danh mục. Dữ liệu chuyển từ `pricing.groups` (theo 5 mã dịch vụ) sang `pricing.categories`; nội dung đã lưu dạng cũ tự chuyển khi đọc (giữ giá đã sửa). Ảnh Bảng giá tách khỏi ảnh carousel Dịch vụ. Danh mục mới chỉ có ở Bảng giá (khách chọn) |
| 03/12/2026 | Dev | CMS – Dịch vụ: trong trang quản trị carousel không chạy theo cuộn / không sticky (khung xem trước thấp làm khuất tên, mô tả, thanh công cụ); chuyển thẻ bằng ‹ ›, kéo, bấm thẻ. Trang chủ giữ nguyên |
| 03/12/2026 | Dev | CMS – Trước – sau: thêm / sửa tên / xoá / kéo đổi thứ tự danh mục (tab), hiện đúng 5 danh mục; ca gắn `categoryId` (thay `serviceId`), chọn danh mục của ca trong trang quản trị. Không xoá được danh mục còn ca. Nội dung đã lưu dạng cũ tự chuyển khi đọc; ca dạng cũ trong Thùng rác vẫn khôi phục được. Danh mục mới chỉ có ở Trước – sau |
| 03/12/2026 | Dev | CMS – Trước – sau: sửa trực tiếp từng ca ngay trong danh sách (gõ "Tình trạng ban đầu" / "Dịch vụ thực hiện", bấm ảnh nhỏ để đổi ảnh trước + ảnh sau); thanh công cụ ca luôn hiện |
| 03/12/2026 | Dev | Form Đặt lịch lưu lịch hẹn lên server (`content/bookings.json`) + tab "Lịch hẹn" trong trang quản trị: tìm, lọc, đổi trạng thái, xoá vào Thùng rác, xuất CSV; tự xoá 90 ngày sau ngày hẹn (mục 7.4 – C6). Khách đồng ý đổi quy định cũ "form không có backend" – đã sửa `CLAUDE.md` mục 1, 6 |
| 04/12/2026 | Dev | Tách backend: bỏ toàn bộ logic server khỏi repo frontend (Server Action, lưu file JSON, phiên cookie, giới hạn IP, proxy `/admin`, tự dọn quá hạn, route `/media`, dependency `sharp`). Landing page + trang quản trị gọi API backend NestJS (`NEXT_PUBLIC_API_URL`); đăng nhập bằng token Bearer; trang chủ cập nhật sau tối đa ~1 phút khi admin lưu. Sửa mục 7.4 và `CLAUDE.md` mục 2, 5, 6 |
| 04/12/2026 | Dev | Metadata (title, mô tả, Open Graph) lấy tên + SĐT từ `data/site.ts` thay vì nội dung CMS – gọi backend trong `generateMetadata` bị Next báo "uncached data" mỗi khi cache 1 phút hết hạn. Hệ quả: admin đổi tên tiệm / SĐT trong CMS thì metadata không đổi theo (phải sửa `data/site.ts`) |
| 04/12/2026 | Dev | Trang chủ: bọc nội dung trong `<Suspense>` ngay trong `app/page.tsx` – cache nội dung 1 phút hết hạn thì Next dev báo "uncached data during a navigation". HTML tĩnh khi build vẫn chứa đủ nội dung (đã kiểm tra) |
| 04/12/2026 | Dev | Trang chủ cập nhật ngay khi admin lưu (trước đó trễ ~1 phút): `getContent` gắn tag `cms-content`, trang quản trị gọi `refreshSiteAction` (xác thực token qua backend, `updateTag`) sau khi lưu / xoá / khôi phục nội dung; cache đổi từ `minutes` sang `hours` làm lưới an toàn. Ngoại lệ rule "không Server Action" – đã ghi ở `CLAUDE.md` mục 5 |
| 04/12/2026 | Dev | Trang đăng nhập admin: thêm nút "Đăng nhập nhanh" cho tester (mục 7.4 – C1) – vẫn lấy token qua backend bằng tài khoản tester khai báo ở biến môi trường `NEXT_PUBLIC_TESTER_*`; nút luôn hiện, chưa khai báo thì báo lỗi cấu hình khi bấm |
| 13/12/2026 | Dev | Sửa 24 lỗi theo báo cáo tester 07/12 (mục 7.4 – C1). **Bảo mật**: gỡ nút "Đăng nhập nhanh" + biến `NEXT_PUBLIC_TESTER_*` (mật khẩu bị nhúng vào mã nguồn trang công khai → phải đổi mật khẩu admin + `SESSION_SECRET`, xoá 2 biến trên Vercel) |
| 13/12/2026 | Dev | **SEO**: sửa lỗi có từ 03/12 – trang chủ không render sẵn trên server. Nguyên nhân: với `cacheComponents`, `AntdRegistry` (Math.random) và hook style antd (Date.now) làm Next huỷ phần dựng sẵn → HTML không có H1 / ảnh / chữ. Chuyển `AntdRegistry` xuống `app/admin/layout.tsx`; form Đặt lịch vẽ khung tĩnh lúc dựng sẵn, gắn form antd khi đã chạy trên trình duyệt. Thêm `robots.txt`, `sitemap.xml`, canonical, `og:url` (`NEXT_PUBLIC_SITE_URL`) |
| 13/12/2026 | Dev | Thêm trang `/chinh-sach-bao-mat` (ngoài phiếu – tester yêu cầu vì form thu thập họ tên + SĐT), link ở form Đặt lịch và Footer |
| 13/12/2026 | Dev | Bỏ chữ "DEMO" / "giờ mẫu" hiển thị cho khách (phiếu Ưu đãi, Liên hệ, Đặt lịch) – dữ liệu vẫn đánh dấu DEMO trong code và mục 10. Chip "Sửa SĐT & giờ mở cửa" đồng bộ SĐT / SĐT hiển thị / giờ mở – đóng / chữ giờ mở cửa |
| 13/12/2026 | Dev | Mobile: nút liên hệ nổi (F4) thu thành 1 nút mở 3 kênh để không che nội dung; nút "Đặt lịch làm đẹp" cuộn thẳng tới form; lịch chọn ngày / danh sách giờ không tràn khỏi màn; Bảng giá có mũi tên + mép mờ báo cuộn tab; Không gian 2 cột cùng tỉ lệ 4:5; Footer 2 cột gọn. Ảnh Hero tính `sizes` theo chiều cao màn (hết mờ trên điện thoại) |
| 13/12/2026 | Dev | Hiệu năng: bỏ 2 độ đậm font không dùng (Be Vietnam Pro 300 / 700), `sizes` ảnh Không gian theo số cột từng khung. Quản trị: tải lại giữ tab (`?muc=`), lỗi kiểm tra dữ liệu báo bằng câu dễ hiểu + vị trí, bảng Lịch hẹn vừa màn 1366px, khung sửa ảnh cuộn được bên trong |
| 13/12/2026 | Dev | Gộp repo: `frontend/` (Next.js, Vercel – Root Directory `frontend`) + `backend-cms/` (NestJS, Render – Root Directory `backend-cms`) trong cùng 1 repo GitHub. `backend-cms` trước bị lưu nhầm thành submodule hỏng (không có code) → đổi thành thư mục thường; `.env` không đưa lên |
| 17/12/2026 | Dev | Quản trị – Lịch hẹn: lịch còn "Mới" mà đã qua ngày hẹn tự hiện trạng thái "Quá hạn" (mục 7.4 – C6), có bộ lọc riêng, không còn tính vào số lịch "Mới" trên tab; xuất CSV ghi đúng trạng thái này |
| 17/12/2026 | Dev | Hero trên điện thoại: dùng ảnh cắt dọc 3:4 riêng (`hero-mobile-*.jpg`, bảng `heroMobileImages` trong `data/gallery.ts`, component `HeroImage`) – hết mờ, hết lộ bình nước. Tâm ảnh admin chỉnh chỉ áp dụng cho ảnh ngang; admin đổi ảnh khác thì điện thoại dùng ảnh admin chọn. Ảnh "Chăm sóc da" bản gốc chỉ cao 752px – cần xin tiệm ảnh lớn hơn |
| 17/12/2026 | Dev | Tốc độ trang chủ: bỏ `<Suspense>` ở `app/page.tsx` + `app/layout.tsx` (nội dung nằm trong khối ẩn chờ script), slider chỉ tải ảnh đầu lúc mở trang, không tải trước font tiêu đề / script |
| 18/12/2026 | Dev | Form Đặt lịch trên điện thoại: lịch chọn ngày rộng ~414px (ô ngày 54px tính theo `controlHeight` 48) tràn màn hình, vỡ giao diện → token antd `DatePicker.cellWidth` 40px, lịch còn 316px |
| 18/12/2026 | Dev | Font (báo cáo tester 07/12 – 22 file font): chuyển từ `next/font/google` sang font tự host `app/fonts/` (`next/font/local`), mỗi độ đậm 1 file chỉ chứa chữ Latin + tiếng Việt → tối đa 6 file (~200KB). Nguyên nhân: Google chia mỗi độ đậm thành 3 file và chữ ư ơ ă đ ĩ ũ thuộc cả dải latin-ext nên trang tiếng Việt luôn tải đủ 3. Ảnh Không gian tải đúng cỡ khung đã sửa từ 13/12 |
| 18/12/2026 | Dev | Backend: ảnh admin tải lên lưu vào MongoDB (collection `cms_media`) thay cho ổ đĩa server – đĩa của Render gói miễn phí bị xoá mỗi lần server ngủ / khởi động lại / deploy nên ảnh tải lên sẽ mất. Đường dẫn `/media/<uuid>.webp` giữ nguyên (frontend không đổi). Bỏ biến `UPLOAD_DIR`; ảnh cũ trên đĩa chuyển vào database bằng `npm run media:import` |
| 18/12/2026 | Dev | Thêm lại nút "Đăng nhập nhanh" ở `/admin/login` (gỡ ngày 13/12) theo yêu cầu – giống bản 04/12, dùng `NEXT_PUBLIC_TESTER_*`. ⚠ Mật khẩu tester nhúng vào mã nguồn trang công khai: không dùng mật khẩu admin thật, để trống 2 biến ở bản giao khách |
| 18/12/2026 | Dev | Quản trị: khung xem "Điện thoại" đổi từ rộng 390px × cao theo vùng xem trước sang đúng viewport iPhone 16 Pro Max (440×956, bo góc 55), cả khung thu nhỏ theo tỉ lệ cho vừa vùng xem trước (mục 7.4 – C2) |
| 18/12/2026 | Dev | Quản trị – Lịch hẹn: nút "Xuất CSV" đổi thành "Xuất Excel" (`.xlsx`, mục 7.4 – C6). CSV không lưu được độ rộng cột → Excel mở ra cột hẹp, chữ bị khuất, ngày hiện "#####". File `.xlsx` tự tạo trên trình duyệt (`lib/xlsx.ts`, không thêm thư viện): cột rộng theo nội dung (Họ tên ≤ 32, Dịch vụ ≤ 36, Ghi chú ≤ 50 ký tự, dài hơn thì xuống dòng trong ô), dòng tiêu đề in đậm cố định + bộ lọc |
| 18/12/2026 | Dev | Dịch vụ – thẻ 4 "Nail, makeup, triệt lông body": thay ảnh khách gửi `triet-long-minh-hoa.jpg` (gốc 356×505, vỡ nét trên thẻ 750px) bằng ảnh thật tại tiệm `laser-ky-thuat-vien.jpg` (gốc 920340260, 947×710, cắt bỏ sticker "THỨ HAI" che mặt khách và bảng hiệu "Thu Beauty"); bỏ nhãn minh hoạ. Không chọn ảnh 921772089 (thao tác laser vùng vai) vì có sticker trái tim che mặt khách giữa khung. Ảnh Bảng giá nhóm này giữ nguyên. Nội dung đã lưu trong MongoDB không tự đổi – admin chọn lại ảnh trong CMS (mục 10 – 8c) |
| 18/12/2026 | Dev | Form Đặt lịch – SĐT: chỉ nhận số di động Việt Nam `^0(3\|5\|7\|8\|9)[0-9]{8}$` (trước chỉ cần 10 số bắt đầu bằng 0 nên lọt "0000000000", số bàn 02…) – áp dụng cả frontend `BookingForm.tsx` lẫn backend `booking-rules.ts` (+ test). Ô nhập dùng `inputMode="numeric"` (bàn phím số), tự lọc ký tự không phải số, tối đa 10 số, dán "+84…" tự đổi về "0…"; báo lỗi rõ thiếu mấy số / sai đầu số. Lịch hẹn cũ đã lưu không bị ảnh hưởng (mục 7.4 – C6) |
| 18/12/2026 | Dev | Bảng giá (mobile): bỏ lớp mờ dần ở 2 mép thanh tab (khách không muốn tab bị che mờ); nút ‹ › chuyển ra 2 bên NGOÀI vùng cuộn tab (trước nằm đè lên chữ tab), luôn giữ chỗ để vùng tab không nhảy khi cuộn tới đầu / cuối |
| 18/12/2026 | Dev | Trước – sau, nhóm "Phun thêu mày – mí – môi": 2 cặp ảnh `phun-may-1`, `phun-may-2` bị xoay ngang 90° (ảnh gốc chụp khách nằm) → tách lại từ ảnh gốc, xoay đúng chiều gương mặt, cắt 4:5 quanh 1 bên mày + mắt. Ảnh nhỏ hơn trước (nửa ảnh gốc hẹp) – nên xin tiệm ảnh lớn hơn. Đường dẫn ảnh giữ nguyên nên nội dung CMS không cần sửa |
