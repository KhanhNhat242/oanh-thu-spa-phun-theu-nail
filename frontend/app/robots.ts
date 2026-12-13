import type { MetadataRoute } from 'next'
import { siteUrl } from '@/lib/site-url'

/** /robots.txt – cho phép mọi trang công khai, chặn trang quản trị, trỏ tới sitemap */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/', disallow: '/admin' },
    sitemap: `${siteUrl}/sitemap.xml`,
    host: siteUrl,
  }
}
