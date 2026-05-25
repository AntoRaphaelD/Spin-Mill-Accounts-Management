import { useMemo, useState } from 'react'
import { FaChevronLeft, FaChevronRight, FaEdit, FaSearch, FaTrashAlt } from 'react-icons/fa'
import { money, titleize } from '../utils/format'

const isMoneyColumn = (column) =>
  column.includes('amount') || column.includes('debit') || column.includes('credit') || column.includes('val')

const normalizeColumn = (column) =>
  typeof column === 'string' ? { key: column, label: titleize(column) } : column

const getValue = (row, key) =>
  key.split('.').reduce((value, part) => (value == null ? value : value[part]), row)

const formatValue = (row, column) => {
  const value = getValue(row, column.key)
  if (value === null || value === undefined || value === '') return '-'
  if (isMoneyColumn(column.key)) return money(value)
  if (typeof value === 'boolean') return value ? 'Yes' : 'No'
  return value
}

function DataTable({ rows, columns, onEdit, onDelete, enableSearch = true, pageSizeOptions = [10, 25, 50] }) {
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(pageSizeOptions[0])
  const normalizedColumns = useMemo(() => columns.map(normalizeColumn), [columns])

  const filteredRows = useMemo(() => {
    if (!query.trim()) return rows
    const needle = query.toLowerCase()
    return rows.filter((row) =>
      normalizedColumns.some((column) => String(formatValue(row, column)).toLowerCase().includes(needle))
    )
  }, [rows, normalizedColumns, query])

  const totalPages = Math.max(1, Math.ceil(filteredRows.length / pageSize))
  const currentPage = Math.min(page, totalPages)
  const start = (currentPage - 1) * pageSize
  const visibleRows = filteredRows.slice(start, start + pageSize)

  const changeQuery = (value) => {
    setQuery(value)
    setPage(1)
  }

  return (
    <div className="data-table">
      <div className="data-table-tools">
        {enableSearch && (
          <label className="table-search">
            <FaSearch />
            <input value={query} onChange={(event) => changeQuery(event.target.value)} placeholder="Search table" />
          </label>
        )}
        <label className="page-size">
          Rows
          <select value={pageSize} onChange={(event) => { setPageSize(Number(event.target.value)); setPage(1) }}>
            {pageSizeOptions.map((option) => <option key={option} value={option}>{option}</option>)}
          </select>
        </label>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              {normalizedColumns.map((column) => <th key={column.key}>{column.label}</th>)}
              {(onEdit || onDelete) && <th>Actions</th>}
            </tr>
          </thead>
          <tbody>
            {visibleRows.length === 0 && <tr><td className="empty-cell" colSpan={normalizedColumns.length + 1}>No records found</td></tr>}
            {visibleRows.map((row) => (
              <tr key={row.id}>
                {normalizedColumns.map((column) => (
                  <td key={column.key}>{formatValue(row, column)}</td>
                ))}
                {(onEdit || onDelete) && (
                  <td className="actions">
                    {onEdit && <button type="button" className="ghost compact" onClick={() => onEdit(row)}><FaEdit /> Edit</button>}
                    {onDelete && <button type="button" className="danger compact" onClick={() => onDelete(row.id)}><FaTrashAlt /> Delete</button>}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="pagination-bar">
        <span>
          Showing {filteredRows.length === 0 ? 0 : start + 1}-{Math.min(start + pageSize, filteredRows.length)} of {filteredRows.length}
        </span>
        <div className="pager">
          <button type="button" className="ghost icon-only" disabled={currentPage === 1} onClick={() => setPage((value) => Math.max(1, value - 1))}><FaChevronLeft /></button>
          <strong>{currentPage} / {totalPages}</strong>
          <button type="button" className="ghost icon-only" disabled={currentPage === totalPages} onClick={() => setPage((value) => Math.min(totalPages, value + 1))}><FaChevronRight /></button>
        </div>
      </div>
    </div>
  )
}

export default DataTable
