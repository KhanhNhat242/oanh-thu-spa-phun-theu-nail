import { services as defaultServices } from '../seed/services.js';
import { SERVICE_IDS, type FixedService, type Service } from './types.js';

/**
 * 5 nhóm dịch vụ của phiếu (REQUIREMENTS mục 5) cho Bảng giá, form Đặt lịch, Trước – sau, Ưu đãi, Footer.
 * Lấy bản admin đã sửa (tên, ảnh…) nếu còn trong carousel; nhóm đã bị xoá thì dùng dữ liệu mặc định.
 */
export function fixedServices(items: readonly Service[]): FixedService[] {
  return SERVICE_IDS.map((sid, i) => (items.find((s) => s.id === sid) as FixedService | undefined) ?? (defaultServices[i] as FixedService));
}
