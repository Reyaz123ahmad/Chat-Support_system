import { useState } from 'react'
import axios from 'axios'
import './StartChat.css'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

const StartChat = ({ userId, onSessionStart }) => {
  const [isStarting, setIsStarting] = useState(false)
  const [error, setError] = useState('')

  const startChatSession = async () => {
    setIsStarting(true)
    setError('')
    
    try {
      const response = await axios.post(
        `${API_BASE_URL}/session/start`,
        {},
        {
          headers: {
            Authorization: userId
          }
        }
      )
      
      onSessionStart({
        id: response.data.sessionId,
        agentId: response.data.agentId
      })
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to start chat session')
    } finally {
      setIsStarting(false)
    }
  }

  return (
    <div className="start-chat-container">
      <div className="start-chat-card">
        <div className="start-chat-icon">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
            <path d="M4.804 21.644A6.707 6.707 0 0 0 6 21.75a6.721 6.721 0 0 0 3.583-1.029c.774.182 1.584.279 2.417.279 5.322 0 9.75-3.97 9.75-9 0-5.03-4.428-9-9.75-9s-9.75 3.97-9.75 9c0 2.409 1.025 4.587 2.674 6.192.232.226.277.428.254.543a3.73 3.73 0 0 1-.814 1.686.75.75 0 0 0 .44 1.223zM8.25 10.875a1.125 1.125 0 1 0 0 2.25 1.125 1.125 0 0 0 0-2.25zM10.875 12a1.125 1.125 0 1 1 2.25 0 1.125 1.125 0 0 1-2.25 0zm4.875-1.125a1.125 1.125 0 1 0 0 2.25 1.125 1.125 0 0 0 0-2.25z" />
          </svg>
        </div>
        <h2>Start Support Session</h2>
        <p>Get immediate assistance from our support team</p>
        
        {error && <div className="error-message">{error}</div>}
        
        <button 
          onClick={startChatSession} 
          disabled={isStarting}
          className="start-chat-button"
        >
          {isStarting ? (
            <>
              <span className="button-spinner"></span>
              Connecting...
            </>
          ) : (
            'Start Chat Session'
          )}
        </button>
        
        <div className="support-info">
          <h4>What to expect:</h4>
          <ul>
            <li>Quick connection with an available agent</li>
            <li>Secure and private conversation</li>
            <li>Chat history saved for your reference</li>
          </ul>
        </div>
      </div>
    </div>
  )
}

export default StartChat
