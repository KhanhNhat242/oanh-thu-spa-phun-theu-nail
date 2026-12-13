/**
 * Chữ của từng section – giá trị MẶC ĐỊNH (seed) cho CMS. Bản đang chạy lấy từ backend CMS – GET /api/content (admin sửa được).
 * Giữ đúng các rule nội dung trong CLAUDE.md mục 2–3 (không bịa số liệu, không tuyên bố tuyệt đối, xưng "bạn").
 */
export const texts = {
  hero: {
    titleTop: 'Đẹp hơn',
    // Slogan thật của tiệm – chữ script
    titleScript: 'mỗi ngày',
    desc: 'Phun thêu mày – mí – môi, chăm sóc da, gội đầu dưỡng sinh, nail và làm tóc tại Vũng Tàu. Chủ tiệm trực tiếp làm, tỉ mỉ với từng khách.',
    ctaLabel: 'Đặt lịch làm đẹp',
  },
  about: {
    titleTop: 'Tiệm nhỏ xinh của',
    titleMain: 'Oanh Thư',
    desc: 'Tiệm làm đẹp nhỏ tại Vũng Tàu, nơi bạn có thể phun mày môi, chăm sóc da, gội đầu, làm nail và làm tóc trong một lần ghé. Chủ tiệm trực tiếp tư vấn và thực hiện cho từng khách.',
    /** 3 USP – đúng mục 6 của REQUIREMENTS, không thêm số liệu */
    usps: [
      { title: 'Trọn gói một điểm đến', desc: 'mày môi, da, gội đầu, nail và tóc.' },
      { title: 'Chủ tiệm trực tiếp làm', desc: 'tiệm nhỏ, tỉ mỉ, tư vấn tận tâm.' },
      { title: 'Nên đặt lịch sớm dịp lễ', desc: 'tiệm thường đông khách.' },
    ],
  },
  services: {
    title: '5 nhóm dịch vụ làm đẹp tại tiệm',
  },
  pricing: {
    title: 'Bảng Giá',
  },
  beforeAfter: {
    title: 'Hình ảnh trước – sau',
  },
  promotions: {
    title: 'Ưu đãi làm đẹp đón mùa lễ hội',
    desc: 'Dịp lễ tiệm thường đông khách, bạn nên đặt lịch sớm để chọn được khung giờ ưng ý và nhận ưu đãi dành cho bạn cùng hội bạn thân.',
  },
  gallery: {
    title: 'Không gian tiệm',
    subtitle: 'Vũng Tàu',
    eyebrow: 'Ảnh thật tại tiệm',
    desc: 'Góc làm đẹp sạch sẽ, sáng sủa, nơi bạn được thư giãn trọn vẹn mỗi lần ghé.',
    ctaLabel: 'Ghé tiệm – đặt lịch trước',
  },
  booking: {
    title: 'Đặt lịch hẹn chỉ trong 1 phút',
    desc: 'Chọn dịch vụ, ngày và khung giờ phù hợp. Tiệm sẽ gọi lại xác nhận để giữ chỗ cho bạn, nhất là những ngày cận lễ.',
    // Quy trình thật nên được đánh số
    steps: [
      { title: 'Chọn dịch vụ và giờ', desc: 'Điền thông tin vào form.' },
      { title: 'Tiệm gọi xác nhận', desc: 'Qua điện thoại hoặc Zalo.' },
      { title: 'Đến tiệm làm đẹp', desc: 'Đến đúng hẹn là làm ngay.' },
    ],
  },
  contact: {
    title: 'Ghé tiệm hoặc liên hệ ngay',
    desc: 'Gọi điện, nhắn Zalo hay ghé thẳng tiệm, Oanh Thư luôn sẵn lòng tư vấn cho bạn.',
    footerDesc:
      'Tiệm làm đẹp nhỏ xinh tại Vũng Tàu: phun thêu mày môi, chăm sóc da, gội đầu dưỡng sinh, nail và làm tóc. Chủ tiệm trực tiếp làm, tận tâm với từng khách ghé tiệm.',
    footerNote: 'Giá và ưu đãi trên trang là thông tin tham khảo.',
  },
}
