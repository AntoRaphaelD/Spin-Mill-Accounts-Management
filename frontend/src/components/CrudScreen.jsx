import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { FaBook, FaPlus, FaRegSave, FaSearch, FaTimes, FaUndo } from 'react-icons/fa'
import { deleteRecord, listRecords, saveRecord } from '../api'
import DataTable from './DataTable'
import Field from './Field'
import PanelTitle from './PanelTitle'

function CrudScreen({ config, lookups, onSaved }) {
  const [rows, setRows] = useState([])
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(config.defaultValues || {})
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [search, setSearch] = useState('')

  const load = async () => {
    const params = { ...(config.filterParams || {}) }
    if (search) params.search = search
    const data = await listRecords(config.endpoint, params)
    setRows(data)
  }

  useEffect(() => {
    setForm(config.defaultValues || {})
    load().catch(() => toast.error(`Could not load ${config.label}`))
  }, [config.endpoint, config.id])

  const reset = () => {
    setEditing(null)
    setForm(config.defaultValues || {})
    setIsModalOpen(false)
  }

  const openNew = () => {
    setEditing(null)
    setForm(config.defaultValues || {})
    setIsModalOpen(true)
  }

  const openEdit = (row) => {
    setEditing(row)
    const nextForm = { ...(config.defaultValues || {}), ...row }

    config.fields.forEach((field) => {
      if (!field.dependsOn || !nextForm[field.name]) return
      const selected = (lookups[field.source] || []).find((item) => String(item.id) === String(nextForm[field.name]))
      field.dependsOn.forEach((dependency) => {
        if (selected?.[dependency.itemKey] && !nextForm[dependency.field]) {
          nextForm[dependency.field] = selected[dependency.itemKey]
        }
      })
    })

    setForm(nextForm)
    setIsModalOpen(true)
  }

  const withDerivedFields = (values) => {
    const payload = { ...(config.defaultValues || {}), ...values }

    config.fields.forEach((field) => {
      if (field.transient) delete payload[field.name]
      if (!field.deriveFrom) return
      const { source, valueField, displayField, localField } = field.deriveFrom
      const selected = (lookups[source] || []).find((item) => String(item[valueField]) === String(payload[localField]))
      payload[field.name] = selected?.[displayField] || payload[field.name] || ''
    })

    return payload
  }

  const submit = async (event) => {
    event.preventDefault()
    try {
      await saveRecord(config.endpoint, withDerivedFields(form), editing?.id)
      toast.success(`${config.label} saved`)
      reset()
      await load()
      onSaved?.()
    } catch (error) {
      toast.error(error.response?.data?.message || 'Save failed')
    }
  }

  const updateField = (field, value) => {
    const nextForm = { ...form, [field.name]: value }
    config.fields.forEach((candidate) => {
      if (candidate.dependsOn?.some((dependency) => dependency.field === field.name)) {
        nextForm[candidate.name] = ''
      }
    })
    setForm(nextForm)
  }

  const remove = async (id) => {
    await deleteRecord(config.endpoint, id)
    toast.success('Record deleted')
    await load()
  }

  return (
    <>
      <div className="panel">
        <div className="table-toolbar">
          <PanelTitle title={`${config.label} List`} icon={FaBook} />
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
          rows={rows}
          columns={config.columns}
          onEdit={openEdit}
          onDelete={remove}
        />
      </div>

      {isModalOpen && (
        <div className="modal-backdrop" role="presentation">
          <div className="modal-panel" role="dialog" aria-modal="true" aria-labelledby={`${config.id}-title`}>
            <div className="modal-head">
              <PanelTitle title={editing ? `Modify ${config.label}` : `Add ${config.label}`} icon={FaPlus} />
              <button type="button" className="icon-only ghost" onClick={reset} aria-label="Close"><FaTimes /></button>
            </div>
            <form className={config.wide ? 'form-grid wide' : 'form-grid'} onSubmit={submit}>
              {config.fields.map((field) => (
                <Field
                  key={field.name}
                  field={field}
                  value={form[field.name] ?? ''}
                  lookups={lookups}
                  form={form}
                  onChange={(value) => updateField(field, value)}
                />
              ))}
              <div className="form-actions">
                <button type="submit"><FaRegSave /> Save</button>
                <button type="button" className="ghost" onClick={() => setForm(config.defaultValues || {})}><FaUndo /> Clear</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  )
}

export default CrudScreen
