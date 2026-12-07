import NetCashFlowCard from './charts/NetCashFlowCard'
import PortfolioAllocationCard from './charts/PortfolioAllocationCard'
import ReserveTargetCard from './charts/ReserveTargetCard'
import '@/styles/font.css'

export default function FinanceOverview() {
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
      <NetCashFlowCard />
      <PortfolioAllocationCard />
      <ReserveTargetCard />
    </div>
  )
}
