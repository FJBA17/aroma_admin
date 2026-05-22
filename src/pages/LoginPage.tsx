import { useState, useEffect, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import logoMain from '../assets/LogoMain.png'
import './LoginPage.css'

const REMEMBER_KEY = 'aroma_admin_remember'

export default function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [remember, setRemember] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    const saved = localStorage.getItem(REMEMBER_KEY)
    if (saved) {
      const { email: e, password: p } = JSON.parse(saved)
      setEmail(e ?? '')
      setPassword(p ?? '')
      setRemember(true)
    }
  }, [])

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    setLoading(true)
    if (remember) {
      localStorage.setItem(REMEMBER_KEY, JSON.stringify({ email, password }))
    } else {
      localStorage.removeItem(REMEMBER_KEY)
    }
    const err = await login(email, password)
    setLoading(false)
    if (err) {
      setError(err)
    } else {
      navigate('/admin', { replace: true })
    }
  }

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-card__brand">
          <img src={logoMain} alt="Aroma a Wine" className="login-card__logo" />
        </div>

        <div className="login-card__divider" />

        <p className="login-card__sub">Panel de administración</p>

        <form onSubmit={handleSubmit} className="login-form">
          <label className="login-form__label">
            Correo electrónico
            <input
              className="login-form__input"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@aroma.cl"
              required
              autoFocus
            />
          </label>

          <label className="login-form__label">
            Contraseña
            <input
              className="login-form__input"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
            />
          </label>

          {error && <p className="login-form__error">{error}</p>}

          <label className="login-form__remember">
            <input
              type="checkbox"
              checked={remember}
              onChange={(e) => setRemember(e.target.checked)}
            />
            Recordar credenciales
          </label>

          <button className="login-form__btn" type="submit" disabled={loading}>
            {loading ? 'Ingresando...' : 'Ingresar'}
          </button>
        </form>
      </div>
    </div>
  )
}
