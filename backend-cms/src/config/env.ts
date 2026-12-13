import { z } from 'zod';

/** Biến môi trường – kiểm tra khi khởi động, thiếu / sai thì app dừng với thông báo rõ ràng */
export const envSchema = z.object({
  NODE_ENV: z.string().default('development'),
  PORT: z.coerce.number().int().positive().default(3000),
  /** Chuỗi kết nối MongoDB, vd. mongodb://localhost:27017/oanh-thu-cms */
  MONGODB_URI: z.string().min(1, 'MONGODB_URI chưa cấu hình'),
  /** Tên database (bỏ trống = lấy theo MONGODB_URI) */
  MONGODB_DB: z.string().optional(),
  /** Tự tạo index của 3 collection khi khởi động (mặc định bật) */
  MONGODB_AUTO_INDEX: z.stringbool().default(true),
  ADMIN_USERNAME: z.string().optional(),
  ADMIN_PASSWORD_HASH: z.string().optional(),
  SESSION_SECRET: z.string().optional(),
  ADMIN_COOKIE_INSECURE: z.string().optional(),
  /** Thư mục lưu ảnh tải lên (mặc định ./storage/uploads) */
  UPLOAD_DIR: z.string().optional(),
  /** Danh sách origin của frontend được gọi API, cách nhau bằng dấu phẩy */
  CORS_ORIGINS: z.string().optional(),
  /** Số proxy đứng trước app (nginx…) để lấy đúng IP khách cho giới hạn đăng nhập / đặt lịch. 0 = không có */
  TRUST_PROXY: z.coerce.number().int().min(0).default(0),
});

export type Env = z.infer<typeof envSchema>;

export function validateEnv(raw: Record<string, unknown>): Env {
  const parsed = envSchema.safeParse(raw);
  if (!parsed.success) {
    const lines = parsed.error.issues.map((i) => `  - ${i.path.join('.')}: ${i.message}`).join('\n');
    throw new Error(`Cấu hình .env không hợp lệ:\n${lines}`);
  }
  return parsed.data;
}
