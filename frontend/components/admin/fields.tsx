'use client'

import Image from 'next/image'
import { createContext, use, useId, useRef, useState, type ReactNode } from 'react'
import { Button, Input, InputNumber, Modal, Select, Slider, Switch } from 'antd'
import { ImageIcon, UploadIcon } from '@/components/ui/icons'
import type { FixedService, ImageRef, ServiceId } from '@/lib/cms/types'

/* ------------------------------------------------------------------ */
/* Ngữ cảnh chung của trang quản trị: tải ảnh, kho ảnh, xoá mềm          */
/* ------------------------------------------------------------------ */

export interface AdminTools {
  services: FixedService[]
  library: { src: string; uploaded: boolean }[]
  /** Tải ảnh lên server → trả đường dẫn /media/... hoặc null nếu lỗi (đã báo lỗi) */
  upload: (file: File) => Promise<string | null>
  /** Xoá mềm phần tử trong danh sách → Thùng rác */
  trash: (listKey: string, itemId: string) => void
}

const ToolsContext = createContext<AdminTools | null>(null)
export const AdminToolsProvider = ToolsContext.Provider
export function useTools(): AdminTools {
  const t = use(ToolsContext)
  if (!t) throw new Error('useTools() phải nằm trong AdminToolsProvider')
  return t
}

/** Mã ngẫu nhiên cho phần tử mới (dùng trong event handler – không gọi lúc render) */
export const newId = (prefix: string) => `${prefix}-${crypto.randomUUID().slice(0, 8)}`

/* ------------------------------------------------------------------ */
/* Bố cục                                                              */
/* ------------------------------------------------------------------ */

export function Field({ label, hint, children, htmlFor, counted = false }: { label: string; hint?: ReactNode; children: ReactNode; htmlFor?: string; counted?: boolean }) {
  return (
    <div>
      <label htmlFor={htmlFor} className="mb-1.5 block text-[15px] font-semibold text-ink">
        {label}
      </label>
      {children}
      {/* mt-6 khi ô có bộ đếm ký tự: antd đặt "113 / 250" nằm tuyệt đối dưới ô → không đè lên dòng gợi ý */}
      {hint && <p className={`${counted ? 'mt-6' : 'mt-1.5'} text-[13px] leading-snug text-muted`}>{hint}</p>}
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Ô nhập                                                              */
/* ------------------------------------------------------------------ */

interface TextProps {
  label: string
  value: string | undefined
  onChange: (v: string) => void
  max: number
  required?: boolean
  rows?: number
  hint?: ReactNode
  placeholder?: string
}

/** Ô chữ có đếm ký tự; giới hạn khớp lib/cms/schema.ts để lỗi được chặn ngay khi gõ */
export function TextField({ label, value, onChange, max, required, rows, hint, placeholder }: TextProps) {
  const id = useId()
  const empty = required && !value?.trim()
  const common = {
    id,
    value: value ?? '',
    maxLength: max,
    showCount: true,
    placeholder,
    status: empty ? ('error' as const) : undefined,
    'aria-required': required || undefined,
  }
  return (
    <Field label={required ? `${label} *` : label} htmlFor={id} counted={Boolean(rows)} hint={empty ? <span className="text-danger">Không được để trống.</span> : hint}>
      {rows ? (
        <Input.TextArea {...common} autoSize={{ minRows: rows, maxRows: 10 }} onChange={(e) => onChange(e.target.value)} />
      ) : (
        <Input {...common} onChange={(e) => onChange(e.target.value)} />
      )}
    </Field>
  )
}

export function PriceInput({ value, onChange, label }: { value: number; onChange: (v: number) => void; label: string }) {
  return (
    <InputNumber<number>
      aria-label={label}
      value={value}
      min={0}
      max={100_000_000}
      // Giá phải > 0 mới lưu được – tô đỏ ngay khi còn 0
      status={value > 0 ? undefined : 'error'}
      step={10000}
      className="w-full"
      // antd v6 đặt bề rộng ở khung ngoài – ghi rõ để ô giá không bị co lại trong khung nổi
      style={{ width: '100%' }}
      formatter={(v) => (v === undefined || v === null || `${v}` === '' ? '' : Number(v).toLocaleString('vi-VN'))}
      parser={(v) => Number((v ?? '').replace(/\D/g, '')) || 0}
      suffix="đ"
      onChange={(v) => onChange(typeof v === 'number' ? Math.round(v) : 0)}
    />
  )
}

export function SwitchField({ label, checked, onChange, hint }: { label: string; checked: boolean; onChange: (v: boolean) => void; hint?: ReactNode }) {
  const id = useId()
  return (
    <div className="flex items-start gap-3">
      <Switch id={id} checked={checked} onChange={onChange} className="mt-0.5" />
      <div>
        <label htmlFor={id} className="text-[15px] font-semibold text-ink">
          {label}
        </label>
        {hint && <p className="mt-0.5 text-[13px] leading-snug text-muted">{hint}</p>}
      </div>
    </div>
  )
}

export function ServiceSelect({ value, onChange, label }: { value: ServiceId; onChange: (v: ServiceId) => void; label: string }) {
  const { services } = useTools()
  const id = useId()
  return (
    <Field label={label} htmlFor={id}>
      <Select id={id} className="w-full" value={value} onChange={onChange} options={services.map((s) => ({ value: s.id, label: s.name }))} />
    </Field>
  )
}

/* ------------------------------------------------------------------ */
/* Ảnh: tải lên / chọn từ kho + mô tả (alt) + tâm ảnh                  */
/* ------------------------------------------------------------------ */

const parsePos = (p?: string): [number, number] => {
  const m = /^(\d{1,3})% (\d{1,3})%$/.exec(p ?? '')
  return m ? [+m[1], +m[2]] : [50, 50]
}

export function ImageField<T extends ImageRef>({
  label,
  value,
  onChange,
  withPosition = false,
  aspect = '4 / 3',
  hint,
}: {
  label: string
  value: T
  onChange: (v: T) => void
  withPosition?: boolean
  /** Tỉ lệ khung xem trước – gần với khung hiển thị trên trang */
  aspect?: string
  hint?: ReactNode
}) {
  const { upload, library } = useTools()
  const fileRef = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)
  const [picking, setPicking] = useState(false)
  const altId = useId()
  const [x, y] = parsePos(value.position)
  const setPos = (nx: number, ny: number) => onChange({ ...value, position: `${nx}% ${ny}%` })

  const onFile = async (file: File | undefined) => {
    if (!file) return
    setBusy(true)
    const src = await upload(file)
    setBusy(false)
    if (src) onChange({ ...value, src })
  }

  return (
    <div className="rounded-2xl border border-pink/60 bg-blush/50 p-4">
      <p className="mb-3 text-[15px] font-semibold text-ink">{label}</p>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-[200px_minmax(0,1fr)]">
        <div>
          <div className="relative w-full overflow-hidden rounded-xl border border-pink/60 bg-white" style={{ aspectRatio: aspect }}>
            {value.src ? (
              <Image
                src={value.src}
                alt={value.alt || 'Ảnh đang chọn'}
                fill
                sizes="200px"
                className="object-cover"
                style={{ objectPosition: withPosition ? `${x}% ${y}%` : undefined }}
              />
            ) : (
              <span className="absolute inset-0 grid place-items-center text-sm text-muted">Chưa có ảnh</span>
            )}
          </div>
          <div className="mt-2 flex flex-wrap gap-2">
            <input
              ref={fileRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="sr-only"
              tabIndex={-1}
              aria-hidden
              onChange={(e) => {
                void onFile(e.target.files?.[0])
                e.target.value = ''
              }}
            />
            <Button size="middle" loading={busy} icon={<UploadIcon className="h-4 w-4" />} onClick={() => fileRef.current?.click()}>
              {busy ? 'Đang tải…' : 'Tải ảnh lên'}
            </Button>
            <Button size="middle" icon={<ImageIcon className="h-4 w-4" />} onClick={() => setPicking(true)}>
              Chọn ảnh có sẵn
            </Button>
          </div>
        </div>

        <div className="space-y-4">
          <Field
            label="Mô tả ảnh (alt) *"
            htmlFor={altId}
            counted
            hint={
              hint ?? 'Tả đúng điều thấy trong ảnh (cho người khiếm thị và Google). Không ghi "chủ tiệm" nếu chưa chắc người trong ảnh.'
            }
          >
            <Input.TextArea
              id={altId}
              value={value.alt}
              maxLength={250}
              showCount
              autoSize={{ minRows: 2, maxRows: 5 }}
              status={!value.alt.trim() ? 'error' : undefined}
              onChange={(e) => onChange({ ...value, alt: e.target.value })}
            />
          </Field>
          {withPosition && (
            <div>
              <p className="text-[15px] font-semibold text-ink">Tâm ảnh</p>
              <p className="text-[13px] text-muted">Khi ảnh bị cắt cho vừa khung, giữ phần này ở giữa. Xem thay đổi ở ô xem trước.</p>
              <div className="mt-2 grid grid-cols-[72px_minmax(0,1fr)] items-center gap-x-3">
                <span className="text-sm text-muted">Ngang {x}%</span>
                <Slider min={0} max={100} value={x} onChange={(v) => setPos(v, y)} aria-label="Tâm ảnh theo chiều ngang" />
                <span className="text-sm text-muted">Dọc {y}%</span>
                <Slider min={0} max={100} value={y} onChange={(v) => setPos(x, v)} aria-label="Tâm ảnh theo chiều dọc" />
              </div>
            </div>
          )}
        </div>
      </div>

      <Modal
        open={picking}
        title="Chọn ảnh có sẵn"
        footer={null}
        width={880}
        onCancel={() => setPicking(false)}
        destroyOnHidden
      >
        <p className="mb-3 text-sm text-muted">Ảnh đã chọn lọc của tiệm và ảnh bạn đã tải lên. Bấm vào ảnh để chọn.</p>
        <ul className="grid max-h-[60vh] grid-cols-3 gap-3 overflow-y-auto pr-1 sm:grid-cols-4 md:grid-cols-5">
          {library.map((img) => {
            const selected = img.src === value.src
            return (
              <li key={img.src}>
                <button
                  type="button"
                  onClick={() => {
                    onChange({ ...value, src: img.src })
                    setPicking(false)
                  }}
                  aria-pressed={selected}
                  aria-label={`Chọn ảnh ${img.src.split('/').pop()}`}
                  className={`relative block aspect-square w-full overflow-hidden rounded-xl border-2 transition-colors duration-150 ${
                    selected ? 'border-rose' : 'border-transparent hover:border-pink'
                  }`}
                >
                  <Image src={img.src} alt="" fill sizes="160px" className="object-cover" />
                  {img.uploaded && (
                    <span className="absolute bottom-1 left-1 rounded-full bg-white px-2 py-0.5 text-[11px] font-semibold text-ink">Đã tải lên</span>
                  )}
                </button>
              </li>
            )
          })}
        </ul>
      </Modal>
    </div>
  )
}
