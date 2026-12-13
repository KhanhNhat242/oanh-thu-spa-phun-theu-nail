/**
 * Lỗi hiển thị được cho người dùng (thông báo tiếng Việt).
 * `CmsExceptionFilter` đổi thành response HTTP với mã `status`.
 */
export class CmsError extends Error {
  constructor(
    message: string,
    readonly status: number = 400,
  ) {
    super(message);
    this.name = 'CmsError';
  }
}

export const DAY = 24 * 60 * 60 * 1000;
