import {
  FaBalanceScale,
  FaBook,
  FaBoxes,
  FaBuilding,
  FaCalendarAlt,
  FaClipboardList,
  FaExchangeAlt,
  FaFileInvoice,
  FaLayerGroup,
  FaMoneyBillWave,
  FaReceipt,
  FaUndo,
} from 'react-icons/fa'
import { endpoints } from '../api'

export const voucherTypes = [
  ['PAYMENT_CASH', 'Payment Cash'],
  ['PAYMENT_BANK', 'Payment Bank'],
  ['RECEIPT_CASH', 'Receipt Cash'],
  ['RECEIPT_BANK', 'Receipt Bank'],
  ['JV', 'Journal Voucher'],
  ['CONTRA', 'Contra Entry'],
  ['DEBIT_NOTE', 'Debit Note'],
  ['CREDIT_NOTE', 'Credit Note'],
]

export const navigation = [
  {
    title: 'Transactions',
    items: [
      { id: 'paymentCash', label: 'Payment Cash', icon: FaMoneyBillWave, voucherType: 'PAYMENT_CASH' },
      { id: 'paymentBank', label: 'Payment Bank', icon: FaMoneyBillWave, voucherType: 'PAYMENT_BANK' },
      { id: 'receiptCash', label: 'Receipt Cash', icon: FaReceipt, voucherType: 'RECEIPT_CASH' },
      { id: 'receiptBank', label: 'Receipt Bank', icon: FaReceipt, voucherType: 'RECEIPT_BANK' },
      { id: 'journalVoucher', label: 'Journal Voucher', icon: FaClipboardList, voucherType: 'JV' },
      { id: 'contraEntry', label: 'Contra Entry', icon: FaExchangeAlt, voucherType: 'CONTRA' },
      { id: 'debitNote', label: 'Debit Note', icon: FaFileInvoice, voucherType: 'DEBIT_NOTE' },
      { id: 'creditNote', label: 'Credit Note', icon: FaFileInvoice, voucherType: 'CREDIT_NOTE' },
    ],
  },
  {
    title: 'Masters',
    items: [
      { id: 'dashboard', label: 'Dashboard', icon: FaBalanceScale },
      { id: 'masters', label: 'Masters', icon: FaLayerGroup },
      { id: 'salesTaxForms', label: 'Sales Tax Forms', icon: FaFileInvoice },
      { id: 'closingStock', label: 'Closing Stock', icon: FaBoxes },
    ],
  },
  {
    title: 'Reports',
    items: [
      { id: 'reportsDate', label: 'Reports From To Date', icon: FaCalendarAlt, reportType: 'date' },
      { id: 'reportsMonth', label: 'Reports Month', icon: FaCalendarAlt, reportType: 'month' },
      { id: 'dayBook', label: 'Day Book', icon: FaBook, reportType: 'dayBook' },
      { id: 'ledgerReport', label: 'Ledger Report', icon: FaBook, reportType: 'ledger' },
      { id: 'trialBalance', label: 'Trial Balance', icon: FaBalanceScale, reportType: 'trial' },
      { id: 'profitLoss', label: 'Profit & Loss', icon: FaBuilding, reportType: 'profitLoss' },
      { id: 'balanceSheet', label: 'Balance Sheet', icon: FaBuilding, reportType: 'balanceSheet' },
      { id: 'allVouchers', label: 'All Vouchers', icon: FaUndo, reportType: 'all' },
    ],
  },
]

export const flatNavigation = navigation.flatMap((section) => section.items)

export const masterTabs = [
  {
    id: 'mainGroups',
    label: 'BS Main Group',
    endpoint: endpoints.mainGroups,
    fields: [
      { name: 'code', label: 'Code', type: 'number', required: true },
      { name: 'description', label: 'Description', required: true },
      { name: 'under_main_group_id', label: 'Under Main Group', type: 'select', source: 'mainGroups', option: 'description' },
    ],
    columns: ['code', 'description', { key: 'parentMainGroup.description', label: 'Under Main Group' }],
  },
  {
    id: 'ledgerGroups',
    label: 'Ledger Group',
    endpoint: endpoints.ledgerGroups,
    fields: [
      { name: 'code', label: 'Code', type: 'number', required: true },
      { name: 'group_name', label: 'Group Name', required: true },
      { name: 'acc_group_name', label: 'Account Group Name' },
      { name: 'sl_no', label: 'SL No', type: 'number' },
      { name: 'if_negative_group_id', label: 'If Negative Group', type: 'select', source: 'mainGroups', option: 'description' },
      { name: 'default_side', label: 'Default Side', type: 'selectStatic', options: ['Debit', 'Credit'] },
    ],
    columns: ['code', 'group_name', 'acc_group_name', { key: 'negativeMainGroup.description', label: 'If Negative' }, 'default_side'],
  },
  {
    id: 'subGroups',
    label: 'Sub Group',
    endpoint: endpoints.subGroups,
    fields: [
      { name: 'name', label: 'Sub Group Name', required: true },
      { name: 'group_id', label: 'Ledger Group', type: 'select', source: 'ledgerGroups', option: 'group_name', required: true },
      { name: 'main_group_id', label: 'Main Group', type: 'select', source: 'mainGroups', option: 'description', required: true },
      { name: 'ledger_type', label: 'Ledger Type', type: 'selectStatic', options: ['GENERAL LEDGER', 'SUB LEDGER'] },
    ],
    columns: ['name', { key: 'ledgerGroup.group_name', label: 'Ledger Group' }, { key: 'mainGroup.description', label: 'Main Group' }, 'ledger_type'],
  },
  {
    id: 'ledgers',
    label: 'Ledger Master',
    endpoint: endpoints.ledgers,
    wide: true,
    fields: [
      { name: 'ledger_code', label: 'Ledger Code', required: true },
      { name: 'ledger_name', label: 'Ledger Name', required: true },
      { name: 'group_id', label: 'Ledger Group', type: 'select', source: 'ledgerGroups', option: 'group_name', transient: true },
      { name: 'main_group_id', label: 'Main Group', type: 'select', source: 'mainGroups', option: 'description', transient: true },
      {
        name: 'sub_group_id',
        label: 'Sub Group',
        type: 'select',
        source: 'subGroups',
        option: 'name',
        context: ['ledgerGroup.group_name', 'mainGroup.description'],
        dependsOn: [
          { field: 'group_id', itemKey: 'group_id' },
          { field: 'main_group_id', itemKey: 'main_group_id' },
        ],
        required: true,
      },
      { name: 'place', label: 'Place' },
      { name: 'state', label: 'State' },
      { name: 'phone', label: 'Phone' },
      { name: 'email', label: 'Email', type: 'email' },
      { name: 'tin_no', label: 'TIN No' },
      { name: 'cst_no', label: 'CST No' },
      { name: 'pan_no', label: 'PAN No' },
      { name: 'gst_no', label: 'GST No' },
      { name: 'opening_debit', label: 'Opening Debit', type: 'number' },
      { name: 'opening_credit', label: 'Opening Credit', type: 'number' },
      { name: 'address', label: 'Address', type: 'textarea' },
    ],
    columns: ['ledger_code', 'ledger_name', { key: 'subGroup.name', label: 'Sub Group' }, 'place', 'gst_no', 'opening_debit', 'opening_credit'],
  },
  {
    id: 'billWise',
    label: 'Bill Wise Details',
    endpoint: endpoints.billWise,
    fields: [
      { name: 'ledger_id', label: 'Ledger', type: 'select', source: 'ledgers', option: 'ledger_name', context: ['subGroup.name'], required: true },
      { name: 'bill_no', label: 'Bill No', required: true },
      { name: 'bill_date', label: 'Bill Date', type: 'date', required: true },
      { name: 'debit', label: 'Debit', type: 'number' },
      { name: 'credit', label: 'Credit', type: 'number' },
      { name: 'remarks', label: 'Remarks' },
    ],
    columns: [{ key: 'ledger.ledger_name', label: 'Ledger' }, 'bill_no', 'bill_date', 'debit', 'credit', 'remarks'],
  },
  {
    id: 'tds',
    label: 'TDS Master',
    endpoint: endpoints.tds,
    fields: [
      { name: 'tds_name', label: 'TDS Name', required: true },
      { name: 'section_code', label: 'Section Code' },
      { name: 'tds_percentage', label: 'TDS %', type: 'number' },
      { name: 'sc_percentage', label: 'SC %', type: 'number' },
      { name: 'cess_percentage', label: 'Cess %', type: 'number' },
      { name: 'account_head_id', label: 'Account Head', type: 'select', source: 'ledgers', option: 'ledger_name', context: ['subGroup.name'], required: true },
    ],
    columns: ['tds_name', 'section_code', { key: 'accountHead.ledger_name', label: 'Account Head' }, 'tds_percentage', 'sc_percentage', 'cess_percentage'],
  },
  {
    id: 'reverseCharge',
    label: 'Reverse Charge Master',
    endpoint: endpoints.reverseCharge,
    fields: [
      { name: 'purchase_type', label: 'Purchase Type', required: true },
      { name: 'sgst_ledger_id', label: 'SGST Ledger', type: 'select', source: 'ledgers', option: 'ledger_name', context: ['subGroup.name'] },
      { name: 'cgst_ledger_id', label: 'CGST Ledger', type: 'select', source: 'ledgers', option: 'ledger_name', context: ['subGroup.name'] },
      { name: 'igst_ledger_id', label: 'IGST Ledger', type: 'select', source: 'ledgers', option: 'ledger_name', context: ['subGroup.name'] },
    ],
    columns: [
      'purchase_type',
      { key: 'sgstLedger.ledger_name', label: 'SGST Ledger' },
      { key: 'cgstLedger.ledger_name', label: 'CGST Ledger' },
      { key: 'igstLedger.ledger_name', label: 'IGST Ledger' },
    ],
  },
]

export const salesTaxTabs = [
  ['C', 'C Form'],
  ['F', 'F Form'],
  ['H', 'H Form'],
  ['E1', 'E1 Form'],
  ['C_PURCHASE', 'C Purchase Form'],
].map(([formType, label]) => ({
  id: formType,
  label,
  endpoint: endpoints.salesTaxForms,
  defaultValues: { form_type: formType },
  fields: [
    { name: 'form_type', label: 'Form Type', type: 'selectStatic', options: [formType], required: true },
    { name: 'ledger_id', label: 'Ledger', type: 'select', source: 'ledgers', option: 'ledger_name', context: ['subGroup.name'], required: true },
    { name: 'form_no', label: 'Form No', required: true },
    { name: 'amount', label: 'Amount', type: 'number' },
    { name: 'received_date', label: 'Received Date', type: 'date' },
    { name: 'from_date', label: 'From Date', type: 'date' },
    { name: 'to_date', label: 'To Date', type: 'date' },
  ],
  columns: ['form_type', { key: 'ledger.ledger_name', label: 'Ledger' }, 'form_no', 'amount', 'received_date', 'from_date', 'to_date'],
  filterParams: { search: formType },
}))

export const stockConfig = {
  id: 'closingStock',
  label: 'Closing Stock',
  endpoint: endpoints.closingStock,
  fields: [
    { name: 'ledger_id', label: 'Ledger', type: 'select', source: 'ledgers', option: 'ledger_name', context: ['subGroup.name'], required: true },
    { name: 'ledger_name', label: 'Ledger Name', deriveFrom: { source: 'ledgers', valueField: 'id', displayField: 'ledger_name', localField: 'ledger_id' }, hidden: true },
    { name: 'stock_date', label: 'Stock Date', type: 'date', required: true },
    { name: 'debit_val', label: 'Debit Value', type: 'number' },
    { name: 'credit_val', label: 'Credit Value', type: 'number' },
  ],
  columns: [{ key: 'ledger.ledger_name', label: 'Ledger' }, 'stock_date', 'debit_val', 'credit_val'],
}
