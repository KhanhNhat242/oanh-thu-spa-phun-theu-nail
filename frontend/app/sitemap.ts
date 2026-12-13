import type { MetadataRoute } from 'next'
import { siteUrl } from '@/lib/site-url'

/** /sitemap.xml – các trang công khai (landing page one-page + chính sách bảo mật) */
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${siteUrl}/`, changeFrequency: 'weekly', priority: 1 },
    { url: `${siteUrl}/chinh-sach-bao-mat`, changeFrequency: 'yearly', priority: 0.3 },
  ]
}
