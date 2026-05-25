import CrudScreen from '../components/CrudScreen'
import { stockConfig } from '../config/screenConfig'

function ClosingStockScreen({ lookups, onSaved }) {
  return <CrudScreen config={stockConfig} lookups={lookups} onSaved={onSaved} />
}

export default ClosingStockScreen
