import type { CSSProperties } from 'react'
import Image from 'next/image'
import ArrowBookButton from '@/components/ui/ArrowBookButton'
import FoldText from '@/components/ui/FoldText'
import { FacebookIcon, MessengerIcon, PhoneIcon, ZaloIcon } from '@/components/ui/icons'
import { heroImage } from '@/data/gallery'
import { site } from '@/data/site'
import { nb } from '@/lib/text'
import { container } from '@/lib/ui'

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

const socials = [
  { href: site.links.facebook, label: 'Facebook của tiệm', Icon: FacebookIcon },
  { href: site.links.zalo, label: 'Nhắn Zalo', Icon: ZaloIcon },
  { href: site.links.messenger, label: 'Nhắn Messenger', Icon: MessengerIcon },
] as const

/**
 * Section 1 – Hero (bố cục theo ảnh mẫu khách gửi): vừa đủ 1 màn hình.
 * Trên: ảnh môi thật phủ hết bề ngang, mép dưới loang vệt cọ vào nền trắng (.hero-brush).
 * Dưới: logo giữa → tiêu đề 2 tầng | đường kẻ dọc | mô tả + liên hệ + nút đặt lịch.
 * Header trong suốt nằm đè lên mép trên ảnh (xem Header.tsx) → có dải trắng mờ ở đỉnh ảnh để logo/menu đủ tương phản.
 */
export default function Hero() {
  return (
    <section
      id="hero"
      aria-label="Giới thiệu nhanh"
      className="relative flex min-h-svh flex-col bg-white lg:h-svh lg:max-h-[980px] lg:min-h-[680px]"
    >
      {/* Ảnh mép trên – mobile: giãn lấp phần cao còn thừa của Hero (min 34svh) để không dồn khoảng trắng xuống đáy Hero */}
      <div className="hero-fade hero-brush relative min-h-[max(34svh,220px)] w-full flex-1 lg:h-[48%] lg:min-h-0 lg:flex-none">
        <Image
          src={heroImage.src}
          alt={heroImage.alt}
          fill
          preload
          sizes="100vw"
          className="object-cover object-[42%_62%]"
        />
        <div aria-hidden className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-white/90 via-white/50 to-transparent lg:h-36" />
      </div>

      <div className={`${container} relative -mt-8 flex flex-col items-center pb-8 lg:-mt-12 lg:flex-1 lg:justify-center lg:pb-10`}>

        <div className="mt-5 grid w-full items-center gap-5 lg:mt-6 lg:grid-cols-[1fr_auto_1fr] lg:gap-14">
          {/* Tiêu đề: slogan thật "Đẹp hơn mỗi ngày" – tầng 2 dùng chữ script (được phép cho slogan) */}
          <h1 className="justify-self-center text-center lg:justify-self-end lg:text-left">
            <span className="block font-heading text-[44px] leading-[1.05] font-normal text-ink sm:text-[56px] lg:text-[72px]">
              <FoldText text={'Đẹp hơn'.normalize('NFC')} {...FOLD} splitBy="char" style={INHERIT_TYPE} />
            </span>
            <span className="block font-script text-[60px] leading-[1] font-bold text-rose-deep sm:text-[76px] lg:pl-20 lg:text-[96px]">
              {/* Tách theo từ để không gãy nét nối của chữ script */}
              <FoldText text={'mỗi ngày'.normalize('NFC')} {...FOLD} splitBy="word" delay={0.45} style={INHERIT_TYPE} />
            </span>
            <span className="sr-only"> cùng {site.name}</span>
          </h1>

          <span aria-hidden className="hidden w-px self-stretch bg-pink lg:block" />

          <div className="hero-in flex flex-col items-center text-center lg:items-start lg:text-left" style={d(160)}>
            <p className="max-w-[440px] text-base leading-relaxed text-muted sm:text-[17px]">
              {nb('Phun thêu mày – mí – môi, chăm sóc da, gội đầu dưỡng sinh, nail và làm tóc tại Vũng Tàu. Chủ tiệm trực tiếp làm, tỉ mỉ với từng khách.')}
            </p>

            <div className="mt-5">
              <ArrowBookButton label="Đặt lịch làm đẹp" />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
