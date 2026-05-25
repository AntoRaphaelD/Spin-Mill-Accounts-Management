import ReportsScreen from './ReportsScreen'

function BalanceSheetScreen({ lookups }) {
  return <ReportsScreen lookups={lookups} reportType="balanceSheet" title="Balance Sheet" />
}

export default BalanceSheetScreen
