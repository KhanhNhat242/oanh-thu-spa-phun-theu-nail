import { ClockIcon, PhoneIcon, ZaloIcon } from '@/components/ui/icons'
import { Section } from '@/components/ui/Section'
import { AddItem, EditOnly, Editable, ItemTools, PreviewOnly, ShownNote, ShownOnSite } from '@/components/cms/edit'
import type { Content } from '@/lib/cms/types'
import { showLimit, shownIds } from '@/lib/cms/visibility'
import { nb } from '@/lib/text'
import { BOOKING_FORM_ID } from '@/lib/ui'
import BookingForm from './BookingForm'

const ext = { target: '_blank', rel: 'noopener noreferrer' } as const

/** Section 8 – Đặt lịch (F2) · nền blush · 112px / 72px */
export default function Booking({ content }: { content: Content }) {
  const { booking, site } = content
  // Trang chủ hiện đúng số bước mặc định; thêm bước thì admin chọn bước nào hiện
  const shown = shownIds('booking.steps', booking.steps)
  const limit = showLimit('booking.steps')
  const shownOrder = booking.steps.filter((s) => shown.has(s.id)).map((s) => s.id)
  return (
    <Section id="dat-lich" label="Đặt lịch hẹn" className="bg-blush py-[72px] lg:py-[112px]">
      <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-[1fr_1.15fr] lg:gap-16">
        <div className="lg:sticky lg:top-28">
          {/* Mobile/tablet: tiêu đề + mô tả căn giữa (khách yêu cầu 29/11); desktop giữ căn trái cạnh form */}
          <h2 className="text-center font-heading text-[30px] leading-[1.15] font-semibold text-ink sm:text-[36px] lg:text-left lg:text-[42px]">
            <Editable path={['booking', 'title']} value={booking.title} label="Tiêu đề">
              {nb(booking.title)}
            </Editable>
          </h2>
          {booking.desc ? (
            <p className="mx-auto mt-4 max-w-[480px] text-center text-base lg:mx-0 lg:text-left leading-relaxed text-muted sm:text-[17px]">
              <Editable path={['booking', 'desc']} value={booking.desc} multiline label="Mô tả">
                {nb(booking.desc)}
              </Editable>
            </p>
          ) : (
            <EditOnly path={['booking', 'desc']}>
              <p className="mt-4 text-base text-muted">
                <Editable path={['booking', 'desc']} value="" multiline placeholder="Mô tả (không bắt buộc)" />
              </p>
            </EditOnly>
          )}

          {/* Thứ tự 1-2-3 có ý nghĩa thật (quy trình) nên giữ số */}
          <ol className="mt-8 divide-y divide-pink/60 border-y border-pink/60">
            {booking.steps.map((s, i) => (
              <ShownOnSite key={s.id} path={['booking', 'steps']} listKey="booking.steps" items={booking.steps} id={s.id}>
                <li className={`cms-item relative flex items-baseline gap-4 py-4 ${shown.has(s.id) ? '' : 'cms-hidden-item'}`}>
                  {/* Số bước đếm theo các bước đang hiện trên trang chủ */}
                  <span className="w-6 shrink-0 font-heading text-xl font-semibold text-rose-deep tabular-nums">{shown.has(s.id) ? shownOrder.indexOf(s.id) + 1 : '–'}</span>
                  <span>
                    <span className="font-semibold text-ink">
                      <Editable path={['booking', 'steps', i, 'title']} value={s.title} label="Tên bước" />
                    </span>
                    {s.desc ? (
                      <span className="text-muted">
                        {' '}
                        —{' '}
                        <Editable path={['booking', 'steps', i, 'desc']} value={s.desc} label="Giải thích">
                          {nb(s.desc)}
                        </Editable>
                      </span>
                    ) : (
                      <EditOnly path={['booking']}>
                        <span className="text-muted">
                          {' '}
                          — <Editable path={['booking', 'steps', i, 'desc']} value="" placeholder="Giải thích (không bắt buộc)" />
                        </span>
                      </EditOnly>
                    )}
                  </span>
                  <ItemTools path={['booking', 'steps']} listKey="booking.steps" index={i} items={booking.steps} min={1} noun="bước" className="top-1/2 right-0 -translate-y-1/2" />
                </li>
              </ShownOnSite>
            ))}
          </ol>
          <ShownNote path={['booking', 'steps']} shown={shown.size} limit={limit} total={booking.steps.length} noun="bước" />
          <AddItem
            path={['booking', 'steps']}
            items={booking.steps}
            max={5}
            label="Thêm bước"
            className="mt-3"
            idPrefix="buoc"
            template={{ title: 'Bước mới', desc: '', hidden: shown.size >= limit }}
          />

          <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2">
            <a href={site.links.tel} className="inline-flex min-h-11 items-center gap-2 font-semibold text-ink transition-colors hover:text-rose-deep">
              <PhoneIcon className="h-[18px] w-[18px] text-rose-deep" /> Gọi {site.phoneDisplay}
            </a>
            <a href={site.links.zalo} {...ext} className="inline-flex min-h-11 items-center gap-2 font-semibold text-ink transition-colors hover:text-rose-deep">
              <span className="grid h-8 w-8 place-items-center rounded-full bg-zalo text-white">
                <ZaloIcon className="h-6 w-6" />
              </span>
              Nhắn Zalo
            </a>
          </div>
          <p className="mt-2 flex items-center gap-2 text-[15px] text-muted">
            <ClockIcon className="h-4 w-4 shrink-0 text-rose-deep" />
            <span>Mở cửa {site.hours.label}</span>
          </p>
        </div>

        {/* id: nút "Đặt lịch" trên mobile cuộn thẳng tới đây (requestBooking); scroll-margin chừa chỗ cho header cố định */}
        <div id={BOOKING_FORM_ID} className="scroll-mt-[84px] rounded-[20px] border border-pink/60 bg-white p-5 shadow-soft sm:p-8">
          <h3 className="font-heading text-2xl font-semibold text-ink">Thông tin đặt lịch</h3>
          <p className="mt-1 mb-6 text-sm text-muted">Các mục đều bắt buộc, trừ ghi chú.</p>
          <PreviewOnly note="Form đặt lịch giữ cố định theo phiếu yêu cầu – chỉ để xem">
            <BookingForm />
          </PreviewOnly>
        </div>
      </div>
    </Section>
  )
}
