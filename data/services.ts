/**
 * 5 nhóm dịch vụ – ĐÚNG TÊN & ĐÚNG THỨ TỰ theo Phiếu Dev 78 (REQUIREMENTS mục 5).
 * Dùng chung cho: section Dịch vụ, Bảng giá, select trong form Đặt lịch.
 */
export type ServiceId = 'phun-theu' | 'cham-soc-da' | 'goi-dau' | 'nail-makeup' | 'toc'

export interface Service {
  id: ServiceId
  order: number
  name: string
  desc: string
  /** Hạng mục con – tách đúng từ tên nhóm trên phiếu, không thêm dịch vụ mới */
  tags: string[]
  image?: {
    src: string
    alt: string
    position?: string
    /** true = ảnh minh hoạ (khách gửi, chưa xác nhận chụp tại tiệm) → hiển thị nhãn "Ảnh minh hoạ" */
    illustrative?: boolean
  }
}

export const services: Service[] = [
  {
    id: 'phun-theu',
    order: 1,
    name: 'Phun thêu mày – mí – môi',
    tags: ['Mày', 'Mí', 'Môi'],
    desc: 'Dáng mày hài hoà gương mặt, viền mí gọn gàng, môi tươi tắn tự nhiên. Tư vấn kỹ màu và dáng trước khi làm.',
    image: {
      src: '/images/site/phun-may-ky-thuat.jpg', // ảnh dọc – hợp ô Bento cao
      alt: 'Kỹ thuật viên tiệm Oanh Thư đang phun mày cho khách',
      position: '62% 40%',
    },
  },
  {
    id: 'cham-soc-da',
    order: 2,
    name: 'Chăm sóc da, nặn mụn',
    tags: ['Chăm sóc da', 'Nặn mụn'],
    desc: 'Làm sạch sâu, xông hơi, nặn mụn đúng cách và dưỡng ẩm để làn da thông thoáng, mềm mịn hơn mỗi ngày.',
    image: {
      src: '/images/site/cham-soc-da-xong-hoi.jpg',
      alt: 'Kỹ thuật viên chăm sóc da cho khách bên máy xông hơi tại tiệm',
      position: '50% 40%',
    },
  },
  {
    id: 'goi-dau',
    order: 3,
    name: 'Gội đầu dưỡng sinh',
    tags: ['Gội đầu dưỡng sinh'],
    desc: 'Gội thảo dược, massage đầu, cổ và vai gáy nhẹ nhàng, giúp bạn thư giãn sau những ngày làm việc bận rộn.',
    image: {
      src: '/images/site/goi-dau-duong-sinh.jpg',
      alt: 'Khu gội đầu dưỡng sinh sáng sủa với giường gội và máy chăm sóc tóc',
      position: '50% 30%',
    },
  },
  {
    id: 'nail-makeup',
    order: 4,
    name: 'Nail, makeup, triệt lông body',
    tags: ['Nail', 'Makeup', 'Triệt lông body'],
    desc: 'Sơn gel, vẽ móng xinh, makeup đi tiệc, đi chơi và triệt lông body để bạn tự tin diện mọi trang phục.',
    image: {
      src: '/images/site/triet-long-minh-hoa.jpg', // khách gửi 27/11/2026 – ảnh gốc chỉ 356×505
      alt: 'Kỹ thuật viên đeo khẩu trang, găng tay đang triệt lông cánh tay cho khách',
      position: '50% 30%',
      illustrative: true,
    },
  },
  {
    id: 'toc',
    order: 5,
    name: 'Nhuộm, duỗi tóc',
    tags: ['Nhuộm tóc', 'Duỗi tóc'],
    desc: 'Nhuộm màu tóc hợp xu hướng, duỗi thẳng suôn mượt, tư vấn kiểu phù hợp gương mặt và chất tóc của bạn.',
    image: {
      src: '/images/site/nhuom-toc-minh-hoa.jpg', // khách gửi 27/11/2026
      alt: 'Mái tóc thẳng suôn nhuộm hai màu đen và hồng khói, nhìn từ phía sau',
      position: '50% 40%',
      illustrative: true,
    },
  },
]

export const serviceOptions = services.map((s) => ({ value: s.id, label: s.name }))
