import type { CSSProperties } from 'react'
import ArrowBookButton from '@/components/ui/ArrowBookButton'
import FoldText from '@/components/ui/FoldText'
import { Editable } from '@/components/cms/edit'
import type { Content } from '@/lib/cms/types'
import { nb } from '@/lib/text'
import HeroSlider from './HeroSlider'

const d = (ms: number) => ({ '--d': `${ms}ms` }) as CSSProperties

/** Cấu hình FoldText theo yêu cầu khách (trigger scroll: Hero đã trong khung nhìn nên chạy ngay khi tải) */
const FOLD = {
  foldStyle: 'paper',
  hinge: 'top',
  trigger: 'scroll',
  foldAngle: 92,
  duration: 0.65,
  stagger: 0.045,
  staggerFrom: 'start',
  ease: 'power3.out',
  loopDelay: 1.4,
  hoverRefold: true,
  refoldRadius: 140,
  refoldAngle: 45,
  perspective: 700,
  creaseShading: 0.55,
} as const

/** FoldText mặc định ép cỡ/độ đậm/giãn dòng riêng – cho kế thừa để giữ typography của Hero */
const INHERIT_TYPE = {
  '--fold-text-font-size': 'inherit',
  '--fold-text-font-weight': 'inherit',
  lineHeight: 'inherit',
  letterSpacing: 'inherit',
} as CSSProperties

/**
 * Section 1 – Hero (bố cục theo ảnh mẫu khách gửi 28/11): ảnh tiệm phủ toàn màn, chạy slider 4 ảnh (HeroSlider).
 * Trái dưới: nhãn khu vực → tiêu đề 2 tầng "Đẹp hơn / mỗi ngày" → mô tả → nút đặt lịch + gọi.
 * Phải: thẻ thông tin ảnh đang chiếu. Đáy: thanh tiến trình theo từng ảnh.
 * Phần chữ là Server Component, truyền vào HeroSlider (client) dưới dạng children.
 */
export default function Hero({ content }: { content: Content }) {
  const { hero, site } = content
  return (
    <section
      id="hero"
      aria-label="Giới thiệu nhanh"
      className="relative min-h-svh overflow-hidden bg-ink text-white lg:h-[min(100svh,900px)] lg:min-h-[640px]"
    >
      <HeroSlider>

        {/* Tiêu đề: slogan thật "Đẹp hơn mỗi ngày" – tầng 2 dùng chữ script (được phép cho slogan) */}
        <h1 className="mt-4 lg:mt-5">
          <span className="block font-heading text-[48px] leading-[1.04] font-normal sm:text-[64px] lg:text-[84px]">
            <Editable path={['hero', 'titleTop']} value={hero.titleTop} label="Tiêu đề dòng 1">
              <FoldText text={hero.titleTop.normalize('NFC')} {...FOLD} splitBy="char" style={INHERIT_TYPE} />
            </Editable>
          </span>
          <span className="block font-script text-[60px] leading-[1] font-bold text-pink sm:text-[80px] lg:text-[104px]">
            {/* Tách theo từ để không gãy nét nối của chữ script */}
            <Editable path={['hero', 'titleScript']} value={hero.titleScript} label="Tiêu đề dòng 2">
              <FoldText text={hero.titleScript.normalize('NFC')} {...FOLD} splitBy="word" delay={0.45} style={INHERIT_TYPE} />
            </Editable>
          </span>
          <span className="sr-only"> cùng {site.name}</span>
        </h1>

        <p className="hero-in mt-4 max-w-[520px] text-base leading-relaxed text-white/90 sm:text-[17px]" style={d(160)}>
          <Editable path={['hero', 'desc']} value={hero.desc} multiline label="Mô tả">
            {nb(hero.desc)}
          </Editable>
        </p>

        <div className="hero-in mt-6 flex flex-wrap items-center gap-x-5 gap-y-3" style={d(260)}>
          <ArrowBookButton label={<Editable path={['hero', 'ctaLabel']} value={hero.ctaLabel} label="Chữ trên nút" />} />
          <a href={site.links.tel} className="inline-flex min-h-11 items-center text-[15px] whitespace-nowrap text-white/85 underline-offset-4 transition-colors duration-200 hover:text-white hover:underline">
            hoặc gọi&nbsp;<strong className="font-semibold text-white">{site.phoneDisplay}</strong>
          </a>
        </div>
      </HeroSlider>
    </section>
  )
}
