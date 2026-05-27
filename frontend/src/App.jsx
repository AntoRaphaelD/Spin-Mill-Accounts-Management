import { useEffect, useState } from 'react'
import toast, { Toaster } from 'react-hot-toast'
import { endpoints, listRecords } from './api'
import AppLayout from './components/AppLayout'
import AuthScreen from './components/AuthScreen'
import AllVouchersScreen from './screens/AllVouchersScreen'
import BalanceSheetScreen from './screens/BalanceSheetScreen'
import ClosingStockScreen from './screens/ClosingStockScreen'
import ContraEntryScreen from './screens/ContraEntryScreen'
import CreditNoteScreen from './screens/CreditNoteScreen'
import Dashboard from './screens/Dashboard'
import DayBookScreen from './screens/DayBookScreen'
import DebitNoteScreen from './screens/DebitNoteScreen'
import JournalVoucherScreen from './screens/JournalVoucherScreen'
import LedgerReportScreen from './screens/LedgerReportScreen'
import MastersScreen from './screens/MastersScreen'
import PaymentBankScreen from './screens/PaymentBankScreen'
import PaymentCashScreen from './screens/PaymentCashScreen'
import ProfitLossScreen from './screens/ProfitLossScreen'
import ProvisionsScreen from './screens/ProvisionsScreen'
import ReceiptBankScreen from './screens/ReceiptBankScreen'
import ReceiptCashScreen from './screens/ReceiptCashScreen'
import ReportsFromToDateScreen from './screens/ReportsFromToDateScreen'
import ReportsMonthScreen from './screens/ReportsMonthScreen'
import SalesTaxFormsScreen from './screens/SalesTaxFormsScreen'
import TrialBalanceScreen from './screens/TrialBalanceScreen'
import './index.css'

function App() {
  const [active, setActive] = useState('dashboard')
  const [user, setUser] = useState(() => localStorage.getItem('kr_accounts_session') || '')
  const [lookups, setLookups] = useState({ mainGroups: [], ledgerGroups: [], subGroups: [], ledgers: [] })
  const [reloadKey, setReloadKey] = useState(0)

  const refreshLookups = async () => {
    const [mainGroups, ledgerGroups, subGroups, ledgers] = await Promise.all([
      listRecords(endpoints.mainGroups),
      listRecords(endpoints.ledgerGroups),
      listRecords(endpoints.subGroups),
      listRecords(endpoints.ledgers),
    ])
    setLookups({ mainGroups, ledgerGroups, subGroups, ledgers })
  }

  useEffect(() => {
    if (!user) return
    refreshLookups().catch(() => toast.error('Could not load master data'))
  }, [reloadKey, user])

  const commonProps = { lookups }
  const refreshProps = { lookups, onSaved: () => setReloadKey((key) => key + 1) }

  const logout = () => {
    localStorage.removeItem('kr_accounts_session')
    setUser('')
  }

  if (!user) {
    return (
      <>
        <Toaster position="top-right" />
        <AuthScreen onAuth={setUser} />
      </>
    )
  }

  return (
    <AppLayout active={active} user={user} onLogout={logout} onNavigate={setActive} onRefresh={() => setReloadKey((key) => key + 1)}>
      <Toaster position="top-right" />
      {active === 'dashboard' && <Dashboard />}
      {active === 'paymentCash' && <PaymentCashScreen {...commonProps} />}
      {active === 'paymentBank' && <PaymentBankScreen {...commonProps} />}
      {active === 'receiptCash' && <ReceiptCashScreen {...commonProps} />}
      {active === 'receiptBank' && <ReceiptBankScreen {...commonProps} />}
      {active === 'journalVoucher' && <JournalVoucherScreen {...commonProps} />}
      {active === 'provisions' && <ProvisionsScreen {...commonProps} />}
      {active === 'contraEntry' && <ContraEntryScreen {...commonProps} />}
      {active === 'debitNote' && <DebitNoteScreen {...commonProps} />}
      {active === 'creditNote' && <CreditNoteScreen {...commonProps} />}
      {active === 'masters' && <MastersScreen {...refreshProps} />}
      {active === 'salesTaxForms' && <SalesTaxFormsScreen {...refreshProps} />}
      {active === 'closingStock' && <ClosingStockScreen {...refreshProps} />}
      {active === 'reportsDate' && <ReportsFromToDateScreen {...commonProps} />}
      {active === 'reportsMonth' && <ReportsMonthScreen {...commonProps} />}
      {active === 'dayBook' && <DayBookScreen {...commonProps} />}
      {active === 'ledgerReport' && <LedgerReportScreen {...commonProps} />}
      {active === 'trialBalance' && <TrialBalanceScreen {...commonProps} />}
      {active === 'profitLoss' && <ProfitLossScreen {...commonProps} />}
      {active === 'balanceSheet' && <BalanceSheetScreen {...commonProps} />}
      {active === 'allVouchers' && <AllVouchersScreen {...commonProps} />}
    </AppLayout>
  )
}

export default App
