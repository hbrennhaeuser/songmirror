/** One labelled number. `hint` explains it on hover. */
export function Figure({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="flex min-w-0 flex-col gap-0.5" title={hint}>
      <span className="text-xs font-semibold text-text-3">{label}</span>
      <span className="truncate font-mono text-lg font-semibold tabular-nums text-text">{value}</span>
    </div>
  )
}

export function FigureGrid({ heading, children }: { heading: string; children: React.ReactNode }) {
  return (
    <section aria-label={heading} className="flex flex-col gap-3">
      <h3 className="text-[12.5px] font-semibold uppercase tracking-wide text-text-3">{heading}</h3>
      <div className="grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-3 lg:grid-cols-5">{children}</div>
    </section>
  )
}
