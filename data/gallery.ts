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

export const heroImage = {
  src: '/images/site/phun-moi-chu-tiem.jpg', // gốc: 911053073
  // Không ghi "chủ tiệm" vì chưa xác minh được người trong ảnh
  alt: 'Kỹ thuật viên tại tiệm đang phun môi cho khách dưới đèn soi, phía sau là các chứng chỉ nghề',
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
