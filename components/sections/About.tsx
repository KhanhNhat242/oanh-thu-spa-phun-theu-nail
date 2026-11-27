import Image from 'next/image'
import { aboutImage } from '@/data/gallery'
import { site } from '@/data/site'
import { nb } from '@/lib/text'

/** 3 USP – đúng mục 6 của REQUIREMENTS, không thêm số liệu */
const usps = [
  { title: 'Trọn gói một điểm đến', desc: 'mày môi, da, gội đầu, nail và tóc.' },
  { title: 'Chủ tiệm trực tiếp làm', desc: 'tiệm nhỏ, tỉ mỉ, tư vấn tận tâm.' },
  { title: 'Nên đặt lịch sớm dịp lễ', desc: 'tiệm thường đông khách.' },
]

/**
 * Section 2 – Giới thiệu & USP · nền trắng · 104px / 64px
 * Bố cục: ảnh lớn nửa trái (khác ảnh Hero), bên phải là tiêu đề cực lớn 2 dòng + nút viền cạnh dòng 2,
 * đoạn giới thiệu bên dưới tiêu đề, chữ ký script ở cuối.
 */
export default function About() {
  return (
    <section id="gioi-thieu" aria-label="Giới thiệu tiệm" className="bg-white py-16 lg:py-[104px]">
      <div className="mx-auto grid w-full max-w-[1200px] grid-cols-1 gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:gap-x-6 lg:px-8">
        {/* Ảnh – nửa TRÁI, cao trọn khối */}
        <figure className="group relative order-2 aspect-[4/5] overflow-hidden bg-blush sm:aspect-[4/3] lg:order-none lg:col-span-6 lg:col-start-1 lg:row-start-1 lg:aspect-auto lg:min-h-[640px]">
          {/* Hover: ảnh phóng nhẹ (khung overflow-hidden giữ ảnh không tràn ra ngoài) */}
          <Image
            src={aboutImage.src}
            alt={aboutImage.alt}
            fill
            sizes="(min-width: 1024px) 560px, 100vw"
            className="object-cover object-[50%_45%] transition-transform duration-700 ease-out group-hover:scale-[1.05] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
          />
        </figure>

        {/* Chữ – nửa PHẢI */}
        <div className="order-1 flex flex-col justify-between lg:order-none lg:col-span-6 lg:col-start-7 lg:row-start-1 lg:py-4 lg:pl-6">
          <div>
            {/* Nút đứng cạnh dòng "TIỆM" nhưng nằm ngoài <h2> để tên tiêu đề với trình đọc màn hình chỉ là "Về tiệm" */}
            <div className="flex flex-wrap items-end gap-x-6 gap-y-4">
              <h2 className="font-heading text-[76px] leading-[0.92] font-normal tracking-[0.02em] text-ink uppercase sm:text-[104px] lg:text-[128px]">
                <span className="block">Về</span>
                <span className="block">Tiệm</span>
              </h2>
            </div>

            <p className="mt-8 max-w-[480px] text-base leading-relaxed text-muted sm:text-[17px] lg:mt-10">
              {nb(
                'OANH THƯ là tiệm làm đẹp nhỏ xinh tại Vũng Tàu, nơi bạn có thể phun mày môi, chăm sóc da, gội đầu, làm nail và làm tóc trong một lần ghé. Chủ tiệm trực tiếp tư vấn và thực hiện cho từng khách.',
              )}
            </p>

            <ul className="mt-6 max-w-[480px] divide-y divide-pink/60 border-y border-pink/60">
              {usps.map((u) => (
                <li key={u.title} className="py-3 text-base text-muted">
                  <span className="font-semibold text-ink">{u.title}</span> — {nb(u.desc)}
                </li>
              ))}
            </ul>
          </div>

          <p className="mt-10 flex items-end gap-4">
            <span className="font-script text-[46px] leading-none text-rose-deep sm:text-[54px]">{site.owner}</span>
            <span className="pb-1.5 text-sm tracking-[0.12em] text-muted uppercase">Chủ tiệm</span>
          </p>
        </div>
      </div>
    </section>
  )
}
