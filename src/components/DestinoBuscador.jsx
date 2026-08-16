import { useState, useEffect } from 'react'
import { MapPin, Calendar, Search, ArrowRight, Loader2 } from 'lucide-react'
import { getCiudades } from '../services/viajesService'
import { FaBusAlt } from "react-icons/fa";
import './DestinoBuscador.css'

function DestinoBuscador({ onBuscar }) {
  const [ciudades, setCiudades] = useState([])
  const [cargando, setCargando] = useState(true)
  const [buscando, setBuscando] = useState(false)
  const [error, setError] = useState(null)

  const [origenId, setOrigenId] = useState('')
  const [destinoId, setDestinoId] = useState('')
  const [fecha, setFecha] = useState(() => {
    const hoy = new Date()
    return hoy.toISOString().split('T')[0]
  })
  const [validationError, setValidationError] = useState('')

  useEffect(() => {
    cargarCiudades()
  }, [])

  const cargarCiudades = async () => {
    try {
      setCargando(true)
      const data = await getCiudades()
      setCiudades(data || [])
    } catch (err) {
      console.error(err)
      setError('No se pudieron cargar las ciudades')
    } finally {
      setCargando(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setValidationError('')

    if (!origenId || !destinoId) {
      setValidationError('Por favor selecciona origen y destino.')
      return
    }
    if (origenId === destinoId) {
      setValidationError('El origen y destino no pueden ser iguales.')
      return
    }

    const ciudadOrigen = ciudades.find(c => c.id === parseInt(origenId))
    const ciudadDestino = ciudades.find(c => c.id === parseInt(destinoId))

    setBuscando(true)
    await onBuscar({
      origenId: parseInt(origenId),
      destinoId: parseInt(destinoId),
      fecha,
      ciudadOrigen,
      ciudadDestino
    })
    setBuscando(false)
  }

  const intercambiar = () => {
    const tmp = origenId
    setOrigenId(destinoId)
    setDestinoId(tmp)
    setValidationError('')
  }

  const today = new Date().toISOString().split('T')[0]

  return (
    <div className="buscador-container animate-slide-up">
      {/* Hero header */}
      <div className="buscador-hero">
        <div className="buscador-hero-badge">
          <FaBusAlt className="badge-icon" />
          <span>Reserva tu viaje</span>
        </div>
        <h1 className="buscador-hero-title">
          ¿A dónde quieres <span className="gradient-text">viajar hoy?</span>
        </h1>
        <p className="buscador-hero-subtitle">
          Encuentra los mejores viajes disponibles en segundos
        </p>
      </div>

      {/* Form card */}
      <form className="buscador-card card" onSubmit={handleSubmit} id="form-buscar-viaje">
        <div className="buscador-fields">

          {/* Origen */}
          <div className="buscador-field">
            <label htmlFor="select-origen" className="buscador-label">
              <MapPin size={15} />
              Origen
            </label>
            <div className="buscador-select-wrapper">
              <select
                id="select-origen"
                className="buscador-select"
                value={origenId}
                onChange={e => { setOrigenId(e.target.value); setValidationError('') }}
                disabled={cargando}
                required
              >
                <option value="">Selecciona ciudad de origen</option>
                {ciudades.map(c => (
                  <option key={c.id} value={c.id}>
                    {c.nombre}{c.departamentos?.nombre ? ` — ${c.departamentos.nombre}` : ''}
                  </option>
                ))}
              </select>
              {cargando && <Loader2 size={16} className="select-loader" />}
            </div>
          </div>

          {/* Botón intercambiar */}
          <button
            type="button"
            className="buscador-swap-btn"
            onClick={intercambiar}
            title="Intercambiar origen y destino"
            aria-label="Intercambiar origen y destino"
            id="btn-intercambiar"
          >
            <ArrowRight size={18} />
          </button>

          {/* Destino */}
          <div className="buscador-field">
            <label htmlFor="select-destino" className="buscador-label">
              <MapPin size={15} className="icon-destination" />
              Destino
            </label>
            <div className="buscador-select-wrapper">
              <select
                id="select-destino"
                className="buscador-select"
                value={destinoId}
                onChange={e => { setDestinoId(e.target.value); setValidationError('') }}
                disabled={cargando}
                required
              >
                <option value="">Selecciona ciudad de destino</option>
                {ciudades.map(c => (
                  <option key={c.id} value={c.id}>
                    {c.nombre}{c.departamentos?.nombre ? ` — ${c.departamentos.nombre}` : ''}
                  </option>
                ))}
              </select>
              {cargando && <Loader2 size={16} className="select-loader" />}
            </div>
          </div>

          {/* Fecha */}
          <div className="buscador-field buscador-field-fecha">
            <label htmlFor="input-fecha" className="buscador-label">
              <Calendar size={15} />
              Fecha
            </label>
            <input
              id="input-fecha"
              type="date"
              className="buscador-input-fecha"
              value={fecha}
              min={today}
              onChange={e => setFecha(e.target.value)}
              required
            />
          </div>

          {/* Submit */}
          <button
            id="btn-buscar-viajes"
            type="submit"
            className="btn btn-primary buscador-btn-buscar"
            disabled={buscando || cargando}
          >
            {buscando ? (
              <Loader2 size={18} className="spin-icon" />
            ) : (
              <Search size={18} />
            )}
            {buscando ? 'Buscando...' : 'Buscar viajes'}
          </button>
        </div>

        {validationError && (
          <div className="buscador-error animate-slide-down" role="alert">
            ⚠️ {validationError}
          </div>
        )}

        {error && (
          <div className="buscador-error animate-slide-down" role="alert">
            ❌ {error}
          </div>
        )}
      </form>

      {/* Stats decorativas */}
      <div className="buscador-stats">
        {[
          { num: '50+', label: 'Destinos' },
          { num: '100+', label: 'Viajes/día' },
          { num: '40', label: 'Asientos por bus' },
        ].map((stat) => (
          <div key={stat.label} className="buscador-stat">
            <span className="buscador-stat-num gradient-text">{stat.num}</span>
            <span className="buscador-stat-label">{stat.label}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

export default DestinoBuscador
