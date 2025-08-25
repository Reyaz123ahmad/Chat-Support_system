


import { useState, useEffect } from 'react'
import axios from 'axios'
import ChatWindow from './components/ChatWindow'
import StartChat from './components/StartChat'
import './App.css'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL

function App() {
  const [session, setSession] = useState(null)
  const [userId] = useState(() => `user_${Math.random().toString(36).substr(2, 9)}`)
  const [backendStatus, setBackendStatus] = useState('checking')

  useEffect(() => {
    checkBackendStatus()
    
    // Check backend status every 30 seconds
    const interval = setInterval(checkBackendStatus, 30000)
    return () => clearInterval(interval)
  }, [])

  const checkBackendStatus = () => {
    axios.get(`${API_BASE_URL}/health`)
      .then(res => {
        setBackendStatus('ok')
      })
      .catch(err => {
        setBackendStatus('down')
      })
  }

  const handleSessionStart = (sessionData) => {
    setSession(sessionData)
  }

  const handleEndSession = () => {
    setSession(null)
  }

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-content">
          <div className="header-left">
            <h1>💬 Chat Support</h1>
            <span className="user-id">ID: {userId}</span>
          </div>
          <div className="header-right">
            <div className={`backend-status ${backendStatus}`}>
              <div className="status-dot"></div>
              {backendStatus === 'ok' ? 'Connected' : backendStatus === 'down' ? 'Disconnected' : 'Checking...'}
            </div>
          </div>
        </div>
      </header>

      <main className="app-main">
        {backendStatus === 'checking' && (
          <div className="status-container">
            <div className="loading-spinner"></div>
            <p>Connecting to server...</p>
          </div>
        )}
        
        {backendStatus === 'down' && (
          <div className="error-container">
            <div className="error-icon">⚠</div>
            <h2>Connection Error</h2>
            <p>Unable to connect to the chat server. Please try again later.</p>
            <button 
              onClick={checkBackendStatus} 
              className="retry-button"
            >
              Retry Connection
            </button>
          </div>
        )}
        
        {backendStatus === 'ok' && (
          session ? (
            <ChatWindow 
              session={session} 
              userId={userId} 
              onEndSession={handleEndSession} 
            />
          ) : (
            <StartChat 
              userId={userId} 
              onSessionStart={handleSessionStart} 
            />
          )
        )}
      </main>
    </div>
  )
}

export default App
