'use client'

import { useEffect, useState, useSyncExternalStore } from 'react'
import { Alert, Button, Checkbox, Form, Input } from 'antd'
import { getSession, login } from '@/lib/admin-api'
import { apiFetch } from '@/lib/api'

interface Values {
  username: string
  password: string
  remember: boolean
}

// Tài khoản tester cho nút "Đăng nhập nhanh" – nhúng vào bundle lúc build (ai xem mã nguồn trang cũng đọc được).
// Nút luôn hiện; chưa khai báo → bấm vào chỉ báo lỗi cấu hình (bản giao khách nên để trống).
const TESTER_USERNAME = process.env.NEXT_PUBLIC_TESTER_USERNAME ?? ''
const TESTER_PASSWORD = process.env.NEXT_PUBLIC_TESTER_PASSWORD ?? ''
const hasTester = TESTER_USERNAME !== '' && TESTER_PASSWORD !== ''

const noSubscribe = () => () => undefined
const readExpired = () => new URLSearchParams(window.location.search).has('het-han')

export default function LoginForm() {
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  // Bị đẩy về vì hết phiên (?het-han) → báo cho admin biết; đọc URL trên trình duyệt, lúc prerender = false
  const expired = useSyncExternalStore(noSubscribe, readExpired, () => false)

  // Máy chủ trả lời chậm (> 6 giây) → báo đang khởi động để admin không tưởng bị treo
  const [slow, setSlow] = useState(false)

  // Đã đăng nhập → vào thẳng trang quản trị
  useEffect(() => {
    if (getSession()) window.location.replace('/admin')
    // Backend trên Render gói free "ngủ" sau ~15 phút không dùng, lần gọi đầu mất tới ~1 phút để khởi động.
    // Gọi /api/health ngay khi mở trang: máy chủ thức dậy trong lúc admin gõ tài khoản → bấm Đăng nhập nhanh hơn
    void apiFetch('/api/health')
  }, [])

  const submit = async (input: Parameters<typeof login>[0]) => {
    setBusy(true)
    setError(null)
    const slowTimer = window.setTimeout(() => setSlow(true), 6000)
    // Backend kiểm tra mật khẩu, khoá IP 15 phút sau 5 lần sai, ghi nhớ → phiên 10 ngày
    const res = await login(input)
    window.clearTimeout(slowTimer)
    setSlow(false)
    if (res.ok) {
      window.location.replace('/admin')
      return
    }
    setBusy(false)
    setError(res.error)
  }

  const onFinish = (v: Values) => submit({ username: v.username.trim(), password: v.password, remember: v.remember === true })

  // Tester không cần nhập tài khoản – vẫn đi qua backend để lấy token hợp lệ
  const quickLogin = () => {
    if (!hasTester) {
      setError('Chưa cấu hình tài khoản tester (NEXT_PUBLIC_TESTER_USERNAME / NEXT_PUBLIC_TESTER_PASSWORD).')
      return
    }
    return submit({ username: TESTER_USERNAME, password: TESTER_PASSWORD, remember: false })
  }

  return (
    <Form<Values> layout="vertical" requiredMark={false} onFinish={onFinish} disabled={busy} initialValues={{ remember: false }}>
      {error && <Alert type="error" showIcon title={error} className="mb-5" role="alert" />}
      {expired && !error && !busy && <Alert type="info" showIcon title="Phiên đăng nhập đã hết hạn. Hãy đăng nhập lại." className="mb-5" />}
      <Form.Item label="Tên đăng nhập" name="username" rules={[{ required: true, message: 'Nhập tên đăng nhập' }]}>
        <Input autoComplete="username" autoFocus />
      </Form.Item>
      <Form.Item label="Mật khẩu" name="password" rules={[{ required: true, message: 'Nhập mật khẩu' }]}>
        <Input.Password autoComplete="current-password" />
      </Form.Item>
      <Form.Item
        name="remember"
        valuePropName="checked"
        className="-mt-1"
      >
        <Checkbox>Ghi nhớ đăng nhập</Checkbox>
      </Form.Item>
      <Button type="primary" htmlType="submit" block loading={busy} className="mt-2">
        {busy ? 'Đang đăng nhập…' : 'Đăng nhập'}
      </Button>
      {busy && slow && (
        <p role="status" className="mt-3 text-center text-sm text-muted">
          Máy chủ đang khởi động lại sau thời gian nghỉ, có thể mất tới 1 phút. Bạn vui lòng chờ, không cần bấm lại.
        </p>
      )}
      <div className="mt-5 border-t border-pink/60 pt-5">
        <Button block onClick={quickLogin} loading={busy} className="whitespace-nowrap">
          Đăng nhập nhanh
        </Button>
        <p className="mt-2 text-[13px] text-muted">
          Dành cho tester: bỏ qua bước nhập tài khoản, mật khẩu và vào thẳng trang quản trị.
        </p>
      </div>
    </Form>
  )
}
