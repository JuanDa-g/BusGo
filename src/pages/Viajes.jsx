import { useState } from 'react'
import { ArrowLeft, Bus, Loader2, SearchX, RefreshCw } from 'lucide-react'
import { FaHandPointer } from "react-icons/fa";
import DestinoBuscador from '../components/DestinoBuscador'
import ViajeCard from '../components/ViajeCard'
import BusMap from '../components/BusMap'
import ConfirmModal from '../components/ConfirmModal'
import AuthModal from '../components/AuthModal'
import { useAuth } from '../contexts/AuthContext'
import { getViajes, getAsientosConEstado, getAsientosDisponibles, reservarAsiento } from '../services/viajesService'
import './Viajes.css'

const MAX_ASIENTOS = 4

function Viajes({ onPasoChange }) {
  const { user } = useAuth()

  const [paso, setPaso] = useState(1)

  const [busqueda, setBusqueda] = useState(null) 
  const [viajes, setViajes] = useState([])
  const [cargandoViajes, setCargandoViajes] = useState(false)
  const [errorViajes, setErrorViajes] = useState(null)
  const [disponibilidad, setDisponibilidad] = useState({})

  const [viajeSeleccionado, setViajeSeleccionado] = useState(null)
  const [asientos, setAsientos] = useState([])
  const [cargandoAsientos, setCargandoAsientos] = useState(false)

  const [asientosSeleccionados, setAsientosSeleccionados] = useState([])

  const [modalAbierto, setModalAbierto] = useState(false)
  const [cargandoReserva, setCargandoReserva] = useState(false)
  const [reservaExito, setReservaExito] = useState(false)

  const [authModalAbierto, setAuthModalAbierto] = useState(false)
  const [asientoPendiente, setAsientoPendiente] = useState(null)

  const cambiarPaso = (nuevoPaso) => {
    setPaso(nuevoPaso)
    onPasoChange?.(nuevoPaso)
  }

  const handleBuscar = async (params) => {
    setBusqueda(params)
    setCargandoViajes(true)
    setErrorViajes(null)
    setViajes([])
    setDisponibilidad({})

    try {
      const data = await getViajes({
        origenId: params.origenId,
        destinoId: params.destinoId,
        fecha: params.fecha,
      })
      setViajes(data)

      const dispMap = {}
      await Promise.all(
        data.map(async (v) => {
          try {
            const { disponibles, total } = await getAsientosDisponibles(v.bus_id, v.id)
            dispMap[v.id] = { disponibles, total }
          } catch {
            dispMap[v.id] = { disponibles: 0, total: 40 }
          }
        })
      )
      setDisponibilidad(dispMap)
      cambiarPaso(2)
    } catch (err) {
      console.error(err)
      setErrorViajes('No se pudieron cargar los viajes. Intenta de nuevo.')
    } finally {
      setCargandoViajes(false)
    }
  }


  const handleSeleccionarViaje = async (viaje) => {
    setViajeSeleccionado(viaje)
    setCargandoAsientos(true)
    setAsientos([])
    setAsientosSeleccionados([])
    setReservaExito(false)

    try {
      const data = await getAsientosConEstado(viaje.bus_id, viaje.id)
      setAsientos(data)
      cambiarPaso(3)
    } catch (err) {
      console.error(err)
      alert('Error cargando asientos. Intenta de nuevo.')
    } finally {
      setCargandoAsientos(false)
    }
  }


  const handleSeleccionarAsiento = (numero) => {
    if (!user) {
      setAsientoPendiente(numero)
      setAuthModalAbierto(true)
      return
    }

    setAsientosSeleccionados(prev => {
      if (prev.includes(numero)) {
        return prev.filter(n => n !== numero)
      }
      if (prev.length >= MAX_ASIENTOS) return prev
      return [...prev, numero]
    })

    setReservaExito(false)
  }

  const handleAuthSuccess = () => {
    setAuthModalAbierto(false)
    if (asientoPendiente !== null) {
      setAsientosSeleccionados(prev =>
        prev.length < MAX_ASIENTOS && !prev.includes(asientoPendiente)
          ? [...prev, asientoPendiente]
          : prev
      )
      setAsientoPendiente(null)
    }
  }


  const handleConfirmarReserva = async () => {
    if (asientosSeleccionados.length === 0) return

    setCargandoReserva(true)
    try {
      for (const num of asientosSeleccionados) {
        const asiento = asientos.find(a => a.numero === num)
        if (!asiento) continue
        await reservarAsiento({
          viajeId: viajeSeleccionado.id,
          asientoId: asiento.id,
          usuarioId: user?.id ?? null,
        })
      }

      setReservaExito(true)

      setAsientos(prev =>
        prev.map(a =>
          asientosSeleccionados.includes(a.numero) ? { ...a, ocupado: true } : a
        )
      )

      setDisponibilidad(prev => {
        const actual = prev[viajeSeleccionado.id] || { disponibles: 0, total: 40 }
        return {
          ...prev,
          [viajeSeleccionado.id]: {
            ...actual,
            disponibles: Math.max(0, actual.disponibles - asientosSeleccionados.length)
          }
        }
      })
    } catch (err) {
      alert(err.message || 'Error al reservar. Intenta de nuevo.')
    } finally {
      setCargandoReserva(false)
    }
  }

  const handleCerrarModal = () => {
    setModalAbierto(false)
    setAsientosSeleccionados([])
    if (reservaExito) {
      setReservaExito(false)
      cambiarPaso(1)
    }
  }

  const volverAPaso = (target) => {
    cambiarPaso(target)
    if (target === 1) {
      setViajes([])
      setBusqueda(null)
      setViajeSeleccionado(null)
      setAsientos([])
      setAsientosSeleccionados([])
    }
    if (target === 2) {
      setAsientosSeleccionados([])
    }
  }

  return (
    <div className="viajes-container">
      {paso === 1 && (
        <DestinoBuscador onBuscar={handleBuscar} />
      )}

      {cargandoViajes && (
        <div className="viajes-loading animate-fade-in" aria-live="polite">
          <Loader2 size={36} className="loading-spin" />
          <p>Buscando viajes disponibles...</p>
        </div>
      )}


      {paso === 2 && !cargandoViajes && (
        <div className="viajes-lista-wrapper animate-slide-up">
          <div className="viajes-lista-header">
            <button
              id="btn-volver-paso1"
              className="btn btn-ghost btn-back"
              onClick={() => volverAPaso(1)}
            >
              <ArrowLeft size={16} /> Volver
            </button>
            <div className="viajes-lista-titulo">
              <h2>
                <span className="gradient-text">{busqueda?.ciudadOrigen?.nombre}</span>
                <span className="viajes-arrow"> → </span>
                <span className="gradient-text">{busqueda?.ciudadDestino?.nombre}</span>
              </h2>
              <p className="viajes-lista-sub">
                {new Date(busqueda?.fecha + 'T00:00:00').toLocaleDateString('es-CO', {
                  weekday: 'long', day: 'numeric', month: 'long'
                })}
                {viajes.length > 0 && ` · ${viajes.length} viaje${viajes.length !== 1 ? 's' : ''} encontrado${viajes.length !== 1 ? 's' : ''}`}
              </p>
            </div>
          </div>

          {errorViajes && (
            <div className="viajes-error" role="alert">
              <SearchX size={18} />
              <span>{errorViajes}</span>
              <button className="btn btn-ghost" onClick={() => handleBuscar(busqueda)}>
                <RefreshCw size={14} /> Reintentar
              </button>
            </div>
          )}

          {!errorViajes && viajes.length === 0 && (
            <div className="viajes-empty animate-fade-in" role="status">
              <Bus size={48} />
              <h3>Sin viajes disponibles</h3>
              <p>No hay viajes para esta ruta y fecha. Intenta con otra fecha o destino.</p>
              <button id="btn-cambiar-busqueda" className="btn btn-primary" onClick={() => volverAPaso(1)}>
                Cambiar búsqueda
              </button>
            </div>
          )}

          {viajes.length > 0 && (
            <div className="viajes-lista">
              {viajes.map((viaje, idx) => (
                <div
                  key={viaje.id}
                  style={{ animationDelay: `${idx * 60}ms`, animationFillMode: 'both' }}
                  className="animate-slide-up"
                >
                  <ViajeCard
                    viaje={viaje}
                    disponibles={disponibilidad[viaje.id]?.disponibles ?? '...'}
                    onSeleccionar={handleSeleccionarViaje}
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {cargandoAsientos && (
        <div className="viajes-loading animate-fade-in" aria-live="polite">
          <Loader2 size={36} className="loading-spin" />
          <p>Cargando mapa del bus...</p>
        </div>
      )}

      {paso === 3 && !cargandoAsientos && (
        <div className="asientos-wrapper animate-slide-up">
          <div className="asientos-header">
            <button
              id="btn-volver-paso2"
              className="btn btn-ghost btn-back"
              onClick={() => volverAPaso(2)}
            >
              <ArrowLeft size={16} /> Viajes
            </button>
            <div className="asientos-titulo">
              <h2>Elige tus asientos</h2>
              <p className="asientos-ruta-sub">
                <span className="gradient-text">{viajeSeleccionado?.rutas?.origen?.nombre}</span>
                {' → '}
                <span className="gradient-text">{viajeSeleccionado?.rutas?.destino?.nombre}</span>
                {' · '}
                {viajeSeleccionado?.hora_salida?.slice(0, 5)}
                <span className="asientos-max-hint"> · Máx. {MAX_ASIENTOS} asientos</span>
              </p>
            </div>
          </div>

          <div className="asientos-layout">
            <BusMap
              asientos={asientos}
              asientosSeleccionados={asientosSeleccionados}
              onSeleccionar={handleSeleccionarAsiento}
            />

            <div className="asientos-info-panel">
              <div className="card asientos-viaje-card">
                <h3 className="asientos-panel-title">Resumen del viaje</h3>
                <div className="asientos-panel-detail">
                  <span className="asientos-detail-label">Origen</span>
                  <span>{viajeSeleccionado?.rutas?.origen?.nombre}</span>
                </div>
                <div className="asientos-panel-detail">
                  <span className="asientos-detail-label">Destino</span>
                  <span>{viajeSeleccionado?.rutas?.destino?.nombre}</span>
                </div>
                <div className="asientos-panel-detail">
                  <span className="asientos-detail-label">Fecha</span>
                  <span>{viajeSeleccionado?.fecha
                    ? new Date(viajeSeleccionado.fecha + 'T00:00:00').toLocaleDateString('es-CO', {
                        day: 'numeric', month: 'long', year: 'numeric'
                      })
                    : '—'}</span>
                </div>
                <div className="asientos-panel-detail">
                  <span className="asientos-detail-label">Hora</span>
                  <span>{viajeSeleccionado?.hora_salida?.slice(0, 5) || '—'}</span>
                </div>
                <div className="asientos-panel-detail">
                  <span className="asientos-detail-label">Placa</span>
                  <code>{viajeSeleccionado?.buses?.placa || '—'}</code>
                </div>
                <div className="divider" />

                <div className="asientos-panel-precio">
                  <span className="asientos-detail-label">Precio / asiento</span>
                  <span className="asientos-precio-valor">
                    {Number(viajeSeleccionado?.precio || 0).toLocaleString('es-CO', {
                      style: 'currency', currency: 'COP', minimumFractionDigits: 0
                    })}
                  </span>
                </div>

                {asientosSeleccionados.length > 0 && (
                  <>
                    <div className="asientos-panel-detail">
                      <span className="asientos-detail-label">Asientos</span>
                      <span className="asientos-seleccionados-list">
                        {asientosSeleccionados.map(n => (
                          <span key={n} className="asiento-chip">#{n}</span>
                        ))}
                      </span>
                    </div>
                    {asientosSeleccionados.length > 1 && (
                      <div className="asientos-panel-precio asientos-panel-total">
                        <span className="asientos-detail-label">Total</span>
                        <span className="asientos-precio-total">
                          {(Number(viajeSeleccionado?.precio || 0) * asientosSeleccionados.length)
                            .toLocaleString('es-CO', {
                              style: 'currency', currency: 'COP', minimumFractionDigits: 0
                            })}
                        </span>
                      </div>
                    )}
                  </>
                )}
              </div>

              {asientosSeleccionados.length > 0 && (
                <button
                  id="btn-reservar-asiento"
                  className="btn btn-primary asientos-btn-reservar animate-slide-up"
                  onClick={() => setModalAbierto(true)}
                >
                  Reservar {asientosSeleccionados.length}{' '}
                  {asientosSeleccionados.length === 1 ? 'asiento' : 'asientos'}
                </button>
              )}

              {asientosSeleccionados.length === 0 && (
                <p className="asientos-hint animate-fade-in">
                  <FaHandPointer/> Selecciona hasta {MAX_ASIENTOS} asientos en el mapa del bus
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {authModalAbierto && (
        <AuthModal
          onClose={() => {
            setAuthModalAbierto(false)
            setAsientoPendiente(null)
          }}
          onSuccess={handleAuthSuccess}
        />
      )}

      {modalAbierto && (
        <ConfirmModal
          viaje={viajeSeleccionado}
          asientosNums={asientosSeleccionados}
          onConfirmar={handleConfirmarReserva}
          onCancelar={handleCerrarModal}
          cargando={cargandoReserva}
          exito={reservaExito}
        />
      )}
    </div>
  )
}

export default Viajes