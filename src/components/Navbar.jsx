import { MessageCircle, LogIn, LogOut, User } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import './Navbar.css'

function Navbar({ paso, onChatbot }) {
  const { user, signOut } = useAuth()

  const pasos = [
    { num: 1, label: 'Destino' },
    { num: 2, label: 'Rutas' },
    { num: 3, label: 'Asiento' }
  ]

  const handleSignOut = async () => {
    try { await signOut() } catch { /* ignore */ }
  }

  return (
    <nav className="navbar glass" role="navigation" aria-label="Navegación principal">
      {/* Logo */}
      <div className="navbar-logo">
        <div className="navbar-logo-icon">
          <img src="/iconGo.png" alt="BusGo logo" width={22} height={22} />
        </div>
        <span className="navbar-logo-text">BusGo</span>
      </div>

      {/* Step Indicator */}
      <div className="navbar-steps" role="list" aria-label="Progreso de reserva">
        {pasos.map((p, idx) => (
          <div key={p.num} className="navbar-step-wrapper" role="listitem">
            <div
              className={`navbar-step ${
                paso === p.num ? 'active' : paso > p.num ? 'done' : ''
              }`}
              aria-current={paso === p.num ? 'step' : undefined}
            >
              <span className="navbar-step-num">
                {paso > p.num ? '✓' : p.num}
              </span>
              <span className="navbar-step-label">{p.label}</span>
            </div>
            {idx < pasos.length - 1 && (
              <div className={`navbar-step-line ${paso > p.num ? 'done' : ''}`} aria-hidden="true" />
            )}
          </div>
        ))}
      </div>

      {/* Acciones derecha */}
      <div className="navbar-actions">
        {/* Chatbot button */}
        <button
          className="navbar-chatbot-btn"
          onClick={onChatbot}
          title="Abrir chatbot"
          aria-label="Abrir asistente virtual"
          id="btn-open-chatbot"
        >
          <MessageCircle size={18} />
          <span>Asistente</span>
        </button>

        {/* Auth */}
        {user ? (
          <div className="navbar-user">
            <div className="navbar-user-info" title={user.email}>
              <div className="navbar-user-avatar">
                <User size={14} />
              </div>
              <span className="navbar-user-email">{user.email}</span>
            </div>
            <button
              id="btn-logout"
              className="navbar-logout-btn"
              onClick={handleSignOut}
              title="Cerrar sesión"
              aria-label="Cerrar sesión"
            >
              <LogOut size={15} />
            </button>
          </div>
        ) : null}
      </div>
    </nav>
  )
}

export default Navbar
