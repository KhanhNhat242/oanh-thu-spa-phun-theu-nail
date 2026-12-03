'use client'

import { useEffect, useMemo, useState } from 'react'
import { Button, DatePicker, Input, Popconfirm, Segmented, Select, Table, type TableColumnsType } from 'antd'
import type { Dayjs } from 'dayjs'
import dayjs from 'dayjs'
import { PhoneIcon, TrashIcon, ZaloIcon } from '@/components/ui/icons'
import { BOOKING_RETENTION_DAYS, BOOKING_STATUSES, BOOKING_STATUS_LABELS, type Booking, type BookingStatus } from '@/lib/cms/types'
import { formatDateKey, formatDateTime, vietnamNow } from '@/lib/time'

type StatusFilter = BookingStatus | 'all'

const STATUS_DOT: Record<BookingStatus, string> = {
  new: 'bg-rose',
  contacted: 'bg-pink',
  done: 'bg-muted',
  cancelled: 'bg-field',
}

const formatPhone = (p: string) => `${p.slice(0, 4)} ${p.slice(4, 7)} ${p.slice(7)}`
const normalize = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/gi, 'd').toLowerCase()

/** Ô CSV: bọc ngoặc kép; ô bắt đầu bằng = + - @ thêm dấu ' để Excel không chạy như công thức (khách tự gõ ghi chú) */
function csvCell(v: string): string {
  const safe = /^[=+\-@\t\r]/.test(v) ? `'${v}` : v
  return `"${safe.replace(/"/g, '""')}"`
}

function exportCsv(rows: Booking[], today: string) {
  const head = ['Ngày hẹn', 'Giờ', 'Họ tên', 'Số điện thoại', 'Dịch vụ', 'Ghi chú', 'Trạng thái', 'Gửi lúc']
  const lines = rows.map((b) =>
    [
      csvCell(formatDateKey(b.date)),
      csvCell(b.time),
      csvCell(b.name),
      // ="0765..." giữ số 0 đầu khi mở bằng Excel (SĐT đã kiểm tra chỉ gồm chữ số)
      `="${b.phone}"`,
      csvCell(b.serviceName),
      csvCell(b.note),
      csvCell(BOOKING_STATUS_LABELS[b.status]),
      csvCell(formatDateTime(b.createdAt)),
    ].join(','),
  )
  // BOM để Excel đọc đúng tiếng Việt có dấu
  const blob = new Blob(['﻿' + [head.map(csvCell).join(','), ...lines].join('\r\n')], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `lich-hen-${formatDateKey(today).replace(/\//g, '-')}.csv`
  a.click()
  URL.revokeObjectURL(url)
}

/**
 * Tab "Lịch hẹn" (REQUIREMENTS 7.4 – C6): lịch khách gửi từ form Đặt lịch.
 * Tìm theo tên / SĐT, lọc trạng thái + ngày hẹn, đổi trạng thái, xoá vào Thùng rác, xuất CSV.
 */
export default function BookingsPanel({
  bookings,
  busyId,
  onRefresh,
  onStatus,
  onTrash,
}: {
  bookings: Booking[]
  /** id đang xử lý ('*' = đang tải lại) */
  busyId: string | null
  onRefresh: () => void
  onStatus: (id: string, status: BookingStatus) => void
  onTrash: (id: string) => void
}) {
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState<StatusFilter>('all')
  const [range, setRange] = useState<[Dayjs | null, Dayjs | null] | null>(null)
  // Ngày hôm nay (giờ Việt Nam) chỉ lấy sau khi mount – không gọi Date lúc render (CLAUDE.md mục 5)
  const [today, setToday] = useState<string | null>(null)
  useEffect(() => {
    const tick = () => setToday(vietnamNow().date)
    tick()
    const t = setInterval(tick, 60_000)
    return () => clearInterval(t)
  }, [])

  const counts = useMemo(() => {
    const c: Record<StatusFilter, number> = { all: bookings.length, new: 0, contacted: 0, done: 0, cancelled: 0 }
    for (const b of bookings) c[b.status]++
    return c
  }, [bookings])

  const rows = useMemo(() => {
    const q = normalize(query.trim())
    const digits = query.replace(/\D/g, '')
    const from = range?.[0]?.format('YYYY-MM-DD')
    const to = range?.[1]?.format('YYYY-MM-DD')
    return bookings.filter(
      (b) =>
        (status === 'all' || b.status === status) && (!from || b.date >= from) && (!to || b.date <= to) && (!q || normalize(b.name).includes(q) || (digits.length > 0 && b.phone.includes(digits))),
    )
  }, [bookings, query, status, range])

  const columns: TableColumnsType<Booking> = [
    {
      title: 'Lịch hẹn',
      key: 'when',
      width: 150,
      sorter: (a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`),
      render: (_, b) => (
        <span className="block">
          <span className="block text-base font-semibold text-ink tabular-nums">
            {b.time} · {formatDateKey(b.date)}
          </span>
          <span className="block text-[13px] text-muted first-letter:uppercase">{dayjs(b.date).format('dddd')}</span>
          {today && b.date === today && <span className="mt-1 inline-block rounded-full bg-rose px-2 text-[13px] leading-6 font-semibold text-white">Hôm nay</span>}
          {today && b.date < today && b.status === 'new' && <span className="mt-1 block text-[13px] font-semibold text-danger">Đã qua ngày hẹn</span>}
        </span>
      ),
    },
    {
      title: 'Khách',
      key: 'customer',
      width: 220,
      render: (_, b) => (
        <span className="block">
          <span className="block font-semibold break-words text-ink">{b.name}</span>
          <span className="mt-1 flex flex-wrap items-center gap-1.5">
            <a
              href={`tel:${b.phone}`}
              aria-label={`Gọi ${b.name}`}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-blush px-3 text-[15px] font-semibold text-rose-deep tabular-nums hover:bg-blush-strong"
            >
              <PhoneIcon className="h-3.5 w-3.5" />
              {formatPhone(b.phone)}
            </a>
            <a
              href={`https://zalo.me/${b.phone}`}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Nhắn Zalo cho ${b.name}`}
              className="inline-flex min-h-9 items-center rounded-full bg-blush px-2 text-rose-deep hover:bg-blush-strong"
            >
              <ZaloIcon className="h-6 w-6" />
            </a>
          </span>
        </span>
      ),
    },
    { title: 'Dịch vụ', dataIndex: 'serviceName', key: 'service', width: 190, render: (v: string) => <span className="text-ink">{v}</span> },
    {
      title: 'Ghi chú',
      dataIndex: 'note',
      key: 'note',
      width: 220,
      render: (v: string) => (v ? <span className="block text-[15px] break-words whitespace-pre-wrap text-ink">{v}</span> : <span className="text-muted">—</span>),
    },
    {
      title: 'Gửi lúc',
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 140,
      defaultSortOrder: 'descend',
      sorter: (a, b) => a.createdAt.localeCompare(b.createdAt),
      render: (v: string) => <span className="text-[15px] text-muted tabular-nums">{formatDateTime(v)}</span>,
    },
    {
      title: 'Trạng thái',
      key: 'status',
      width: 170,
      render: (_, b) => (
        <Select<BookingStatus>
          value={b.status}
          className="w-full"
          aria-label={`Trạng thái lịch hẹn của ${b.name}`}
          loading={busyId === b.id}
          onChange={(v) => onStatus(b.id, v)}
          options={BOOKING_STATUSES.map((s) => ({
            value: s,
            label: (
              <span className="inline-flex items-center gap-2">
                <span aria-hidden className={`h-2.5 w-2.5 shrink-0 rounded-full ${STATUS_DOT[s]}`} />
                {BOOKING_STATUS_LABELS[s]}
              </span>
            ),
          }))}
        />
      ),
    },
    {
      title: <span className="sr-only">Xoá</span>,
      key: 'actions',
      width: 64,
      render: (_, b) => (
        <Popconfirm
          title="Xoá lịch hẹn này?"
          description="Lịch hẹn chuyển vào Thùng rác, khôi phục được trong 30 ngày."
          okText="Xoá"
          cancelText="Huỷ"
          okButtonProps={{ danger: true }}
          onConfirm={() => onTrash(b.id)}
        >
          <Button danger aria-label={`Xoá lịch hẹn của ${b.name}`} icon={<TrashIcon className="h-4 w-4" />} disabled={busyId === b.id} />
        </Popconfirm>
      ),
    },
  ]

  return (
    <section className="rounded-[20px] border border-pink/60 bg-white p-5 shadow-soft sm:p-6">
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="font-heading text-xl font-semibold text-ink">Lịch hẹn</h3>
          <p className="mt-1 max-w-[640px] text-[15px] leading-relaxed text-muted">
            Lịch khách gửi từ form Đặt lịch trên trang chủ, tự cập nhật mỗi phút. Hãy gọi hoặc nhắn Zalo để xác nhận rồi đổi trạng thái. Lịch hẹn tự xoá vĩnh viễn {BOOKING_RETENTION_DAYS} ngày sau
            ngày hẹn.
          </p>
        </div>
        <div className="flex gap-2">
          <Button loading={busyId === '*'} onClick={onRefresh}>
            Tải lại
          </Button>
          <Button type="primary" disabled={!rows.length || !today} onClick={() => today && exportCsv(rows, today)}>
            Xuất CSV ({rows.length})
          </Button>
        </div>
      </div>

      <div className="mb-4 flex flex-col gap-3 xl:flex-row xl:items-center">
        <Input.Search allowClear placeholder="Tìm theo tên hoặc số điện thoại" aria-label="Tìm lịch hẹn" value={query} onChange={(e) => setQuery(e.target.value)} className="xl:max-w-[320px]" />
        <DatePicker.RangePicker
          format="DD/MM/YYYY"
          placeholder={['Từ ngày hẹn', 'Đến ngày hẹn']}
          value={range}
          onChange={(v) => setRange(v)}
          allowEmpty={[true, true]}
          inputReadOnly
          className="xl:max-w-[300px]"
        />
        <div className="max-w-full overflow-x-auto">
          <Segmented<StatusFilter>
            value={status}
            onChange={setStatus}
            options={(['all', ...BOOKING_STATUSES] as StatusFilter[]).map((s) => ({
              value: s,
              label: `${s === 'all' ? 'Tất cả' : BOOKING_STATUS_LABELS[s]} (${counts[s]})`,
            }))}
          />
        </div>
      </div>

      <Table<Booking>
        rowKey="id"
        columns={columns}
        dataSource={rows}
        scroll={{ x: 1150 }}
        pagination={{ pageSize: 20, hideOnSinglePage: true, showSizeChanger: false }}
        rowClassName={(b) => (b.status === 'new' ? 'bg-blush/60' : b.status === 'cancelled' ? 'opacity-60' : '')}
        locale={{
          emptyText: <p className="py-8 text-[15px] text-muted">{bookings.length ? 'Không có lịch hẹn phù hợp bộ lọc.' : 'Chưa có lịch hẹn nào. Lịch khách gửi từ trang chủ sẽ hiện ở đây.'}</p>,
        }}
      />
    </section>
  )
}
