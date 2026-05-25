import { useEffect, useMemo, useState } from 'react'
import toast from 'react-hot-toast'
import { FaBook, FaPlus, FaPrint, FaReceipt, FaRegSave, FaSearch, FaTimes, FaTrash, FaUndo } from 'react-icons/fa'
import { endpoints, listRecords, saveRecord } from '../api'
import DataTable from '../components/DataTable'
import Field from '../components/Field'
import PanelTitle from '../components/PanelTitle'
import { today, money } from '../utils/format'

const blankLine = () => ({ ledger_id: '', line_narration: '', debit: '', credit: '', is_tax_line: false })

function VoucherScreen({ lookups, voucherType, title }) {
  const [vouchers, setVouchers] = useState([])
  const [editing, setEditing] = useState(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [search, setSearch] = useState('')
  const [form, setForm] = useState({
    voucher_type: voucherType,
    voucher_no: '',
    voucher_date: today,
    bill_no: '',
    bill_date: today,
    cheque_no: '',
    cheque_date: '',
    narration: '',
    tds: false,
    service_tax: false,
    sales_tax: false,
    items: [blankLine(), blankLine()],
  })

  const defaultForm = () => ({
    voucher_type: voucherType,
    voucher_no: '',
    voucher_date: today,
    bill_no: '',
    bill_date: today,
    cheque_no: '',
    cheque_date: '',
    narration: '',
    tds: false,
    service_tax: false,
    sales_tax: false,
    items: [blankLine(), blankLine()],
  })

  const load = () =>
    listRecords(endpoints.vouchers, { type: voucherType })
      .then((rows) => {
        const filtered = search
          ? rows.filter((row) => [row.voucher_no, row.bill_no, row.narration].join(' ').toLowerCase().includes(search.toLowerCase()))
          : rows
        setVouchers(filtered)
      })
      .catch(() => toast.error(`Could not load ${title}`))

  useEffect(() => {
    setForm(defaultForm())
    setEditing(null)
    setIsModalOpen(false)
    load()
  }, [voucherType])

  const totals = useMemo(
    () => form.items.reduce(
      (sum, item) => ({
        debit: sum.debit + Number(item.debit || 0),
        credit: sum.credit + Number(item.credit || 0),
      }),
      { debit: 0, credit: 0 }
    ),
    [form.items]
  )

  const setItem = (index, key, value) => {
    const items = [...form.items]
    items[index] = { ...items[index], [key]: value }
    setForm({ ...form, items })
  }

  const submit = async (event) => {
    event.preventDefault()
    try {
      await saveRecord(endpoints.vouchers, { ...form, voucher_type: voucherType }, editing?.id)
      toast.success(`${title} saved`)
      setEditing(null)
      setForm(defaultForm())
      setIsModalOpen(false)
      load()
    } catch (error) {
      toast.error(error.response?.data?.message || 'Voucher must be balanced')
    }
  }

  const openNew = () => {
    setEditing(null)
    setForm(defaultForm())
    setIsModalOpen(true)
  }

  const openEdit = (voucher) => {
    setEditing(voucher)
    setForm({
      voucher_type: voucher.voucher_type,
      voucher_no: voucher.voucher_no || '',
      voucher_date: voucher.voucher_date || today,
      bill_no: voucher.bill_no || '',
      bill_date: voucher.bill_date || today,
      cheque_no: voucher.cheque_no || '',
      cheque_date: voucher.cheque_date || '',
      narration: voucher.narration || '',
      tds: false,
      service_tax: false,
      sales_tax: false,
      items: (voucher.items || []).map((item) => ({
        ledger_id: item.ledger_id || '',
        line_narration: item.line_narration || '',
        debit: item.debit || '',
        credit: item.credit || '',
        is_tax_line: Boolean(item.is_tax_line),
      })),
    })
    setIsModalOpen(true)
  }

  return (
    <>
      <section className="panel">
        <div className="table-toolbar">
          <PanelTitle title={`${title} Register`} icon={FaBook} />
          <div className="toolbar-actions">
            <button type="button" onClick={openNew}><FaPlus /> New</button>
            <div className="search-box">
              <FaSearch />
              <input value={search} onChange={(event) => setSearch(event.target.value)} onKeyDown={(event) => event.key === 'Enter' && load()} placeholder="Search" />
              <button type="button" onClick={load}>Find</button>
            </div>
          </div>
        </div>
        <DataTable
          rows={vouchers}
          columns={['voucher_no', 'voucher_date', 'voucher_type', 'bill_no', 'total_amount', 'status']}
          onEdit={openEdit}
        />
      </section>

      {isModalOpen && (
        <div className="modal-backdrop" role="presentation">
          <div className="modal-panel voucher-modal" role="dialog" aria-modal="true" aria-labelledby={`${voucherType}-title`}>
            <div className="modal-head">
              <PanelTitle title={editing ? `Modify ${title}` : `Add ${title}`} icon={FaReceipt} />
              <button type="button" className="icon-only ghost" onClick={() => setIsModalOpen(false)} aria-label="Close"><FaTimes /></button>
            </div>

            <form className="voucher-form" onSubmit={submit}>
              <div className="voucher-head">
                <Field field={{ name: 'voucher_no', label: 'Voucher No', required: true }} value={form.voucher_no} onChange={(value) => setForm({ ...form, voucher_no: value })} />
                <Field field={{ name: 'voucher_date', label: 'Date', type: 'date', required: true }} value={form.voucher_date} onChange={(value) => setForm({ ...form, voucher_date: value })} />
                <Field field={{ name: 'bill_no', label: 'Bill No' }} value={form.bill_no} onChange={(value) => setForm({ ...form, bill_no: value })} />
                <Field field={{ name: 'bill_date', label: 'Bill Date', type: 'date' }} value={form.bill_date} onChange={(value) => setForm({ ...form, bill_date: value })} />
                <Field field={{ name: 'cheque_no', label: 'Cheque No' }} value={form.cheque_no} onChange={(value) => setForm({ ...form, cheque_no: value })} />
                <Field field={{ name: 'cheque_date', label: 'Cheque Date', type: 'date' }} value={form.cheque_date} onChange={(value) => setForm({ ...form, cheque_date: value })} />
              </div>

              <div className="toggles">
                {['tds', 'service_tax', 'sales_tax'].map((key) => (
                  <label key={key}>
                    <input type="checkbox" checked={form[key]} onChange={(event) => setForm({ ...form, [key]: event.target.checked })} />
                    {key.replace('_', ' ').toUpperCase()}
                  </label>
                ))}
              </div>

              <div className="line-table">
                <div className="line-row head"><span>Acc. Description</span><span>Narration</span><span>Debit</span><span>Credit</span><span></span></div>
                {form.items.map((item, index) => (
                  <div className="line-row" key={index}>
                    <select value={item.ledger_id} onChange={(event) => setItem(index, 'ledger_id', event.target.value)}>
                      <option value="">Select ledger</option>
                      {lookups.ledgers.map((ledger) => (
                        <option key={ledger.id} value={ledger.id}>
                          {ledger.subGroup?.name ? `${ledger.ledger_name} (${ledger.subGroup.name})` : ledger.ledger_name}
                        </option>
                      ))}
                    </select>
                    <input value={item.line_narration} onChange={(event) => setItem(index, 'line_narration', event.target.value)} />
                    <input type="number" min="0" step="0.01" value={item.debit} onChange={(event) => setItem(index, 'debit', event.target.value)} />
                    <input type="number" min="0" step="0.01" value={item.credit} onChange={(event) => setItem(index, 'credit', event.target.value)} />
                    <button type="button" className="icon-btn" onClick={() => setForm({ ...form, items: form.items.filter((_, itemIndex) => itemIndex !== index) })}><FaTrash /></button>
                  </div>
                ))}
              </div>
              <button type="button" className="ghost fit" onClick={() => setForm({ ...form, items: [...form.items, blankLine()] })}><FaPlus /> Add Line</button>
              <label className="field full"><span>Narration</span><textarea value={form.narration} onChange={(event) => setForm({ ...form, narration: event.target.value })} /></label>
              <div className="voucher-total">
                <span>Debit: <strong>{money(totals.debit)}</strong></span>
                <span>Credit: <strong>{money(totals.credit)}</strong></span>
                <span className={totals.debit === totals.credit && totals.debit > 0 ? 'balanced' : 'unbalanced'}>
                  {totals.debit === totals.credit && totals.debit > 0 ? 'Balanced' : `Difference ${money(Math.abs(totals.debit - totals.credit))}`}
                </span>
              </div>
              <div className="form-actions">
                <button type="submit"><FaRegSave /> Save</button>
                <button type="button" className="ghost" onClick={() => setForm(defaultForm())}><FaUndo /> Clear</button>
                <button type="button" className="ghost" onClick={() => window.print()}><FaPrint /> Report</button>
              </div>
            </form>
          </div>
        </div>
      )}

    </>
  )
}

export default VoucherScreen
