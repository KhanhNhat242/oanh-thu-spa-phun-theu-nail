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
    </Form>
  )
}
