import {
  FaBalanceScale,
  FaChevronRight,
  FaDatabase,
  FaPrint,
  FaShieldAlt,
  FaSignOutAlt,
  FaSyncAlt,
  FaUserCircle,
} from 'react-icons/fa'
import { flatNavigation, navigation } from '../config/screenConfig'

function AppLayout({ active, user, onNavigate, onRefresh, onLogout, children }) {
  const activeItem = flatNavigation.find((item) => item.id === active) || flatNavigation[0]
  const ActiveIcon = activeItem.icon || FaBalanceScale
  const initials = String(user || 'KR').slice(0, 2).toUpperCase()

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="sidebar-edge" />
        <div className="brand">
          <div className="brand-mark"><FaDatabase /></div>
          <div>
            <strong>Kayaar</strong>
            <span>Digital Core</span>
          </div>
          <div className="sidebar-pulse" aria-hidden="true">
            <i />
            <i />
            <i />
          </div>
        </div>
        <nav>
          {navigation.map((section) => (
            <div className="nav-section" key={section.title}>
              <button type="button" className="section-head" tabIndex={-1}>
                <span className="section-dot" />
                <span>{section.title}</span>
                <FaChevronRight />
              </button>
              {section.items.map((item) => {
                const Icon = item.icon
                return (
                  <button key={item.id} className={active === item.id ? 'active' : ''} onClick={() => onNavigate(item.id)}>
                    <span className="nav-icon"><Icon /></span>
                    <span>{item.label}</span>
                    <FaChevronRight className="nav-chevron" />
                  </button>
                )
              })}
            </div>
          ))}
        </nav>
        <div className="sidebar-user">
          <div className="user-avatar">{initials}</div>
          <div>
            <span>System online</span>
            <strong>{user}</strong>
          </div>
          <button type="button" className="sidebar-logout" onClick={onLogout} aria-label="Logout">
            <FaSignOutAlt />
          </button>
        </div>
      </aside>

      <main className="workspace">
        <header className="topbar">
          <div className="topbar-title">
            <span className="kayaar-chip">K</span>
            <div>
              <span className="eyebrow">Kayaar Exports | Accounts Management System</span>
              <h1><ActiveIcon /> {activeItem.label}</h1>
            </div>
          </div>
          <div className="top-status" aria-label="Application status">
            <span><small>Node Status</small><strong><FaShieldAlt /> Secure</strong></span>
            <span><small>Server Time</small><strong>{new Date().toLocaleTimeString()}</strong></span>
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
