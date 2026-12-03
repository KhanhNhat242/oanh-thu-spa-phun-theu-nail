import BookButton from '@/components/ui/BookButton'
import { ArrowUpRightIcon } from '@/components/ui/icons'
import type { ReactNode } from 'react'
import type { ServiceId } from '@/lib/cms/types'

/** Nút đặt lịch dạng "viên thuốc + vòng mũi tên" – một nút duy nhất, xoay mũi tên khi hover */
export default function ArrowBookButton({ label, serviceId }: { label: ReactNode; serviceId?: ServiceId }) {
  return (
    <BookButton serviceId={serviceId} className="group inline-flex items-center gap-1.5 rounded-full focus-visible:outline-offset-4 active:scale-[0.97] active:duration-100">
      <span className="inline-flex min-h-12 items-center rounded-full bg-rose px-7 text-base font-semibold whitespace-nowrap text-white transition-colors duration-200 group-hover:bg-rose-deep">
        {label}
      </span>
      <span className="grid h-12 w-12 place-items-center rounded-full bg-ink text-white transition-[background-color,rotate] duration-300 ease-out group-hover:rotate-45 group-hover:bg-rose-deep">
        <ArrowUpRightIcon className="h-5 w-5" />
      </span>
    </BookButton>
  )
}
