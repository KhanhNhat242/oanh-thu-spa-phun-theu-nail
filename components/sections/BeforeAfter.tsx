import Image from 'next/image'
import BookButton from '@/components/ui/BookButton'
import { ArrowRightIcon } from '@/components/ui/icons'
import { Section, SectionHeading } from '@/components/ui/Section'
import { beforeAfter } from '@/data/gallery'
import { nb } from '@/lib/text'
import { btnSoft } from '@/lib/ui'

function Label({ children, solid }: { children: string; solid?: boolean }) {
  return (
    <span
      className={`absolute top-3 left-3 z-10 rounded-full px-3 py-1 text-xs font-bold tracking-wider uppercase ${
        solid ? 'bg-rose text-white' : 'bg-white text-ink ring-1 ring-pink'
      }`}
    >
      {children}
    </span>
  )
}

/**
 * Section 5 – Trước / Sau (F3) · nền blush · 96px / 60px
 * Chỉ ảnh thật. Bố cục so sánh tĩnh (không giả thanh kéo). Phần chưa có ảnh nói rõ bằng chữ, không bày nhiều khung trống.
 */
export default function BeforeAfter() {
  return (
    <Section id="truoc-sau" label="Ảnh trước và sau" className="bg-blush py-[60px] lg:py-[96px]">
      <SectionHeading
        title="Hình ảnh trước – sau tại tiệm"
        desc="Tiệm chỉ đăng ảnh thật của khách. Bộ ảnh đối chiếu đầy đủ đang được tiệm cập nhật thêm."
      />

      <div className="grid gap-5 lg:grid-cols-[1.35fr_1fr] lg:gap-8">
        <figure className="overflow-hidden rounded-[20px] border border-pink/60 bg-white">
          <div className="grid aspect-[16/10] grid-cols-2 gap-px bg-pink/60">
            <div className="relative flex items-center justify-center bg-white p-4 text-center">
              <Label>Trước</Label>
              <p className="max-w-[180px] text-sm leading-snug text-muted">{nb('Ảnh trước khi phun đang chờ tiệm gửi')}</p>
            </div>
            <div className="relative">
              <Label solid>Sau</Label>
              <Image
                src={beforeAfter.lipsAfter.src}
                alt={beforeAfter.lipsAfter.alt}
                fill
                sizes="(min-width: 1024px) 340px, 50vw"
                className="object-cover object-[45%_50%]"
              />
            </div>
          </div>
          <figcaption className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
            <span>
              <span className="block font-heading text-[21px] font-semibold text-ink">Phun môi</span>
              <span className="mt-1 block text-base leading-relaxed text-muted">{nb('Màu môi lên tươi tắn, đều màu và tự nhiên sau khi phun.')}</span>
            </span>
            <BookButton serviceId="phun-theu" className={`${btnSoft} shrink-0 self-start sm:self-auto`}>
              Tư vấn phun môi <ArrowRightIcon className="h-4 w-4" />
            </BookButton>
          </figcaption>
        </figure>

        <div className="flex flex-col justify-center rounded-[20px] border-2 border-dashed border-pink p-6 sm:p-8">
          <h3 className="font-heading text-[21px] font-semibold text-ink">Chăm sóc da, nặn mụn</h3>
          <p className="mt-2 text-base leading-relaxed text-muted">
            {nb('Ảnh đối chiếu làn da trước và sau liệu trình sẽ được đăng khi tiệm có ảnh thật của khách đồng ý chia sẻ.')}
          </p>
          <BookButton serviceId="cham-soc-da" className={`${btnSoft} mt-5 self-start`}>
            Đặt lịch chăm sóc da <ArrowRightIcon className="h-4 w-4" />
          </BookButton>
        </div>
      </div>
    </Section>
  )
}
