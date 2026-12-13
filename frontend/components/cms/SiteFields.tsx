'use client'

/**
 * Khung nổi sửa thông tin liên hệ không hiện thành chữ trên trang (SĐT gốc, link, giờ dùng cho form đặt lịch).
 * Chỉ dùng trong bản xem trước của trang quản trị (tab Thông tin tiệm).
 */
import { Select } from 'antd'
import { EditChip, EditPopover, EditTrigger, useEditFor } from './edit'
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
            hint="Chỉ gõ số. Nút Gọi trên toàn trang dùng số này; chữ hiển thị (vd. 0765 876 999) sửa trực tiếp trên trang."
            onChange={(v) => ed.set(['site', 'phone'], v.replace(/\D/g, ''))}
          />
          <div className="grid grid-cols-2 gap-3">
            <Field label="Mở cửa">
              <Select className="w-full" value={site.hours.open} aria-label="Giờ mở cửa" options={HOURS.map((h) => ({ value: h, label: h }))} onChange={(v) => ed.set(['site', 'hours', 'open'], v)} />
            </Field>
            <Field label="Đóng cửa">
              <Select className="w-full" value={site.hours.close} aria-label="Giờ đóng cửa" options={HOURS.map((h) => ({ value: h, label: h }))} onChange={(v) => ed.set(['site', 'hours', 'close'], v)} />
            </Field>
          </div>
          <p className="text-[13px] text-muted">Khung giờ trong form đặt lịch tính từ giờ mở đến trước giờ đóng 1 tiếng.</p>
        </div>
      }
    >
      <EditChip label="Sửa SĐT & giờ mở cửa" className={className} icon={<span aria-hidden>☎</span>} />
    </EditPopover>
  )
}
