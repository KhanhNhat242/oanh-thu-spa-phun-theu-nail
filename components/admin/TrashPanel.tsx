'use client'

import Image from 'next/image'
import { useEffect, useState } from 'react'
import { Button, Popconfirm } from 'antd'
import { RestoreIcon, TrashIcon } from '@/components/ui/icons'
import { TRASH_RETENTION_DAYS, type TrashEntry } from '@/lib/cms/types'
import { formatDateTime } from '@/lib/time'

const DAY = 24 * 60 * 60 * 1000

/** Ảnh đại diện của mục đã xoá (nếu có) để admin nhận ra nhanh */
function thumbOf(item: TrashEntry['item']): string | undefined {
  const pick = (v: unknown) => (v && typeof v === 'object' && typeof (v as { src?: unknown }).src === 'string' ? (v as { src: string }).src : undefined)
  return pick(item) ?? pick(item.before) ?? pick(item.image)
}

export default function TrashPanel({
  entries,
  busyId,
  onRestore,
  onPurge,
}: {
  entries: TrashEntry[]
  /** id đang xử lý ('*' = dọn tất cả) */
  busyId: string | null
  onRestore: (id: string) => void
  onPurge: (id: string | null) => void
}) {
  // Chỉ lấy giờ hiện tại sau khi mount (không gọi Date lúc render – CLAUDE.md mục 5)
  const [now, setNow] = useState<number | null>(null)
  useEffect(() => {
    const tick = () => setNow(Date.now())
    tick()
    const t = setInterval(tick, 60_000)
    return () => clearInterval(t)
  }, [])

  return (
    <section className="rounded-[20px] border border-pink/60 bg-white p-5 shadow-soft sm:p-6">
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="font-heading text-xl font-semibold text-ink">Thùng rác</h3>
          <p className="mt-1 max-w-[640px] text-[15px] leading-relaxed text-muted">
            Mục đã xoá được giữ {TRASH_RETENTION_DAYS} ngày để khôi phục về đúng vị trí cũ. Quá hạn, hệ thống tự xoá vĩnh viễn.
          </p>
        </div>
        {entries.length > 0 && (
          <Popconfirm
            title="Dọn sạch thùng rác?"
            description={`Xoá vĩnh viễn ${entries.length} mục. Không thể hoàn tác.`}
            okText="Xoá vĩnh viễn"
            cancelText="Huỷ"
            okButtonProps={{ danger: true }}
            onConfirm={() => onPurge(null)}
          >
            <Button danger loading={busyId === '*'}>
              Dọn sạch thùng rác
            </Button>
          </Popconfirm>
        )}
      </div>

      {entries.length === 0 ? (
        <p className="rounded-xl border border-dashed border-pink p-8 text-center text-[15px] text-muted">Thùng rác đang trống.</p>
      ) : (
        <ul className="divide-y divide-pink/60 border-y border-pink/60">
          {entries.map((t) => {
            const thumb = thumbOf(t.item)
            const left = now === null ? null : Math.max(0, Math.ceil((Date.parse(t.expiresAt) - now) / DAY))
            return (
              <li key={t.id} className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center">
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  {thumb && (
                    <span className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-pink/60 bg-blush">
                      <Image src={thumb} alt="" fill sizes="56px" className="object-cover" />
                    </span>
                  )}
                  <span className="min-w-0">
                    <span className="block truncate font-semibold text-ink">{t.label}</span>
                    <span className="block text-[13px] text-muted">{t.where}</span>
                    <span className="block text-[13px] text-muted">
                      Xoá lúc {formatDateTime(t.deletedAt)} · Tự xoá vĩnh viễn {formatDateTime(t.expiresAt)}
                      {left !== null && <strong className={`ml-1 font-semibold ${left <= 3 ? 'text-danger' : 'text-ink'}`}>(còn {left} ngày)</strong>}
                    </span>
                  </span>
                </div>
                <div className="flex shrink-0 gap-2">
                  <Button type="primary" icon={<RestoreIcon className="h-4 w-4" />} loading={busyId === t.id} onClick={() => onRestore(t.id)}>
                    Khôi phục
                  </Button>
                  <Popconfirm
                    title="Xoá vĩnh viễn mục này?"
                    description="Không thể khôi phục lại."
                    okText="Xoá vĩnh viễn"
                    cancelText="Huỷ"
                    okButtonProps={{ danger: true }}
                    onConfirm={() => onPurge(t.id)}
                  >
                    <Button danger aria-label={`Xoá vĩnh viễn: ${t.label}`} icon={<TrashIcon className="h-4 w-4" />} />
                  </Popconfirm>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
