import type { SVGProps } from 'react'

type P = SVGProps<SVGSVGElement>

const base = (props: P) => ({
  width: 24,
  height: 24,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.7,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
  ...props,
})

export const PhoneIcon = (p: P) => (
  <svg {...base(p)}>
    <path d="M5 4h3.5l1.6 4-2.1 1.3a11 11 0 0 0 6.7 6.7l1.3-2.1 4 1.6V19a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z" />
  </svg>
)

export const MessengerIcon = (p: P) => (
  <svg {...base(p)}>
    <path d="M12 3C7 3 3 6.7 3 11.4c0 2.6 1.2 4.9 3.2 6.4V21l3-1.6c.9.2 1.8.4 2.8.4 5 0 9-3.7 9-8.4S17 3 12 3Z" />
    <path d="m7.5 13.5 3-3.2 2.2 2.2 3.8-2.7-3 3.2-2.2-2.2-3.8 2.7Z" fill="currentColor" />
  </svg>
)

export const ZaloIcon = (p: P) => (
  <svg width={24} height={24} viewBox="0 0 24 24" aria-hidden {...p}>
    <text
      x="12"
      y="15.5"
      textAnchor="middle"
      fontSize="9.5"
      fontWeight="700"
      fontFamily="Arial, sans-serif"
      fill="currentColor"
    >
      Zalo
    </text>
  </svg>
)

export const FacebookIcon = (p: P) => (
  <svg {...base(p)}>
    <path d="M14 8h3V4h-3a4 4 0 0 0-4 4v3H7v4h3v6h4v-6h3l1-4h-4V8Z" />
  </svg>
)

export const MapPinIcon = (p: P) => (
  <svg {...base(p)}>
    <path d="M12 21s-7-6.1-7-11.5A7 7 0 0 1 19 9.5C19 14.9 12 21 12 21Z" />
    <circle cx="12" cy="9.5" r="2.5" />
  </svg>
)

export const ClockIcon = (p: P) => (
  <svg {...base(p)}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v5l3 2" />
  </svg>
)

export const ArrowRightIcon = (p: P) => (
  <svg {...base(p)}>
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
)

export const ArrowUpRightIcon = (p: P) => (
  <svg {...base(p)}>
    <path d="M7 17 17 7M9 7h8v8" />
  </svg>
)

export const CheckIcon = (p: P) => (
  <svg {...base(p)}>
    <path d="m5 12.5 4.5 4.5L19 7.5" />
  </svg>
)

export const CopyIcon = (p: P) => (
  <svg {...base(p)}>
    <rect x="8" y="8" width="12" height="12" rx="2.5" />
    <path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" />
  </svg>
)

export const CloseIcon = (p: P) => (
  <svg {...base(p)}>
    <path d="M6 6l12 12M18 6 6 18" />
  </svg>
)

export const MenuIcon = (p: P) => (
  <svg {...base(p)}>
    <path d="M4 7h16M4 12h16M4 17h10" />
  </svg>
)

export const ChevronIcon = (p: P) => (
  <svg {...base(p)}>
    <path d="m9 6 6 6-6 6" />
  </svg>
)

/** Tay kéo thanh so sánh Trước/Sau: 2 mũi tên trái – phải */
export const SliderHandleIcon = (p: P) => (
  <svg {...base(p)}>
    <path d="m9 7-5 5 5 5M15 7l5 5-5 5" />
  </svg>
)

/** Vương miện nhỏ – lấy cảm hứng từ ấn phẩm logo gốc của tiệm */
export const CrownIcon = (p: P) => (
  <svg viewBox="0 0 32 20" width={32} height={20} fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinejoin="round" aria-hidden {...p}>
    <path d="M3 17 5 6l6 6 5-9 5 9 6-6 2 11H3Z" />
    <circle cx="16" cy="3" r="1.3" fill="currentColor" />
    <circle cx="5" cy="6" r="1.1" fill="currentColor" />
    <circle cx="27" cy="6" r="1.1" fill="currentColor" />
  </svg>
)

export const PauseIcon = (p: P) => (
  <svg {...base(p)}>
    <path d="M9 5v14M15 5v14" />
  </svg>
)

export const PlayIcon = (p: P) => (
  <svg {...base(p)}>
    <path d="M8 5.5v13l11-6.5-11-6.5Z" fill="currentColor" />
  </svg>
)
