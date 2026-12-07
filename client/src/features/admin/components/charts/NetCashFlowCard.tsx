import ChartCard from './ChartCard'

export type CashFlowPoint = { month: string; inflow: number; outflow: number } // in $k, outflow is positive

type Props = {
  data?: CashFlowPoint[]
  tag?: string
}

const DEFAULT_DATA: CashFlowPoint[] = [
  { month: 'Jul', inflow: 86, outflow: 33.6 },
  { month: 'Aug', inflow: 90, outflow: 29.8 },
  { month: 'Sep', inflow: 80, outflow: 41.4 },
  { month: 'Oct', inflow: 110, outflow: 29.9 },
  { month: 'Nov', inflow: 115, outflow: 27.5 },
  { month: 'Dec', inflow: 120, outflow: 26 },
]

const W = 400
const H = 230
const LEFT = 52
const TOP = 12
const BOTTOM = 28
const MAX = 120 // +$120k
const MIN = -80 // -$80k

export default function NetCashFlowCard({ data = DEFAULT_DATA, tag }: Props) {
  const plotH = H - TOP - BOTTOM
  const y = (v: number) => TOP + ((MAX - v) / (MAX - MIN)) * plotH
  const step = (W - LEFT) / data.length
  const barW = 30

  const nets = data.map((d) => d.inflow - d.outflow)
  const total = nets.reduce((a, b) => a + b, 0)
  const last = nets[nets.length - 1]

  return (
    <ChartCard
      title="Net cash flow"
      value={`+$${total.toFixed(1)}k`}
      badge={`${data.length}M Net`}
      tag={tag ?? `${data[data.length - 1].month} · +$${Math.round(last)}k`}
    >
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="h-auto w-full"
        role="img"
        aria-label="Monthly inflow and outflow"
      >
        {[MAX, 0, MIN].map((t) => (
          <text key={t} x={0} y={y(t) + 4} className="fill-stone-400" fontSize="12">
            {t > 0 ? `+$${t}k` : t < 0 ? `-$${Math.abs(t)}k` : '$0'}
          </text>
        ))}
        <line x1={LEFT} x2={W} y1={y(0)} y2={y(0)} stroke="#d6d3d1" />

        {data.map((d, i) => {
          const cx = LEFT + step * i + step / 2
          return (
            <g key={d.month}>
              <rect
                x={cx - barW / 2}
                y={y(d.inflow)}
                width={barW}
                height={y(0) - y(d.inflow)}
                rx={5}
                fill="#15803d"
              />
              <rect
                x={cx - barW / 2}
                y={y(0) + 1}
                width={barW}
                height={y(-d.outflow) - y(0)}
                rx={5}
                fill="#f06f2c"
              />
              <text x={cx} y={H - 6} textAnchor="middle" className="fill-stone-400" fontSize="12">
                {d.month}
              </text>
            </g>
          )
        })}
      </svg>
    </ChartCard>
  )
}
