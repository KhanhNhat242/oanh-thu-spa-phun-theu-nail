import { services as defaultServices } from '@/data/services'
import { SERVICE_IDS, type FixedService, type Service } from './types'

/**
 * 5 nhóm dịch vụ của phiếu (REQUIREMENTS mục 5) cho Bảng giá, form Đặt lịch, Trước – sau, Ưu đãi, Footer.
 * Carousel Dịch vụ dùng danh sách tự do `services.items` (admin thêm / sửa / xoá được – khách chọn 03/12),
 * còn các section này luôn dùng đúng 5 nhóm theo thứ tự phiếu: lấy bản admin đã sửa (tên, ảnh…) nếu còn,
 * nhóm đã bị xoá khỏi carousel thì dùng dữ liệu mặc định trong data/services.ts.
 */
export function fixedServices(items: readonly Service[]): FixedService[] {
  return SERVICE_IDS.map((sid, i) => (items.find((s) => s.id === sid) as FixedService | undefined) ?? (defaultServices[i] as FixedService))
}
