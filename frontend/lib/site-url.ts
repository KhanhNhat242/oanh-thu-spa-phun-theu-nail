/**
 * Domain chính của trang (canonical, og:url, sitemap, robots) – một nguồn duy nhất.
 * Đặt NEXT_PUBLIC_SITE_URL khi có tên miền riêng; trên Vercel tự lấy VERCEL_PROJECT_PRODUCTION_URL.
 */
export const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : 'http://localhost:3000')
).replace(/\/+$/, '')
