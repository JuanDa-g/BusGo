import { X, MapPin, Clock, DollarSign, Users, CreditCard, Loader2, CheckCircle, Mail } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import './ConfirmModal.css'

function ConfirmModal({ viaje, asientosNums = [], onConfirmar, onCancelar, cargando, exito }) {
  const { user } = useAuth()
  const origen  = viaje?.rutas?.origen?.nombre  || '—'
  const destino = viaje?.rutas?.destino?.nombre || '—'
  const fecha   = viaje?.fecha
    ? new Date(viaje.fecha + 'T00:00:00').toLocaleDateString('es-CO', {
        weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
      })
    : '—'
  const hora    = viaje?.hora_salida?.slice(0, 5) || '—'
  const precioPorAsiento = Number(viaje?.precio || 0)
  const total   = precioPorAsiento * asientosNums.length

  const formatCOP = (n) =>
    n.toLocaleString('es-CO', { style: 'currency', currency: 'COP', minimumFractionDigits: 0 })

  const listadoAsientos = asientosNums.map(n => `#${n}`).join(', ')

  return (
    <div className="modal-overlay animate-fade-in" role="dialog" aria-modal="true" aria-labelledby="modal-title">
      <div className="modal-box animate-slide-up">

        {!exito ? (
          <>
            {/* Header */}
            <div className="modal-header">
              <h2 id="modal-title" className="modal-title">Confirmar Reserva</h2>
              <button
                id="btn-modal-cerrar"
                className="modal-close-btn"
                onClick={onCancelar}
                aria-label="Cerrar modal"
                disabled={cargando}
              >
                <X size={18} />
              </button>
            </div>

            {/* Resumen del viaje */}
            <div className="modal-resumen">
              <div className="modal-ruta">
                <div className="modal-ciudad">
                  <span className="modal-ciudad-label">Desde</span>
                  <strong className="modal-ciudad-nombre">{origen}</strong>
                </div>
                <div className="modal-ruta-arrow">→</div>
                <div className="modal-ciudad">
                  <span className="modal-ciudad-label">Hasta</span>
                  <strong className="modal-ciudad-nombre">{destino}</strong>
                </div>
              </div>

              <div className="modal-details">
                <div className="modal-detail-item">
                  <Clock size={14} />
                  <span>{fecha} · {hora}</span>
                </div>
                <div className="modal-detail-item">
                  <Users size={14} />
                  <span>
                    {asientosNums.length === 1 ? 'Asiento' : `${asientosNums.length} asientos`}{' '}
                    <strong>{listadoAsientos}</strong>
                  </span>
                </div>
              </div>
            </div>

            {/* Desglose de precio */}
            <div className="modal-precio-desglose">
              {asientosNums.length > 1 && (
                <div className="modal-precio-fila modal-precio-fila--sub">
                  <span>{formatCOP(precioPorAsiento)} × {asientosNums.length} asientos</span>
                </div>
              )}
              <div className="modal-precio-fila">
                <span className="modal-precio-label">
                  <DollarSign size={15} />
                  Total a pagar
                </span>
                <span className="modal-precio-total">{formatCOP(total)}</span>
              </div>
            </div>

            {/* Usuario que reserva */}
            <div className="modal-detail-item">
              <Mail size={14} />
              <span className="modal-user-email">{user?.email || '—'}</span>
            </div>

            {/* Acciones */}
            <div className="modal-actions">
              <button
                id="btn-modal-cancelar"
                className="btn btn-ghost"
                onClick={onCancelar}
                disabled={cargando}
              >
                Cancelar
              </button>
              <button
                id="btn-modal-confirmar"
                className="btn btn-primary"
                onClick={onConfirmar}
                disabled={cargando}
              >
                {cargando ? (
                  <><Loader2 size={16} className="spin-anim" /> Reservando...</>
                ) : (
                  <><CreditCard size={16} /> Confirmar {asientosNums.length > 1 ? `${asientosNums.length} asientos` : 'reserva'}</>
                )}
              </button>
            </div>
          </>
        ) : (
          <div className="modal-exito animate-slide-up">
            <div className="modal-exito-icon">
              <CheckCircle size={52} />
            </div>
            <h2 className="modal-exito-title">¡Reserva Confirmada!</h2>
            <p className="modal-exito-msg">
              {asientosNums.length === 1
                ? <>Tu asiento <strong>{listadoAsientos}</strong> en el viaje de <strong>{origen}</strong> a <strong>{destino}</strong> ha sido reservado exitosamente.</>
                : <>Tus {asientosNums.length} asientos <strong>{listadoAsientos}</strong> en el viaje de <strong>{origen}</strong> a <strong>{destino}</strong> han sido reservados exitosamente.</>
              }
            </p>
            <div className="modal-exito-badge">
              ¡Buen viaje!
            </div>
            <button
              id="btn-modal-nueva-reserva"
              className="btn btn-primary"
              onClick={onCancelar}
            >
              Hacer otra reserva
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

export default ConfirmModal
