import { useState } from 'react'
import { X, Mail, Lock, Eye, EyeOff, Loader2, LogIn, UserPlus, CheckCircle } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import './AuthModal.css'

function AuthModal({ onClose, onSuccess }) {
  const { signIn, signUp } = useAuth()
  const [tab, setTab]               = useState('login')  
  const [email, setEmail]           = useState('')
  const [password, setPassword]     = useState('')
  const [confirmPass, setConfirmPass] = useState('')
  const [showPass, setShowPass]     = useState(false)
  const [cargando, setCargando]     = useState(false)
  const [error, setError]           = useState(null)
  const [registrado, setRegistrado] = useState(false)

  const resetForm = () => {
    setEmail('')
    setPassword('')
    setConfirmPass('')
    setError(null)
    setShowPass(false)
  }

  const switchTab = (t) => {
    setTab(t)
    resetForm()
    setRegistrado(false)
  }

  const handleLogin = async (e) => {
    e.preventDefault()
    setError(null)
    if (!email || !password) { setError('Completa todos los campos.'); return }
    setCargando(true)
    try {
      await signIn(email, password)
      onSuccess()
    } catch (err) {
      setError(translateError(err.message))
    } finally {
      setCargando(false)
    }
  }

  const handleRegister = async (e) => {
    e.preventDefault()
    setError(null)
    if (!email || !password || !confirmPass) { setError('Completa todos los campos.'); return }
    if (password.length < 6) { setError('La contraseña debe tener al menos 6 caracteres.'); return }
    if (password !== confirmPass) { setError('Las contraseñas no coinciden.'); return }
    setCargando(true)
    try {
      const user = await signUp(email, password)
      if (user?.identities?.length > 0) {
        setRegistrado(true)
      } else {
        onSuccess()
      }
    } catch (err) {
      setError(translateError(err.message))
    } finally {
      setCargando(false)
    }
  }

  const translateError = (msg) => {
    if (!msg) return 'Error desconocido.'
    if (msg.includes('Invalid login credentials')) return 'Email o contraseña incorrectos.'
    if (msg.includes('Email not confirmed')) return 'Confirma tu email antes de iniciar sesión.'
    if (msg.includes('User already registered')) return 'Este email ya está registrado. Inicia sesión.'
    if (msg.includes('Password should be at least')) return 'La contraseña debe tener al menos 6 caracteres.'
    if (msg.includes('Unable to validate email address')) return 'El formato del email no es válido.'
    return msg
  }

  return (
    <div className="auth-overlay animate-fade-in" role="dialog" aria-modal="true" aria-labelledby="auth-title">
      <div className="auth-box animate-slide-up">

        <button className="auth-close-btn" onClick={onClose} aria-label="Cerrar" disabled={cargando}>
          <X size={18} />
        </button>

        <div className="auth-header">
          <div className="auth-icon-wrap">
            <LogIn size={24} />
          </div>
          <h2 id="auth-title" className="auth-title">
            {tab === 'login' ? 'Iniciar sesión' : 'Crear cuenta'}
          </h2>
          <p className="auth-subtitle">
            {tab === 'login'
              ? 'Necesitas una cuenta para reservar tu asiento'
              : 'Regístrate gratis para continuar'}
          </p>
        </div>

        <div className="auth-tabs" role="tablist">
          <button
            role="tab"
            aria-selected={tab === 'login'}
            className={`auth-tab ${tab === 'login' ? 'active' : ''}`}
            onClick={() => switchTab('login')}
            id="tab-login"
          >
            <LogIn size={14} /> Iniciar sesión
          </button>
          <button
            role="tab"
            aria-selected={tab === 'register'}
            className={`auth-tab ${tab === 'register' ? 'active' : ''}`}
            onClick={() => switchTab('register')}
            id="tab-register"
          >
            <UserPlus size={14} /> Registrarse
          </button>
        </div>

        {registrado ? (
          <div className="auth-success animate-slide-up">
            <div className="auth-success-icon">
              <CheckCircle size={48} />
            </div>
            <h3>¡Revisa tu correo!</h3>
            <p>
              Te enviamos un enlace de confirmación a <strong>{email}</strong>.
              Confirma tu cuenta y luego inicia sesión.
            </p>
            <button className="btn btn-primary" onClick={() => switchTab('login')}>
              Ir a iniciar sesión
            </button>
          </div>
        ) : tab === 'login' ? (
          <form className="auth-form" onSubmit={handleLogin} noValidate>
            <div className="auth-field">
              <label htmlFor="login-email" className="auth-label">
                <Mail size={13} /> Email
              </label>
              <input
                id="login-email"
                type="email"
                className="auth-input"
                placeholder="tu@email.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                disabled={cargando}
                autoComplete="email"
              />
            </div>

            <div className="auth-field">
              <label htmlFor="login-password" className="auth-label">
                <Lock size={13} /> Contraseña
              </label>
              <div className="auth-input-wrap">
                <input
                  id="login-password"
                  type={showPass ? 'text' : 'password'}
                  className="auth-input"
                  placeholder="••••••••"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  disabled={cargando}
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  className="auth-eye-btn"
                  onClick={() => setShowPass(p => !p)}
                  aria-label={showPass ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                  tabIndex={-1}
                >
                  {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            {error && <p className="auth-error" role="alert">{error}</p>}

            <button
              id="btn-auth-login"
              type="submit"
              className="btn btn-primary auth-submit-btn"
              disabled={cargando}
            >
              {cargando ? <><Loader2 size={16} className="spin-anim" /> Entrando...</> : <><LogIn size={16} /> Iniciar sesión</>}
            </button>
          </form>
        ) : (
          <form className="auth-form" onSubmit={handleRegister} noValidate>
            <div className="auth-field">
              <label htmlFor="reg-email" className="auth-label">
                <Mail size={13} /> Email
              </label>
              <input
                id="reg-email"
                type="email"
                className="auth-input"
                placeholder="tu@email.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                disabled={cargando}
                autoComplete="email"
              />
            </div>

            <div className="auth-field">
              <label htmlFor="reg-password" className="auth-label">
                <Lock size={13} /> Contraseña
              </label>
              <div className="auth-input-wrap">
                <input
                  id="reg-password"
                  type={showPass ? 'text' : 'password'}
                  className="auth-input"
                  placeholder="Mínimo 6 caracteres"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  disabled={cargando}
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  className="auth-eye-btn"
                  onClick={() => setShowPass(p => !p)}
                  aria-label={showPass ? 'Ocultar' : 'Mostrar'}
                  tabIndex={-1}
                >
                  {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            <div className="auth-field">
              <label htmlFor="reg-confirm" className="auth-label">
                <Lock size={13} /> Confirmar contraseña
              </label>
              <input
                id="reg-confirm"
                type={showPass ? 'text' : 'password'}
                className="auth-input"
                placeholder="Repite tu contraseña"
                value={confirmPass}
                onChange={e => setConfirmPass(e.target.value)}
                disabled={cargando}
                autoComplete="new-password"
              />
            </div>

            {error && <p className="auth-error" role="alert">{error}</p>}

            <button
              id="btn-auth-register"
              type="submit"
              className="btn btn-primary auth-submit-btn"
              disabled={cargando}
            >
              {cargando ? <><Loader2 size={16} className="spin-anim" /> Creando cuenta...</> : <><UserPlus size={16} /> Crear cuenta</>}
            </button>
          </form>
        )}
      </div>
    </div>
  )
}

export default AuthModal
