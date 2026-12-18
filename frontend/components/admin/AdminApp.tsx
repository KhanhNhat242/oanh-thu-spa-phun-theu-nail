'use client'

import Link from 'next/link'
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Button, ConfigProvider, Grid, Modal, Segmented, Select, Tabs, message, notification } from 'antd'
import { refillAfterRemove, shownIds } from '@/lib/cms/visibility'
import * as api from '@/lib/admin-api'
import { bookingViewStatus } from '@/lib/cms/booking-status'
import { getList, listSection } from '@/lib/cms/lists'
import { BOOKINGS_LIST, type AdminSnapshot, type BookingStatus, type Content } from '@/lib/cms/types'
import { friendlyError } from '@/lib/cms/errors'
import { vietnamNow } from '@/lib/time'
import BookingsPanel from './BookingsPanel'
import { TAB_KEYS, isEditTab, pickSections, tabFromSlug, tabInfo, tabSlug, type FromPreview, type TabKey, type ToPreview } from './preview-protocol'
import TrashPanel from './TrashPanel'

/** Việc đang chờ admin quyết định khi còn thay đổi chưa lưu */
type Pending = { kind: 'tab'; key: TabKey } | { kind: 'logout' }
type Device = 'desktop' | 'mobile'

/** Viewport CSS của iPhone 16 Pro Max (440×956pt, bo góc màn ~55pt) – khung "Điện thoại" giữ đúng tỉ lệ này */
const PHONE = { w: 440, h: 956, radius: 55 } as const
/** Viền khung máy (ring-8) nằm ngoài kích thước màn hình */
const PHONE_BEZEL = 8

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b)
const tabLabelText = (key: TabKey) => (key === 'trash' ? 'Thùng rác' : key === 'bookings' ? 'Lịch hẹn' : tabInfo(key).label)

/** Mục mở lúc vào trang: theo ?muc= trên URL (AdminApp chỉ render trên trình duyệt, sau khi tải phiên) */
function initialTab(): TabKey {
  return tabFromSlug(new URLSearchParams(window.location.search).get('muc')) ?? 'site'
}

/** Ghi mục đang mở lên URL (replaceState: không tạo thêm lịch sử, không tải lại trang) */
function writeTabToUrl(key: TabKey) {
  const url = new URL(window.location.href)
  url.searchParams.set('muc', tabSlug(key))
  window.history.replaceState(window.history.state, '', url)
}

/** Áp một thao tác lên danh sách nằm trong bản nháp (trả về bản nháp mới, cùng các phần nội dung) */
function editDraftList(saved: Content, draft: Partial<Content>, listKey: string, fn: (list: { id: string }[]) => void): Partial<Content> {
  const c = structuredClone({ ...saved, ...draft }) as Content
  const list = getList(c, listKey)
  if (list) fn(list)
  return pickSections(c, Object.keys(draft) as (keyof Content)[])
}

/**
 * Trang quản trị CMS (REQUIREMENTS 7.4): tab section bên trái, bên phải là CHÍNH section đó của landing page
 * (iframe /admin/preview) để sửa chữ / ảnh trực tiếp. Bản nháp, lưu, thùng rác, modal chưa lưu nằm ở đây.
 */
export default function AdminApp({ initial, user }: { initial: AdminSnapshot; user: string }) {
  const [snap, setSnap] = useState(initial)
  const [active, setActive] = useState<TabKey>(initialTab)
  const [draft, setDraft] = useState<Partial<Content> | null>(() => {
    const key = initialTab()
    return isEditTab(key) ? pickSections(initial.content, tabInfo(key).sections) : null
  })
  const [pending, setPending] = useState<Pending | null>(null)
  const [saving, setSaving] = useState(false)
  const [busyTrash, setBusyTrash] = useState<string | null>(null)
  const [device, setDevice] = useState<Device>('desktop')
  /** Tăng mỗi lần iframe xem trước tải xong (kể cả tải lại) → gửi lại nội dung */
  const [frameGen, setFrameGen] = useState(0)
  const [msg, msgCtx] = message.useMessage()
  const [notice, noticeCtx] = notification.useNotification()
  const screens = Grid.useBreakpoint()
  const frameRef = useRef<HTMLIFrameElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  /** Tỉ lệ thu nhỏ khung điện thoại để vừa vùng xem trước (không phóng to quá kích thước thật) */
  const [phoneScale, setPhoneScale] = useState(1)

  useEffect(() => {
    const stage = stageRef.current
    if (device !== 'mobile' || !stage) return
    const ro = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect
      const s = Math.min(1, (width - PHONE_BEZEL * 2) / PHONE.w, (height - PHONE_BEZEL * 2) / PHONE.h)
      setPhoneScale(Math.max(0.1, s))
    })
    ro.observe(stage)
    return () => ro.disconnect()
    // active: vùng xem trước được gắn lại khi quay về từ tab Lịch hẹn / Thùng rác
  }, [device, active])
  /** Số thứ tự thay đổi mới nhất nhận từ iframe (gửi kèm lại để iframe bỏ qua bản cũ) */
  const seqRef = useRef(0)

  const keys = useMemo(() => (isEditTab(active) ? tabInfo(active).sections : []), [active])
  const dirty = draft !== null && keys.some((k) => !same(draft[k], snap.content[k]))
  const merged = useMemo(() => ({ ...snap.content, ...draft }) as Content, [snap.content, draft])

  // Trạng thái mới nhất cho callback chạy sau await / từ nút "Hoàn tác" / từ tin nhắn iframe (tránh closure cũ)
  const latest = useRef({ snap, active, keys })
  useEffect(() => {
    latest.current = { snap, active, keys }
  })

  /** Gửi nội dung hiện tại sang bản xem trước */
  useEffect(() => {
    const win = frameRef.current?.contentWindow
    if (!frameGen || !win || !isEditTab(active)) return
    const m: ToPreview = { type: 'cms:state', tab: active, keys, content: merged, seq: seqRef.current }
    win.postMessage(m, window.location.origin)
  }, [frameGen, active, keys, merged])

  /** Sửa danh sách trong bản nháp – chỉ khi danh sách thuộc tab đang mở */
  const patchDraftList = useCallback((base: Content, listKey: string, fn: (list: { id: string }[]) => void) => {
    const section = listSection(listKey)
    if (!section || !latest.current.keys.includes(section)) return
    setDraft((d) => (d === null ? d : editDraftList(base, d, listKey, fn)))
  }, [])

  const fail = useCallback(
    (error: string) => {
      // Lỗi dữ liệu dạng đường dẫn kỹ thuật → câu dễ hiểu + chỉ rõ vị trí cần sửa
      const f = friendlyError(error)
      if (!f.where) return msg.error({ content: f.title, duration: 7 })
      notice.error({ title: f.title, description: `Vị trí: ${f.where}`, duration: 10 })
    },
    [msg, notice],
  )

  /** Chuyển tab ngay, nạp bản nháp từ dữ liệu đã lưu */
  const goTo = useCallback((key: TabKey, from: AdminSnapshot) => {
    setActive(key)
    writeTabToUrl(key)
    setDraft(isEditTab(key) ? pickSections(from.content, tabInfo(key).sections) : null)
  }, [])

  /** Lưu tab đang mở. Trả về snapshot mới, hoặc null nếu không lưu được (đã báo lỗi) */
  const save = useCallback(async (): Promise<AdminSnapshot | null> => {
    if (!isEditTab(active) || draft === null) return snap
    setSaving(true)
    const res = await api.saveSections(draft, snap.revision)
    setSaving(false)
    if (!res.ok) {
      fail(res.error)
      return null
    }
    setSnap(res.data)
    setDraft(pickSections(res.data.content, tabInfo(active).sections))
    const refreshed = await api.refreshSite()
    msg.success(refreshed ? 'Đã lưu – trang chủ đã cập nhật.' : 'Đã lưu. Trang chủ sẽ cập nhật trong vòng 1 giờ.')
    return res.data
  }, [active, draft, snap, fail, msg])

  const requestTab = (key: string) => {
    const k = key as TabKey
    if (k === active) return
    if (dirty) setPending({ kind: 'tab', key: k })
    else goTo(k, snap)
  }

  const resolvePending = async (choice: 'save' | 'discard') => {
    if (!pending) return
    let from = snap
    if (choice === 'save') {
      const next = await save()
      if (!next) return // lỗi dữ liệu → ở lại tab để sửa
      from = next
    }
    const p = pending
    setPending(null)
    if (p.kind === 'tab') goTo(p.key, from)
    else await api.logout()
  }

  // Đóng / tải lại tab trình duyệt khi còn thay đổi chưa lưu → hộp cảnh báo của trình duyệt
  useEffect(() => {
    if (!dirty) return
    const onBeforeUnload = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener('beforeunload', onBeforeUnload)
    return () => window.removeEventListener('beforeunload', onBeforeUnload)
  }, [dirty])

  // Ctrl/⌘ + S để lưu nhanh (bản xem trước chuyển phím này sang qua tin nhắn cms:save)
  const saveRef = useRef<() => void>(() => undefined)
  useEffect(() => {
    saveRef.current = () => {
      if (dirty && !saving) void save()
    }
  })
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault()
        saveRef.current()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const restore = useCallback(
    async (trashId: string) => {
      setBusyTrash(trashId)
      const entry = latest.current.snap.trash.find((t) => t.id === trashId)
      const res = await api.restoreItem(trashId)
      setBusyTrash(null)
      if (!res.ok) return fail(res.error)
      setSnap(res.data)
      // Khôi phục lịch hẹn không đổi trang chủ
      if (entry?.list !== BOOKINGS_LIST) void api.refreshSite()
      // Đang mở đúng tab chứa mục → chèn lại vào bản nháp, giữ các thay đổi khác chưa lưu
      if (entry) {
        patchDraftList(res.data.content, entry.list, (list) => {
          if (!list.some((x) => x.id === entry.item.id)) list.splice(Math.min(entry.index, list.length), 0, entry.item)
        })
      }
      msg.success(`Đã khôi phục: ${entry?.label ?? 'mục đã xoá'}`)
    },
    [fail, msg, patchDraftList],
  )

  /** Xoá mềm từ bản xem trước: mục đã lưu → Thùng rác (+ Hoàn tác); mục mới chưa lưu → chỉ bỏ khỏi bản nháp */
  const trash = useCallback(
    async (listKey: string, itemId: string) => {
      const removeIn = (base: Content) =>
        patchDraftList(base, listKey, (list) => {
          const i = list.findIndex((x) => x.id === itemId)
          if (i < 0) return
          const wasShown = shownIds(listKey, list).has(itemId)
          const [removed] = list.splice(i, 1)
          // Gỡ mục đang hiện → mục ẩn đầu tiên lên thay, trang chủ vẫn đủ số mục
          refillAfterRemove(listKey, list, removed, wasShown)
        })
      const savedList = getList(latest.current.snap.content, listKey)
      if (!savedList?.some((x) => x.id === itemId)) {
        removeIn(latest.current.snap.content)
        msg.info('Đã bỏ mục chưa lưu.')
        return
      }
      const res = await api.trashItem(listKey, itemId)
      if (!res.ok) return fail(res.error)
      setSnap(res.data)
      void api.refreshSite()
      removeIn(res.data.content)
      const entry = res.data.trash.find((t) => t.list === listKey && t.item.id === itemId)
      const key = `trash-${itemId}`
      notice.success({
        key,
        title: 'Đã chuyển vào Thùng rác',
        description: `${entry?.label ?? 'Mục'} – khôi phục được trong 30 ngày.`,
        duration: 8,
        actions: entry && (
          <Button
            size="small"
            onClick={() => {
              notice.destroy(key)
              void restore(entry.id)
            }}
          >
            Hoàn tác
          </Button>
        ),
      })
    },
    [fail, msg, notice, restore, patchDraftList],
  )

  // Tin nhắn từ bản xem trước
  const trashRef = useRef(trash)
  useEffect(() => {
    trashRef.current = trash
  })
  useEffect(() => {
    const onMessage = (e: MessageEvent<FromPreview>) => {
      if (e.origin !== window.location.origin || e.source !== frameRef.current?.contentWindow) return
      const d = e.data
      if (d?.type === 'cms:ready') {
        setFrameGen((g) => g + 1)
      } else if (d?.type === 'cms:change') {
        seqRef.current = Math.max(seqRef.current, d.seq)
        const allowed = latest.current.keys
        // Chỉ nhận đúng các phần nội dung của tab đang mở
        setDraft((cur) => (cur === null ? cur : { ...cur, ...Object.fromEntries(allowed.filter((k) => d.patch[k] !== undefined).map((k) => [k, d.patch[k]])) }))
      } else if (d?.type === 'cms:trash') {
        void trashRef.current(d.listKey, d.itemId)
      } else if (d?.type === 'cms:save') {
        saveRef.current()
      }
    }
    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [])

  // Lịch hẹn mới: tải lại mỗi phút và mỗi khi quay lại cửa sổ (không cần F5)
  const [bookingsBusy, setBookingsBusy] = useState<string | null>(null)
  const refreshBookings = useCallback(
    async (manual = false) => {
      if (manual) setBookingsBusy('*')
      const res = await api.listBookings()
      if (manual) setBookingsBusy(null)
      if (res.ok) setSnap((s) => ({ ...s, bookings: res.data }))
      else if (manual) fail(res.error)
    },
    [fail],
  )
  useEffect(() => {
    const t = setInterval(() => void refreshBookings(), 60_000)
    const onFocus = () => void refreshBookings()
    window.addEventListener('focus', onFocus)
    return () => {
      clearInterval(t)
      window.removeEventListener('focus', onFocus)
    }
  }, [refreshBookings])

  const setBookingStatus = async (id: string, status: BookingStatus) => {
    setBookingsBusy(id)
    const res = await api.setBookingStatus(id, status)
    setBookingsBusy(null)
    if (!res.ok) return fail(res.error)
    setSnap((s) => ({ ...s, bookings: res.data }))
  }

  const trashBooking = async (id: string) => {
    setBookingsBusy(id)
    const res = await api.trashBooking(id)
    setBookingsBusy(null)
    if (!res.ok) return fail(res.error)
    setSnap(res.data)
    const entry = res.data.trash.find((t) => t.item.id === id)
    const key = `trash-${id}`
    notice.success({
      key,
      title: 'Đã chuyển lịch hẹn vào Thùng rác',
      description: `${entry?.label ?? 'Lịch hẹn'} – khôi phục được trong 30 ngày.`,
      duration: 8,
      actions: entry && (
        <Button
          size="small"
          onClick={() => {
            notice.destroy(key)
            void restore(entry.id)
          }}
        >
          Hoàn tác
        </Button>
      ),
    })
  }

  const purge = async (trashId: string | null) => {
    setBusyTrash(trashId ?? '*')
    const res = await api.purgeTrash(trashId)
    setBusyTrash(null)
    if (!res.ok) return fail(res.error)
    setSnap(res.data)
    msg.success(trashId ? 'Đã xoá vĩnh viễn.' : 'Đã dọn sạch thùng rác.')
  }

  // Hôm nay (giờ Việt Nam) – gọi Date lúc khởi tạo được vì AdminApp chỉ render trên trình duyệt; qua nửa đêm tự đổi
  const [today, setToday] = useState(() => vietnamNow().date)
  useEffect(() => {
    const t = setInterval(() => setToday(vietnamNow().date), 60_000)
    return () => clearInterval(t)
  }, [])

  const newBookings = snap.bookings.filter((b) => bookingViewStatus(b, today) === 'new').length

  const tabLabel = (key: TabKey): ReactNode => {
    if (key === 'bookings') {
      return (
        <span className="inline-flex items-center gap-2">
          Lịch hẹn
          {newBookings > 0 && (
            <span aria-label={`${newBookings} lịch mới`} className="min-w-6 rounded-full bg-rose px-1.5 text-center text-[13px] leading-6 font-semibold text-white tabular-nums">
              {newBookings}
            </span>
          )}
        </span>
      )
    }
    if (key === 'trash') {
      return (
        <span className="inline-flex items-center gap-2">
          Thùng rác
          {snap.trash.length > 0 && <span className="min-w-6 rounded-full bg-rose-deep px-1.5 text-center text-[13px] leading-6 font-semibold text-white tabular-nums">{snap.trash.length}</span>}
        </span>
      )
    }
    return (
      <span className="inline-flex items-center gap-2">
        {tabInfo(key).label}
        {key === active && dirty && <span aria-label="chưa lưu" className="h-2 w-2 rounded-full bg-rose" />}
      </span>
    )
  }

  const vertical = Boolean(screens.lg)
  const editTab = isEditTab(active) ? tabInfo(active) : null

  return (
    <div className="flex h-svh flex-col overflow-hidden bg-blush">
      {msgCtx}
      {noticeCtx}
      <header className="shrink-0 border-b border-pink/60 bg-white">
        <div className="flex items-center gap-3 px-4 py-3 sm:px-6">
          <div className="min-w-0 flex-1">
            <p className="truncate font-heading text-lg font-semibold text-ink">Quản trị nội dung</p>
            <p className="truncate text-[13px] text-muted">
              {snap.content.site.name} · Đăng nhập: {user}
            </p>
          </div>
          <Link href="/" target="_blank" className="hidden min-h-11 items-center px-2 text-[15px] font-semibold text-rose-deep underline-offset-4 hover:underline sm:inline-flex">
            Xem trang chủ ↗
          </Link>
          <Button onClick={() => (dirty ? setPending({ kind: 'logout' }) : void api.logout())}>Đăng xuất</Button>
        </div>
      </header>

      <div className="grid min-h-0 flex-1 grid-cols-1 lg:grid-cols-[240px_minmax(0,1fr)]">
        <nav aria-label="Các mục nội dung" className="shrink-0 border-pink/60 bg-white px-4 py-3 lg:overflow-y-auto lg:overscroll-contain lg:border-r lg:px-2 lg:py-4">
          {vertical ? (
            // Thu khoảng cách giữa các tab để cả danh sách vừa màn hình; mỗi tab vẫn cao ≥ 44px (vùng chạm)
            <ConfigProvider theme={{ components: { Tabs: { verticalItemPadding: '10px 16px', verticalItemMargin: '2px 0 0 0' } } }}>
              <Tabs activeKey={active} onChange={requestTab} tabPlacement="start" items={TAB_KEYS.map((key) => ({ key, label: tabLabel(key) }))} />
            </ConfigProvider>
          ) : (
            /* Màn hẹp: danh sách thả xuống (cùng luồng xác nhận chưa lưu) */
            <label className="block">
              <span className="mb-1.5 block text-[15px] font-semibold text-ink">Mục đang sửa</span>
              <Select
                className="w-full"
                value={active}
                onChange={requestTab}
                options={TAB_KEYS.map((key) => ({
                  value: key,
                  label:
                    key === 'trash'
                      ? `Thùng rác${snap.trash.length ? ` (${snap.trash.length})` : ''}`
                      : key === 'bookings'
                        ? `Lịch hẹn${newBookings ? ` (${newBookings} mới)` : ''}`
                        : tabInfo(key).label,
                }))}
              />
            </label>
          )}
        </nav>

        <section aria-label={tabLabelText(active)} className="flex min-h-0 min-w-0 flex-col">
          {active === 'bookings' ? (
            <div className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-6">
              <BookingsPanel
                bookings={snap.bookings}
                today={today}
                busyId={bookingsBusy}
                onRefresh={() => void refreshBookings(true)}
                onStatus={(id, st) => void setBookingStatus(id, st)}
                onTrash={(id) => void trashBooking(id)}
              />
            </div>
          ) : active === 'trash' ? (
            <div className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-6">
              <TrashPanel entries={snap.trash} busyId={busyTrash} onRestore={(id) => void restore(id)} onPurge={(id) => void purge(id)} />
            </div>
          ) : (
            <>
              <div className="flex shrink-0 flex-wrap items-center gap-x-4 gap-y-2 border-b border-pink/60 bg-white px-4 py-2.5 sm:px-6">
                <div className="min-w-0 flex-1">
                  <h2 className="font-heading text-lg leading-tight font-semibold text-ink">{editTab?.label}</h2>
                  <p className="text-[13px] text-muted">Bấm vào chữ có viền nét đứt để sửa trực tiếp · {editTab?.hint}</p>
                </div>
                <Segmented<Device>
                  value={device}
                  onChange={setDevice}
                  options={[
                    { value: 'desktop', label: 'Máy tính' },
                    { value: 'mobile', label: 'Điện thoại' },
                  ]}
                  aria-label="Xem giao diện"
                />
              </div>

              {/* Bản xem trước: chính section của trang chủ. Điện thoại = viewport iPhone 16 Pro Max (440×956),
                  thu nhỏ cả khung cho vừa vùng xem trước để giữ đúng tỉ lệ màn hình */}
              <div ref={stageRef} className={`min-h-0 flex-1 overflow-hidden ${device === 'mobile' ? 'flex items-center justify-center p-6' : ''}`}>
                <div
                  className={device === 'mobile' ? 'shrink-0 overflow-hidden bg-white shadow-lift ring-8 ring-ink' : 'h-full w-full'}
                  style={device === 'mobile' ? { width: PHONE.w * phoneScale, height: PHONE.h * phoneScale, borderRadius: PHONE.radius * phoneScale } : undefined}
                >
                  <iframe
                    ref={frameRef}
                    src="/admin/preview"
                    title={`Xem trước và sửa: ${editTab?.label ?? ''}`}
                    className={`block border-0 bg-white ${device === 'mobile' ? '' : 'h-full w-full'}`}
                    style={
                      device === 'mobile'
                        ? { width: PHONE.w, height: PHONE.h, transform: `scale(${phoneScale})`, transformOrigin: 'top left' }
                        : undefined
                    }
                  />
                </div>
              </div>

              <div className="shrink-0 border-t border-pink/60 bg-white">
                <div className="flex items-center gap-3 px-4 py-3 sm:px-6">
                  <p role="status" className="mr-auto flex min-w-0 items-center gap-2 text-[15px] text-muted max-sm:sr-only">
                    <span className={`h-2.5 w-2.5 rounded-full ${dirty ? 'bg-rose' : 'bg-pink'}`} aria-hidden />
                    {dirty ? 'Có thay đổi chưa lưu' : 'Đã lưu tất cả thay đổi'}
                  </p>
                  <Button className="max-sm:flex-1" disabled={!dirty || saving} onClick={() => setDraft(pickSections(snap.content, keys))}>
                    Huỷ thay đổi
                  </Button>
                  <Button className="max-sm:flex-1" type="primary" loading={saving} disabled={!dirty} onClick={() => void save()}>
                    {saving ? 'Đang lưu…' : 'Lưu thay đổi'}
                  </Button>
                </div>
              </div>
            </>
          )}
        </section>
      </div>

      <Modal
        open={pending !== null}
        title="Lưu thay đổi trước khi rời đi?"
        onCancel={() => setPending(null)}
        // Bấm ra ngoài không đóng – phải chọn rõ Lưu / Không lưu / Ở lại (antd v6: mask.closable thay maskClosable)
        mask={{ closable: false }}
        footer={[
          <Button key="stay" onClick={() => setPending(null)}>
            Ở lại
          </Button>,
          <Button key="discard" danger disabled={saving} onClick={() => void resolvePending('discard')}>
            Không lưu
          </Button>,
          <Button key="save" type="primary" loading={saving} onClick={() => void resolvePending('save')}>
            Lưu và {pending?.kind === 'logout' ? 'đăng xuất' : 'chuyển'}
          </Button>,
        ]}
      >
        <p className="text-[15px] leading-relaxed text-ink">
          Mục <strong>{tabLabelText(active)}</strong> đang có thay đổi chưa lưu.
          {pending?.kind === 'tab' && (
            <>
              {' '}
              Bạn sắp chuyển sang <strong>{tabLabelText(pending.key)}</strong>.
            </>
          )}
        </p>
        <p className="mt-2 text-[15px] text-muted">Chọn “Không lưu” sẽ bỏ toàn bộ thay đổi vừa sửa ở mục này.</p>
      </Modal>
    </div>
  )
}
