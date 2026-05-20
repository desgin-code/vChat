'use client'
import React, { useEffect, useState } from 'react'
import { FaSearch, FaPlus, FaBan } from 'react-icons/fa'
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
  const [selectedContact, setSelectedContact] = useState(null);
  const [success, setSuccess] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [searchedUser, setSearchedUser] = useState(null)
  const [isPhoneSearch, setIsPhoneSearch] = useState(false)
  const [showInviteModal, setShowInviteModal] = useState(false);

  const router = useRouter()
  const { setCurrentChat } = useChat()
  const socket = useSocket()

  const userId =
    typeof window !== 'undefined'
      ? JSON.parse(localStorage.getItem('user'))?._id
      : null

  const user = typeof window !== 'undefined' ? JSON.parse(localStorage.getItem('user')) : null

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

    // ✅ join personal room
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

      // fetch full chat ONLY if missing
      try {
        const res = await api.get(`/chats/${data.chatId}`)

        setChats(prev => {
          const exists = prev.some(c => c._id === data.chatId)
          if (exists) return prev

          return [
            {
              ...res.data,
              lastMessage: data.lastMessage,
              unreadCount: data?.unreadCount,
              updatedAt: data.updatedAt,
              isRead: false,
            },
            ...prev,
          ]
        })
      } catch (err) {
        console.error('Failed to fetch chat', err)
      }
    }

    socket.on('chatUpdated', handleChatUpdated)

    return () => {
      socket.off('chatUpdated', handleChatUpdated)
    }
  }, [socket, userId])


  /* ---------------- FETCH CHATS ---------------- */
  useEffect(() => {
    if (checkingAuth) return;

    // ✅ 1. Load from cache instantly
    const cachedChats = localStorage.getItem("chats");

    if (cachedChats) {
      setChats(JSON.parse(cachedChats));
    }

    // ✅ 2. Fetch fresh data in background
    const fetchChats = async () => {
      try {
        setLoading(true);

        const res = await api.get('/chats');

        const chatsData = res.data.data || [];

        setChats(chatsData);

        // ✅ 3. Update cache
        localStorage.setItem("chats", JSON.stringify(chatsData));

      } catch (err) {
        console.error(err);
        setError('Failed to load chats.');
      } finally {
        setLoading(false);
      }
    };

    fetchChats();

  }, [checkingAuth]);


  /* ---------------- OPEN CHAT ---------------- */
  const openChat = (id, chat) => {
    setCurrentChat(chat)
    router.push(`/chat/${id}`)
  }

  /* ---------------- Contacts ---------------- */

  const saveContact = (contact) => {

    if (contact) {
      router.push(`/contacts/new/${contact.otherUser}`);
    }

  };

  /*---------------- Search -------------------*/
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search)
    }, 300)

    return () => clearTimeout(timer)
  }, [search])
  const filteredChats = chats.filter(contact => {
  const searchText = debouncedSearch.toLowerCase()

  return (
      contact.name?.toLowerCase().includes(searchText) ||
      contact.lastMessage?.toLowerCase().includes(searchText)
    )
  }).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))

  const escapeRegex = (text) => {
    return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  }

  const highlight = (text) => {
    if (!search) return text

    const safeSearch = escapeRegex(search)
    const regex = new RegExp(`(${safeSearch})`, 'gi')

    return text.replace(regex, '<mark>$1</mark>')
  }

  useEffect(() => {
    const isPhone = /^[0-9]{10}$/.test(search) // adjust for your format
    setIsPhoneSearch(isPhone)
  }, [search])

  useEffect(() => {
    const fetchUserByPhone = async () => {
      if (!isPhoneSearch) {
        setSearchedUser(null)
        return
      }

      try {
        const res = await api.get(`/users/search?phone=${search}`)
        setSearchedUser(res.data.data || null)
      } catch (err) {
        console.log(err)
        setSearchedUser()
      }
    }

    fetchUserByPhone()
  }, [search, isPhoneSearch])

  const handleCreateChat = async (contact) => {
    console.log(contact)
  try {
    setLoading(true);

    const res = await api.post('/chats', {
      participants: [contact._id],
    });

    if (res.data.success) {
      router.push(`/chat/${res.data.data._id}`);
    } else if (res.data.message === 'User not registered') {
      setSelectedContact(contact);
      setShowInviteModal(true);
    }

  } catch (err) {
    console.error(err);
    setError('Failed to create chat.');
  } finally {
    setLoading(false);
  }
};

const isAlreadyInChats = filteredChats.some(
  
  chat => chat.otherUser === searchedUser?._id
);

const invite = () => {
  setShowInviteModal(true);
}

  


  return (
    <div className="min-h-screen flex flex-col bg-gray-100 xl:w-[400px] xl:m-auto">
      <Header title="Chat List" user={user} />
      <InviteModal
          isOpen={showInviteModal}
          onClose={() => setShowInviteModal(false)}
          contact={searchedUser}
      />

      <div className="px-4 py-2 bg-white flex items-center gap-2 border-b">
        <FaSearch className="text-gray-400" />
        <input
          type="text"
          placeholder="Search..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="flex-1 h-10 px-3 rounded-full bg-gray-100 outline-none text-sm"
        />
      </div>

      <div className="flex-1 overflow-y-auto">
        {isPhoneSearch && searchedUser && !isAlreadyInChats && (
          <div className="p-4 bg-white border-b">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <img
                  src={searchedUser.profilePic 
                    ? `${API_BASE_URL}${searchedUser.profilePic}` 
                    : '/img/v-logo.png'}
                  className="w-12 h-12 rounded-full"
                />
                <div>
                  {/* <h4 className="font-semibold">{searchedUser?.name}</h4> */}
                  <p className="text-sm text-gray-500">
                    {searchedUser.phoneNumber}
                  </p>
                </div>
              </div>

              {
                searchedUser?.name ? (
                <button
                  onClick={() => handleCreateChat(searchedUser)}
                  className="px-4 py-2 bg-[#124d48] text-white rounded-full text-sm"
                >
                  Chat
                </button>
                  ) : (
                    <button
                  onClick={() => invite()}
                  className="px-4 py-2 bg-[#124d48] text-white rounded-full text-sm"
                >
                  Invite
                </button>
                )
              }

              
            </div>
          </div>
        )}
        {loading ? (
          <p className="text-center mt-6 text-gray-500">
            Loading chats...
          </p>
        ) : error ? (
          <p className="text-center mt-6 text-red-500">
            {error}
          </p>
        ) : filteredChats.length > 0 ? (
            filteredChats.map(contact => (
              (contact.lastMessage || isPhoneSearch) &&  (
                <div
              key={contact._id}
              onClick={() => openChat(contact._id, contact)}
              className="flex items-center p-4 bg-white border-b hover:bg-gray-50 cursor-pointer"
            >

              <img
                src={contact.avatar ? `${API_BASE_URL}${contact.avatar}` : '/img/v-logo.png'}
                className="w-14 h-14 rounded-full object-cover cursor-pointer"
                onClick={(e) => {
                  e.stopPropagation()
                  setSelectedContact(contact)
                }}
              />

              <div className="flex-1 ml-4 overflow-hidden">

                <div className="flex justify-between items-center ">
                  <h4 className="font-semibold text-gray-700 text-xl truncate" dangerouslySetInnerHTML={{ __html: highlight(contact.name) }} />
                  <div className="flex items-center ">
                    {contact?.unreadCount > 0 && (
                    <span className="mx-2 min-w-[25px] h-[25px] flex items-center justify-center bg-[#b78347] text-white text-xs rounded-full px-1">
                      {contact?.unreadCount > 99 ? "99+" : contact?.unreadCount}
                    </span>
                  )}
                  {!contact?.isContact && (

                    <button
                      className="flex items-center justify-center w-6 h-6 rounded-full bg-[#657876] text-white hover:bg-[#364153] transition-transform duration-200 transform cursor-pointer hover:scale-110"
                      onClick={(e) => {
                        e.stopPropagation();
                        saveContact(contact);
                      }}
                    >
                      <FaPlus size={10} />

                    </button>


                  )}
                  </div>

                </div>

                {
                  !contact.isRead ? (
                    <p className="text-gray-500 text-xl font-medium truncate">
                      {contact.lastMessage || "No messages yet"}
                    </p>
                  ) : (
                    <p className="text-gray-500 text-xl truncate">
                      {contact.lastMessage || "No messages yet"}
                    </p>
                  )
                }
              </div>
            </div>
              )
            
          ))
        ) : (
          !isPhoneSearch &&
            (
              <div className="flex flex-col items-center justify-center mt-12 space-y-3">
            <p className="text-center mt-10 text-gray-400">
              {search ? "No results found" : "No chats found"}
            </p>
              {
                !search && (
                  <Link href="/contacts/new" className="px-4 py-2 bg-[#124d48] text-white rounded-full text-sm font-medium hover:bg-[#0f3a35] transition">Add Contact</Link>
                )
              }
            </div>
            )
          
          
        )}
      </div>

      <AvatarPopup
        contact={selectedContact}
        onClose={() => setSelectedContact(null)}
        onChatClick={openChat}
        fromPage="chatListPage"
      />

      <Footer />


    </div>
  )
}
