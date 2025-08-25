

import { useState, useEffect, useRef } from 'react'
import io from 'socket.io-client'
import axios from 'axios'
import MessageList from './MessageList'
import MessageInput from './MessageInput'
import './ChatWindow.css'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL
const SOCKET_URL = import.meta.env.VITE_SOCKET_URL

const ChatWindow = ({ session, userId, onEndSession }) => {
  const [messages, setMessages] = useState([])
  const [socket, setSocket] = useState(null)
  const [isConnected, setIsConnected] = useState(false)
  const [loadingHistory, setLoadingHistory] = useState(true)
  const messagesEndRef = useRef(null)

  useEffect(() => {
    const newSocket = io(SOCKET_URL, {
      auth: {
        token: userId
      }
    })

    setSocket(newSocket)

    newSocket.on('connect', () => {
      setIsConnected(true)
      console.log('Connected to server')
      newSocket.emit('join_session', { sessionId: session.id })
    })

    newSocket.on('session_joined', () => {
      console.log('Joined session:', session.id)
      loadMessageHistory()
    })

    newSocket.on('new_message', (message) => {
      setMessages(prev => [...prev, message])
    })

    newSocket.on('error', (error) => {
      console.error('Socket error:', error)
    })

    newSocket.on('disconnect', () => {
      setIsConnected(false)
      console.log('Disconnected from server')
    })

    return () => {
      newSocket.disconnect()
    }
  }, [session.id, userId])

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const loadMessageHistory = async () => {
    try {
      const response = await axios.get(
        `${API_BASE_URL}/messages/${session.id}`,
        {
          headers: {
            Authorization: userId
          }
        }
      )
      setMessages(response.data)
    } catch (error) {
      console.error('Failed to load message history:', error)
    } finally {
      setLoadingHistory(false)
    }
  }

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  const sendMessage = (content) => {
    if (socket && content.trim()) {
      socket.emit('send_message', {
        sessionId: session.id,
        content: content.trim()
      })
    }
  }

  const endSession = async () => {
    try {
      await axios.post(
        `${API_BASE_URL}/session/${session.id}/end`,
        {},
        {
          headers: {
            Authorization: userId
          }
        }
      )
      onEndSession()
    } catch (error) {
      console.error('Failed to end session:', error)
    }
  }

  return (
    <div className="chat-window-container">
      <div className="chat-header">
        <div className="chat-header-info">
          <div className="agent-avatar">
            {session.agentId ? session.agentId.charAt(0).toUpperCase() : 'A'}
          </div>
          <div className="chat-details">
            <h2>Support Agent {session.agentId}</h2>
            <div className="connection-status">
              <span className={`status-indicator ${isConnected ? 'connected' : 'disconnected'}`}></span>
              {isConnected ? 'Connected' : 'Disconnected'}
            </div>
          </div>
        </div>
        <button onClick={endSession} className="end-session-button">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
            <path fillRule="evenodd" d="M5.47 5.47a.75.75 0 0 1 1.06 0L12 10.94l5.47-5.47a.75.75 0 1 1 1.06 1.06L13.06 12l5.47 5.47a.75.75 0 1 1-1.06 1.06L12 13.06l-5.47 5.47a.75.75 0 0 1-1.06-1.06L10.94 12 5.47 6.53a.75.75 0 0 1 0-1.06Z" clipRule="evenodd" />
          </svg>
          End Session
        </button>
      </div>

      <div className="chat-content">
        {loadingHistory ? (
          <div className="loading-state">
            <div className="loading-spinner"></div>
            <p>Loading messages...</p>
          </div>
        ) : (
          <MessageList messages={messages} userId={userId} />
        )}
        <div ref={messagesEndRef} />
      </div>

      <MessageInput onSendMessage={sendMessage} disabled={!isConnected} />
    </div>
  )
}

export default ChatWindow

