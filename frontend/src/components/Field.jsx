function Field({ field, value, onChange, lookups = {}, form = {} }) {
  if (field.hidden) return null

  const id = field.name || field.label
  const getPath = (item, path) =>
    path.split('.').reduce((current, part) => (current == null ? current : current[part]), item)

  const getOptionLabel = (item) => {
    const base = item[field.option] || item.name
    if (!field.context) return base

    const parts = field.context
      .map((path) => getPath(item, path))
      .filter(Boolean)

    return parts.length ? `${base} (${parts.join(' / ')})` : base
  }

  const options = (lookups[field.source] || []).filter((item) => {
    if (!field.dependsOn) return true

    return field.dependsOn.every(({ field: parentField, itemKey }) => {
      const parentValue = form[parentField]
      return !parentValue || String(item[itemKey]) === String(parentValue)
    })
  })

  if (field.type === 'textarea') {
    return (
      <label className="field full">
        <span>{field.label}</span>
        <textarea id={id} value={value || ''} required={field.required} onChange={(event) => onChange(event.target.value)} />
      </label>
    )
  }

  if (field.type === 'select') {
    return (
      <label className="field">
        <span>{field.label}</span>
        <select id={id} value={value || ''} required={field.required} onChange={(event) => onChange(event.target.value || null)}>
          <option value="">Select</option>
          {options.map((item) => (
            <option key={item.id} value={item.id}>{getOptionLabel(item)}</option>
          ))}
        </select>
      </label>
    )
  }

  if (field.type === 'selectStatic') {
    return (
      <label className="field">
        <span>{field.label}</span>
        <select id={id} value={value || ''} required={field.required} onChange={(event) => onChange(event.target.value)}>
          {field.options.map((option) => <option key={option} value={option}>{option || 'All'}</option>)}
        </select>
      </label>
    )
  }

  return (
    <label className="field">
      <span>{field.label}</span>
      <input
        id={id}
        type={field.type || 'text'}
        min={field.type === 'number' ? '0' : undefined}
        step={field.type === 'number' ? '0.01' : undefined}
        value={value || ''}
        required={field.required}
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  )
}

export default Field
