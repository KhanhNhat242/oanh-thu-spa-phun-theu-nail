import { getImageProps } from 'next/image'
import { heroMobileImages } from '@/data/gallery'

/** Màn dọc (điện thoại, máy tính bảng đứng) dùng bản cắt dọc 3:4 */
const PORTRAIT = '(max-aspect-ratio: 3/4)'

/**
 * Ảnh nền slider Hero: màn dọc tải bản cắt dọc, còn lại tải ảnh ngang – mỗi máy chỉ tải MỘT bản (thẻ <picture>).
 * `first`: ảnh đầu tiên, tải trước với độ ưu tiên cao (preload kèm `media` để không tải cả hai bản).
 */
export default function HeroImage({ src, alt, position, first, className }: { src: string; alt: string; position?: string; first: boolean; className?: string }) {
  // Ảnh ngang (~2.35:1) phủ khung kiểu cover: màn hẹp hơn ảnh thì ảnh phóng theo CHIỀU CAO → sizes tính theo vh, không phải 100vw
  const wide = getImageProps({ src, alt, fill: true, sizes: '(max-aspect-ratio: 2/1) 235vh, 100vw' }).props
  const mobileSrc = heroMobileImages[src]
  const tall = mobileSrc ? getImageProps({ src: mobileSrc, alt, fill: true, sizes: '78vh' }).props : null

  return (
    <>
      {first && tall && <link rel="preload" as="image" media={PORTRAIT} imageSrcSet={tall.srcSet} imageSizes={tall.sizes} fetchPriority="high" />}
      {first && <link rel="preload" as="image" media={tall ? `not all and ${PORTRAIT}` : undefined} imageSrcSet={wide.srcSet} imageSizes={wide.sizes} fetchPriority="high" />}
      <picture>
        {tall && <source media={PORTRAIT} srcSet={tall.srcSet} sizes={tall.sizes} />}
        {/* Bản dọc đã cắt quanh chủ thể → căn giữa; tâm ảnh admin chỉnh (--pos) áp dụng cho ảnh ngang */}
        <img
          {...wide}
          alt={alt}
          loading={first ? 'eager' : 'lazy'}
          fetchPriority={first ? 'high' : undefined}
          className={`object-cover object-[var(--pos)] ${tall ? '[@media(max-aspect-ratio:3/4)]:object-center' : ''} ${className ?? ''}`}
          style={{ ...wide.style, '--pos': position ?? '50% 50%' } as React.CSSProperties}
        />
      </picture>
    </>
  )
}
