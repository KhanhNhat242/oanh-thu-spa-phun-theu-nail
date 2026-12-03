import { readUpload } from '@/lib/cms/uploads'

/** Phục vụ ảnh admin tải lên (content/uploads). Tên file do server sinh (uuid) nên cache vĩnh viễn được */
export async function GET(_req: Request, ctx: RouteContext<'/media/[file]'>) {
  const { file } = await ctx.params
  const data = await readUpload(file)
  if (!data) return new Response('Không tìm thấy ảnh', { status: 404 })
  return new Response(new Uint8Array(data), {
    headers: {
      'Content-Type': 'image/webp',
      'Cache-Control': 'public, max-age=31536000, immutable',
      'X-Content-Type-Options': 'nosniff',
    },
  })
}
