import type { CSSProperties } from 'react'
import Image from 'next/image'
import BookButton from '@/components/ui/BookButton'
import FoldText from '@/components/ui/FoldText'
import { ArrowUpRightIcon } from '@/components/ui/icons'
import { heroImage } from '@/data/gallery'
import { site } from '@/data/site'
import { nb } from '@/lib/text'

const d = (ms: number) => ({ '--d': `${ms}ms` }) as CSSProperties

/** Cấu hình FoldText theo yêu cầu khách (trigger scroll: Hero đã trong khung nhìn nên chạy ngay khi tải) */
const FOLD = {
  foldStyle: 'paper',
  splitBy: 'char',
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
 * Mảnh ghép ảnh: lưới 10×10, mỗi ô = [cột bắt đầu, số cột, hàng bắt đầu, số hàng].
 * Cột 4–7 (giữa) là vùng gương mặt/thao tác chính của ảnh.
 */
const TILES: [number, number, number, number][] = [
  [4, 4, 1, 4], // giữa – trên (lớn nhất)
  [4, 4, 5, 3], // giữa – giữa
  [4, 4, 8, 3], // giữa – dưới
  [2, 2, 2, 3], // trái – trên
  [2, 2, 5, 3], // trái – giữa
  [2, 2, 8, 2], // trái – dưới
  [1, 1, 5, 2], // mép trái nhỏ
  [8, 2, 2, 3], // phải – trên
  [8, 3, 5, 4], // phải – dưới
]

/**
 * Một ảnh thật được "cắt" thành nhiều ô: ảnh phủ toàn khung (absolute theo khung),
 * mỗi ô lưới chỉ lộ phần của mình nhờ clip-path → các mảnh luôn khớp nhau ở mọi kích thước.
 *
 * Hover một ô: ô "nở" ra 6px (mở rộng clip-path, vẫn nằm trong khe 12px) + ảnh phóng 1.08 quanh TÂM Ô;
 * các ô khác mờ nhẹ (blur + giảm độ đậm) – chỉ khi chuột nằm trên một ô (group-has), không khi ở khe hở.
 * LƯU Ý: không đặt transform/filter lên ô (sẽ biến ô thành khối chứa ảnh → mảnh lệch); hiệu ứng đặt trên <img>.
 */
function PhotoMosaic() {
  return (
    <div
      className="group/mosaic relative grid h-full w-full grid-cols-10 grid-rows-10 gap-2 sm:gap-2.5 lg:gap-3"
      role="img"
      aria-label={heroImage.alt}
    >
      {TILES.map(([c, cs, r, rs], i) => (
        <div
          key={i}
          className="hero-tile group/tile bg-blush transition-[clip-path] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] [clip-path:inset(0_round_14px)] hover:[clip-path:inset(-6px_round_18px)] motion-reduce:transition-none lg:[clip-path:inset(0_round_18px)] lg:hover:[clip-path:inset(-6px_round_22px)]"
          style={{ gridColumn: `${c} / span ${cs}`, gridRow: `${r} / span ${rs}`, ...d(120 + i * 70) }}
        >
          <Image
            src={heroImage.src}
            alt=""
            fill
            preload={i === 0}
            loading={i === 0 ? undefined : 'eager'}
            sizes="(min-width: 1024px) 580px, 100vw"
            // Gốc phóng = tâm ô (theo lưới 10×10) để ô đang hover zoom tại chỗ
            style={{ transformOrigin: `${((c - 1 + cs / 2) * 10).toFixed(1)}% ${((r - 1 + rs / 2) * 10).toFixed(1)}%` }}
            className="object-cover object-[50%_42%] transition-[scale,filter,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-has-[.hero-tile:hover]/mosaic:opacity-60 group-has-[.hero-tile:hover]/mosaic:blur-[2px] group-hover/tile:!scale-[1.08] group-hover/tile:!opacity-100 group-hover/tile:!blur-none motion-reduce:transition-none lg:object-[52%_28%]"
          />
        </div>
      ))}
    </div>
  )
}

/**
 * Section 1 – Hero: vừa đủ 1 màn hình.
 * Trái: tiêu đề 2 tầng + mô tả + nút. Phải: ảnh tiệm dạng mảnh ghép.
 * Header phía trên trong suốt trong phạm vi #hero (xem Header.tsx).
 */
export default function Hero() {
  return (
    <section
      id="hero"
      aria-label="Giới thiệu nhanh"
      className="relative flex min-h-svh flex-col bg-gradient-to-b from-blush via-blush/60 to-white lg:h-svh lg:max-h-[980px] lg:min-h-[700px]"
    >
      <div className="mx-auto grid w-full max-w-[1200px] flex-1 grid-cols-1 grid-rows-[auto_minmax(200px,1fr)] [@media(max-height:700px)]:grid-rows-[auto_minmax(140px,1fr)] gap-6 px-4 pt-[88px] pb-8 [@media(max-height:700px)]:gap-4 [@media(max-height:700px)]:pb-5 sm:px-6 sm:pt-[100px] lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:grid-rows-1 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.02fr)] lg:gap-x-14 lg:gap-y-8 lg:px-8 lg:pt-[112px] lg:pb-12">
        {/* Khối chữ */}
        <div className="flex flex-col items-start lg:justify-center">
          {/* Tiêu đề gập-mở từng chữ (FoldText – React Bits); cỡ/độ đậm/giãn chữ kế thừa từ span bao ngoài */}
          <h1 className="font-heading text-ink">
            <span className="block text-[26px] leading-tight font-normal sm:text-[34px] lg:text-[40px]">
              <FoldText text={'Đẹp hơn mỗi ngày cùng'.normalize('NFC')} {...FOLD} style={INHERIT_TYPE} />
            </span>
            <span className="mt-1 block text-[56px] leading-[1] font-medium tracking-[-0.01em] text-rose-deep sm:text-[76px] lg:text-[92px]">
              <FoldText text={'Oanh Thư'.normalize('NFC')} {...FOLD} delay={0.55} style={INHERIT_TYPE} />
            </span>
          </h1>

          <p className="hero-in mt-5 max-w-[470px] text-base leading-relaxed text-muted sm:text-[17px]" style={d(120)}>
            {nb('Phun thêu mày – mí – môi, chăm sóc da, gội đầu dưỡng sinh, nail và làm tóc tại Vũng Tàu. Chủ tiệm trực tiếp làm, tỉ mỉ với từng khách.')}
          </p>

          <div className="hero-in mt-7 flex flex-wrap items-center gap-x-6 gap-y-3" style={d(200)}>
            {/* Nút chính + vòng mũi tên trong cùng một nút */}
            <BookButton className="group inline-flex items-center gap-1.5 rounded-full focus-visible:outline-offset-4">
              <span className="inline-flex min-h-12 items-center rounded-full bg-rose px-7 text-base font-semibold whitespace-nowrap text-white transition-colors duration-200 group-hover:bg-rose-deep">
                Đặt lịch làm đẹp
              </span>
              <span className="grid h-12 w-12 place-items-center rounded-full bg-ink text-white transition-[background-color,rotate] duration-300 ease-out group-hover:rotate-45 group-hover:bg-rose-deep">
                <ArrowUpRightIcon className="h-5 w-5" />
              </span>
            </BookButton>
            <a href={site.links.tel} className="text-base text-muted underline-offset-4 transition-colors hover:text-rose-deep hover:underline">
              hoặc gọi <span className="font-semibold text-ink">{site.phoneDisplay}</span>
            </a>
          </div>
        </div>

        {/*
          Ảnh mảnh ghép – desktop cao hết khối bên phải và nhô lên tới y = 16px (pt 112 − 96)
          để mép trên thẳng hàng với mép trên của header khi đang ở Hero (Header: lg:top-4).
        */}
        <div className="min-h-0 lg:col-start-2 lg:row-start-1 lg:-mt-[96px] lg:h-[calc(100%+96px)]">
          <PhotoMosaic />
        </div>
      </div>
    </section>
  )
}
