import ReportsScreen from './ReportsScreen'

function ProfitLossScreen({ lookups }) {
  return <ReportsScreen lookups={lookups} reportType="profitLoss" title="Profit & Loss" />
}

export default ProfitLossScreen
