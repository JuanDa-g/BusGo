import { Info, AlertCircle } from 'lucide-react'
import { FaUserTie } from "react-icons/fa";
import { FaDoorOpen } from "react-icons/fa";
import './BusMap.css'

const MAX_ASIENTOS = 4

function generarFilas() {
  const filas = []
  for (let fila = 0; fila < 10; fila++) {
    const base = fila * 4
    filas.push([base + 1, base + 2, null, base + 3, base + 4])
  }
  return filas
}

const FILAS = generarFilas()

function Asiento({ numero, ocupado, seleccionado, onClick, maxAlcanzado }) {
  let estado = 'disponible'
  if (ocupado) estado = 'ocupado'
  else if (seleccionado) estado = 'seleccionado'

  const bloqueado = !ocupado && !seleccionado && maxAlcanzado

  return (
    <button
      id={`asiento-${numero}`}
      className={`asiento asiento-${estado}${bloqueado ? ' asiento-bloqueado' : ''}`}
      onClick={() => !ocupado && onClick(numero)}
      disabled={ocupado}
      aria-label={`Asiento ${numero} — ${estado}`}
      title={bloqueado ? 'Máximo 4 asientos por reserva' : `Asiento ${numero}`}
    >
      <span className="asiento-num">{numero}</span>
      {estado === 'seleccionado' && <span className="asiento-dot" aria-hidden="true" />}
    </button>
  )
}

function BusMap({ asientos, asientosSeleccionados = [], onSeleccionar }) {
  const asientoMap = {}
  asientos.forEach(a => {
    asientoMap[a.numero] = a
  })

  const ocupados    = asientos.filter(a => a.ocupado).length
  const disponibles = asientos.filter(a => !a.ocupado).length
  const maxAlcanzado = asientosSeleccionados.length >= MAX_ASIENTOS

  return (
    <div className="busmap-wrapper animate-slide-up">

      {/* Stats rápidas */}
      <div className="busmap-stats">
        <div className="busmap-stat">
          <span className="busmap-stat-dot dot-disponible" />
          <span>{disponibles} Disponibles</span>
        </div>
        <div className="busmap-stat">
          <span className="busmap-stat-dot dot-ocupado" />
          <span>{ocupados} Ocupados</span>
        </div>
        {asientosSeleccionados.length > 0 && (
          <div className="busmap-stat">
            <span className="busmap-stat-dot dot-seleccionado" />
            <span>
              {asientosSeleccionados.length === 1
                ? `Asiento #${asientosSeleccionados[0]}`
                : `${asientosSeleccionados.length} asientos: #${asientosSeleccionados.join(', #')}`
              }
            </span>
          </div>
        )}
      </div>

      {/* Banner máximo alcanzado */}
      {maxAlcanzado && (
        <div className="busmap-max-banner" role="status">
          <AlertCircle size={15} />
          <span>Máximo {MAX_ASIENTOS} asientos por reserva. Haz clic en uno seleccionado para quitarlo.</span>
        </div>
      )}

      {/* Figura del bus */}
      <div className="bus-figure" aria-label="Mapa visual del bus con 40 asientos" role="img">

        {/* Cabina del conductor */}
        <div className="bus-cab">
          <div className="bus-windshield" aria-hidden="true" />
          <div className="bus-driver">
            <div className="bus-driver-seat" aria-label="Asiento del conductor">
              <FaUserTie />
            </div>
            <span className="bus-driver-label">Conductor</span>
          </div>
          <div className="bus-door-indicator"> 
            <FaDoorOpen />
          </div>
        </div>
        

        {/* Divisor */}
        <div className="bus-divider" aria-hidden="true">
          <span>PASILLO</span>
        </div>

        {/* Asientos */}
        <div className="bus-seats" role="list" aria-label="Asientos del bus">
          {/* Cabecera de columnas */}
          <div className="bus-cols-header" aria-hidden="true">
            <span>A</span>
            <span>B</span>
            <span className="col-pasillo" />
            
            <span>C</span>
            <span>D</span>
          </div>

          {FILAS.map((fila, rowIdx) => (
            <div
              key={rowIdx}
              className="bus-row"
              role="listitem"
              aria-label={`Fila ${rowIdx + 1}`}
            >
              <span className="bus-row-num" aria-hidden="true">{rowIdx + 1}</span>

              {fila.map((num) => {
                if (num === null) {
                  return <div key="pasillo" className="bus-aisle" aria-hidden="true" />
                }
                const asiento = asientoMap[num]
                if (!asiento) {
                  return (
                    <div key={num} className="asiento asiento-placeholder" aria-hidden="true">
                      <span className="asiento-num">{num}</span>
                    </div>
                  )
                }
                return (
                  <Asiento
                    key={num}
                    numero={num}
                    ocupado={asiento.ocupado}
                    seleccionado={asientosSeleccionados.includes(num)}
                    maxAlcanzado={maxAlcanzado}
                    onClick={onSeleccionar}
                  />
                )
              })}
            </div>
          ))}
        </div>

        {/* Parte trasera */}
        <div className="bus-back" aria-hidden="true">
          <span>PARTE TRASERA</span>
        </div>
      </div>

      {/* Leyenda */}
      <div className="busmap-legend" role="note" aria-label="Leyenda de colores">
        <Info size={14} />
        <span>
          Selecciona hasta <strong>{MAX_ASIENTOS} asientos</strong> haciendo clic en los{' '}
          <span className="legend-available">verdes</span>. Vuelve a hacer clic para deseleccionar.
          Los <span className="legend-occupied">rojos</span> ya están reservados.
        </span>
      </div>
    </div>
  )
}

export default BusMap
