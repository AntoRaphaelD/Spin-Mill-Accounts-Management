export const today = new Date().toISOString().slice(0, 10)

export const money = (value) =>
  Number(value || 0).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })

export const titleize = (value = '') => value.replaceAll('_', ' ')
