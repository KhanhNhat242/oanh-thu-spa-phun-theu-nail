import { AddItem, Editable, ItemTools, ShownNote, ShownOnSite } from '@/components/cms/edit'
import { Section, SectionHeading } from '@/components/ui/Section'
import type { Content } from '@/lib/cms/types'
import { showLimit, shownIds } from '@/lib/cms/visibility'
import { nb } from '@/lib/text'
import VoucherCard from './VoucherCard'

/**
 * Section 6 – Ưu đãi (F6) · dải blush-strong · 88px / 56px
 * Mỗi ưu đãi = cặp phiếu kiểu danh thiếp (theo ảnh mẫu voucher); 4 phiếu chia 2 cột bằng nhau (mobile 1 cột).
 * Không gây áp lực (không đếm ngược, không khan hiếm giả).
 */
export default function Promotions({ content }: { content: Content }) {
  const { promotions } = content
  // Trang chủ hiện đúng số phiếu mặc định (2 – khách chọn, giữ số chẵn); thêm phiếu thì admin chọn phiếu nào hiện
  const shown = shownIds('promotions.items', promotions.items)
  const limit = showLimit('promotions.items')
  const shownOrder = promotions.items.filter((p) => shown.has(p.id)).map((p) => p.id)
  return (
    <Section id="uu-dai" label="Ưu đãi" className="bg-blush-strong py-14 lg:py-[88px]">
      <SectionHeading
        center
        title={<Editable path={['promotions', 'title']} value={promotions.title} label="Tiêu đề" />}
        desc={
          promotions.desc ? (
            <Editable path={['promotions', 'desc']} value={promotions.desc} multiline label="Mô tả">
              {nb(promotions.desc)}
            </Editable>
          ) : undefined
        }
      />

      {/* Phiếu giữ tỉ lệ danh thiếp ~1.7:1 → giới hạn bề rộng lưới để phiếu không phình quá cỡ trên màn rộng */}
      <ul className="mx-auto grid max-w-[1240px] grid-cols-1 gap-x-10 gap-y-8 sm:gap-y-10 lg:grid-cols-2">
        {promotions.items.map((p, i) => (
          <ShownOnSite key={p.id} path={['promotions', 'items']} listKey="promotions.items" items={promotions.items} id={p.id}>
            <li className={`relative ${shown.has(p.id) ? '' : 'cms-hidden-item'}`}>
              <VoucherCard promo={p} index={shown.has(p.id) ? shownOrder.indexOf(p.id) : i} />
              <ItemTools path={['promotions', 'items']} listKey="promotions.items" index={i} items={promotions.items} noun="ưu đãi" className="-top-3 left-0" />
            </li>
          </ShownOnSite>
        ))}
      </ul>
      <div className="mt-8 flex flex-col items-center gap-3">
        <ShownNote path={['promotions', 'items']} shown={shown.size} limit={limit} total={promotions.items.length} noun="ưu đãi" className="" />
        <AddItem
          path={['promotions', 'items']}
          items={promotions.items}
          max={6}
          label="Thêm ưu đãi"
          idPrefix="uu-dai"
          template={{ highlight: '-5%', title: 'Ưu đãi mới', desc: 'Nội dung ưu đãi', serviceId: 'phun-theu' as const, note: '', hidden: shown.size >= limit }}
        />
      </div>
    </Section>
  )
}
