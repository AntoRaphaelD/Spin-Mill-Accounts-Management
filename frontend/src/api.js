import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  headers: { 'Content-Type': 'application/json' },
})

export const endpoints = {
  dashboard: '/dashboard',
  mainGroups: '/bs-main-groups',
  ledgerGroups: '/ledger-groups',
  subGroups: '/sub-groups',
  ledgers: '/ledgers',
  vouchers: '/vouchers',
  billWise: '/bill-wise-details',
  tds: '/tds-masters',
  stTypes: '/st-type-masters',
  profitLossSettings: '/profit-loss-settings',
  reverseCharge: '/reverse-charge-masters',
  salesTaxForms: '/sales-tax-forms',
  closingStock: '/closing-stock',
}

export const listRecords = async (endpoint, params = {}) => {
  const { data } = await api.get(endpoint, { params })
  return data
}

export const saveRecord = async (endpoint, payload, id) => {
  const { data } = id
    ? await api.put(`${endpoint}/${id}`, payload)
    : await api.post(endpoint, payload)
  return data
}

export const deleteRecord = async (endpoint, id) => {
  await api.delete(`${endpoint}/${id}`)
}

export default api
