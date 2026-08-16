import { useState } from 'react'
import { AuthProvider } from './contexts/AuthContext'
import Navbar from './components/Navbar'
import Viajes from './pages/Viajes'
import ChatbotWidget from './components/ChatbotWidget'
import './App.css'

function App() {
  const [paso, setPaso] = useState(1)
  const [chatbotAbierto, setChatbotAbierto] = useState(false)

  return (
    <AuthProvider>
      <div className="app-layout">
        <Navbar
          paso={paso}
          onChatbot={() => setChatbotAbierto(true)}
        />

        <main className="app-main" id="main-content">
          <Viajes onPasoChange={setPaso} />
        </main>

        <ChatbotWidget
          isOpen={chatbotAbierto}
          onOpen={() => setChatbotAbierto(true)}
          onClose={() => setChatbotAbierto(false)}
        />
      </div>
    </AuthProvider>
  )
}

export default App
