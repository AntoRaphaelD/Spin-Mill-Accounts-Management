import { useEffect, useMemo, useState } from 'react'
import toast from 'react-hot-toast'
import { FaFilter, FaPrint, FaSearch } from 'react-icons/fa'
import { endpoints, listRecords } from '../api'
import DataTable from '../components/DataTable'
import Field from '../components/Field'
import PanelTitle from '../components/PanelTitle'
import { voucherTypes } from '../config/screenConfig'
import { money, today } from '../utils/format'

const reportColumns = ['voucher_no', 'voucher_date', 'voucher_type', 'bill_no', 'total_amount', 'status']

function ReportsScreen({ reportType, title, lookups }) {
  const [type, setType] = useState('')
  const [ledgerId, setLedgerId] = useState('')
  const [fromDate, setFromDate] = useState(today)
  const [toDate, setToDate] = useState(today)
  const [rows, setRows] = useState([])

  const load = async () => {
    const params = reportType === 'all' ? {} : { type, fromDate, toDate }
    const data = await listRecords(endpoints.vouchers, params)
    setRows(filterByLedger(data, ledgerId))
  }

  useEffect(() => {
    load().catch(() => toast.error(`${title} load failed`))
  }, [reportType])

  const totals = useMemo(() => rows.reduce((sum, row) => sum + Number(row.total_amount || 0), 0), [rows])

  const monthValue = fromDate.slice(0, 7)
  const onMonthChange = (value) => {
    const first = `${value}-01`
    const last = new Date(Number(value.slice(0, 4)), Number(value.slice(5, 7)), 0).toISOString().slice(0, 10)
    setFromDate(first)
    setToDate(last)
  }

  return (
    <section className="panel">
      <div className="report-filter">
        <PanelTitle title="Date Filter and Search" icon={FaFilter} />
        {reportType === 'month' ? (
          <Field field={{ label: 'Month', type: 'month' }} value={monthValue} onChange={onMonthChange} />
        ) : (
          <>
            <Field field={{ label: 'From Date', type: 'date' }} value={fromDate} onChange={setFromDate} />
            <Field field={{ label: 'To Date', type: 'date' }} value={toDate} onChange={setToDate} />
          </>
        )}
        <Field field={{ label: 'Voucher Type', type: 'selectStatic', options: ['', ...voucherTypes.map(([id]) => id)] }} value={type} onChange={setType} />
        <Field field={{ label: 'Ledger', type: 'select', source: 'ledgers', option: 'ledger_name', context: ['subGroup.name'] }} value={ledgerId} lookups={lookups} onChange={setLedgerId} />
        <button type="button" onClick={load}><FaSearch /> Search</button>
      </div>

      <div className="report-summary">
        <span>Total Records: <strong>{rows.length}</strong></span>
        <span>Total Amount: <strong>{money(totals)}</strong></span>
        <button type="button" className="ghost" onClick={() => window.print()}><FaPrint /> Print</button>
      </div>

      <div className="print-sheet">
        <h2>KAYAAR EXPORTS PRIVATE LIMITED</h2>
        <p>{title} from {fromDate} to {toDate}</p>
        {reportType === 'trial' || reportType === 'profitLoss' || reportType === 'balanceSheet' ? (
          <StatementTable rows={rows} />
        ) : (
          <DataTable rows={rows} columns={reportColumns} />
        )}
      </div>
    </section>
  )
}

function filterByLedger(rows, ledgerId) {
  if (!ledgerId) return rows
  return rows.filter((row) => (row.items || []).some((item) => String(item.ledger_id) === String(ledgerId)))
}

function StatementTable({ rows }) {
  const lines = rows.flatMap((voucher) =>
    (voucher.items || []).map((item) => ({
      id: `${voucher.id}-${item.id}`,
      voucher_no: voucher.voucher_no,
      voucher_date: voucher.voucher_date,
      ledger: item.ledger?.ledger_name || item.ledger_id,
      debit: item.debit,
      credit: item.credit,
    }))
  )

  return <DataTable rows={lines} columns={['voucher_no', 'voucher_date', 'ledger', 'debit', 'credit']} />
}

export default ReportsScreen
