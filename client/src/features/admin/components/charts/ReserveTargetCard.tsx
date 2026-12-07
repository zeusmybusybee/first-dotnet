import ChartCard from './ChartCard'

type Props = {
  current?: number // in $k
  goal?: number // in $k
  projected?: string
  monthlyPace?: string
  status?: string
}

export default function ReserveTargetCard({
  current = 410,
  goal = 500,
  projected = 'Mar 2027',
  monthlyPace = '+$22.5k',
  status = 'On Track',
}: Props) {
  const pct = Math.min(100, Math.round((current / goal) * 100))
  const remaining = Math.max(0, goal - current)

  return (
    <ChartCard
      title="Reserve target"
      value={`$${current}k`}
      badge={status}
      tag={`Goal $${goal}k`}
      footer={
        <>
          <span>
            Projected: <b className="font-medium text-stone-900">{projected}</b>
          </span>
          <span>
            Monthly pace: <b className="font-medium text-stone-900">{monthlyPace}</b>
          </span>
        </>
      }
    >
      <div className="relative mx-auto w-full max-w-[280px]">
        <svg
          viewBox="0 0 300 165"
          className="w-full"
          role="img"
          aria-label={`${pct}% of reserve target`}
        >
          <path
            d="M 40 150 A 110 110 0 0 1 260 150"
            pathLength={100}
            fill="none"
            stroke="#e7e5e4"
            strokeWidth={22}
            strokeLinecap="round"
          />
          <path
            d="M 40 150 A 110 110 0 0 1 260 150"
            pathLength={100}
            fill="none"
            stroke="#15803d"
            strokeWidth={22}
            strokeLinecap="round"
            strokeDasharray={`${pct} 100`}
          />
        </svg>
        <div className="absolute inset-x-0 bottom-2 text-center">
          <div className="font-display text-5xl leading-none font-semibold text-stone-900">
            {pct}%
          </div>
          <div className="mt-1 text-[15px] text-stone-500">${remaining}k remaining</div>
        </div>
      </div>
    </ChartCard>
  )
}
