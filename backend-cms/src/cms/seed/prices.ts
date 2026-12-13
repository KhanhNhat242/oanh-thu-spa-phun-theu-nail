import type { PriceGroup, PriceItem, ServiceId } from '../domain/types.js'

/**
 * DEMO: chờ tiệm xác nhận – TOÀN BỘ giá dưới đây là giá mẫu tham khảo.
 * Khi có bảng giá thật: thay số, bỏ cờ `demo`.
 */
/** Dữ liệu gốc chưa có id – lib/cms/defaults.ts tự sinh id khi khởi tạo CMS */
type SeedGroup = Omit<PriceGroup, 'id' | 'items'> & { items: Omit<PriceItem, 'id'>[] }

export const pricesAreDemo = true

export const prices: Record<ServiceId, SeedGroup[]> = {
  'phun-theu': [
    {
      items: [
        { name: 'Phun mày tán bột (ombre)', price: 1500000 },
        { name: 'Điêu khắc mày sợi tự nhiên', price: 1800000 },
        { name: 'Phun viền mí mở tròng', price: 800000 },
        { name: 'Phun môi collagen', price: 1800000 },
        { name: 'Khử thâm môi', price: 1200000 },
      ],
    },
  ],
  'cham-soc-da': [
    {
      items: [
        { name: 'Chăm sóc da cơ bản', price: 150000 },
        { name: 'Nặn mụn sạch + đắp mặt nạ dịu da', price: 200000 },
        { name: 'Chăm sóc da chuyên sâu + điện di', price: 300000 },
        { name: 'Liệu trình da mụn (5 buổi)', price: 1200000 },
      ],
    },
  ],
  'goi-dau': [
    {
      items: [
        { name: 'Gội đầu dưỡng sinh cơ bản', price: 70000 },
        { name: 'Gội thảo dược + massage cổ vai gáy', price: 120000 },
        { name: 'Gội dưỡng sinh trọn gói 60 phút', price: 180000 },
      ],
    },
  ],
  'nail-makeup': [
    {
      title: 'Nail',
      items: [
        { name: 'Sơn gel tay hoặc chân', price: 80000 },
        { name: 'Sơn gel + vẽ, đính đá', price: 120000, from: true },
        { name: 'Cắt da, sửa móng', price: 40000 },
      ],
    },
    {
      title: 'Makeup',
      items: [
        { name: 'Makeup đi chơi, chụp ảnh', price: 200000 },
        { name: 'Makeup dự tiệc', price: 300000 },
      ],
    },
    {
      title: 'Triệt lông body',
      items: [
        { name: 'Triệt lông nách', price: 100000, unit: '/lần' },
        { name: 'Triệt lông tay hoặc chân', price: 200000, unit: '/lần' },
        { name: 'Triệt lông toàn thân', price: 500000, from: true, unit: '/lần' },
      ],
    },
  ],
  toc: [
    {
      items: [
        { name: 'Nhuộm màu thời trang', price: 300000, from: true },
        { name: 'Duỗi tóc suôn thẳng', price: 350000, from: true },
        { name: 'Nhuộm + hấp phục hồi tóc', price: 450000, from: true },
      ],
    },
  ],
}
