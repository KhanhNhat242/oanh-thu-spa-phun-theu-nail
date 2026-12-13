/** Khung giờ đặt lịch, mỗi 30 phút, kết thúc trước giờ đóng cửa 1 tiếng */
export function getTimeSlots(hours: { open: string; close: string }): string[] {
  const toMin = (t: string) => {
    const [h, m] = t.split(':').map(Number)
    return h * 60 + m
  }
  const slots: string[] = []
  for (let m = toMin(hours.open); m <= toMin(hours.close) - 60; m += 30) {
    slots.push(`${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`)
  }
  return slots
}

/** Định dạng ngày giờ theo giờ Việt Nam: dd/mm/yyyy HH:mm (cố định múi giờ để server và trình duyệt ra cùng chuỗi) */
export function formatDateTime(iso: string): string {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Ho_Chi_Minh',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(new Date(iso))
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? ''
  return `${get('day')}/${get('month')}/${get('year')} ${get('hour')}:${get('minute')}`
}

/** Ngày + phút hiện tại theo giờ Việt Nam ({ date: 'yyyy-mm-dd', minutes }) – server chạy múi giờ nào cũng ra cùng kết quả */
export function vietnamNow(now = Date.now()): { date: string; minutes: number } {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Ho_Chi_Minh',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(new Date(now))
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? '00'
  return { date: `${get('year')}-${get('month')}-${get('day')}`, minutes: (Number(get('hour')) % 24) * 60 + Number(get('minute')) }
}

/** 'yyyy-mm-dd' → 'dd/mm/yyyy' */
export const formatDateKey = (d: string) => d.split('-').reverse().join('/')
