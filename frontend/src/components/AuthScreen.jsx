import { useState } from 'react'
import toast from 'react-hot-toast'
import { FaBalanceScale, FaLock, FaShieldAlt, FaUser, FaUserPlus } from 'react-icons/fa'

function AuthScreen({ onAuth }) {
  const [mode, setMode] = useState('login')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')

  const isSignup = mode === 'signup'

  const submit = (event) => {
    event.preventDefault()
    const trimmedUser = username.trim()

    if (!trimmedUser || !password) {
      toast.error('Enter username and password')
      return
    }

    const storedUsers = JSON.parse(localStorage.getItem('kr_accounts_users') || '{}')

    if (isSignup) {
      if (storedUsers[trimmedUser]) {
        toast.error('Username already exists')
        return
      }

      const nextUsers = { ...storedUsers, [trimmedUser]: password }
      localStorage.setItem('kr_accounts_users', JSON.stringify(nextUsers))
      localStorage.setItem('kr_accounts_session', trimmedUser)
      toast.success('Account created')
      onAuth(trimmedUser)
      return
    }

    const canUseDefault = Object.keys(storedUsers).length === 0 && trimmedUser === 'admin' && password === 'admin'
    if (storedUsers[trimmedUser] === password || canUseDefault) {
      localStorage.setItem('kr_accounts_session', trimmedUser)
      toast.success('Welcome back')
      onAuth(trimmedUser)
      return
    }

    toast.error('Invalid username or password')
  }

  return (
    <main className="auth-page">
      <section className="auth-hero" aria-label="KR Exports account access">
        <div className="auth-brand">
          <div className="brand-mark"><FaBalanceScale /></div>
          <div>
            <strong>KR Exports</strong>
            <span>Accounts 2026-2027</span>
          </div>
        </div>
        <div className="auth-copy">
          <span className="eyebrow">Secure business workspace</span>
          <h1>Trusted accounts operations, ready for daily work.</h1>
          <p>Manage vouchers, ledgers, stock, tax forms, and financial reports from one focused control room.</p>
        </div>
        <div className="auth-assurance">
          <span><FaShieldAlt /> Controlled access</span>
          <span><FaLock /> Local session</span>
        </div>
      </section>

      <section className="auth-panel">
        <div className="auth-panel-head">
          <span className="auth-icon">{isSignup ? <FaUserPlus /> : <FaLock />}</span>
          <div>
            <span className="eyebrow">{isSignup ? 'Create access' : 'Sign in'}</span>
            <h2>{isSignup ? 'Sign up' : 'Login'}</h2>
          </div>
        </div>

        <form className="auth-form" onSubmit={submit}>
          <label className="field">
            <span>Username</span>
            <div className="input-with-icon">
              <FaUser />
              <input value={username} onChange={(event) => setUsername(event.target.value)} autoComplete="username" />
            </div>
          </label>
          <label className="field">
            <span>Password</span>
            <div className="input-with-icon">
              <FaLock />
              <input
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete={isSignup ? 'new-password' : 'current-password'}
              />
            </div>
          </label>

          <button type="submit" className="auth-submit">
            {isSignup ? <FaUserPlus /> : <FaLock />}
            {isSignup ? 'Create Account' : 'Login'}
          </button>
        </form>

        <button type="button" className="link-button" onClick={() => setMode(isSignup ? 'login' : 'signup')}>
          {isSignup ? 'Already have an account? Login' : 'New user? Sign up'}
        </button>
        {!isSignup && <p className="auth-hint">Default access: admin / admin</p>}
      </section>
    </main>
  )
}

export default AuthScreen
