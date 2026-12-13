/**
 * Lỗi kiểm tra nội dung từ backend có dạng đường dẫn kỹ thuật:
 *   "Trước – sau › Các ca › Ca 14 › Ảnh trước › Mô tả ảnh (alt): không được để trống"
 * → đổi thành câu dễ hiểu cho chủ tiệm: { title: 'Vui lòng nhập “Mô tả ảnh (alt)” trước khi lưu.', where: 'Trước – sau → Ca 14 → Ảnh trước' }
 * Lỗi không theo dạng trên (mạng, phiên hết hạn…) giữ nguyên.
 */
export function friendlyError(raw: string): { title: string; where?: string } {
  const m = /^(.+? › .+?): (.+)$/.exec(raw.trim())
  if (!m) return { title: raw }
  // Bỏ các tầng chỉ là tên nhóm ("Các ca", "Danh mục"…) – giữ tầng có số thứ tự hoặc tên riêng
  const parts = m[1].split(' › ').filter((p) => !/^(Các ca|Các danh mục|Danh sách)$/.test(p))
  const field = parts.pop() ?? ''
  const where = parts.join(' → ')
  const msg = m[2].trim().replace(/\.$/, '')
  const title =
    msg === 'không được để trống'
      ? `Vui lòng nhập “${field}” trước khi lưu.`
      : msg.startsWith('chưa chọn ảnh')
        ? `Vui lòng chọn ảnh cho “${field}” trước khi lưu.`
        : `“${field}” ${msg}.`
  return { title, where: where || undefined }
}
