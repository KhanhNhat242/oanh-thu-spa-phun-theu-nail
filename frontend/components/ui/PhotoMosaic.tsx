import Image from 'next/image'

/** Một ô ghép: [cột bắt đầu, số cột, hàng bắt đầu, số hàng] trên lưới 10×10 */
export type MosaicTile = [number, number, number, number]

/**
 * Một ảnh thật được "cắt" thành nhiều ô: ảnh phủ toàn khung (absolute theo khung),
 * mỗi ô lưới chỉ lộ phần của mình nhờ clip-path → các mảnh luôn khớp nhau ở mọi kích thước.
 *
 * Hover một ô: ô "nở" ra 6px (mở rộng clip-path, vẫn nằm trong khe 12px) + ảnh phóng 1.08 quanh TÂM Ô;
 * các ô khác mờ nhẹ (blur + giảm độ đậm) – chỉ khi chuột nằm trên một ô (group-has), không khi ở khe hở.
 * LƯU Ý: không đặt transform/filter lên ô (sẽ biến ô thành khối chứa ảnh → mảnh lệch); hiệu ứng đặt trên <img>.
 * Không có hiệu ứng xuất hiện khi cuộn (CLAUDE.md: chỉ Hero có khoảnh khắc vào trang).
 */
export default function PhotoMosaic({
  src,
  alt,
  tiles,
  sizes,
  imgClassName = 'object-cover',
  imgWidth = 100,
}: {
  src: string
  alt: string
  tiles: MosaicTile[]
  sizes: string
  /** object-position theo breakpoint để vùng chủ thể rơi vào các ô lớn */
  imgClassName?: string
  /**
   * Độ rộng ảnh so với khung (%), neo mép trái. > 100 khi ảnh dọc có chủ thể lệch trái:
   * phóng rộng ảnh để đẩy chủ thể sang phải, vào cụm ô lớn ở giữa (object-position ngang không làm được vì ảnh đã vừa khít bề ngang).
   */
  imgWidth?: number
}) {
  const k = imgWidth / 100
  return (
    <div
      className="group/mosaic relative grid h-full w-full grid-cols-10 grid-rows-10 gap-2 sm:gap-2.5 lg:gap-3"
      role="img"
      aria-label={alt}
    >
      {tiles.map(([c, cs, r, rs], i) => (
        <div
          key={i}
          className="mosaic-tile group/tile bg-blush transition-[clip-path] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] [clip-path:inset(0_round_14px)] hover:[clip-path:inset(-6px_round_18px)] motion-reduce:transition-none lg:[clip-path:inset(0_round_18px)] lg:hover:[clip-path:inset(-6px_round_22px)]"
          style={{ gridColumn: `${c} / span ${cs}`, gridRow: `${r} / span ${rs}` }}
        >
          {/* Khung ảnh absolute theo cả mosaic (ô không có position) – Next cấm đổi width của ảnh fill nên đổi width ở khung */}
          <span className="absolute inset-y-0 left-0" style={{ width: `${imgWidth}%` }}>
            {/*
              Ghi alt cho từng ô (thay vì alt="") để công cụ kiểm SEO / truy cập không báo "ảnh thiếu alt".
              Trình đọc màn hình vẫn chỉ đọc 1 lần: con của role="img" bị coi là trình bày, chỉ aria-label ở khung được đọc.
            */}
            <Image
              src={src}
              alt={alt}
              fill
              sizes={sizes}
              // Gốc phóng = tâm ô (theo lưới 10×10, quy đổi theo độ rộng ảnh) để ô đang hover zoom tại chỗ
              style={{
                transformOrigin: `${(((c - 1 + cs / 2) * 10) / k).toFixed(1)}% ${((r - 1 + rs / 2) * 10).toFixed(1)}%`,
              }}
              className={`${imgClassName} transition-[scale,filter,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-has-[.mosaic-tile:hover]/mosaic:opacity-60 group-has-[.mosaic-tile:hover]/mosaic:blur-[2px] group-hover/tile:!scale-[1.08] group-hover/tile:!opacity-100 group-hover/tile:!blur-none motion-reduce:transition-none`}
            />
          </span>
        </div>
      ))}
    </div>
  )
}
