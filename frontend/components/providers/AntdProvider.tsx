'use client'

import type { ReactNode } from 'react'
import { ConfigProvider } from 'antd'
import viVN from 'antd/locale/vi_VN'
import dayjs from 'dayjs'
import 'dayjs/locale/vi'

dayjs.locale('vi')

/**
 * Đồng bộ token antd với token trong app/globals.css (giá trị phải khớp, antd không đọc được CSS var lúc tính màu).
 * Accessible: viền ô nhập #A3808D (3.48:1), placeholder #866B73 (4.81:1), chữ ô nhập 16px (iOS không tự zoom),
 * chiều cao ô 48px (vùng chạm ≥ 44px).
 */
export default function AntdProvider({ children }: { children: ReactNode }) {
  return (
    <ConfigProvider
      locale={viVN}
      theme={{
        token: {
          colorPrimary: '#c2416c',
          colorPrimaryHover: '#b03a62',
          colorPrimaryActive: '#b03a62',
          colorLink: '#b03a62',
          colorText: '#3a2a30',
          colorTextDescription: '#7a6168',
          colorTextPlaceholder: '#866b73',
          colorBorder: '#a3808d',
          colorError: '#b42318',
          colorSuccess: '#1f7a4d',
          borderRadius: 12,
          controlHeight: 48,
          fontSize: 16,
          motionDurationMid: '0.2s',
          fontFamily: 'var(--font-body), system-ui, sans-serif',
        },
        components: {
          Button: { fontWeight: 600, primaryShadow: 'none' },
          Form: { labelFontSize: 15, verticalLabelPadding: '0 0 6px' },
          // controlHeight 48 làm ô lịch rộng 54px → bảng lịch ~414px, tràn màn điện thoại (vỡ trang).
          // 40px → bảng 40×7 + 2×18 = 316px, vừa màn ≥ 320px; cao ô giữ 36px cho dễ chạm.
          DatePicker: { cellWidth: 40, cellHeight: 36 },
        },
      }}
    >
      {children}
    </ConfigProvider>
  )
}
