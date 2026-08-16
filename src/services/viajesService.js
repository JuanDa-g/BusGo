import { supabase } from './supabase'

export async function getCiudades() {
  const { data, error } = await supabase
    .from('ciudades')
    .select('id, nombre, departamentos(nombre)')
    .order('nombre')

  if (error) throw error
  return data
}

export async function getViajes({ origenId, destinoId, fecha } = {}) {
  const buildQuery = (includeBuses) => {
    const selectStr = includeBuses
      ? `id, bus_id, fecha, hora_salida, precio,
         rutas!viajes_ruta_id_fkey(
           id,
           origen:ciudades!rutas_ciudad_origen_id_fkey(id, nombre),
           destino:ciudades!rutas_ciudad_destino_id_fkey(id, nombre)
         ),
         buses(id, placa, capacidad)`
      : `id, bus_id, fecha, hora_salida, precio,
         rutas!viajes_ruta_id_fkey(
           id,
           origen:ciudades!rutas_ciudad_origen_id_fkey(id, nombre),
           destino:ciudades!rutas_ciudad_destino_id_fkey(id, nombre)
         )`

    let q = supabase
      .from('viajes')
      .select(selectStr)
      .order('fecha')
      .order('hora_salida')

    if (fecha)     q = q.eq('fecha', fecha)
    return q
  }

  let { data, error } = await buildQuery(true)

  if (error) {
    console.warn('Retrying viajes query without buses join:', error.message)
    ;({ data, error } = await buildQuery(false))
  }

  if (error) throw error

  let result = data || []
  if (origenId)   result = result.filter(v => v.rutas?.origen?.id  === origenId)
  if (destinoId)  result = result.filter(v => v.rutas?.destino?.id === destinoId)

  if (fecha) {
    const hoy = new Date()
    const fechaHoy = `${hoy.getFullYear()}-${String(hoy.getMonth() + 1).padStart(2, '0')}-${String(hoy.getDate()).padStart(2, '0')}`

    if (fecha === fechaHoy) {
      const horaActual = `${String(hoy.getHours()).padStart(2, '0')}:${String(hoy.getMinutes()).padStart(2, '0')}:${String(hoy.getSeconds()).padStart(2, '0')}`
      result = result.filter(v => v.hora_salida > horaActual)
    }
  }

  return result
}

/**
 * Obtiene los 40 asientos de un bus con su estado de reserva
 * para un viaje específico
 */
export async function getAsientosConEstado(busId, viajeId) {
  const { data: asientos, error: errorAsientos } = await supabase
    .from('asientos')
    .select('id, numero')
    .eq('bus_id', busId)
    .order('numero')

  if (errorAsientos) throw errorAsientos

  let reservas = []
  const { data: reservasData, error: errorReservas } = await supabase
    .from('reservas')
    .select('asiento_id, estado')
    .eq('viaje_id', viajeId)

  if (!errorReservas && reservasData) {
    reservas = reservasData.filter(r =>
      !r.estado || ['confirmada', 'pagado', 'pendiente', 'pagado'].includes(r.estado)
    )
  }

  const ocupados = new Set(reservas.map(r => r.asiento_id))

  return (asientos || []).map(asiento => ({
    ...asiento,
    ocupado: ocupados.has(asiento.id)
  }))
}


export async function reservarAsiento({ viajeId, asientoId, usuarioId = null }) {
  const { data: existing } = await supabase
    .from('reservas')
    .select('id')
    .eq('viaje_id', viajeId)
    .eq('asiento_id', asientoId)
    .maybeSingle()

  if (existing) {
    throw new Error('Este asiento ya fue reservado. Por favor elige otro.')
  }

  const payload = {
    usuario_id: usuarioId,
    viaje_id: viajeId,
    asiento_id: asientoId,
    estado: 'confirmada',
  }

  const { data, error } = await supabase
    .from('reservas')
    .insert([payload])
    .select()
    .single()

  if (error) {
    if (error.code === '23505') {
      throw new Error('Este asiento ya fue reservado. Por favor elige otro.')
    }
    if (error.code === '42703') {
      const { error: error2 } = await supabase
        .from('reservas')
        .insert([{ viaje_id: viajeId, asiento_id: asientoId }])
      if (error2) throw error2
      return { viaje_id: viajeId, asiento_id: asientoId }
    }
    throw error
  }

  return data
}

export async function getAsientosDisponibles(busId, viajeId) {
  const asientos = await getAsientosConEstado(busId, viajeId)
  const disponibles = asientos.filter(a => !a.ocupado).length
  return { total: asientos.length, disponibles }
}
