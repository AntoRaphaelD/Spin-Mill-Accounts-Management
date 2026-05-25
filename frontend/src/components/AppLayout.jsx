import { FaBalanceScale, FaPrint, FaSignOutAlt, FaSyncAlt, FaUserCircle } from 'react-icons/fa'
import { flatNavigation, navigation } from '../config/screenConfig'

function AppLayout({ active, user, onNavigate, onRefresh, onLogout, children }) {
  const activeItem = flatNavigation.find((item) => item.id === active) || flatNavigation[0]
  const ActiveIcon = activeItem.icon || FaBalanceScale

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark"><FaBalanceScale /></div>
          <div>
            <strong>KR Exports</strong>
            <span>Accounts 2026-2027</span>
          </div>
        </div>
        <nav>
          {navigation.map((section) => (
            <div className="nav-section" key={section.title}>
              <span>{section.title}</span>
              {section.items.map((item) => {
                const Icon = item.icon
                return (
                  <button key={item.id} className={active === item.id ? 'active' : ''} onClick={() => onNavigate(item.id)}>
                    <span className="nav-icon"><Icon /></span>
                    <span>{item.label}</span>
                  </button>
                )
              })}
            </div>
          ))}
        </nav>
        <div className="sidebar-user">
          <FaUserCircle />
          <div>
            <span>Signed in as</span>
            <strong>{user}</strong>
          </div>
          <button type="button" className="sidebar-logout" onClick={onLogout} aria-label="Logout">
            <FaSignOutAlt />
          </button>
        </div>
      </aside>

      <main className="workspace">
        <header className="topbar">
          <div>
            <span className="eyebrow">Accounts Management System</span>
            <h1><ActiveIcon /> {activeItem.label}</h1>
          </div>
          <div className="top-actions">
            <button type="button" onClick={() => window.print()}><FaPrint /> Print</button>
            <button type="button" className="ghost" onClick={onRefresh}><FaSyncAlt /> Refresh</button>
            <button type="button" className="ghost" onClick={onLogout}><FaSignOutAlt /> Logout</button>
          </div>
        </header>
        <div className="screen-stage" key={active}>
          {children}
        </div>
      </main>
    </div>
  )
}

export default AppLayout
