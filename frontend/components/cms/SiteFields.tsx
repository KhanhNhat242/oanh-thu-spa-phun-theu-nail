'use client'

/**
 * Khung nổi sửa thông tin liên hệ không hiện thành chữ trên trang (SĐT gốc, link, giờ dùng cho form đặt lịch).
 * Chỉ dùng trong bản xem trước của trang quản trị (tab Thông tin tiệm).
 */
import { Select } from 'antd'
import { EditChip, EditPopover, EditTrigger, Editable, useEditFor, type EditApi } from './edit'
import { Field, TextField } from '@/components/admin/fields'
import type { ReactElement } from 'react'
import type { SiteInfo } from '@/lib/cms/types'

type LinkKey = keyof Omit<SiteInfo['links'], 'tel'>

const LINK_META: Record<LinkKey, { label: string; hint: string; max: number }> = {
  zalo: { label: 'Link Zalo', hint: 'Dạng https://zalo.me/0765876999', max: 200 },
  facebook: { label: 'Link Facebook', hint: 'Link trang Facebook của tiệm', max: 200 },
  messenger: { label: 'Link Messenger', hint: 'Dạng https://m.me/…', max: 200 },
  maps: { label: 'Link Google Maps (nút Chỉ đường)', hint: 'Google Maps → Chia sẻ → Sao chép đường liên kết', max: 300 },
  mapEmbed: { label: 'Link nhúng bản đồ', hint: 'Google Maps → Chia sẻ → Nhúng bản đồ → chép phần trong src="…"', max: 500 },
}

const HOURS = Array.from({ length: 48 }, (_, i) => `${String(Math.floor(i / 2)).padStart(2, '0')}:${i % 2 ? '30' : '00'}`)

/*
 * SĐT và giờ mở cửa mỗi thứ có 2 trường: số dùng cho nút Gọi / khung giờ đặt lịch (phone, hours.open/close)
 * và chữ hiển thị (phoneDisplay, hours.label). Sửa ở chỗ nào cũng cập nhật cả hai trong MỘT lần set
 * để mọi chỗ hiển thị luôn khớp nhau (tránh "giờ 08:00 – 22:00" nhưng form đặt lịch chỉ tới 20:00).
 */
const RANGE_RE = /(\d{1,2}):(\d{2})\s*[–-]\s*(\d{1,2}):(\d{2})/
const hhmm = (h: string, m: string) => `${h.padStart(2, '0')}:${m}`
const isSlot = (t: string) => HOURS.includes(t)
const formatPhone = (p: string) => `${p.slice(0, 4)} ${p.slice(4, 7)} ${p.slice(7)}`

/** Đổi giờ mở / đóng → thay khoảng giờ trong chữ hiển thị (giữ phần chữ phía sau, vd. "tất cả các ngày trong tuần") */
function setHours(ed: EditApi, open: string, close: string) {
  const h = ed.content.site.hours
  const range = `${open} – ${close}`
  const label = RANGE_RE.test(h.label) ? h.label.replace(RANGE_RE, range) : `${range}${h.label.trim() ? `, ${h.label.trim()}` : ''}`
  ed.set(['site', 'hours'], { ...h, open, close, label })
}

/** Gõ chữ giờ mở cửa → nếu có khoảng giờ hợp lệ (bước 30 phút) thì cập nhật luôn giờ mở / đóng */
function setHoursLabel(ed: EditApi, label: string) {
  const h = ed.content.site.hours
  const m = RANGE_RE.exec(label)
  const open = m && hhmm(m[1], m[2])
  const close = m && hhmm(m[3], m[4])
  const valid = open && close && isSlot(open) && isSlot(close) && open < close
  ed.set(['site', 'hours'], valid ? { ...h, label, open, close } : { ...h, label })
}

/** SĐT: số gọi (10 số) ↔ chữ hiển thị "0765 876 999" */
function setPhone(ed: EditApi, digits: string) {
  const site = ed.content.site
  ed.set(['site'], { ...site, phone: digits, phoneDisplay: /^0\d{9}$/.test(digits) ? formatPhone(digits) : site.phoneDisplay })
}
function setPhoneDisplay(ed: EditApi, text: string) {
  const site = ed.content.site
  const digits = text.replace(/\D/g, '')
  ed.set(['site'], /^0\d{9}$/.test(digits) ? { ...site, phone: digits, phoneDisplay: text } : { ...site, phoneDisplay: text })
}

/** Chữ SĐT hiển thị – sửa trực tiếp, đồng bộ số gọi */
export function PhoneText({ value }: { value: string }) {
  const ed = useEditFor(['site'])
  return <Editable path={['site', 'phoneDisplay']} value={value} label="Số điện thoại hiển thị" commit={ed ? (t) => setPhoneDisplay(ed, t) : undefined} />
}

/** Chữ giờ mở cửa – sửa trực tiếp, đồng bộ giờ mở / đóng dùng cho form đặt lịch */
export function HoursText({ value }: { value: string }) {
  const ed = useEditFor(['site'])
  return <Editable path={['site', 'hours', 'label']} value={value} label="Giờ mở cửa" commit={ed ? (t) => setHoursLabel(ed, t) : undefined} />
}

/** Bấm vào link/nút (Zalo, Facebook, bản đồ…) → khung nổi sửa đúng link đó */
export function EditLink({ field, children }: { field: LinkKey; children: ReactElement }) {
  const ed = useEditFor(['site'])
  const meta = LINK_META[field]
  return (
    <EditTrigger
      path={['site']}
      title={meta.label}
      content={
        ed && (
          <TextField
            label={meta.label}
            value={ed.content.site.links[field]}
            max={meta.max}
            required
            rows={field === 'mapEmbed' ? 3 : undefined}
            hint={meta.hint}
            onChange={(v) => ed.set(['site', 'links', field], v.trim())}
          />
        )
      }
    >
      {children}
    </EditTrigger>
  )
}

/** Nút "Sửa SĐT & giờ mở cửa" đặt nổi góc thẻ liên hệ */
export function PhoneHoursChip({ className }: { className: string }) {
  const ed = useEditFor(['site'])
  if (!ed) return null
  const site = ed.content.site
  return (
    <EditPopover
      title="Số điện thoại & giờ mở cửa"
      width={440}
      content={
        <div className="space-y-4">
          <TextField
            label="Số điện thoại (10 số)"
            value={site.phone}
            max={10}
            required
            hint="Chỉ gõ số. Chữ hiển thị trên trang (vd. 0765 876 999) tự cập nhật theo."
            onChange={(v) => setPhone(ed, v.replace(/\D/g, ''))}
          />
          <TextField label="Số điện thoại hiển thị" value={site.phoneDisplay} max={20} required onChange={(v) => setPhoneDisplay(ed, v)} />
          <div className="grid grid-cols-2 gap-3">
            <Field label="Mở cửa">
              <Select className="w-full" value={site.hours.open} aria-label="Giờ mở cửa" options={HOURS.map((h) => ({ value: h, label: h }))} onChange={(v) => setHours(ed, v, site.hours.close)} />
            </Field>
            <Field label="Đóng cửa">
              <Select className="w-full" value={site.hours.close} aria-label="Giờ đóng cửa" options={HOURS.map((h) => ({ value: h, label: h }))} onChange={(v) => setHours(ed, site.hours.open, v)} />
            </Field>
          </div>
          <TextField
            label="Chữ giờ mở cửa hiển thị"
            value={site.hours.label}
            max={80}
            required
            hint="Khoảng giờ trong chữ tự khớp với ô Mở cửa / Đóng cửa. Khung giờ form đặt lịch: từ giờ mở đến trước giờ đóng 1 tiếng."
            onChange={(v) => setHoursLabel(ed, v)}
          />
        </div>
      }
    >
      <EditChip label="Sửa SĐT & giờ mở cửa" className={className} icon={<span aria-hidden>☎</span>} />
    </EditPopover>
  )
}
