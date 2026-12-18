import type { BeforeAfterCase, ServiceId } from '@/lib/cms/types'

/**
 * Ảnh đã được xem & chọn lọc từ public/images/library, xử lý (xoay/nén/đổi tên) vào public/images/site.
 * Đã LOẠI: toàn bộ ảnh trích từ camera an ninh (mờ, dính ngày giờ, nút Play, sticker che mặt),
 * ảnh có sticker lớn che vùng làm (vd. 907407260, 890616986, 906653737).
 */
/** Ảnh gốc chưa có id/position – lib/cms/defaults.ts gắn id + tâm ảnh theo vị trí collage */
export interface GalleryImage {
  src: string
  alt: string
  caption: string
}

/**
 * Ảnh mép trên Hero (khách chọn 27/11): cắt từ ảnh toàn cảnh public/images/hero-banner.png (3648×1152)
 * quanh kỹ thuật viên đang chăm sóc da cho khách; bỏ phần bảng hiệu phía trên (tránh lộ nửa chữ "Thu Beauty").
 * Chủ thể nằm ~49% chiều ngang, tay làm việc sát đáy ảnh → Hero neo ảnh theo đáy (object-position y 100%).
 */
export const heroImage = {
  src: '/images/site/hero-banner-tiem.jpg',
  // Không ghi "chủ tiệm" vì chưa xác minh được người trong ảnh
  alt: 'Kỹ thuật viên đeo khẩu trang và găng tay đen đang chăm sóc da mặt cho khách nằm trên giường, phía sau là không gian tiệm với bộ ghế gỗ đỏ, máy xông và kệ mỹ phẩm',
}

/**
 * Hero gồm 2 ảnh khách gửi (27/11), đều nền trắng → Hero dùng mix-blend-multiply để nền trắng hoà vào nền hồng.
 * - portrait: gốc public/images/hero1.jpg (2048², nén còn 1400²) – ảnh chân dung studio, chưa xác nhận chụp tại tiệm
 *   nên alt chỉ mô tả, không ghi "khách của tiệm".
 * - work: gốc public/images/hero2.jpg – bản tách nền của cảnh phun môi tại tiệm. Không ghi "chủ tiệm" vì chưa xác minh.
 */
export const heroImages = {
  portrait: {
    src: '/images/site/hero-chan-dung-hoa.jpg',
    alt: 'Cô gái tóc dài gợn sóng cài hoa hồng nhạt, mỉm cười, tay cầm một bông hoa',
  },
  work: {
    src: '/images/site/hero-phun-moi-tach-nen.jpg',
    alt: 'Kỹ thuật viên đeo găng tay đen đang phun môi cho khách nằm trên giường',
  },
}

// Khác ảnh Hero (khác trang phục, khác cảnh). Gốc: 911053073 (nén 1087×1400). Chỉ có 1 sticker tim nhỏ trên kẹp tóc, không che vùng làm.
// Không ghi "chủ tiệm" vì chưa xác minh người trong ảnh
export const aboutImage = {
  src: '/images/site/phun-moi-ky-thuat-vien.jpg',
  alt: 'Kỹ thuật viên búi tóc, đeo khẩu trang và găng tay đen đang phun môi cho khách nằm trên giường, bên cạnh đèn soi',
}

/**
 * Trước / Sau (F3). Nguồn: public/images/beforeafter (ảnh ghép sẵn 2 nửa, dev nhận 28–29/11) → tách mỗi cặp thành
 * 2 ảnh cùng kích thước 4:5 trong public/images/site/truoc-sau/ để lớp trượt khớp nhau.
 * // DEMO: chờ tiệm xác nhận – chưa xác minh là khách của tiệm (khác bộ ảnh Facebook trong library) → luôn hiện nhãn "Ảnh minh hoạ".
 * Đã LOẠI: 0709b185 (dưỡng trắng da tay – không thuộc 5 nhóm), 117348d8 (ảnh lộn ngược, dính giao diện camera),
 * 7b52ebe8 + cfbf2411 (ảnh "sau" có trang điểm/đổi kiểu tóc – so sánh không trung thực),
 * a6d76060 + 2 ảnh download111 (chỉ 325–382px, vỡ nét).
 * Nhãn chữ in sẵn đã cắt bỏ: "Before/After" (nail-2), "Trước/Sau khi phun" (phun-may-2).
 * phun-may-1, phun-may-2: ảnh gốc chụp khách nằm nghiêng (trán bên trái) → mỗi nửa xoay 90° thuận chiều kim đồng hồ
 * rồi cắt 4:5 quanh 1 bên mày + mắt (18/12). Nửa ảnh gốc hẹp nên bản cắt nhỏ (428×535, 285×356).
 */

const pair = (id: string, before: string, after: string) => ({
  before: { src: `/images/site/truoc-sau/${id}-truoc.jpg`, alt: before },
  after: { src: `/images/site/truoc-sau/${id}-sau.jpg`, alt: after },
})

/** Ca mặc định gắn theo nhóm dịch vụ phiếu; CMS chuyển thành `categoryId` (lib/cms/defaults.ts) */
export const beforeAfterCases: (Omit<BeforeAfterCase, 'categoryId'> & { serviceId: ServiceId })[] = [
  {
    id: 'phun-may-2', // gốc: ffe45958
    serviceId: 'phun-theu',
    condition: 'Mày mảnh, đuôi mày thiếu nét',
    solution: 'Phun thêu mày',
    ...pair('phun-may-2', 'Cận cảnh lông mày mảnh, đuôi mày thưa', 'Cận cảnh lông mày sau khi phun, dáng đều và đầy đặn'),
  },
  {
    id: 'phun-may-1', // gốc: 11af7224
    serviceId: 'phun-theu',
    condition: 'Mày thưa, nhạt màu',
    solution: 'Phun thêu mày',
    ...pair('phun-may-1', 'Lông mày thưa và nhạt, có đường kẻ định dáng trước khi làm', 'Lông mày sau khi phun thêu, dáng rõ và đậm màu hơn'),
  },
  {
    id: 'cham-soc-da-1', // gốc: 7d4882ea
    serviceId: 'cham-soc-da',
    condition: 'Da sạm, nhiều đốm nâu',
    solution: 'Chăm sóc da',
    ...pair('cham-soc-da-1', 'Gò má có nhiều đốm nâu, da sạm màu', 'Gò má sau liệu trình chăm sóc da, da đều màu và sáng hơn'),
  },
  {
    id: 'cham-soc-da-2', // gốc: b86b9fd9
    serviceId: 'cham-soc-da',
    condition: 'Mụn viêm vùng má',
    solution: 'Chăm sóc da, nặn mụn',
    ...pair('cham-soc-da-2', 'Má và cằm có nhiều nốt mụn viêm đỏ', 'Má và cằm sau liệu trình, mụn đã giảm rõ'),
  },
  {
    id: 'cham-soc-da-3', // gốc: f4fa5121
    serviceId: 'cham-soc-da',
    condition: 'Da sần, nhiều mụn ẩn',
    solution: 'Chăm sóc da, nặn mụn',
    ...pair('cham-soc-da-3', 'Cận cảnh vùng da sần với nhiều mụn ẩn nhỏ', 'Cận cảnh cùng vùng da sau liệu trình, mặt da mịn hơn'),
  },
  {
    id: 'cham-soc-da-4', // gốc: dc7b4d78
    serviceId: 'cham-soc-da',
    condition: 'Da xỉn màu, có mụn trán',
    solution: 'Chăm sóc da, nặn mụn',
    ...pair('cham-soc-da-4', 'Gương mặt nhìn thẳng, da xỉn màu và có mụn ở trán', 'Cùng gương mặt sau liệu trình, da sáng và đều màu hơn'),
  },
  {
    id: 'triet-long-1', // gốc: 64b86258
    serviceId: 'nail-makeup',
    condition: 'Lông chân nhiều',
    solution: 'Triệt lông body',
    ...pair('triet-long-1', 'Cẳng chân có nhiều lông', 'Cẳng chân sau khi triệt lông, da mịn'),
  },
  {
    id: 'triet-long-2', // gốc: b8d3e3f5
    serviceId: 'nail-makeup',
    condition: 'Lông tay rậm',
    solution: 'Triệt lông body',
    ...pair('triet-long-2', 'Cánh tay có lông rậm', 'Cánh tay sau khi triệt lông, da mịn'),
  },
  {
    id: 'nail-1', // gốc: e0151f47
    serviceId: 'nail-makeup',
    condition: 'Móng khô, ố vàng',
    solution: 'Chăm sóc móng',
    ...pair('nail-1', 'Móng tay khô, mặt móng ố vàng và sần', 'Móng tay sau khi chăm sóc, mặt móng sạch và bóng'),
  },
  {
    id: 'nail-2', // gốc: ab4e8f18
    serviceId: 'nail-makeup',
    condition: 'Móng ngắn, mép móng chưa đều',
    solution: 'Làm nail',
    ...pair('nail-2', 'Móng tay ngắn, mép móng chưa đều', 'Móng tay sau khi làm, dáng móng gọn và đều'),
  },
  {
    id: 'toc-1', // gốc: 1395f4e9
    serviceId: 'toc',
    condition: 'Tóc khô, màu cũ loang',
    solution: 'Nhuộm tóc',
    ...pair('toc-1', 'Mái tóc dài khô, màu nhuộm cũ loang lổ', 'Mái tóc sau khi nhuộm màu nâu khói, đều màu và bóng'),
  },
  {
    id: 'toc-2', // gốc: 8d5e1882 (2 nửa lệch nhau, cắt tay)
    serviceId: 'toc',
    condition: 'Tóc vàng loang, chân tóc đen',
    solution: 'Nhuộm tóc',
    ...pair('toc-2', 'Tóc vàng loang, phần chân tóc đã mọc đen', 'Tóc sau khi nhuộm màu nâu khói, đều màu từ chân tới ngọn'),
  },
  {
    id: 'toc-3', // gốc: d888ee1b
    serviceId: 'toc',
    condition: 'Tóc xoăn rối, khô xơ',
    solution: 'Duỗi tóc',
    ...pair('toc-3', 'Mái tóc ngang vai xoăn rối và khô', 'Mái tóc sau khi duỗi, thẳng và suôn mượt'),
  },
]

export const gallery: GalleryImage[] = [
  {
    src: '/images/site/khong-gian-tiem.jpg', // gốc: 914527079
    alt: 'Không gian tiệm với bảng hiệu vàng, bộ ghế gỗ và giường chăm sóc da',
    caption: 'Góc chăm sóc da ấm cúng',
  },
  {
    src: '/images/site/goi-dau-duong-sinh.jpg', // gốc: 921772089
    alt: 'Khu gội đầu dưỡng sinh sáng sủa, rèm trắng và giường gội',
    caption: 'Khu gội đầu dưỡng sinh',
  },
  {
    src: '/images/site/phun-may-ky-thuat.jpg', // gốc: 928225462
    alt: 'Kỹ thuật viên đang phun mày cho khách tại giường làm đẹp',
    caption: 'Tỉ mỉ từng đường phun',
  },
  {
    src: '/images/site/cham-soc-da-xong-hoi.jpg', // gốc: 881219331
    alt: 'Chăm sóc da cho khách bên máy xông hơi, phía sau là chứng chỉ nghề',
    caption: 'Chăm sóc da cùng máy xông hơi',
  },
  {
    src: '/images/site/mi-can-canh.jpg', // gốc: 888883156
    alt: 'Cận cảnh đôi mắt với hàng mi cong và viền mí gọn gàng',
    caption: 'Viền mí gọn gàng, tự nhiên',
  },
  {
    src: '/images/site/moi-can-canh.jpg', // gốc: 914282123
    alt: 'Cận cảnh đôi môi đỏ tươi sau khi phun',
    caption: 'Màu môi tươi tắn',
  },
  {
    // Gốc: 928837648 – đã cắt bỏ nửa trái có ảnh chèn + sticker mũi tên. Không ghi "chủ tiệm" vì chưa xác minh
    src: '/images/site/cham-soc-da-ao-xanh.jpg',
    alt: 'Kỹ thuật viên mặc áo xanh đang chăm sóc da mặt cho khách tại tiệm, bên cạnh đèn soi và máy chăm sóc da',
    caption: 'Chăm sóc da tại tiệm',
  },
  {
    src: '/images/site/moi-sau-phun.jpg', // gốc: 906490253 (đã xoay 90°)
    alt: 'Cận cảnh đôi môi màu đỏ cam vừa phun xong, bàn tay đeo găng đen giữ nhẹ bên cạnh',
    caption: 'Môi vừa phun xong',
  },
]

/**
 * Slider Hero (khách gửi 28/11: public/images/hero1–4). Nén ≤ 1920px (ảnh phủ toàn màn hình – ngoại lệ mức 1400px).
 * - 1: cắt từ bản gốc hero-banner.png (3648×1152, lấy từ git) thay cho hero1.jpg (chỉ 1400×420, vỡ khi phủ cả màn);
 *      vùng cắt nằm dưới bảng hiệu.
 * - 2, 3, 4: hero2.png, hero3.png, hero4.png. Cả 3 có dấu ✦ của Gemini ở góc phải dưới → đã qua chỉnh sửa AI
 *   (cần tiệm xác nhận là ảnh thật được làm nét/mở rộng, không phải ảnh dựng). Ảnh 4 có bảng hiệu "Thu Beauty" (xem REQUIREMENTS 8d).
 * position: tâm chủ thể – trên mobile chỉ thấy một dải dọc hẹp giữa ảnh nên phải canh đúng kỹ thuật viên.
 */
/** Ảnh slider chưa có id – lib/cms/defaults.ts tự sinh */
export interface HeroSlide {
  src: string
  alt: string
  title: string
  caption: string
  position: string
  serviceId?: ServiceId
}

export const heroSlides: HeroSlide[] = [
  {
    src: '/images/site/hero-slide-cham-soc-da.jpg',
    alt: 'Kỹ thuật viên đeo khẩu trang và găng tay đen đang chăm sóc da mặt cho khách, phía sau là bộ ghế gỗ đỏ và máy xông',
    title: 'Chăm sóc da',
    caption: 'Làm sạch, nặn mụn, dưỡng ẩm',
    position: '46% 60%',
    serviceId: 'cham-soc-da',
  },
  {
    src: '/images/site/hero-slide-phun-may.jpg',
    alt: 'Kỹ thuật viên áo hồng đang phun mày cho khách nằm trên giường, bên cạnh là đèn soi lớn',
    title: 'Phun thêu mày',
    caption: 'Dáng mày hài hoà gương mặt',
    position: '57% 55%',
    serviceId: 'phun-theu',
  },
  {
    src: '/images/site/hero-slide-cham-soc-da-2.jpg',
    alt: 'Kỹ thuật viên áo trắng đeo găng tay đen tỉ mỉ làm cho khách nằm trên giường phủ khăn xanh',
    title: 'Tỉ mỉ từng khách',
    caption: 'Làm kỹ, nhẹ tay, tư vấn rõ ràng',
    position: '52% 50%',
  },
  {
    src: '/images/site/hero-slide-khong-gian.jpg',
    alt: 'Không gian tiệm sáng sủa với giường chăm sóc da, máy móc, kệ khăn và mỹ phẩm',
    title: 'Không gian tiệm',
    caption: 'Sáng sủa, sạch sẽ, thoáng mát',
    position: '48% 50%',
  },
]

/**
 * Bản cắt dọc 3:4 của ảnh slider Hero cho điện thoại (khoá = ảnh ngang). Ảnh ngang phủ màn dọc chỉ còn lộ ~20% bề rộng
 * nên dễ cắt trúng đồ đạc (bình nước) và mờ. Admin đổi sang ảnh khác → không có trong bảng này → dùng ảnh admin chọn.
 * Nguồn: hero2/3/4.png (cao 1184–1344px). Riêng "chăm sóc da" bản gốc chỉ cao 752px – cần xin tiệm ảnh lớn hơn.
 */
export const heroMobileImages: Record<string, string> = {
  '/images/site/hero-slide-cham-soc-da.jpg': '/images/site/hero-mobile-cham-soc-da.jpg',
  '/images/site/hero-slide-phun-may.jpg': '/images/site/hero-mobile-phun-may.jpg',
  '/images/site/hero-slide-cham-soc-da-2.jpg': '/images/site/hero-mobile-cham-soc-da-2.jpg',
  '/images/site/hero-slide-khong-gian.jpg': '/images/site/hero-mobile-khong-gian.jpg',
}
