@AGENTS.md
@docs/REQUIREMENTS.md

# RULES — Website demo OANH THƯ Spa-Phun Thêu-Nail

Các rule dưới đây **bắt buộc** cho mọi thay đổi trong repo (code, nội dung, ảnh, config).
Khi rule mâu thuẫn với yêu cầu mới: dừng lại, hỏi, rồi cập nhật `docs/REQUIREMENTS.md` + file này trước khi code.

## 0. Trước khi làm bất cứ việc gì
1. Đọc `docs/REQUIREMENTS.md`. Mọi tính năng/nội dung phải truy được về một mục trong đó (F1–F7, mục 5, mục 6...).
2. Next.js trong repo là **16.4.6** (có breaking changes so với kiến thức cũ). Trước khi dùng API nào của Next, đọc guide tương ứng trong `node_modules/next/dist/docs/` (vd. `01-app/01-getting-started/08-caching.md`, `12-images.md`, `13-fonts.md`, `14-metadata-and-og-images.md`). Không đoán API.
3. Kiểm tra code hiện có để tái sử dụng — không tạo component/hàm trùng chức năng.

## 1. Phạm vi
- **Bắt buộc**: đủ 7 chức năng F1–F7, đủ 5 nhóm dịch vụ đúng tên & đúng thứ tự (dữ liệu mặc định + Bảng giá / Đặt lịch / Trước – sau), đủ 3 USP. Ngoại lệ khách chọn 03/12: carousel Dịch vụ cho admin thêm / sửa / xoá dịch vụ tự do (REQUIREMENTS 7.4).
- **Không làm**: giỏ hàng, thanh toán, tài khoản khách hàng, đa ngôn ngữ, blog — trừ khi `REQUIREMENTS.md` được cập nhật.
- **CMS admin** (ngoài phiếu, `REQUIREMENTS.md` mục 7.4): chỉ 1 tài khoản admin qua biến môi trường; sửa nội dung landing page + xem / xử lý lịch hẹn khách gửi từ form Đặt lịch (C6, khách đồng ý 03/12). Không mở rộng thêm thành quản lý khách (hồ sơ, lịch sử, chăm sóc khách…), đơn hàng, thanh toán.
- Tính năng ngoài phiếu: chỉ thêm khi F1–F7 đã xong, và đánh dấu "(ngoài phiếu)" trong `REQUIREMENTS.md`.

## 2. Nội dung — trung thực tuyệt đối
- **Không bịa** thông tin có thể kiểm chứng: số năm kinh nghiệm, số khách, chứng chỉ, giải thưởng, tên/ảnh khách hàng, đánh giá sao, địa chỉ cụ thể.
- **Không** dùng tuyên bố tuyệt đối/y khoa cho dịch vụ thẩm mỹ: "100% không đau", "vĩnh viễn", "trị dứt điểm mụn", "cam kết hiệu quả tuyệt đối", "an toàn tuyệt đối".
- **Không** gắn nhãn "trước/sau" cho ảnh không phải trước/sau thật. Không ghép/chỉnh ảnh để tạo hiệu ứng trước/sau.
- Mọi dữ liệu giả định (giá, giờ mở cửa, ưu đãi, địa chỉ...) phải:
  - có giá trị mặc định trong thư mục `data/` (không hard-code trong JSX) – bản đang chạy lấy từ backend CMS (`GET /api/content`; backend khởi tạo từ bản sao `data/`; frontend dùng `lib/cms/defaults.ts` khi backend lỗi),
  - có comment `// DEMO: chờ tiệm xác nhận`,
  - được liệt kê trong mục 10 của `REQUIREMENTS.md`.
- Thông tin liên hệ (tên, SĐT, link FB/Zalo/Messenger/Maps) chỉ khai báo **một lần** (mặc định `data/site.ts` → nội dung CMS `site`). Server Component lấy qua `getContent()` (`lib/cms/content.ts`), Client Component lấy qua `useContent()` (`components/providers/ContentProvider.tsx`) – không import thẳng `data/*` trong section. Giá trị mặc định phải khớp 100% mục 2 của `REQUIREMENTS.md`.
- Danh sách dịch vụ chỉ khai báo **một lần** (mặc định `data/services.ts` → CMS `services`). Carousel Dịch vụ dùng thẳng `services.items` (danh sách tự do, hiện 5 mục); Bảng giá dùng danh mục riêng `pricing.categories` (tên + ảnh + nhóm con, admin thêm / xoá được); Trước – sau dùng danh mục riêng `beforeAfter.categories` (ca gắn `categoryId`); select form Đặt lịch, Ưu đãi, Footer dùng `fixedServices()` (`lib/cms/services.ts`) – luôn đúng 5 nhóm của phiếu.
- Chữ hiển thị trên landing page (tiêu đề, mô tả section) phải nằm trong nội dung CMS (`lib/cms/types.ts`) để admin sửa được; thêm chữ mới → thêm trường vào types + `defaults.ts` + `schema.ts`, rồi bọc chỗ hiển thị bằng component sửa trực tiếp (xem mục 5 – CMS sửa trực tiếp).

## 3. Ngôn ngữ & giọng văn
- 100% tiếng Việt có dấu, chuẩn chính tả. Không để sót chữ tiếng Anh trên UI (kể cả placeholder, thông báo lỗi antd → dùng locale `vi_VN` của antd).
- `<html lang="vi">`. Metadata (title, description, Open Graph) bằng tiếng Việt, nhắc "Vũng Tàu".
- Giọng văn nhẹ nhàng, gần gũi, nữ tính; câu ngắn; xưng hô nhất quán trong toàn site (chọn một: "chị em"/"bạn" — không trộn).
- Tên thương hiệu viết đúng: **OANH THƯ Spa-Phun Thêu-Nail**. Địa danh: **Vũng Tàu, TP. Hồ Chí Minh**.
- Định dạng: SĐT `0765 876 999`, ngày `dd/mm/yyyy`, giờ `HH:mm`, tiền `150.000đ`.

## 4. Thiết kế
- Màu chủ đạo **trắng + hồng** (theo ghế trắng, ghế đỏ hồng của tiệm). Khai báo màu một lần dưới dạng token trong `app/globals.css` (`@theme`) và đồng bộ sang `ConfigProvider` của antd (`colorPrimary`...). Không hard-code mã màu rải rác trong component.
- Xoá dấu vết dự án cũ: màu be `#EFE8DC`, `.glass-panel` tông be, title "Booking Homestay", nội dung template create-next-app.
- **Không** bật dark mode tự động theo hệ thống (bỏ override `prefers-color-scheme: dark`) — thương hiệu là nền trắng-hồng.
- Font phải hỗ trợ tiếng Việt: tự host bằng `next/font/local` trong `app/fonts/` (từ 18/12 – mỗi độ đậm 1 file woff2 đã cắt còn Latin + tiếng Việt; `next/font/google` tách 3 file latin / latin-ext / vietnamese mỗi độ đậm và trang tiếng Việt tải đủ cả 3). Thêm độ đậm → cắt từ bản gốc google/fonts bằng `pyftsubset` cùng dải ký tự, kèm file `OFL-*.txt`. Bộ font cố định: **Playfair Display** (tiêu đề, `font-heading`) + **Be Vietnam Pro** (thân, `font-sans`) + **Dancing Script** (`font-script`, CHỈ cho logo chữ và câu nhấn ngắn ≤ 6 chữ). Không thêm font khác.
### 4.1 Hệ style (đã chốt – áp dụng cho mọi section mới)
| Vai trò | Style | Áp dụng |
|---|---|---|
| Chính | **Soft UI Evolution** | Nền trắng, khối blush, thẻ bo 16–20px, bóng mềm nhiều lớp (`shadow-soft` / `shadow-lift`), chuyển động 200–300ms |
| Chính | **Conversion-Optimized** (bản không gây áp lực) | Mỗi section có lối đặt lịch (CTA). **Cấm**: đếm ngược, "chỉ còn X suất", màu cảnh báo khẩn cấp, số liệu khan hiếm. Ưu đãi DEMO không được tạo cảm giác khan hiếm giả; USP "khách đông dịp lễ" chỉ dùng câu nhẹ "nên đặt lịch sớm" |
| Bổ trợ | **Bento Box Grid** | Chỉ cho section Dịch vụ: nhóm 1 là ô lớn (cao 2 hàng), desktop 3 cột → tablet 2 → mobile 1 (ô nhỏ thành thẻ ngang) |
| Mượn một phần | **Trust & Authority** | Chỉ mượn bố cục so sánh Trước/Sau (2 nửa + tay nắm giữa). Không dùng chứng chỉ, huy hiệu, số liệu uy tín |
| Bổ trợ | **Micro-interactions** | Phản hồi nhấn `active:scale-[0.97]` 100ms, hover 150–200ms, tab bảng giá, `hasFeedback` khi nhập SĐT, trạng thái "Đang gửi…", "Đã sao chép", dấu tích `.success-pop` |
| Nền tảng | **Accessible & Ethical** | Chữ nội dung ≥ 16px (nhãn phụ ≥ 13px), vùng chạm ≥ 44px, focus 3px `rose-deep`, link "Bỏ qua tới nội dung chính", `prefers-reduced-motion`, popup trả focus đúng chỗ |

**Style bị loại** (không dùng dù có màu hồng): Claymorphism (quá trẻ con, không hợp thủ thuật có dùng kim), Y2K / Memphis / Gen Z Chaos / Vaporwave (chói, hỗn loạn), Glassmorphism / Aurora (rủi ro tương phản, nặng), Neumorphism (tương phản thấp), Nature Distilled (be/nâu – trái yêu cầu), Minimalism lạnh (trái USP "gần gũi").

### 4.1b Chống "AI slop" (bắt buộc – kiểm bằng ảnh chụp thật trước khi báo xong)
Không dùng các khuôn quen thuộc không mang thông tin:
- **Eyebrow lặp tiêu đề** ("— Về tiệm —" trên "Tiệm nhỏ xinh…"). Tiêu đề section dùng `SectionHeading`: căn trái, desktop chia 2 cột (tiêu đề | mô tả). Không căn giữa mọi section theo cùng một khuôn.
- **Hàng 3 thẻ icon + tiêu đề + đoạn văn bằng nhau**, số "01 02 03" mờ không thể hiện thứ tự thật. Ưu tiên ảnh thật + danh sách có đường kẻ (`dl`/`ol` + `divide-y`). Chỉ đánh số khi là quy trình thật (vd. 3 bước đặt lịch).
- **Hoạ tiết lấp chỗ**: lưới chấm, đốm mờ (blur blob), sparkle bay, gạch chân nguệch ngoạc, chip nổi đè ảnh, viền lệch sau ảnh, icon chuột cuộn, quầng sáng màu quanh nút (`glow`), nút "nảy lên" khi hover.
- **Hình minh hoạ thay nội dung thật** (vòng tròn + icon + sparkle thay cho ảnh). Không có ảnh đạt chuẩn → trình bày bằng chữ + hạng mục thật lấy từ phiếu.
- **Control giả**: thứ trông như bấm/kéo được nhưng không có chức năng (vd. tay nắm "‹›" giữa ảnh Trước/Sau tĩnh).
- **Nhiều khung trống**: thiếu ảnh thì nói 1 lần bằng chữ, không bày 3–4 khung placeholder giống nhau.
- **Nhiều nút chính giống hệt nhau cạnh nhau**: trong danh sách thẻ dùng `btnSoft`; `btnPrimary` dành cho hành động chính của khối.
- **Chú thích ảnh suy diễn**: không ghi "chủ tiệm" cho người trong ảnh khi chưa xác minh — dùng "Ảnh thật tại tiệm".
- Script font (`font-script`) chỉ cho logo và slogan thật "Đẹp hơn mỗi ngày"; icon chỉ khi mang nghĩa (điện thoại, Zalo, bản đồ…), không gắn icon trang trí cạnh mọi tiêu đề.

### 4.1c Bố cục đã chốt theo ảnh mẫu của khách (không tự ý đổi)
- **Header** 2 trạng thái (`Header.tsx`): trong Hero → `position: absolute` (cuộn theo Hero, không đè chữ), nền trong suốt, KHÔNG viền, logo sát trái + menu ở giữa, ẩn nút "Đặt lịch ngay", desktop cách đỉnh 16px, nằm đè lên ảnh slider Hero (nền tối) → logo (`Logo tone="light"`) + menu chữ trắng, gạch chân hover màu pink. Ra khỏi Hero → `fixed`, nền trắng + viền hồng, trượt xuống (`.header-slide-in`), menu vẫn ở giữa, nút đặt lịch hiện lại. Trạng thái xác định bằng IntersectionObserver trên `#hero`. Menu mobile mở → header cao `100dvh` (nở chiều cao, không trượt khi mở từ Hero), nền trắng đặc, khoá cuộn trang (khoá cả `<html>` lẫn `<body>`), menu dài thì cuộn bên trong; Esc / bấm mục menu / nới màn ≥ lg thì đóng.
- **Hero** (theo ảnh mẫu khách gửi 28/11 – bố cục kiểu "We build it"): ảnh tiệm phủ toàn bề ngang, cao bằng màn hình nhưng tối đa 900px trên desktop (`lg:h-[min(100svh,900px)]`, khách yêu cầu 29/11 – màn lớn không để Hero chiếm quá cao), slider 4 ảnh (`HeroSlider.tsx`, dữ liệu `heroSlides` trong `data/gallery.ts`), mỗi ảnh 5s, ảnh đang chiếu phóng nhẹ 1→1.12 (`.hero-zoom`, thay cho "ảnh gif" khách mô tả – không dùng file GIF thật vì nặng và vỡ màu). Lớp tối `ink` ở đáy/mép trái/đỉnh để chữ trắng đủ tương phản. Trái dưới: nhãn khu vực (`site.area`) → tiêu đề 2 tầng "Đẹp hơn" (Playfair, trắng) / "mỗi ngày" (script, pink) dùng `FoldText` (giữ nguyên cấu hình cũ: gập-mở khi tải, `INHERIT_TYPE`, `normalize('NFC')`) → mô tả → `ArrowBookButton` + "hoặc gọi". Phải (desktop): thẻ thông tin ảnh đang chiếu (số ảnh, tên, chú thích, lối đặt lịch). Đáy: thanh tiến trình 4 chặng (chấm + đường kẻ, chặng đang chạy tô dần trong 5s bằng `.hero-progress`; hết animation → chuyển ảnh, nên zoom/tiến trình/chuyển ảnh luôn khớp), bấm chặng để chuyển; nút Tạm dừng (WCAG 2.2.2); tự dừng khi Hero ra khỏi màn; `prefers-reduced-motion` → không tự chạy, không zoom. Nội dung lùi lề phải ≥104px trên desktop để nút nổi F4 không che.
- **Giới thiệu** (bố cục Hero cũ, khách chọn 27/11): trái = tiêu đề 2 tầng "Tiệm nhỏ xinh của" / "Oanh Thư" (rose-deep, cỡ lớn, KHÔNG dùng FoldText – gsap chỉ cho Hero) + mô tả + 3 USP (`ul` + `divide-y`) + `ArrowBookButton` + "hoặc gọi"; phải = ảnh thật cắt mảnh ghép (`components/ui/PhotoMosaic.tsx`, lưới 10×10, `clip-path`, hover nở ô; không có hiệu ứng xuất hiện khi cuộn). Ảnh phải khác ảnh Hero – hiện dùng `phun-moi-ky-thuat-vien.jpg` (gốc 911053073, đổi 29/11), bố cục ô giống mảnh ghép Hero cũ (cụm ô lớn cột 4–7, ô nhỏ lẻ mép trái); chủ thể gần giữa ảnh nên dùng `object-center`, không cần phóng rộng (`imgWidth`) – búi tóc – gương mặt – đôi tay rơi vào 3 ô giữa.
- **Dịch vụ**: carousel coverflow (`ServicesCarousel.tsx`, chuyển thể mẫu Carousel Coverflow của motion-plus khách gửi 28/11 – tự viết, KHÔNG cài `motion`/`motion-plus`): thẻ giữa thẳng, thẻ hai bên xoay ±20°, thu còn 0.7, kéo vào chồng lên nhau, lặp vòng, 2 mép mờ dần bằng mask; chạy theo cuộn trang (section cao + sticky, mỗi 60svh chuyển 1 thẻ, có hiệu ứng trượt – khách yêu cầu 28/11, ngoại lệ của rule "không hiệu ứng khi cuộn"); kéo/vuốt, nút ‹ ›, phím ← →, bấm thẻ phụ đều cuộn trang tới thẻ đó. Tiêu đề căn giữa trên carousel; nội dung thẻ đang chọn (tên, mô tả, nút đặt) căn giữa dưới carousel. Không gắn nhãn "Ảnh minh hoạ" trên thẻ (khách yêu cầu bỏ).
- **Bảng giá** (poster "price list" khách gửi 27/11): tiêu đề chữ lớn "BẢNG GIÁ" trên 1 dòng, căn giữa (không có nhãn phụ); section nền blush tràn viền, không còn thẻ/khung trắng bao quanh (khách yêu cầu 29/11), mép trên kẻ đường hồng mảnh để tách khỏi Dịch vụ cũng nền blush; tab giữ nguyên cơ chế; nội dung tab = nhãn nhóm dạng viên thuốc + danh sách chấm đầu dòng + cột giá, kèm ảnh dịch vụ (`services[].image`) khung vòm (tab chẵn, ảnh bên phải) / tròn (tab lẻ, ảnh bên trái) có viền mảnh đồng tâm, bọc `ReflectiveFrame` (`components/ui/ReflectiveFrame.tsx` – chuyển thể hiệu ứng ReflectiveCard của React Bits theo yêu cầu khách: nghiêng 3D lò xo theo con trỏ + vệt lóa + dải phản chiếu; KHÔNG dùng bản gốc vì là thẻ kim loại WebGL không hiện ảnh, kèm huy hiệu "Verified"); cột giá tối đa 600px, cả cụm giá + ảnh căn giữa (không để khoảng trống giữa tên và giá); mobile ảnh trên, giá dưới. Không dùng hoạ tiết của ảnh mẫu (dấu cộng, vòng cung, ngôi sao). Chỉ 1 cột giá (dữ liệu chỉ có 1 mức) – không bịa thêm cột giá trải nghiệm/liệu trình.
- **Trước/Sau** (theo mẫu code khách gửi 29/11): tiêu đề (`SectionHeading center`) + thanh tab căn giữa ngang (khách yêu cầu 29/11); tab danh mục (`beforeAfter.categories`, admin thêm / sửa / xoá; chỉ hiện danh mục có ca) → trái: khung so sánh 4:5 kéo được (`BeforeAfterSlider.tsx`, kéo chuột/chạm + phím mũi tên qua `input range` ẩn, nhãn Trước/Sau + "Ảnh minh hoạ"), desktop rộng theo chiều cao màn; phải: `dl` Tình trạng ban đầu / Dịch vụ thực hiện + danh sách ca cùng nhóm (không đánh số "Ca 01") + ghi chú + nút đặt lịch chọn sẵn dịch vụ. Ảnh từ `public/images/beforeafter` (ảnh ghép 2 nửa) được tách thành cặp cùng cỡ 4:5 trong `public/images/site/truoc-sau/`; chưa xác minh là khách của tiệm → luôn gắn nhãn "Ảnh minh hoạ".
- **Ưu đãi**: tiêu đề + mô tả xếp 2 dòng, căn giữa ngang (`SectionHeading center`, khách yêu cầu – ngoại lệ của khuôn tiêu đề căn trái 2 cột, cùng Trước/Sau); các cặp phiếu kiểu danh thiếp (hiện 2 – khách chọn; nếu thêm thì giữ số chẵn), lưới 2 cột bằng nhau (mobile 1 cột) (`VoucherCard.tsx`). Phiếu trước: tỉ lệ ~1.7:1, logo mini, giá trị ưu đãi, hàng liên hệ ở đáy, dải hoạ tiết hình học. Phiếu sau: tấm LIỀN (không cuống, không nét đứt), nghiêng 3° nhô góc trên phải. Mở (hover giữ ≥150ms / focus bàn phím / chạm) → phiếu sau bay ra CHÍNH GIỮA màn hình + phóng to (≤1.25) + nền tối; đóng NGAY khi chuột ra ngoài cả vùng phiếu gốc lẫn phiếu ở giữa (không hẹn giờ), bấm nền, Esc, cuộn trang; bay ra 550ms, bay về 320ms. Khi chưa mở, cả cặp phiếu nổi bồng bềnh (`.float-water`, animate `translate`/`rotate` riêng – không đặt trên thẻ cha). Ngoại lệ được khách yêu cầu: hoạ tiết hình học và chữ script chỉ dùng trong phiếu này. Chữ trắng trong suốt trên nền rose-deep tối thiểu 90% (5.0:1).
- **Không gian** (bìa sau tạp chí – ảnh mẫu khách gửi 29/11): tên "KHÔNG GIAN TIỆM" chữ lớn căn giữa + "Vũng Tàu" nghiêng; dưới là lưới 12 cột × 28 hàng 24px, khung ≤1240px: cột trái (khối chữ nhỏ + 3 ảnh lệch nhau), cột giữa (ảnh ngang – ảnh lớn khu gội đầu – ảnh ngang), cột phải (ảnh dọc cao, ảnh ngang, góc dưới là slogan + nút đặt lịch thay vị trí mã vạch). 8 ảnh màu từ `gallery`. Không còn khung màu lệch / chữ xoay dọc.
- Đặt vị trí lưới bằng utility gốc (`lg:col-start-* lg:col-span-* lg:row-start-* lg:row-span-*`), KHÔNG dùng `lg:[grid-column:…]` kèm `col-span-*` (xung đột thứ tự CSS).

### 4.1d Bẫy CSS đã gặp
- CSS viết tay trong `app/globals.css` (kể cả bọc `@layer base`) được Tailwind v4 + Turbopack xuất **ngoài layer** → luôn thắng utility. Không viết quy tắc toàn cục đè thuộc tính mà utility cần ghi đè (vd. `* { border-color }`, `border-radius` trong `:focus-visible`). Viền luôn ghi màu tường minh.

### 4.2 Bảng màu (token trong `app/globals.css`, đã đo tương phản WCAG)
| Token | Mã | Dùng cho | Quy tắc |
|---|---|---|---|
| `white` | `#FFFFFF` | Nền chính | |
| `blush` | `#FDF0F4` | Nền section xen kẽ, nền phụ trong thẻ | |
| `blush-strong` | `#FBE3EB` | Dải nền Ưu đãi | |
| `pink` | `#F4B6C8` | Hoạ tiết, viền thẻ, đường kẻ | **CHỈ trang trí** (1.7:1) – cấm dùng cho chữ / icon mang nghĩa trên nền sáng. Ngoại lệ: chữ script "mỗi ngày" + thanh tiến trình trên lớp tối của Hero |
| `rose` | `#C2416C` | Nền nút CTA | Chữ trắng 4.92:1 |
| `rose-deep` | `#B03A62` | Chữ nhấn, giá, icon, hover nút, vòng focus | 5.79 trên trắng, 5.22 trên blush |
| `ink` | `#3A2A30` | Chữ chính | |
| `muted` | `#7A6168` | Chữ phụ | 5.62 trên trắng, 5.07 trên blush |
| `field` | `#A3808D` | Viền ô nhập liệu (antd `colorBorder`) | 3.48:1 (đạt 3:1 non-text) |
| `danger` | `#B42318` | Báo lỗi nhập liệu, nút xoá (trang quản trị CMS) | Khớp antd `colorError`; 6.5:1 trên trắng |

- Màu mới phải đo tương phản trước khi dùng: chữ ≥ 4.5:1, viền ô nhập / thành phần UI ≥ 3:1. Hồng tươi kiểu `#E05A87`, `#D94F7A` **không đạt** cho chữ trên nền trắng.
- Token antd trong `components/providers/AntdProvider.tsx` phải khớp bảng trên (antd không đọc CSS var khi tính màu).
- Nhịp nền section (giữ nguyên thứ tự): Hero ảnh tối toàn màn (slider) → trắng (Giới thiệu) → blush (Dịch vụ) → blush + đường kẻ hồng mép trên (Bảng giá – ngoại lệ khách yêu cầu 29/11) → trắng (Trước/Sau) → blush-strong (Ưu đãi) → trắng → blush → trắng → blush (Footer). Thêm section mới phải giữ luân phiên trắng ↔ hồng.
- Class nút dùng chung ở `lib/ui.ts` (`btnPrimary`, `btnSoft`) — không tự viết lại style nút; cần kiểu mới thì thêm vào đây.
- **Khung nội dung**: mọi section/header/footer dùng `container` trong `lib/ui.ts` (`max-w-[1920px]`, lề `clamp(16px,5vw,96px)`) – khách không muốn khoảng trống thừa 2 mép trên màn lớn. Không tự đặt `max-w-[1200px] px-*` riêng. Khối giữ tỉ lệ (phiếu ưu đãi, mảnh ghép) phải tự giới hạn bề rộng để không phình quá cỡ. Không dùng `@utility` trong `globals.css` cho việc này (dev Turbopack không nạp lại).
- Khoảng cách: padding dọc section theo bảng định mức (PC 88–112px / mobile 56–72px); tiêu đề → nội dung 32px mobile / 44px desktop (dùng `SectionHeading`); gap thẻ 16–20px mobile / 24px desktop; bo góc thẻ 16–20px. Đoạn mô tả rộng tối đa 560–640px.
- **Không để 1 chữ rớt xuống dòng cuối** ở mọi màn hình: mọi đoạn văn/tiêu đề lấy từ dữ liệu phải bọc `nb()` (`lib/text.ts`); CSS toàn cục đã bật `text-wrap: balance` (tiêu đề) và `pretty` (đoạn văn). Nút bấm dùng `whitespace-nowrap`. Dấu "–" không được đứng đầu dòng (`nb()` tự xử lý).
- Hero cao 1 màn hình (`min-h-svh`); desktop `h-[min(100svh,900px)]` (tối thiểu 640px) để màn lớn không bị Hero chiếm hết.
- Mobile-first. Kiểm tra ở 360 / 390 / 768 / 1280px. Không cuộn ngang. Vùng bấm ≥ 44px. Chữ thân ≥ 16px trên mobile.
- Chuyển động: chỉ MỘT khoảnh khắc vào trang (`.hero-in` ở Hero) + phản hồi tương tác (hover đổi màu 200ms, nhấn thu nhẹ 100ms, `.lightbox-fade`, `.success-pop`). Không hiệu ứng trồi lên khi cuộn cho từng section, không vòng sóng nhấp nháy liên tục. Ngoại lệ khách yêu cầu: slider Hero tự chạy + zoom ảnh (28/11), carousel Dịch vụ chạy theo cuộn. Tôn trọng `prefers-reduced-motion`. Không thêm thư viện animation – ngoại lệ duy nhất khách yêu cầu: `gsap` cho `FoldText` ở tiêu đề Hero (không dùng gsap ở nơi khác). Hiệu ứng nghiêng/lóa ảnh Bảng giá (`ReflectiveFrame`) tự viết, không thư viện.
- Tương phản chữ/nền đạt WCAG AA (cẩn thận chữ trắng trên hồng nhạt).

## 5. Kỹ thuật
- Stack cố định: **Next.js 16.4.6 App Router + React 19 + TypeScript strict + Tailwind v4 + antd v6** (`@ant-design/nextjs-registry`). Không thêm thư viện UI/CSS khác. Thêm dependency mới phải có lý do rõ ràng.
- Thứ tự CSS layer giữ nguyên: `@layer theme, base, antd, components, utilities;`.
- `next.config.ts` đang bật `cacheComponents` + `partialPrefetching` — giữ nguyên; tuân theo mô hình caching mới (đọc `08-caching.md`), không dùng API caching cũ.
- **Server Component mặc định**. Chỉ thêm `'use client'` ở component lá cần tương tác (form đặt lịch, tab bảng giá, slider trước/sau, lightbox, floating buttons). `app/page.tsx` là Server Component ghép các section — không để `'use client'` ở page/layout.
- Cấu trúc thư mục:
  - `app/` — route, layout, `globals.css`
  - `components/sections/` — mỗi section một file (`Hero.tsx`, `PriceList.tsx`, `Booking.tsx`...)
  - `components/ui/` — component tái sử dụng
  - `data/` — `site.ts`, `services.ts`, `prices.ts`, `promotions.ts`, `gallery.ts`
  - `lib/` — `text.ts` (`nb()`, `formatPrice()`), `ui.ts` (class nút/thẻ dùng chung)
  - `lib/cms/` — kiểu nội dung, giá trị mặc định, khoá danh sách + số mục hiển thị (`lists.ts`, `visibility.ts`), đọc nội dung trang chủ từ backend (`content.ts`)
  - `lib/api.ts` (gọi API dùng chung, `NEXT_PUBLIC_API_URL`) · `lib/admin-api.ts` (API quản trị + token đăng nhập, chỉ chạy trên trình duyệt)
  - `app/admin/` — trang đăng nhập + trang quản trị + bản xem trước `/admin/preview` (chỉ giao diện) · `components/admin/` — khung trang quản trị, bản xem trước, trường nhập dùng trong khung nổi
  - **Frontend không chứa backend** (từ 04/12): kiểm tra dữ liệu, lưu trữ, phiên, giới hạn số lần gửi, thùng rác, tự dọn quá hạn, nén ảnh đều nằm ở backend NestJS – thư mục `../backend-cms/` cùng repo (từ 13/12; deploy riêng trên Render, Root Directory `backend-cms`). Không thêm Server Action / Route Handler / proxy xử lý dữ liệu – cần logic mới thì làm ở backend. Ngoại lệ duy nhất: `app/admin/refresh-action.ts` (`refreshSiteAction`) – xác thực token qua backend `/api/admin/auth/me` rồi `updateTag(CONTENT_TAG)` để trang chủ đổi ngay sau khi admin lưu / xoá / khôi phục; không đọc / ghi dữ liệu.
  - `components/cms/edit.tsx` — component sửa trực tiếp dùng chung cho section
  - `public/images/site/` — ảnh đã chọn lọc dùng trên web · `public/images/library/` — kho ảnh gốc
- Ảnh: luôn dùng `next/image`, có `alt` tiếng Việt mô tả đúng nội dung, có `sizes`; chỉ ảnh hero dùng `preload` (Next 16 đã bỏ `priority`). Ảnh slider Hero dùng `HeroImage` (`getImageProps` + `<picture>`: màn dọc tải bản cắt dọc). Không truyền `quality` khác 75 (Next 16 chỉ cho phép `[75]`).
- Thư viện `public/images/library/` (81 ảnh gốc tên ngẫu nhiên từ Facebook) là **kho gốc, không dùng trực tiếp**. Ảnh dùng trên web phải: xem trước → xử lý (xoay/nén ≤1400px bằng `sharp` (có sẵn qua `next`); riêng ảnh slider Hero phủ toàn màn ≤1920px) → lưu vào `public/images/site/` tên kebab-case có nghĩa → khai báo trong `data/gallery.ts` kèm comment mã ảnh gốc.
- **Cấm dùng**: ảnh trích camera an ninh (mờ, dính ngày giờ, nút Play), ảnh có sticker che vùng làm/che mặt ở vị trí nổi bật, ảnh mờ vỡ nét, ảnh lộ thông tin cá nhân khách. Nhóm dịch vụ chưa có ảnh đạt chuẩn → dùng thẻ minh hoạ SVG tông hồng, không dùng ảnh mạng/ảnh AI giả làm ảnh tiệm.
- Trong Client Component, chỉ gọi `new Date()`/`dayjs()` trong event handler, effect hoặc callback (cacheComponents báo lỗi nếu gọi lúc prerender).
- **antd + cacheComponents (bẫy đã gặp 13/12)**: hook style của antd gọi `Date.now()`, `AntdRegistry` gọi `Math.random()` → Next HUỶ phần dựng sẵn từ chỗ đó trở xuống, trang mất H1 / nội dung trong HTML (hỏng SEO, không báo lỗi khi build). Vì vậy: KHÔNG đặt `AntdRegistry` ở `app/layout.tsx` (chỉ ở `app/admin/layout.tsx`); component antd trên trang chủ chỉ render sau khi mount (mẫu `BookingForm.tsx`: `useSyncExternalStore` → khung tĩnh lúc dựng sẵn). Kiểm tra sau mỗi lần build: `.next/server/app/index.html` phải có `<h1` và không có `$RX(` / `<div hidden id="S:`. KHÔNG bọc `<Suspense>` quanh toàn bộ nội dung trang chủ: khối lớn bị React đưa vào `<div hidden>` chờ script, H1 / ảnh đầu trang hiện trễ (17/12).
- **CMS sửa trực tiếp** (trang quản trị hiển thị CHÍNH section của landing page trong iframe `/admin/preview`):
  - Section nhận nội dung qua props `content` (Server Component) hoặc `useContent()` (Client Component) – KHÔNG gọi `getContent()` bên trong section; `app/page.tsx` đọc 1 lần rồi truyền xuống.
  - Chữ lấy từ CMS bọc `<Editable path value>{hiển thị trên trang chủ}</Editable>`; ảnh thêm `<EditImage>` bên trong khung `relative`; danh sách dùng `<ItemTools>` + `<AddItem template idPrefix>` (không truyền hàm từ Server Component sang). Trên trang chủ (không có EditContext) các component này không thêm gì vào DOM.
  - Danh sách trên trang chủ hiện đúng số mục mặc định (`lib/cms/visibility.ts`): section lọc bằng `shownIds`/`shownOnly`/`ShownOnSite`, mục ẩn trong trang quản trị gắn class `cms-hidden-item`, `ItemTools` tự có nút Hiện/Ẩn, mẫu `AddItem` đặt `hidden` khi đã đủ. Danh sách mới phải khai báo trong `listKeysOf`.
  - Chế độ sửa không được đổi giao diện trang chủ; hành vi tương tác (slider tự chạy, phiếu bay ra, cuộn carousel) tắt/đơn giản hoá khi `useEditFor()` khác null.
- Liên kết giữa section và form đặt lịch đi qua `requestBooking()` / `BookButton` (`components/ui/BookButton.tsx`) — không tự viết logic cuộn/chọn dịch vụ riêng.
- Không dùng `<a>` thường cho link nội bộ khi `next/link` phù hợp; link ngoài (`tel:`, Zalo, FB, Maps) dùng `<a>` với `target="_blank" rel="noopener noreferrer"` (trừ `tel:`).

## 6. Đặt lịch (F2) — quy tắc xử lý
- Form đặt lịch gửi `POST /api/bookings` tới backend CMS của tiệm (`lib/api.ts`, REQUIREMENTS 7.4 – C6). **Không** gửi dữ liệu khách cho dịch vụ bên thứ ba, không ghi log nội dung lịch hẹn.
- Backend kiểm tra lại toàn bộ dữ liệu (không tin client), giới hạn số lần gửi theo IP, lịch hẹn tự xoá 90 ngày sau ngày hẹn. Chỉ admin đã đăng nhập xem được (API `/api/admin/*` kiểm tra token Bearer).
- Validate: họ tên bắt buộc; SĐT di động VN `^0(3|5|7|8|9)[0-9]{8}$` (frontend + backend cùng biểu thức; ô nhập `inputMode="numeric"`, chỉ nhận chữ số, "+84…" tự đổi về "0…"); dịch vụ bắt buộc (5 nhóm); ngày ≥ hôm nay; giờ trong khung giờ mở cửa (từ `data/site.ts`).
- Khi submit hợp lệ: hiện xác nhận tóm tắt lịch hẹn + nút **"Gọi xác nhận"** (`tel:`) và **"Nhắn Zalo"**, có nút sao chép nội dung lịch hẹn. Ghi rõ "Tiệm sẽ liên hệ xác nhận".
- Nút "Đặt lịch" ở Header/Hero/Bảng giá/Dịch vụ đều cuộn tới form; khi bấm từ một dịch vụ cụ thể thì form tự chọn sẵn dịch vụ đó.
- Muốn gửi thêm thông báo ra ngoài (email, Google Sheets, Zalo OA...) → cập nhật `REQUIREMENTS.md` trước.

## 7. SEO & chia sẻ
- Title dạng: `OANH THƯ Spa-Phun Thêu-Nail | Phun xăm mày môi, chăm sóc da, nail tại Vũng Tàu`.
- Có Open Graph image (ảnh đẹp nhất của tiệm hoặc logo), favicon từ logo tiệm (thay `favicon.ico` mặc định).
- JSON-LD `BeautySalon` chỉ chứa thông tin đã xác thực (tên, SĐT, link). Không đưa giá/giờ DEMO vào JSON-LD.

## 8. Kiểm tra trước khi báo xong
1. `npm run lint` sạch, `npm run build` thành công — không bỏ qua lỗi bằng `eslint-disable`/`@ts-ignore` khi chưa có lý do ghi rõ.
2. Đi qua checklist **Definition of Done** (mục 8 của `REQUIREMENTS.md`).
3. Bấm thử mọi link liên hệ trên mobile viewport.
4. Báo cáo trung thực: cái gì chưa test, cái gì còn DEMO.

## 9. Ghi chép
- Mỗi lần thay đổi phạm vi/nội dung quan trọng → thêm 1 dòng vào "Nhật ký thay đổi" cuối `REQUIREMENTS.md`.
- Comment code bằng tiếng Việt, ngắn gọn, chỉ giải thích "tại sao".
