'use client'

import { ChatProvider } from './context/ChatContext'
import { SocketProvider } from './context/SocketContext'
import LoaderWrapper from './components/LoaderWrapper'

export default function Providers({ children }) {
  return (
    <ChatProvider>
      <LoaderWrapper>
        <SocketProvider>
          {children}
        </SocketProvider>
      </LoaderWrapper>
    </ChatProvider>
  )
}
