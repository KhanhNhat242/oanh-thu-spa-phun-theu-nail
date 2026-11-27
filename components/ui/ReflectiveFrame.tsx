'use client'

import { useEffect, useRef, type ReactNode } from 'react'

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v))

/**
 * Khung ảnh "phản chiếu" – chuyển thể phần tương tác của ReflectiveCard (React Bits, khách yêu cầu) sang ảnh thật:
 * nghiêng 3D theo con trỏ bằng lò xo (stiffness 120 / damping 16, giống bản gốc) + vệt lóa theo con trỏ + dải phản chiếu trượt theo góc nghiêng.
 * KHÔNG dùng bản gốc vì nó vẽ thẻ kim loại WebGL phản chiếu video/webcam (không hiển thị ảnh) và kèm huy hiệu "Verified"/"ID number".
 * Không thêm thư viện; rAF chỉ chạy khi đang chuyển động. prefers-reduced-motion: bỏ nghiêng, vẫn giữ vệt lóa.
 * Cảm ứng: chạm-giữ để nghiêng, vẫn cuộn dọc được (touch-action: pan-y).
 */
export default function ReflectiveFrame({
  children,
  frameClassName = '',
  innerClassName = '',
  tiltStrength = 12,
  glare = 0.5,
  shine = 1,
}: {
  children: ReactNode
  /** Lớp ngoài cùng nghiêng theo chuột (vd. viền đồng tâm) */
  frameClassName?: string
  /** Lớp cắt hình (bo tròn / vòm + overflow-hidden) chứa ảnh và lớp sáng */
  innerClassName?: string
  tiltStrength?: number
  glare?: number
  shine?: number
}) {
  const rootRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const x = { p: 0, v: 0, t: 0 }
    const y = { p: 0, v: 0, t: 0 }
    const light = { p: 0, t: 0 }
    const pointer = { x: 50, y: 50 }
    let raf = 0
    let last = 0
    let touchId: number | null = null

    const write = () => {
      const angle = reduced ? 0 : tiltStrength
      const s = root.style
      s.setProperty('--rf-rx', `${(-y.p * angle).toFixed(3)}deg`)
      s.setProperty('--rf-ry', `${(x.p * angle).toFixed(3)}deg`)
      s.setProperty('--rf-x', `${pointer.x.toFixed(1)}%`)
      s.setProperty('--rf-y', `${pointer.y.toFixed(1)}%`)
      s.setProperty('--rf-light', light.p.toFixed(3))
      s.setProperty('--rf-sheen', `${(50 - x.p * 40 - y.p * 15).toFixed(1)}%`)
    }

    const frame = (now: number) => {
      raf = 0
      const dt = Math.min(0.05, (now - last) / 1000 || 0)
      last = now
      // Lò xo giống bản gốc: chia bước 1/120s cho ổn định
      const steps = Math.max(1, Math.ceil(dt / (1 / 120)))
      const h = dt / steps
      for (let i = 0; i < steps; i++) {
        for (const a of [x, y]) {
          a.v += (120 * (a.t - a.p) - 16 * a.v) * h
          a.p += a.v * h
        }
      }
      const tau = light.t > light.p ? 0.18 : 0.45
      light.p += (light.t - light.p) * (1 - Math.exp(-dt / tau))
      const moving =
        Math.abs(x.t - x.p) > 0.0005 || Math.abs(y.t - y.p) > 0.0005 || Math.abs(x.v) > 0.0005 || Math.abs(y.v) > 0.0005 || Math.abs(light.t - light.p) > 0.002
      if (!moving) {
        x.p = x.t
        y.p = y.t
        x.v = y.v = 0
        light.p = light.t
      }
      write()
      if (moving) raf = requestAnimationFrame(frame)
    }

    const wake = () => {
      if (raf) return
      last = performance.now()
      raf = requestAnimationFrame(frame)
    }

    const aimAt = (e: PointerEvent) => {
      const r = root.getBoundingClientRect()
      if (!r.width || !r.height) return
      const nx = ((e.clientX - r.left) / r.width) * 2 - 1
      const ny = ((e.clientY - r.top) / r.height) * 2 - 1
      x.t = clamp(nx, -1, 1)
      y.t = clamp(ny, -1, 1)
      pointer.x = clamp((nx + 1) * 50, 0, 100)
      pointer.y = clamp((ny + 1) * 50, 0, 100)
      light.t = 1
      wake()
    }
    const release = () => {
      x.t = y.t = 0
      light.t = 0
      wake()
    }

    const onEnter = (e: PointerEvent) => e.pointerType === 'mouse' && aimAt(e)
    const onMove = (e: PointerEvent) => (e.pointerType === 'mouse' || e.pointerId === touchId) && aimAt(e)
    const onLeave = (e: PointerEvent) => e.pointerType === 'mouse' && release()
    const onDown = (e: PointerEvent) => {
      if (e.pointerType === 'mouse') return
      touchId = e.pointerId
      aimAt(e)
    }
    const onUp = (e: PointerEvent) => {
      if (e.pointerId !== touchId) return
      touchId = null
      release()
    }

    root.addEventListener('pointerenter', onEnter)
    root.addEventListener('pointermove', onMove)
    root.addEventListener('pointerleave', onLeave)
    root.addEventListener('pointerdown', onDown)
    root.addEventListener('pointerup', onUp)
    root.addEventListener('pointercancel', onUp)
    write()
    return () => {
      cancelAnimationFrame(raf)
      root.removeEventListener('pointerenter', onEnter)
      root.removeEventListener('pointermove', onMove)
      root.removeEventListener('pointerleave', onLeave)
      root.removeEventListener('pointerdown', onDown)
      root.removeEventListener('pointerup', onUp)
      root.removeEventListener('pointercancel', onUp)
    }
  }, [tiltStrength])

  return (
    <div ref={rootRef} className="touch-pan-y [perspective:900px]">
      <div
        className={frameClassName}
        style={{ transform: 'rotateX(var(--rf-rx, 0deg)) rotateY(var(--rf-ry, 0deg))', willChange: 'transform' }}
      >
        <div className={`relative isolate ${innerClassName}`}>
          {children}
          {/* Vệt lóa theo con trỏ (glare) */}
          <span
            aria-hidden
            className="pointer-events-none absolute inset-0 z-[1] mix-blend-screen"
            style={{
              background: `radial-gradient(circle at var(--rf-x, 50%) var(--rf-y, 50%), rgba(255,255,255,${(0.75 * glare).toFixed(2)}) 0%, rgba(255,255,255,${(0.2 * glare).toFixed(2)}) 28%, transparent 55%)`,
              opacity: 'var(--rf-light, 0)',
            }}
          />
          {/* Dải phản chiếu chéo (shine) – trượt theo góc nghiêng */}
          <span
            aria-hidden
            className="pointer-events-none absolute inset-0 z-[1] mix-blend-soft-light"
            style={{
              background: `linear-gradient(115deg, transparent 38%, rgba(255,255,255,${(0.55 * shine).toFixed(2)}) 50%, transparent 62%)`,
              backgroundSize: '260% 100%',
              backgroundPosition: 'var(--rf-sheen, 50%) 0',
              opacity: 'var(--rf-light, 0)',
            }}
          />
        </div>
      </div>
    </div>
  )
}
