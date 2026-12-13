/**
 * Hàng đợi ghi: mọi thao tác ghi của CMS chạy lần lượt trong tiến trình, để 2 request
 * (vd. khách gửi lịch hẹn đúng lúc admin xoá một lịch khác) không đọc – sửa – ghi đè nhau.
 * Chỉ đúng khi chạy MỘT tiến trình backend; nội dung CMS còn được chặn thêm bằng `revision` ở MongoDB.
 */
export class WriteQueue {
  private queue: Promise<unknown> = Promise.resolve();

  run<T>(fn: () => Promise<T>): Promise<T> {
    const run = this.queue.then(fn, fn);
    this.queue = run.catch(() => undefined);
    return run;
  }
}
