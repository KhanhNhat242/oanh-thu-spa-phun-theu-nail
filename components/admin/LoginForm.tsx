'use client'

import { useState } from 'react'
import { Alert, Button, Checkbox, Form, Input } from 'antd'
import { loginAction } from '@/app/admin/actions'

interface Values {
  username: string
  password: string
  remember: boolean
}

export default function LoginForm() {
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const onFinish = async (v: Values) => {
    setBusy(true)
    setError(null)
    // Thành công → action redirect('/admin'); chỉ quay về đây khi có lỗi
    const res = await loginAction(v)
    setBusy(false)
    if (res && !res.ok) setError(res.error)
  }

  return (
    <Form<Values> layout="vertical" requiredMark={false} onFinish={onFinish} disabled={busy} initialValues={{ remember: false }}>
      {error && <Alert type="error" showIcon title={error} className="mb-5" role="alert" />}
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
    </Form>
  )
}
