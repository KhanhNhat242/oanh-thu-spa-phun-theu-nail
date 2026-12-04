'use client'

/**
 * Bản xem trước sửa trực tiếp (chạy trong iframe của /admin). Dùng CHÍNH các section của landing page,
 * bọc EditProvider để chữ / ảnh / link sửa được. Nhận nội dung từ trang quản trị, gửi lại mọi thay đổi.
 */
import { useEffect, useMemo, useState } from 'react'
import { message } from 'antd'
import { listImages, uploadImage } from '@/lib/admin-api'
import { EditProvider, setIn, type EditApi, type Path } from '@/components/cms/edit'
import { ContentProvider } from '@/components/providers/ContentProvider'
import About from '@/components/sections/About'
import BeforeAfter from '@/components/sections/BeforeAfter'
import Booking from '@/components/sections/Booking'
import Contact from '@/components/sections/Contact'
import Footer from '@/components/sections/Footer'
import Header from '@/components/sections/Header'
import Hero from '@/components/sections/Hero'
import Pricing from '@/components/sections/Pricing'
import Promotions from '@/components/sections/Promotions'
import Services from '@/components/sections/Services'
import Space from '@/components/sections/Space'
import type { Content, SectionKey } from '@/lib/cms/types'
import { fixedServices } from '@/lib/cms/services'
import { AdminToolsProvider, type AdminTools } from './fields'
import { pickSections, type EditTab, type FromPreview, type ToPreview } from './preview-protocol'

/** seq = số thứ tự thay đổi mới nhất đã gửi về trang quản trị */
type State = { tab: EditTab; keys: SectionKey[]; content: Content; seq: number }

const post = (m: FromPreview) => window.parent.postMessage(m, window.location.origin)

function Sections({ tab, content }: { tab: EditTab; content: Content }) {
  switch (tab) {
    case 'site':
      // Header cố định ở đỉnh (không có Hero phía sau) → chừa chỗ cho nội dung
      return (
        <>
          <Header standalone />
          <main className="pt-[69px] lg:pt-[77px]">
            <Contact content={content} />
          </main>
          <Footer content={content} />
        </>
      )
    case 'hero':
      return <Hero content={content} />
    case 'about':
      return <About content={content} />
    case 'services':
      return <Services />
    case 'pricing':
      return <Pricing content={content} />
    case 'beforeAfter':
      return <BeforeAfter content={content} />
    case 'promotions':
      return <Promotions content={content} />
    case 'gallery':
      return <Space />
    case 'booking':
      return <Booking content={content} />
  }
}

type LibraryImage = { src: string; uploaded: boolean }

export default function PreviewApp() {
  const [state, setState] = useState<State | null>(null)
  const [library, setLibrary] = useState<LibraryImage[]>([])
  const [msg, msgCtx] = message.useMessage()

  // Kho ảnh để chọn lại (ảnh có sẵn + ảnh đã tải lên) – lỗi thì vẫn sửa được, chỉ thiếu danh sách chọn
  useEffect(() => {
    void listImages().then((res) => {
      if (res.ok) setLibrary((cur) => [...cur.filter((x) => x.uploaded && !res.data.some((y) => y.src === x.src)), ...res.data])
    })
  }, [])
  useEffect(() => {
    const onMessage = (e: MessageEvent<ToPreview>) => {
      if (e.origin !== window.location.origin || e.source !== window.parent || e.data?.type !== 'cms:state') return
      const d = e.data
      setState((cur) =>
        // Bản gửi lại của một thay đổi cũ hơn thay đổi đang gõ → bỏ qua để không giật lùi
        cur && cur.tab === d.tab && d.seq < cur.seq ? cur : { tab: d.tab, keys: d.keys, content: d.content, seq: cur?.seq ?? 0 },
      )
    }
    window.addEventListener('message', onMessage)
    post({ type: 'cms:ready' })
    return () => window.removeEventListener('message', onMessage)
  }, [])

  // Đổi tab → về đầu trang
  const tab = state?.tab
  useEffect(() => {
    if (tab) window.scrollTo({ top: 0 })
  }, [tab])

  // Trong bản xem trước: không điều hướng theo link (Gọi, Zalo, #neo…); Ctrl/⌘+S = lưu
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if ((e.target as Element | null)?.closest?.('a')) e.preventDefault()
    }
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault()
        post({ type: 'cms:save' })
      }
    }
    document.addEventListener('click', onClick, true)
    window.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('click', onClick, true)
      window.removeEventListener('keydown', onKey)
    }
  }, [])

  const api: EditApi | null = useMemo(() => {
    if (!state) return null
    // Mỗi lần sửa: cập nhật bản xem trước ngay + gửi phần nội dung của tab về trang quản trị (kèm số thứ tự)
    const set = (path: Path, value: unknown) => {
      if (!state.keys.includes(path[0] as SectionKey)) return
      const content = setIn(state.content, path, value)
      const seq = state.seq + 1
      setState({ ...state, content, seq })
      post({ type: 'cms:change', patch: pickSections(content, state.keys), seq })
    }
    return { content: state.content, keys: state.keys, set, trash: (listKey, itemId) => post({ type: 'cms:trash', listKey, itemId }) }
  }, [state])

  const tools: AdminTools | null = useMemo(
    () =>
      state && {
        // Chọn nhóm dịch vụ cho ca trước – sau / ưu đãi: luôn 5 nhóm của phiếu
        services: fixedServices(state.content.services.items),
        library,
        trash: (listKey, itemId) => post({ type: 'cms:trash', listKey, itemId }),
        upload: async (file) => {
          const res = await uploadImage(file)
          if (!res.ok) {
            msg.error({ content: res.error, duration: 7 })
            return null
          }
          setLibrary((l) => [{ src: res.data, uploaded: true }, ...l])
          msg.success('Đã tải ảnh lên. Nhớ bấm Lưu thay đổi.')
          return res.data
        },
      },
    [state, library, msg],
  )

  if (!state || !api || !tools) return <p className="p-8 text-center text-muted">Đang tải bản xem trước…</p>

  return (
    <EditProvider value={api}>
      <AdminToolsProvider value={tools}>
        <ContentProvider value={state.content}>
          {msgCtx}
          <Sections tab={state.tab} content={state.content} />
        </ContentProvider>
      </AdminToolsProvider>
    </EditProvider>
  )
}
