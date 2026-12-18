'use client'

import Link from 'next/link'
import { apiFetch } from '@/lib/api'
import { fixedServices } from '@/lib/cms/services'
import { useEffect, useMemo, useState, useSyncExternalStore } from 'react'
import { Button, DatePicker, Form, Input, Modal, Select, message } from 'antd'
import type { Dayjs } from 'dayjs'
import dayjs from 'dayjs'
import { BOOK_EVENT, type BookEventDetail } from '@/components/ui/BookButton'
import { CheckIcon, CopyIcon, PhoneIcon, ZaloIcon } from '@/components/ui/icons'
import { useContent } from '@/components/providers/ContentProvider'
import { useEdit } from '@/components/cms/edit'
import type { ServiceId } from '@/lib/cms/types'
import { getTimeSlots } from '@/lib/time'

interface FormValues {
  name: string
  phone: string
  service: ServiceId
  date: Dayjs
  time: string
  note?: string
}

/** SĐT di động Việt Nam: 10 số, đầu 03 / 05 / 07 / 08 / 09 (chặn 0000000000, số bàn 02…). Khớp backend (booking-rules.ts) */
const PHONE_RE = /^0(3|5|7|8|9)[0-9]{8}$/
const phoneError = (raw?: string): string | null => {
  const v = (raw ?? '').replace(/\D/g, '')
  if (!v) return null // để rule "bắt buộc" báo
  if (!v.startsWith('0')) return 'Số điện thoại phải bắt đầu bằng số 0'
  if (v.length < 10) return `Số điện thoại cần đủ 10 số (còn thiếu ${10 - v.length} số)`
  if (!PHONE_RE.test(v)) return 'Vui lòng nhập số di động bắt đầu bằng 03, 05, 07, 08 hoặc 09'
  return null
}
/** Họ tên: chỉ chữ cái (có dấu), khoảng trắng, dấu chấm / gạch nối / nháy đơn; ít nhất 2 chữ cái. Khớp backend (booking-rules.ts) */
const NAME_RE = /^[\p{L}\p{M}][\p{L}\p{M} .'-]*$/u
const nameError = (raw?: string): string | null => {
  const v = (raw ?? '').normalize('NFC').replace(/\s+/g, ' ').trim()
  if (!v) return null // để rule "bắt buộc" báo
  if (!NAME_RE.test(v)) return 'Họ tên chỉ gồm chữ cái và khoảng trắng'
  if ((v.match(/\p{L}/gu) ?? []).length < 2) return 'Họ tên cần ít nhất 2 chữ cái'
  return null
}

/**
 * Điện thoại: mở lịch / danh sách giờ khi ô đang ở nửa dưới màn hình thì popup bật ngược lên trên và tràn khỏi màn
 * (mất dòng tháng/năm). Cuộn ô lên sát dưới header trước để popup luôn bung xuống, nằm trọn trong màn hình.
 */
function keepPopupOnScreen(open: boolean) {
  if (!open || !window.matchMedia('(max-width: 639px)').matches) return
  const field = document.activeElement?.closest('.ant-form-item')
  if (!(field instanceof HTMLElement)) return
  const top = field.getBoundingClientRect().top
  // Chừa header cố định (~70px); ô đã ở nửa trên màn thì thôi
  if (top > 90 && top < window.innerHeight * 0.4) return
  window.scrollBy({ top: top - 90, behavior: 'instant' })
}

const noopSubscribe = () => () => {}

/**
 * Form đặt lịch (F2). Gửi lên server của tiệm để admin xem ở tab "Lịch hẹn" (REQUIREMENTS 7.4 – C6),
 * không gửi cho bên thứ ba. Gửi xong → hiện xác nhận + nút gọi / nhắn Zalo / sao chép nội dung.
 *
 * Lúc dựng HTML sẵn (server) chỉ vẽ khung tĩnh cùng kích thước, form antd thật gắn vào khi đã chạy trên trình duyệt.
 * Lý do: hook style của antd gọi Date.now() mỗi lần render; với cacheComponents, Next coi đó là giá trị "không ổn định"
 * và HUỶ phần dựng sẵn từ chỗ đó trở đi → cả trang chủ (H1, ảnh, chữ) chỉ hiện sau khi chạy JS, Google không đọc được
 * (lỗi SEO trong báo cáo tester 07/12). Form không cần cho SEO nên tách khỏi phần dựng sẵn.
 */
export default function BookingForm() {
  // false khi dựng trên server và lúc hydrate (khớp HTML), true ngay sau đó trên trình duyệt
  const mounted = useSyncExternalStore(noopSubscribe, () => true, () => false)
  return mounted ? <BookingFormClient /> : <BookingFormShell />
}

/** Khung tĩnh giữ đúng chỗ của form (tránh nhảy bố cục), không tương tác – chỉ hiện trong tích tắc trước khi JS chạy */
function BookingFormShell() {
  const box = 'mt-1.5 h-12 rounded-xl border border-field bg-white'
  const label = 'block text-[15px] text-ink'
  return (
    <div aria-hidden="true" className="pointer-events-none select-none">
      <div className="grid grid-cols-1 gap-x-4 sm:grid-cols-2">
        <div className="mb-6"><span className={label}>Họ và tên</span><div className={box} /></div>
        <div className="mb-6"><span className={label}>Số điện thoại (10 số)</span><div className={box} /></div>
      </div>
      <div className="mb-6"><span className={label}>Dịch vụ</span><div className={box} /></div>
      <div className="grid grid-cols-2 gap-x-3 sm:gap-x-4">
        <div className="mb-6"><span className={label}>Ngày hẹn</span><div className={box} /></div>
        <div className="mb-6"><span className={label}>Khung giờ</span><div className={box} /></div>
      </div>
      <div className="mb-6"><span className={label}>Ghi chú (không bắt buộc)</span><div className="mt-1.5 h-[66px] rounded-xl border border-field bg-white" /></div>
      <div className="grid h-[52px] place-items-center rounded-full bg-rose text-base font-semibold text-white">Gửi lịch hẹn</div>
      <p className="mt-3 text-center text-sm text-muted">Tiệm sẽ gọi hoặc nhắn Zalo để xác nhận lịch với bạn.</p>
      <p className="mt-1 py-1 text-center text-[13px] text-muted">Thông tin chỉ dùng để liên hệ xác nhận lịch, tự xoá sau 90 ngày.</p>
    </div>
  )
}

function BookingFormClient() {
  const { site, services: servicesContent } = useContent()
  // Chọn dịch vụ theo 5 nhóm của phiếu (REQUIREMENTS F2) – dịch vụ thêm ở carousel không vào form
  const services = fixedServices(servicesContent.items)
  const serviceOptions = services.map((s) => ({ value: s.id, label: s.name }))
  const allSlots = useMemo(() => getTimeSlots(site.hours), [site.hours])
  // Trong trang quản trị (bản xem trước) không gửi lịch hẹn thật – tránh lẫn lịch thử vào danh sách khách
  const previewing = useEdit() !== null
  const [form] = Form.useForm<FormValues>()
  const [msg, msgCtx] = message.useMessage()
  const [summary, setSummary] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [copied, setCopied] = useState(false)
  const date = Form.useWatch('date', form)

  // Nhận yêu cầu "Đặt dịch vụ này" / "Nhận ưu đãi" từ các section khác
  useEffect(() => {
    const onBook = (e: Event) => {
      const { serviceId, note } = (e as CustomEvent<BookEventDetail>).detail ?? {}
      if (serviceId) form.setFieldValue('service', serviceId)
      if (note) form.setFieldValue('note', note)
    }
    window.addEventListener(BOOK_EVENT, onBook)
    return () => window.removeEventListener(BOOK_EVENT, onBook)
  }, [form])

  // Chỉ tính "giờ hiện tại" khi khách đã chọn ngày (chạy phía client, không chạy lúc prerender)
  const timeOptions = useMemo(() => {
    const isToday = date ? date.isSame(dayjs(), 'day') : false
    const nowMin = isToday ? dayjs().hour() * 60 + dayjs().minute() + 30 : -1
    return allSlots.map((t) => {
      const [h, m] = t.split(':').map(Number)
      return { value: t, label: t, disabled: h * 60 + m < nowMin }
    })
  }, [date, allSlots])

  const onFinish = async (v: FormValues) => {
    const serviceName = services.find((s) => s.id === v.service)?.name ?? ''
    const text = [
      `Đặt lịch tại ${site.name}`,
      `Họ tên: ${v.name.trim()}`,
      `SĐT: ${v.phone.replace(/\s/g, '')}`,
      `Dịch vụ: ${serviceName}`,
      `Thời gian: ${v.time} ngày ${v.date.format('DD/MM/YYYY')}`,
      v.note?.trim() ? `Ghi chú: ${v.note.trim()}` : '',
    ]
      .filter(Boolean)
      .join('\n')
    if (previewing) {
      msg.info('Bản xem trước trong trang quản trị – lịch hẹn không được gửi.')
      return
    }
    setSubmitting(true)
    // Backend kiểm tra lại toàn bộ dữ liệu, giới hạn 5 lần / 10 phút mỗi IP, gửi trùng không tạo bản ghi mới
    const res = await apiFetch<{ ok: true }>('/api/bookings', {
      method: 'POST',
      body: {
        name: v.name,
        phone: v.phone,
        service: v.service,
        date: v.date.format('YYYY-MM-DD'),
        time: v.time,
        ...(v.note?.trim() ? { note: v.note } : {}),
      },
    })
    setSubmitting(false)
    if (!res.ok) {
      const error = res.status === 0 ? 'Chưa gửi được lịch hẹn – mạng đang chập chờn. Bạn thử lại hoặc gọi / nhắn Zalo cho tiệm nhé.' : res.error
      msg.error({ content: error, duration: 6 })
      return
    }
    setSummary(text)
  }

  const copy = async () => {
    if (!summary) return
    try {
      await navigator.clipboard.writeText(summary)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2200)
      return true
    } catch {
      msg.info('Bạn có thể bôi đen nội dung để sao chép')
      return false
    }
  }

  return (
    <>
      {msgCtx}
      <Form<FormValues> form={form} layout="vertical" requiredMark={false} onFinish={onFinish} className="booking-form" validateTrigger={['onBlur', 'onChange']}>
        <div className="grid grid-cols-1 gap-x-4 sm:grid-cols-2">
          <Form.Item
            name="name"
            label="Họ và tên"
            hasFeedback
            rules={[
              { required: true, whitespace: true, message: 'Vui lòng nhập họ tên' },
              { validator: (_, value?: string) => (nameError(value) ? Promise.reject(new Error(nameError(value)!)) : Promise.resolve()) },
            ]}
          >
            <Input placeholder="Ví dụ: Nguyễn Thu Hà" autoComplete="name" maxLength={60} />
          </Form.Item>
          <Form.Item
            name="phone"
            label="Số điện thoại (10 số)"
            hasFeedback
            // Chỉ giữ chữ số, tối đa 10 số; dán "0901 234 567" / "+84 901 234 567" vẫn ra đúng 0901234567
            normalize={(v?: string) => {
              const d = (v ?? '').replace(/\D/g, '')
              return (/^84\d{9}$/.test(d) ? `0${d.slice(2)}` : d).slice(0, 10)
            }}
            validateDebounce={300}
            rules={[
              { required: true, message: 'Vui lòng nhập số điện thoại' },
              { validator: (_, value?: string) => (phoneError(value) ? Promise.reject(new Error(phoneError(value)!)) : Promise.resolve()) },
            ]}
          >
            {/* inputMode numeric → bàn phím số trên điện thoại. Không dùng maxLength (cắt mất số khi dán có khoảng trắng)
                và pattern (bật cảnh báo tiếng Anh của trình duyệt) – normalize + validator ở trên đã lo */}
            <Input placeholder="Ví dụ: 0901234567" type="tel" inputMode="numeric" autoComplete="tel-national" />
          </Form.Item>
        </div>

        <Form.Item name="service" label="Dịch vụ" rules={[{ required: true, message: 'Vui lòng chọn dịch vụ' }]}>
          <Select placeholder="Chọn nhóm dịch vụ" options={serviceOptions} />
        </Form.Item>

        <div className="grid grid-cols-2 gap-x-3 sm:gap-x-4">
          <Form.Item name="date" label="Ngày hẹn" rules={[{ required: true, message: 'Chọn ngày' }]}>
            <DatePicker
              format="DD/MM/YYYY"
              // "dd/mm/yyyy" bị cắt trong ô hẹp trên điện thoại → chữ gợi ý ngắn, rõ nghĩa
              placeholder="Chọn ngày"
              inputReadOnly
              placement="bottomLeft"
              classNames={{ popup: { root: 'booking-popup' } }}
              onOpenChange={keepPopupOnScreen}
              disabledDate={(d) => d.isBefore(dayjs(), 'day')}
              onChange={() => form.setFieldValue('time', undefined)}
            />
          </Form.Item>
          <Form.Item name="time" label="Khung giờ" rules={[{ required: true, message: 'Chọn giờ' }]}>
            {/* virtual={false}: danh sách ngắn (≤ 30 giờ) → cuộn gốc của trình duyệt, vuốt mượt trên điện thoại */}
            <Select
              placeholder="Chọn giờ"
              options={timeOptions}
              notFoundContent="Hết khung giờ hôm nay"
              virtual={false}
              listHeight={240}
              placement="bottomLeft"
              classNames={{ popup: { root: 'booking-popup' } }}
              onOpenChange={keepPopupOnScreen}
            />
          </Form.Item>
        </div>

        <Form.Item name="note" label="Ghi chú (không bắt buộc)">
          <Input.TextArea placeholder="Ví dụ: muốn tư vấn màu môi, đi cùng 2 người…" autoSize={{ minRows: 2, maxRows: 4 }} maxLength={300} />
        </Form.Item>

        <Button
          id="booking-submit"
          type="primary"
          htmlType="submit"
          block
          size="large"
          loading={submitting}
          className="!h-[52px] !rounded-full !text-base !shadow-none transition-transform duration-100 active:scale-[0.98]"
        >
          {submitting ? 'Đang gửi…' : 'Gửi lịch hẹn'}
        </Button>
        <p className="mt-3 text-center text-sm text-muted">Tiệm sẽ gọi hoặc nhắn Zalo để xác nhận lịch với bạn.</p>
        <p className="mt-1 text-center text-[13px] text-muted">
          Thông tin chỉ dùng để liên hệ xác nhận lịch, tự xoá sau 90 ngày.{' '}
          <Link href="/chinh-sach-bao-mat" target="_blank" className="inline-block py-1 font-semibold text-rose-deep underline underline-offset-2">
            Chính sách bảo mật
          </Link>
        </p>
      </Form>

      <Modal open={summary !== null} onCancel={() => setSummary(null)} afterClose={() => form.resetFields()} footer={null} centered width={440} title={null}>
        <div className="pt-2 text-center">
          <span className="success-pop mx-auto grid h-16 w-16 place-items-center rounded-full bg-blush text-rose-deep">
            <CheckIcon className="h-8 w-8" />
          </span>
          <h3 className="mt-4 font-heading text-2xl font-semibold text-ink">Đã ghi nhận lịch hẹn!</h3>
          <p className="mt-2 text-base text-muted">Tiệm sẽ liên hệ xác nhận sớm. Để chắc chắn giữ chỗ, bạn có thể gọi hoặc nhắn Zalo ngay.</p>
          <pre className="mt-4 rounded-2xl bg-blush p-4 text-left font-sans text-[15px] leading-relaxed whitespace-pre-wrap text-ink">{summary}</pre>
          <div className="mt-5 grid grid-cols-2 gap-3">
            <a
              href={site.links.tel}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-rose font-semibold whitespace-nowrap text-white! transition-colors duration-200 hover:bg-rose-deep active:scale-[0.97]"
            >
              <PhoneIcon className="h-4 w-4" /> Gọi xác nhận
            </a>
            <a
              href={site.links.zalo}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => void copy()}
              className="inline-flex min-h-12 items-center justify-center gap-1.5 rounded-full bg-zalo font-semibold whitespace-nowrap text-white! transition-opacity duration-200 hover:opacity-90 active:scale-[0.97]"
            >
              <ZaloIcon className="h-6 w-6" /> Nhắn Zalo
            </a>
          </div>
          <button
            type="button"
            onClick={() => void copy()}
            aria-live="polite"
            className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-full px-3 text-[15px] font-medium text-rose-deep transition-colors duration-150 hover:bg-blush"
          >
            {copied ? <CheckIcon className="h-4 w-4" /> : <CopyIcon className="h-4 w-4" />}
            {copied ? 'Đã sao chép' : 'Sao chép nội dung lịch hẹn'}
          </button>
          <p className="mt-1 text-sm text-muted">Nội dung đã được tự sao chép khi bấm “Nhắn Zalo”, bạn chỉ cần dán vào khung chat.</p>
        </div>
      </Modal>
    </>
  )
}
