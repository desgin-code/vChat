'use client'
import { createContext, useContext, useEffect, useState } from 'react'
import { io } from 'socket.io-client'
import api from '../services/api'

const SocketContext = createContext(null)
const SOCKET_URL = 'https://api.vchat.ai.in'

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null)
  const [token, setToken] = useState(null)

  // detect token changes
  useEffect(() => {
    const loadToken = () => {
      const t = localStorage.getItem('accessToken')
      setToken(t)
    }

    loadToken()

    window.addEventListener("tokenUpdated", loadToken)

    return () => window.removeEventListener("tokenUpdated", loadToken)
  }, [])

  useEffect(() => {
    if (!token) return

    const s = io(SOCKET_URL, {
      auth: { token },
      transports: ['websocket'],
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 1000,
    })

    s.on("connect", () => {
      console.log("✅ socket connected", s.id)
    })

    s.on("connect_error", async (err) => {
      console.log("socket error", err.message)

      if (err.message === "Unauthorized") {
        try {
          const res = await api.post('/auth/refresh')
          const newToken = res.data.accessToken

          localStorage.setItem("accessToken", newToken)
          setToken(newToken)

          s.auth.token = newToken
          s.connect()

        } catch {
          window.location.href = "/login"
        }
      }
    })

    setSocket(s)

    return () => s.disconnect()

  }, [token])

  return (
    <SocketContext.Provider value={socket}>
      {children}
    </SocketContext.Provider>
  )
}

export const useSocket = () => useContext(SocketContext)