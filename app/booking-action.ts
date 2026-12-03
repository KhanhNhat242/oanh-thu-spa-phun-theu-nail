'use server'

import { headers } from 'next/headers'
import { createBooking, type BookingInput } from '@/lib/cms/bookings'
import { CmsError } from '@/lib/cms/fs'
import { recordHit, tooManyHits } from '@/lib/cms/rate-limit'
import { fixedServices } from '@/lib/cms/services'
import { readContent } from '@/lib/cms/store'

/**
 * Form Đặt lịch gửi lên (REQUIREMENTS 7.4 – C6). Action công khai – không cần đăng nhập, nên:
 * kiểm tra lại toàn bộ dữ liệu trên server, giới hạn 5 lần / 10 phút mỗi IP, không ghi log nội dung lịch hẹn.
 */
export async function submitBookingAction(input: BookingInput): Promise<{ ok: true } | { ok: false; error: string }> {
  const ip = (await headers()).get('x-forwarded-for')?.split(',')[0]?.trim() || 'local'
  if (tooManyHits(`booking:${ip}`)) {
    return { ok: false, error: 'Bạn đã gửi nhiều lịch hẹn trong ít phút. Vui lòng gọi hoặc nhắn Zalo cho tiệm nhé.' }
  }
  try {
    const content = await readContent()
    await createBooking(input, fixedServices(content.services.items), content.site.hours)
    recordHit(`booking:${ip}`)
    return { ok: true }
  } catch (e) {
    if (e instanceof CmsError) return { ok: false, error: e.message }
    console.error('[booking] Lỗi lưu lịch hẹn', (e as Error)?.message)
    return { ok: false, error: 'Chưa gửi được lịch hẹn. Bạn vui lòng thử lại hoặc gọi / nhắn Zalo cho tiệm.' }
  }
}
