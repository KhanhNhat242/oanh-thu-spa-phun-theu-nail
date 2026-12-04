'use client'

import { useCallback, useEffect, useState } from 'react'
import { Button } from 'antd'
import { getSession, getSnapshot } from '@/lib/admin-api'
import type { AdminSnapshot } from '@/lib/cms/types'
import AdminApp from './AdminApp'

type State = { kind: 'loading' } | { kind: 'error'; error: string } | { kind: 'ready'; snap: AdminSnapshot; user: string }

/** null = đã chuyển sang trang đăng nhập (chưa đăng nhập / phiên hết hạn) */
async function fetchState(): Promise<State | null> {
  const session = getSession()
  if (!session) {
    window.location.replace('/admin/login')
    return null
  }
  const res = await getSnapshot()
  if (res.ok) return { kind: 'ready', snap: res.data, user: session.username }
  // 401 → admin-api tự chuyển về trang đăng nhập
  return res.status === 401 ? null : { kind: 'error', error: res.error }
}

/**
 * Kiểm tra phiên + tải dữ liệu quản trị từ backend (REQUIREMENTS 7.4 – C2). Chưa đăng nhập → /admin/login.
 * Backend tự kiểm tra token ở MỌI API – lớp chặn ở đây chỉ để không hiện trang trống.
 */
export default function AdminLoader() {
  const [state, setState] = useState<State>({ kind: 'loading' })

  const load = useCallback(() => {
    void fetchState().then((next) => next && setState(next))
  }, [])

  useEffect(load, [load])

  const retry = () => {
    setState({ kind: 'loading' })
    load()
  }

  if (state.kind === 'ready') return <AdminApp initial={state.snap} user={state.user} />
  return (
    <div className="grid min-h-svh place-items-center p-8 text-center">
      {state.kind === 'loading' ? (
        <p className="text-muted">Đang tải trang quản trị… (máy chủ vừa khởi động có thể mất tới 1 phút)</p>
      ) : (
        <div>
          <p className="mb-4 text-ink">{state.error}</p>
          <Button type="primary" onClick={retry}>
            Thử lại
          </Button>
        </div>
      )}
    </div>
  )
}
