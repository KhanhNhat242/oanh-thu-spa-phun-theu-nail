import type { ServiceId } from './services'

/**
 * Ảnh đã được xem & chọn lọc từ public/images/library, xử lý (xoay/nén/đổi tên) vào public/images/site.
 * Đã LOẠI: toàn bộ ảnh trích từ camera an ninh (mờ, dính ngày giờ, nút Play, sticker che mặt),
 * ảnh có sticker lớn che vùng làm (vd. 907407260, 890616986, 906653737).
 */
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

// Khác ảnh Hero (khác trang phục, khác cảnh). Gốc: 928837648 – đã cắt bỏ nửa trái có ảnh chèn + sticker mũi tên
export const aboutImage = {
  src: '/images/site/cham-soc-da-ao-xanh.jpg',
  alt: 'Kỹ thuật viên mặc áo xanh đang chăm sóc da mặt cho khách tại tiệm, bên cạnh đèn soi và máy chăm sóc da',
}

export const beforeAfter = {
  lipsAfter: {
    src: '/images/site/moi-sau-phun.jpg', // gốc: 906490253 (đã xoay 90°)
    alt: 'Đôi môi sau khi phun tại tiệm, màu đỏ tươi đều màu',
  },
}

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
]

/**
 * Slider Hero (khách gửi 28/11: public/images/hero1–4). Nén ≤ 1920px (ảnh phủ toàn màn hình – ngoại lệ mức 1400px).
 * - 1: cắt từ bản gốc hero-banner.png (3648×1152, lấy từ git) thay cho hero1.jpg (chỉ 1400×420, vỡ khi phủ cả màn);
 *      vùng cắt nằm dưới bảng hiệu.
 * - 2, 3, 4: hero2.png, hero3.png, hero4.png. Cả 3 có dấu ✦ của Gemini ở góc phải dưới → đã qua chỉnh sửa AI
 *   (cần tiệm xác nhận là ảnh thật được làm nét/mở rộng, không phải ảnh dựng). Ảnh 4 có bảng hiệu "Thu Beauty" (xem REQUIREMENTS 8d).
 * position: tâm chủ thể – trên mobile chỉ thấy một dải dọc hẹp giữa ảnh nên phải canh đúng kỹ thuật viên.
 */
export interface HeroSlide {
  src: string
  alt: string
  /** Nhãn ngắn trên thanh tiến trình */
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
