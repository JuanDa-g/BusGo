import { useState, useRef, useEffect } from 'react'
import { MessageCircle, X, Bot, Send, Loader2 } from 'lucide-react'
import { sendChatMessage } from '../services/chatbotService'
import './ChatbotWidget.css'

const SUGGESTIONS = [
  { text: '🚌 Rutas desde Bogotá', message: '¿Qué rutas hay disponibles desde Bogotá?' },
  { text: '🗺️ Ver ciudades', message: '¿Qué ciudades tienen servicio de bus?' },
  
]

const WELCOME_MESSAGE = {
  role: 'assistant',
  content:
    '¡Hola! 👋 Soy el asistente virtual de **BusGo**.\n\nPuedo ayudarte a:\n🔍 Buscar rutas y viajes disponibles\n💰 Consultar precios y horarios\n🗺️ Recomendar destinos en Colombia\n\n¿En qué te puedo ayudar?',
}

function ChatbotWidget({ isOpen, onClose, onOpen }) {
  const [messages, setMessages] = useState([WELCOME_MESSAGE])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const bodyRef = useRef(null)
  const inputRef = useRef(null)

  useEffect(() => {
    if (bodyRef.current) {
      bodyRef.current.scrollTo({
        top: bodyRef.current.scrollHeight,
        behavior: 'smooth',
      })
    }
  }, [messages, isLoading])

  useEffect(() => {
    if (isOpen && inputRef.current) {
      const timer = setTimeout(() => inputRef.current.focus(), 350)
      return () => clearTimeout(timer)
    }
  }, [isOpen])

  const handleSend = async (text) => {
    const messageText = (text || input).trim()
    if (!messageText || isLoading) return

    const userMsg = { role: 'user', content: messageText }
    const updatedMessages = [...messages, userMsg]
    setMessages(updatedMessages)
    setInput('')
    setIsLoading(true)

    try {
      const history = updatedMessages.slice(1).map((m) => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        content: m.content,
      }))

      const response = await sendChatMessage(messageText, history)
      setMessages((prev) => [...prev, { role: 'assistant', content: response }])
    } catch (error) {
      console.error('Chatbot error:', error)
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content:
            'Lo siento, hubo un error al procesar tu mensaje. Verifica que el servidor esté corriendo e intenta de nuevo. 😅',
        },
      ])
    } finally {
      setIsLoading(false)
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const formatMessage = (text) => {
    return text
      .split('\n')
      .map((line) => {
        // Bold **text**
        line = line.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
        // Italic *text*  (but not inside <strong>)
        line = line.replace(/(?<!\*)\*(?!\*)(.+?)(?<!\*)\*(?!\*)/g, '<em>$1</em>')
        return line || '<br/>'
      })
      .join('\n')
  }

  return (
    <>
      {/* ── FAB Button ── */}
      {!isOpen && (
        <button
          id="btn-chatbot-fab"
          className="chatbot-fab"
          onClick={onOpen}
          aria-label="Abrir asistente virtual"
          title="Asistente Virtual"
        >
          <MessageCircle size={24} />
          <span className="chatbot-fab-badge" aria-hidden="true">
            <Bot size={10} />
          </span>
        </button>
      )}

      {/* ── Chat Panel ── */}
      {isOpen && (
        <div
          className="chatbot-panel animate-slide-up"
          role="dialog"
          aria-modal="true"
          aria-label="Asistente Virtual"
        >
          {/* Header */}
          <div className="chatbot-header">
            <div className="chatbot-header-info">
              <div className="chatbot-avatar">
                <Bot size={20} />
                <span className="chatbot-status-dot" aria-hidden="true" />
              </div>
              <div>
                <h3 className="chatbot-title">Asistente BusGo</h3>
                <p className="chatbot-subtitle">
                  {isLoading ? (
                    <span className="chatbot-typing-label">
                      Escribiendo
                      <span className="chatbot-typing-dots">
                        <span>.</span><span>.</span><span>.</span>
                      </span>
                    </span>
                  ) : (
                    'Impulsado por Gemini AI ✨'
                  )}
                </p>
              </div>
            </div>
            <button
              id="btn-chatbot-cerrar"
              className="chatbot-close-btn"
              onClick={onClose}
              aria-label="Cerrar asistente virtual"
            >
              <X size={16} />
            </button>
          </div>

          {/* Body — Messages */}
          <div className="chatbot-body" ref={bodyRef}>
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`chatbot-message chatbot-message-${
                  msg.role === 'user' ? 'user' : 'bot'
                } animate-msg-in`}
                style={{ animationDelay: `${Math.min(idx * 40, 200)}ms` }}
              >
                {msg.role === 'assistant' && (
                  <div className="chatbot-msg-avatar">
                    <Bot size={14} />
                  </div>
                )}
                <div
                  className="chatbot-msg-bubble"
                  dangerouslySetInnerHTML={{ __html: formatMessage(msg.content) }}
                />
              </div>
            ))}

            {/* Typing indicator */}
            {isLoading && (
              <div className="chatbot-message chatbot-message-bot animate-msg-in">
                <div className="chatbot-msg-avatar">
                  <Bot size={14} />
                </div>
                <div className="chatbot-msg-bubble chatbot-typing-bubble">
                  <span className="typing-dot" />
                  <span className="typing-dot" />
                  <span className="typing-dot" />
                </div>
              </div>
            )}

            {/* Quick suggestions — only at the start */}
            {messages.length <= 1 && !isLoading && (
              <div className="chatbot-suggestions animate-msg-in" style={{ animationDelay: '200ms' }}>
                {SUGGESTIONS.map((s, i) => (
                  <button
                    key={i}
                    className="chatbot-chip"
                    onClick={() => handleSend(s.message)}
                  >
                    {s.text}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Footer — Input */}
          <div className="chatbot-footer">
            <input
              ref={inputRef}
              id="input-chatbot"
              type="text"
              className="chatbot-input"
              placeholder="Escribe tu pregunta..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={isLoading}
              aria-label="Campo de texto del chatbot"
            />
            <button
              id="btn-chatbot-enviar"
              className="chatbot-send-btn"
              onClick={() => handleSend()}
              disabled={!input.trim() || isLoading}
              aria-label="Enviar mensaje"
            >
              {isLoading ? (
                <Loader2 size={16} className="loading-spin" />
              ) : (
                <Send size={16} />
              )}
            </button>
          </div>
        </div>
      )}
    </>
  )
}

export default ChatbotWidget
