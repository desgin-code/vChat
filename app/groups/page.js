'use client'
import React, { useEffect, useState } from 'react'
import { FaSearch, FaPlus } from 'react-icons/fa'
import Header from '../components/auth/Header'
import AvatarPopup from '../components/auth/AvatarPopup'
import Footer from '../components/auth/Footer'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useChat } from '../context/ChatContext'
import api from '../services/api'
import { useSocket } from '../context/SocketContext'
import InviteModal from '../components/InviteModal';

const API_BASE_URL = 'https://api.vchat.ai.in'

export default function Page() {
  const [search, setSearch] = useState('')
  const [chats, setChats] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [token, setToken] = useState(null)
  const [checkingAuth, setCheckingAuth] = useState(true)
  const [selectedContact, setSelectedContact] = useState(null)
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [searchedUser, setSearchedUser] = useState(null)
  const [isPhoneSearch, setIsPhoneSearch] = useState(false)
  const [showInviteModal, setShowInviteModal] = useState(false)

  const router = useRouter()
  const { setCurrentChat } = useChat()
  const socket = useSocket()

  const userId =
    typeof window !== 'undefined'
      ? JSON.parse(localStorage.getItem('user'))?._id
      : null

  const user =
    typeof window !== 'undefined'
      ? JSON.parse(localStorage.getItem('user'))
      : null

  /* ---------------- AUTH ---------------- */
  useEffect(() => {
    const token = localStorage.getItem('accessToken')
    if (!token) return
    setToken(token)
    setCheckingAuth(false)
  }, [])

  /* ---------------- SOCKET ---------------- */
  useEffect(() => {
    if (!socket || !userId) return

    socket.emit('joinUser', userId)

    const handleChatUpdated = async data => {
      setChats(prev => {
        const index = prev.findIndex(c => c._id === data.chatId)

        if (index !== -1) {
          const updatedChat = {
            ...prev[index],
            lastMessage: data.lastMessage,
            unreadCount: data?.unreadCount,
            updatedAt: data.updatedAt,
            isRead: false,
          }

          const newList = [...prev]
          newList.splice(index, 1)

          return [updatedChat, ...newList]
        }

        return prev
      })
    }

    socket.on('chatUpdated', handleChatUpdated)
    return () => socket.off('chatUpdated', handleChatUpdated)
  }, [socket, userId])

  /* ---------------- FETCH CHATS ---------------- */
  useEffect(() => {
    if (checkingAuth) return

    const fetchChats = async () => {
      try {
        setLoading(true)
        const res = await api.get('/chats')
        setChats(res.data.data || [])
      } catch (err) {
        setError('Failed to load chats.')
      } finally {
        setLoading(false)
      }
    }

    fetchChats()
  }, [token, checkingAuth])

  /* ---------------- OPEN CHAT ---------------- */
  const openChat = (id, chat) => {
    setCurrentChat(chat)
    router.push(`/chat/${id}`)
  }

  /* ---------------- SEARCH ---------------- */
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search)
    }, 300)
    return () => clearTimeout(timer)
  }, [search])

  const filteredChats = chats
    .filter(contact => {
      const text = debouncedSearch.toLowerCase()
      return (
        contact.name?.toLowerCase().includes(text) ||
        contact.lastMessage?.toLowerCase().includes(text)
      )
    })
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))

  /* ---------------- SPLIT GROUPS ---------------- */
  const groups = filteredChats.filter(c => c.isGroup)

  console.log("groups", groups)

  /* ---------------- RENDER ITEM ---------------- */
  const renderChatItem = contact => {

    return (
      <div
        key={contact._id}
        onClick={() => openChat(contact._id, contact)}
        className="flex items-center p-4 bg-white border-b hover:bg-gray-50 cursor-pointer"
      >
        <img src={
            contact.avatar
                ? `${API_BASE_URL}${contact.avatar}`
                : "/img/v-logo.png"
        } className="w-14 h-14 rounded-full object-cover" />

        <div className="flex-1 ml-4 overflow-hidden">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2">
              <h4 className="font-semibold text-gray-700 text-xl truncate">
                {contact.name || 'Unnamed'}
              </h4>

              {contact.isGroup && (
                <span className="text-xs bg-gray-200 px-2 py-0.5 rounded">
                  Group
                </span>
              )}
            </div>

            {contact?.unreadCount > 0 && (
              <span className="mx-2 min-w-[25px] h-[25px] flex items-center justify-center bg-[#b78347] text-white text-xs rounded-full px-1">
                {contact.unreadCount > 99 ? '99+' : contact.unreadCount}
              </span>
            )}
          </div>

          <p className="text-gray-500 text-xl truncate">
            {contact.lastMessage || 'No messages yet'}
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col bg-gray-100 xl:w-[400px] xl:m-auto">
      <Header title="Groups List" user={user} />

      <InviteModal
        isOpen={showInviteModal}
        onClose={() => setShowInviteModal(false)}
        contact={searchedUser}
      />

      {/* SEARCH */}
      <div className="px-4 py-2 bg-white flex items-center gap-2 border-b">
        <FaSearch className="text-gray-400" />
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search..."
          className="flex-1 h-10 px-3 rounded-full bg-gray-100 outline-none text-sm"
        />

        <button
          onClick={() => router.push('/groups/new')}
          className="bg-[#124d48] text-white p-2 rounded-full"
        >
          <FaPlus />
        </button>
      </div>

      {/* LIST */}
      <div className="flex-1 overflow-y-auto">
        {loading ? (
          <p className="text-center mt-6 text-gray-500">Loading chats...</p>
        ) : error ? (
          <p className="text-center mt-6 text-red-500">{error}</p>
        ) : (
          <>
            {/* GROUPS */}
            {groups.length > 0 && (
              <>
                <div className="px-4 py-2 bg-gray-100 text-sm font-semibold text-gray-600 sticky top-0">
                  Groups
                </div>
                {groups.map(renderChatItem)}
              </>
            )}
            

            {groups.length === 0 && (
              <div className="text-center mt-10 text-gray-400">
                No groups found
              </div>
            )}
          </>
        )}
      </div>

      <AvatarPopup
        contact={selectedContact}
        onClose={() => setSelectedContact(null)}
        onChatClick={openChat}
      />

      <Footer />
    </div>
  )
}