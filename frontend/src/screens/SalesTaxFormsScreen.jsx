import TabbedCrud from '../components/TabbedCrud'
import { salesTaxTabs } from '../config/screenConfig'

function SalesTaxFormsScreen({ lookups, onSaved }) {
  return <TabbedCrud configs={salesTaxTabs} lookups={lookups} onSaved={onSaved} />
}

export default SalesTaxFormsScreen
