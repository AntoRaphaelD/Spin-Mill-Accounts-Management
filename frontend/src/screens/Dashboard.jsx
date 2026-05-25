import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { FaReceipt } from 'react-icons/fa'
import { endpoints, listRecords } from '../api'
import DataTable from '../components/DataTable'
import PanelTitle from '../components/PanelTitle'
import { money } from '../utils/format'

function Dashboard() {
  const [summary, setSummary] = useState(null)

  useEffect(() => {
    listRecords(endpoints.dashboard).then(setSummary).catch(() => toast.error('Dashboard unavailable'))
  }, [])

  const stats = [
    ['Vouchers', summary?.voucherCount || 0],
    ['Ledgers', summary?.ledgerCount || 0],
    ['Bill Entries', summary?.pendingBills || 0],
    ['Tax Forms', summary?.taxForms || 0],
    ['Stock Rows', summary?.stockRows || 0],
    ['Recent Total', money(summary?.voucherTotal || 0)],
  ]

  return (
    <section className="dashboard-grid">
      {stats.map(([label, value]) => (
        <div className="metric" key={label}>
          <span>{label}</span>
          <strong>{value}</strong>
        </div>
      ))}
      <div className="panel span-2">
        <PanelTitle title="Recent Vouchers" icon={FaReceipt} />
        <DataTable rows={summary?.recentVouchers || []} columns={['voucher_no', 'voucher_date', 'voucher_type', 'total_amount', 'status']} />
      </div>
    </section>
  )
}

export default Dashboard
