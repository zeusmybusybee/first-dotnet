import type { ReactNode } from 'react'

type Props = {
  title: string
  value: string
  badge?: string // green pill next to the value
  tag?: string // beige pill, top right
  children: ReactNode
  footer?: ReactNode
}

export default function ChartCard({ title, value, badge, tag, children, footer }: Props) {
  return (
    <section className="flex h-full flex-col rounded-3xl border border-stone-200 bg-white p-6">
      <header className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-[15px] font-medium tracking-wide text-stone-700 uppercase">
            {title}
          </h3>
          <div className="mt-1 flex flex-wrap items-center gap-3">
            <span className="font-display text-[40px] leading-none font-semibold text-stone-900">
              {value}
            </span>
            {badge && (
              <span className="rounded-full bg-emerald-100 px-3 py-1 text-sm font-medium text-emerald-700">
                {badge}
              </span>
            )}
          </div>
        </div>
        {tag && (
          <span className="shrink-0 rounded-full border border-stone-200 bg-[#f7f4ef] px-3 py-1 text-sm text-stone-600">
            {tag}
          </span>
        )}
      </header>

      <div className="mt-6 flex-1">{children}</div>

      {footer && (
        <footer className="mt-5 flex items-center justify-between border-t border-stone-200 pt-4 text-[15px] text-stone-500">
          {footer}
        </footer>
      )}
    </section>
  )
}
