import { Section, SectionHeading } from '@/components/ui/Section'
import { promotions } from '@/data/promotions'
import { nb } from '@/lib/text'
import VoucherCard from './VoucherCard'

/**
 * Section 6 – Ưu đãi (F6) · dải blush-strong · 88px / 56px
 * Mỗi ưu đãi = cặp phiếu kiểu danh thiếp (theo ảnh mẫu voucher); 4 phiếu chia 2 cột bằng nhau (mobile 1 cột).
 * Không gây áp lực (không đếm ngược, không khan hiếm giả).
 */
export default function Promotions() {
  return (
    <Section id="uu-dai" label="Ưu đãi" className="bg-blush-strong py-14 lg:py-[88px]">
      <SectionHeading
        center
        title="Ưu đãi làm đẹp đón mùa lễ hội"
        desc="Dịp lễ tiệm thường đông khách, bạn nên đặt lịch sớm để chọn được khung giờ ưng ý và nhận ưu đãi dành cho bạn cùng hội bạn thân."
      />

      {/* Phiếu giữ tỉ lệ danh thiếp ~1.7:1 → giới hạn bề rộng lưới để phiếu không phình quá cỡ trên màn rộng */}
      <ul className="mx-auto grid max-w-[1240px] grid-cols-1 gap-x-10 gap-y-8 sm:gap-y-10 lg:grid-cols-2">
        {promotions.map((p, i) => (
          <li key={p.id}>
            <VoucherCard promo={p} index={i} />
          </li>
        ))}
      </ul>
      <p className="mt-6 text-center text-sm text-muted">{nb('Nội dung ưu đãi đang là bản mẫu, chờ tiệm xác nhận trước khi áp dụng.')}</p>
    </Section>
  )
}
