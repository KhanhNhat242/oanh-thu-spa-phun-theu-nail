/**
 * Tự xoá vĩnh viễn mục trong Thùng rác quá 30 ngày (C4) và lịch hẹn quá 90 ngày sau ngày hẹn (C6) – REQUIREMENTS 7.4:
 * chạy 1 lần khi server khởi động rồi mỗi 6 giờ. Trang quản trị cũng tự dọn mỗi lần mở.
 */
export async function register() {
  if (process.env.NEXT_RUNTIME !== 'nodejs') return
  const { purgeExpired } = await import('./lib/cms/store')
  const run = () =>
    purgeExpired()
      .then((n) => n && console.log(`[cms] Đã xoá vĩnh viễn ${n} mục quá hạn (thùng rác, lịch hẹn)`))
      .catch((e) => console.error('[cms] Lỗi dọn thùng rác', e))
  void run()
  setInterval(run, 6 * 60 * 60 * 1000).unref()
}
