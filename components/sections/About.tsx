import ArrowBookButton from '@/components/ui/ArrowBookButton'
import PhotoMosaic, { type MosaicTile } from '@/components/ui/PhotoMosaic'
import { aboutImage } from '@/data/gallery'
import { site } from '@/data/site'
import { nb } from '@/lib/text'
import { container } from '@/lib/ui'

/** 3 USP – đúng mục 6 của REQUIREMENTS, không thêm số liệu */
const usps = [
  { title: 'Trọn gói một điểm đến', desc: 'mày môi, da, gội đầu, nail và tóc.' },
  { title: 'Chủ tiệm trực tiếp làm', desc: 'tiệm nhỏ, tỉ mỉ, tư vấn tận tâm.' },
  { title: 'Nên đặt lịch sớm dịp lễ', desc: 'tiệm thường đông khách.' },
]

/**
 * Mảnh ghép theo mẫu khách gửi (bố cục mảnh ghép Hero cũ): cụm ô lớn cột 4–7, ô phụ cột 2–3 và 8–10, ô nhỏ lẻ mép trái.
 * Ảnh dọc có kỹ thuật viên lệch trái → phóng rộng 110% (IMG_WIDTH) để chủ thể dịch vào cụm ô giữa: búi tóc ô trên, gương mặt ô giữa, đôi tay ô dưới.
 */
const TILES: MosaicTile[] = [
  [4, 4, 1, 4], // giữa – trên (lớn nhất)
  [4, 4, 5, 3], // giữa – giữa: gương mặt
  [4, 4, 8, 3], // giữa – dưới: đôi tay + khách
  [2, 2, 2, 3], // trái – trên
  [2, 2, 5, 3], // trái – giữa
  [2, 2, 8, 2], // trái – dưới
  [1, 1, 5, 2], // mép trái nhỏ
  [8, 2, 2, 3], // phải – trên
  [8, 3, 5, 4], // phải – dưới
]
const IMG_WIDTH = 110

/**
 * Section 2 – Giới thiệu & USP · nền trắng · 104px / 64px
 * Bố cục giống Hero cũ (khách chọn): trái = tiêu đề 2 tầng + mô tả + 3 USP + nút có vòng mũi tên;
 * phải = ảnh thật cắt thành mảnh ghép (khác ảnh Hero). Mobile: chữ trước, ảnh sau.
 */
export default function About() {
  return (
    <section id="gioi-thieu" aria-label="Giới thiệu tiệm" className="bg-white py-16 lg:py-[104px]">
      <div className={`${container} grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center lg:gap-x-[clamp(48px,5vw,96px)]`}>
        {/* Khối chữ */}
        {/* Màn lớn: chữ to hơn + rộng tới 720px để lấp cột, không để khoảng trống giữa chữ và ảnh */}
        <div className="flex flex-col items-start xl:max-w-[720px]">
          <h2 className="font-heading text-ink">
            <span className="block text-[26px] leading-tight font-normal sm:text-[34px] lg:text-[40px] xl:text-[48px]">Tiệm nhỏ xinh của</span>
            <span className="mt-1 block text-[56px] leading-[1] font-medium tracking-[-0.01em] text-rose-deep sm:text-[76px] lg:text-[92px] xl:text-[112px]">
              {site.owner}
            </span>
          </h2>

          <p className="mt-5 max-w-[500px] text-base leading-relaxed text-muted sm:text-[17px] xl:mt-7 xl:max-w-[680px] xl:text-[19px]">
            {nb(
              'Tiệm làm đẹp nhỏ tại Vũng Tàu, nơi bạn có thể phun mày môi, chăm sóc da, gội đầu, làm nail và làm tóc trong một lần ghé. Chủ tiệm trực tiếp tư vấn và thực hiện cho từng khách.',
            )}
          </p>

          <ul className="mt-6 w-full max-w-[500px] xl:mt-8 xl:max-w-[680px] divide-y divide-pink/60 border-y border-pink/60">
            {usps.map((u) => (
              <li key={u.title} className="py-3 text-base text-muted xl:py-4 xl:text-[18px]">
                <span className="font-semibold text-ink">{u.title}</span> — {nb(u.desc)}
              </li>
            ))}
          </ul>

        </div>

        {/*
          Ảnh mảnh ghép – giữ tỉ lệ cố định (khung chỉ rộng hơn thì ảnh bị phóng, mất đôi tay ở ô dưới).
          Desktop: nằm sát khối chữ, rộng theo màn (tối đa 820px) để không chừa khoảng trống giữa; cao gần bằng màn hình (6:7 → rộng = cao × 0.857).
        */}
        <div className="aspect-[4/5] w-full sm:aspect-square lg:aspect-[6/7] lg:w-[min(46vw,820px,calc((100svh-40px)*0.857))]">
          <PhotoMosaic
            src={aboutImage.src}
            alt={aboutImage.alt}
            tiles={TILES}
            imgWidth={IMG_WIDTH}
            sizes="(min-width: 1024px) 880px, 110vw"
            imgClassName="object-cover object-[0%_50%]"
          />
        </div>
      </div>
    </section>
  )
}
