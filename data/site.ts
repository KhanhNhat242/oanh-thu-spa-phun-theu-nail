/**
 * Thông tin liên hệ – NGUỒN DUY NHẤT. Khớp mục 2 của docs/REQUIREMENTS.md.
 * Không hard-code SĐT / link ở bất kỳ component nào khác.
 */
export const site = {
  name: 'OANH THƯ Spa-Phun Thêu-Nail',
  brand: 'Oanh Thư',
  tagline: 'Spa · Phun Thêu · Nail',
  owner: 'Oanh Thư',
  area: 'Vũng Tàu, TP. Hồ Chí Minh',
  phone: '0765876999',
  phoneDisplay: '0765 876 999',
  links: {
    tel: 'tel:0765876999',
    zalo: 'https://zalo.me/0765876999',
    facebook: 'https://www.facebook.com/profile.php?id=61595225941960',
    // DEMO: suy ra từ ID Facebook, chưa kiểm chứng – phải bấm thử trước khi giao
    messenger: 'https://m.me/61595225941960',
    // Link sale cung cấp. Lưu ý: hiện chỉ trỏ tới "Vũng Tàu" chung, chưa phải ghim vị trí tiệm
    maps: 'https://maps.app.goo.gl/v1uZJNQPGzziZNNt5',
    // DEMO: toạ độ lấy từ link trên (tâm Vũng Tàu) – thay khi có ghim chính xác của tiệm
    mapEmbed: 'https://maps.google.com/maps?q=10.3393897,107.0834734&z=14&hl=vi&output=embed',
  },
  // DEMO: chờ tiệm xác nhận giờ mở cửa
  hours: {
    open: '08:00',
    close: '20:00',
    label: '08:00 – 20:00, tất cả các ngày trong tuần',
  },
} as const

export const navItems = [
  { href: '#gioi-thieu', label: 'Giới thiệu' },
  { href: '#dich-vu', label: 'Dịch vụ' },
  { href: '#bang-gia', label: 'Bảng giá' },
  { href: '#uu-dai', label: 'Ưu đãi' },
  { href: '#dat-lich', label: 'Đặt lịch' },
] as const
