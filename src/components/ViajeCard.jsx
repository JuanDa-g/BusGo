import { Clock, MapPin, DollarSign, Users, ArrowRight, ChevronRight } from 'lucide-react'
import './ViajeCard.css'

function ViajeCard({ viaje, disponibles, onSeleccionar }) {
  const origen = viaje.rutas?.origen?.nombre || '—'
  const destino = viaje.rutas?.destino?.nombre || '—'
  const fecha = new Date(viaje.fecha + 'T00:00:00').toLocaleDateString('es-CO', {
    weekday: 'short',
    day: 'numeric',
    month: 'long',
  })
  const hora = viaje.hora_salida?.slice(0, 5) || '—'
  const precio = Number(viaje.precio).toLocaleString('es-CO', {
    style: 'currency',
    currency: 'COP',
    minimumFractionDigits: 0,
  })

  const placa = viaje.buses?.placa || '—'
  const hayLugares = disponibles > 0
  const pocosLugares = disponibles > 0 && disponibles <= 5

  return (
    <article className="viaje-card card animate-slide-up" aria-label={`Viaje de ${origen} a ${destino}`}>
      {/* Ruta */}
      <div className="viaje-card-ruta">
        <div className="viaje-ciudad">
          <MapPin size={14} className="viaje-ciudad-icon" />
          <span className="viaje-ciudad-label">Origen</span>
          <strong className="viaje-ciudad-nombre">{origen}</strong>
        </div>

        <div className="viaje-ruta-arrow">
          <div className="viaje-ruta-line" />
          <ArrowRight size={20} className="viaje-arrow-icon" />
        </div>

        <div className="viaje-ciudad viaje-ciudad-destino">
          <MapPin size={14} className="viaje-ciudad-icon icon-destination" />
          <span className="viaje-ciudad-label">Destino</span>
          <strong className="viaje-ciudad-nombre">{destino}</strong>
        </div>
      </div>

      {/* Info secundaria */}
      <div className="viaje-card-meta">
        <div className="viaje-meta-item">
          <Clock size={14} />
          <span>{fecha} · {hora}</span>
        </div>
        <div className="viaje-meta-item">
          <Users size={14} />
          <span>
            {hayLugares
              ? <span className={pocosLugares ? 'text-warning' : 'text-success'}>
                  {disponibles} asiento{disponibles !== 1 ? 's' : ''} libre{disponibles !== 1 ? 's' : ''}
                </span>
              : <span className="text-danger">Sin asientos</span>
            }
          </span>
        </div>
        <div className="viaje-meta-placa">
          Bus · <code>{placa}</code>
        </div>
      </div>

      {/* Footer: precio + botón */}
      <div className="viaje-card-footer">
        <div className="viaje-precio-box">
          <span className="viaje-precio-label">Precio por persona</span>
          <div className="viaje-precio">
            <DollarSign size={16} />
            <span>{precio}</span>
          </div>
        </div>

        <button
          id={`btn-seleccionar-viaje-${viaje.id}`}
          className="btn btn-primary viaje-btn-seleccionar"
          onClick={() => onSeleccionar(viaje)}
          disabled={!hayLugares}
          aria-label={`Seleccionar viaje de ${origen} a ${destino}`}
        >
          {hayLugares ? 'Seleccionar' : 'Agotado'}
          {hayLugares && <ChevronRight size={16} />}
        </button>
      </div>

      {/* Badge alerta si pocos lugares */}
      {pocosLugares && (
        <div className="viaje-card-alert" role="status">
          🔥 ¡Solo quedan {disponibles} asientos!
        </div>
      )}
    </article>
  )
}

export default ViajeCard
