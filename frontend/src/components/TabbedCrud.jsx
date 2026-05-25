import { useState } from 'react'
import { FaFolderOpen } from 'react-icons/fa'
import CrudScreen from './CrudScreen'

function TabbedCrud({ configs, lookups, onSaved }) {
  const [tab, setTab] = useState(configs[0].id)
  const config = configs.find((item) => item.id === tab)

  return (
    <section>
      <div className="tabs">
        {configs.map((item) => (
          <button key={item.id} className={item.id === tab ? 'selected' : ''} onClick={() => setTab(item.id)}>
            <FaFolderOpen /> {item.label}
          </button>
        ))}
      </div>
      <CrudScreen key={config.id} config={config} lookups={lookups} onSaved={onSaved} />
    </section>
  )
}

export default TabbedCrud
