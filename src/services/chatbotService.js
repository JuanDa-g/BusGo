
const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3000'

/**
 *
 * @param {string} message — Mensaje del usuario
 * @param {Array<{role: string, content: string}>} history — Historial de la conversación
 * @returns {Promise<string>} — Respuesta del bot
 */
export async function sendChatMessage(message, history = []) {
  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), 30000) 

  try {
    const response = await fetch(`${BACKEND_URL}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message, history }),
      signal: controller.signal,
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      throw new Error(errorData.error || `Error ${response.status}`)
    }

    const data = await response.json()
    return data.response
  } catch (error) {
    if (error.name === 'AbortError') {
      throw new Error('La respuesta tardó demasiado. Intenta de nuevo.')
    }
    throw error
  } finally {
    clearTimeout(timeoutId)
  }
}

/**
 * Verifica que el backend esté disponible.
 * @returns {Promise<boolean>}
 */
export async function checkBackendHealth() {
  try {
    const response = await fetch(`${BACKEND_URL}/api/health`, {
      signal: AbortSignal.timeout(5000),
    })
    return response.ok
  } catch {
    return false
  }
}
