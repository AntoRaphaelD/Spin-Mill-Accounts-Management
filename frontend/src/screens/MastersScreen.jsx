import TabbedCrud from '../components/TabbedCrud'
import { masterTabs } from '../config/screenConfig'

function MastersScreen({ lookups, onSaved }) {
  return <TabbedCrud configs={masterTabs} lookups={lookups} onSaved={onSaved} />
}

export default MastersScreen
