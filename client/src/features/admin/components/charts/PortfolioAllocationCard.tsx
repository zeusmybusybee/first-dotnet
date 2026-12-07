import ChartCard from './ChartCard'

type Props = {
  total?: string
  ytd?: string
  equities?: number
  treasury?: number
  privateAssets?: number
  cash?: number
}

export default function PortfolioAllocationCard({
  total = '$2.64M',
  ytd = '+11.8% YTD',
  equities = 48,
  treasury = 28,
  privateAssets = 14,
  cash = 10,
}: Props) {
  return (
    <ChartCard title="Portfolio allocation" value={total} badge={ytd} tag="4 Assets">
      <div className="grid h-[210px] grid-cols-[1.35fr_1fr] grid-rows-[1.3fr_1fr] gap-2 text-[15px]">
        <div className="row-span-2 flex flex-col justify-between rounded-xl bg-stone-900 p-4 text-white">
          <span className="font-medium">Equities</span>
          <span className="font-display text-3xl font-semibold">{equities}%</span>
        </div>

        <div className="col-start-2 flex flex-col justify-between rounded-xl bg-stone-200 p-4 text-stone-800">
          <span className="font-medium">Treasury</span>
          <span className="font-display text-3xl font-semibold">{treasury}%</span>
        </div>

        <div className="col-start-2 grid grid-cols-2 gap-2">
          <div className="flex flex-col justify-between rounded-xl bg-orange-200 p-3 text-orange-900">
            <span className="font-medium">Private</span>
            <span className="font-display text-xl font-semibold">{privateAssets}%</span>
          </div>
          <div className="flex flex-col justify-between rounded-xl bg-emerald-100 p-3 text-emerald-800">
            <span className="font-medium">Cash</span>
            <span className="font-display text-xl font-semibold">{cash}%</span>
          </div>
        </div>
      </div>
    </ChartCard>
  )
}