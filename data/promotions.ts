import type { ServiceId } from './services'

/** DEMO: chờ tiệm xác nhận – nội dung ưu đãi mẫu */
export interface Promotion {
  id: string
  highlight: string
  title: string
  desc: string
  serviceId: ServiceId
  note: string
}

export const promotions: Promotion[] = [
  {
    id: 'lan-dau',
    highlight: '-10%',
    title: 'Lần đầu trải nghiệm',
    desc: 'Giảm 10% cho khách lần đầu ghé tiệm, áp dụng mọi nhóm dịch vụ.',
    serviceId: 'cham-soc-da',
    note: 'Báo mã "LẦN ĐẦU" khi đặt lịch',
  },
  {
    id: 'di-nhom',
    highlight: 'Tặng',
    title: 'Đi cùng hội bạn',
    desc: 'Nhóm từ 3 người làm nail, tặng mỗi người một lần sơn dưỡng móng.',
    serviceId: 'nail-makeup',
    note: 'Đặt lịch chung một khung giờ',
  },
]
