import ReportsScreen from './ReportsScreen'

function LedgerReportScreen({ lookups }) {
  return <ReportsScreen lookups={lookups} reportType="ledger" title="Ledger Report" />
}

export default LedgerReportScreen
