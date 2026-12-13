import PhotoMosaic, { type MosaicTile } from '@/components/ui/PhotoMosaic'
import { AddItem, EditImage, Editable, ItemTools, ShownNote, ShownOnSite } from '@/components/cms/edit'
import type { Content } from '@/lib/cms/types'
import { showLimit, shownIds } from '@/lib/cms/visibility'
import { nb } from '@/lib/text'
import { container } from '@/lib/ui'

/**
 * Mảnh ghép theo mẫu khách gửi (bố cục mảnh ghép Hero cũ): cụm ô lớn cột 4–7, ô phụ cột 2–3 và 8–10, ô nhỏ lẻ mép trái.
 * Ảnh dọc có kỹ thuật viên gần giữa khung → giữ object-center: búi tóc ô trên, gương mặt ô giữa, đôi tay ô dưới.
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

/**
 * Section 2 – Giới thiệu & USP · nền trắng · 104px / 64px
 * Bố cục giống Hero cũ (khách chọn): trái = tiêu đề 2 tầng + mô tả + 3 USP + nút có vòng mũi tên;
 * phải = ảnh thật cắt thành mảnh ghép (khác ảnh Hero). Mobile: chữ trước, ảnh sau.
 */
export default function About({ content }: { content: Content }) {
  // 3 USP mặc định đúng mục 6 của REQUIREMENTS (data/texts.ts), admin sửa qua CMS
  const { about } = content
  // Trang chủ hiện đúng 3 mục; có thêm mục thì admin chọn 3 mục nào hiện (trường `hidden`)
  const shown = shownIds('about.usps', about.usps)
  const limit = showLimit('about.usps')
  return (
    <section id="gioi-thieu" aria-label="Giới thiệu tiệm" className="bg-white py-16 lg:py-[104px]">
      <div className={`${container} grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center lg:gap-x-[clamp(48px,5vw,96px)]`}>
        {/* Khối chữ */}
        {/* Màn lớn: chữ to hơn + rộng tới 720px để lấp cột, không để khoảng trống giữa chữ và ảnh */}
        <div className="flex flex-col items-start xl:max-w-[720px]">
          <h2 className="font-heading text-ink">
            <span className="block text-[26px] leading-tight font-normal sm:text-[34px] lg:text-[40px] xl:text-[48px]">
              <Editable path={['about', 'titleTop']} value={about.titleTop} label="Tiêu đề dòng 1">
                {nb(about.titleTop)}
              </Editable>
            </span>
            <span className="mt-1 block text-[56px] leading-[1] font-medium tracking-[-0.01em] text-rose-deep sm:text-[76px] lg:text-[92px] xl:text-[112px]">
              <Editable path={['about', 'titleMain']} value={about.titleMain} label="Tiêu đề dòng 2" />
            </span>
          </h2>

          <p className="mt-5 max-w-[500px] text-base leading-relaxed text-muted sm:text-[17px] xl:mt-7 xl:max-w-[680px] xl:text-[19px]">
            <Editable path={['about', 'desc']} value={about.desc} multiline label="Mô tả">
              {nb(about.desc)}
            </Editable>
          </p>

          <ul className="mt-6 w-full max-w-[500px] xl:mt-8 xl:max-w-[680px] divide-y divide-pink/60 border-y border-pink/60">
            {about.usps.map((u, i) => (
              <ShownOnSite key={u.id} path={['about', 'usps']} listKey="about.usps" items={about.usps} id={u.id}>
                <li className={`relative py-3 text-base text-muted xl:py-4 xl:text-[18px] ${shown.has(u.id) ? '' : 'cms-hidden-item'}`}>
                  <span>
                    <span className="font-semibold text-ink">
                      <Editable path={['about', 'usps', i, 'title']} value={u.title} label="Điểm mạnh" />
                    </span>{' '}
                    —{' '}
                    <Editable path={['about', 'usps', i, 'desc']} value={u.desc} label="Giải thích">
                      {nb(u.desc)}
                    </Editable>
                  </span>
                  <ItemTools path={['about', 'usps']} listKey="about.usps" index={i} items={about.usps} noun="điểm mạnh" className="top-1/2 -right-2 -translate-y-1/2" />
                </li>
              </ShownOnSite>
            ))}
          </ul>
          <ShownNote path={['about', 'usps']} shown={shown.size} limit={limit} total={about.usps.length} noun="điểm mạnh" />
          <AddItem
            path={['about', 'usps']}
            items={about.usps}
            max={6}
            label="Thêm điểm mạnh"
            className="mt-4"
            idPrefix="usp"
            // Đã đủ 3 mục hiện → mục mới ẩn sẵn, admin tự chọn đổi mục nào
            template={{ title: 'Điểm mạnh mới', desc: '', hidden: shown.size >= limit }}
          />
        </div>

        {/*
          Ảnh mảnh ghép – giữ tỉ lệ cố định (khung chỉ rộng hơn thì ảnh bị phóng, mất đôi tay ở ô dưới).
          Desktop: nằm sát khối chữ, rộng theo màn (tối đa 820px) để không chừa khoảng trống giữa; cao gần bằng màn hình (6:7 → rộng = cao × 0.857).
        */}
        <div className="relative aspect-[4/5] w-full sm:aspect-square lg:aspect-[6/7] lg:w-[min(46vw,820px,calc((100svh-40px)*0.857))]">
          <PhotoMosaic src={about.image.src} alt={about.image.alt} tiles={TILES} sizes="(min-width: 1024px) 820px, 100vw" imgClassName="object-cover object-center" />
          <EditImage path={['about', 'image']} value={about.image} label="Ảnh mảnh ghép" aspect="6 / 7" />
        </div>
      </div>
    </section>
  )
}
