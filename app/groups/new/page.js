'use client'
import React, { useEffect, useState } from 'react'
import { FaSearch } from 'react-icons/fa'
import Header from '../../components/auth/Header'
import Footer from '../../components/auth/Footer'
import { useRouter } from 'next/navigation'
import api from '../../services/api'

const API_BASE_URL = 'https://api.vchat.ai.in'

export default function CreateGroupPage() {
  const [groupName, setGroupName] = useState('')
  const [contacts, setContacts] = useState([])
  const [selectedUsers, setSelectedUsers] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const router = useRouter()

  /* ---------------- FETCH CONTACTS ---------------- */
  useEffect(() => {
    const fetchContacts = async () => {
      try {
        setLoading(true)
        const res = await api.get('/contacts')
        console.log('Contacts', res)
        setContacts(res.data.contacts || [])
      } catch (err) {
        setError('Failed to load contacts')
      } finally {
        setLoading(false)
      }
    }

    fetchContacts()
  }, [])

  console.log('Contacts', contacts)

  /* ---------------- SELECT USER ---------------- */
  const toggleUser = (id) => {
    setSelectedUsers(prev =>
      prev.includes(id)
        ? prev.filter(u => u !== id)
        : [...prev, id]
    )
  }

  /* ---------------- CREATE GROUP ---------------- */
  const handleCreateGroup = async () => {
    if (!groupName.trim()) {
      alert('Group name required')
      return
    }

    if (selectedUsers.length < 2) {
      alert('Select at least 2 users')
      return
    }

    try {
      const res = await api.post('/chats/group', {
        name: groupName,
        users: selectedUsers,
      })

      const newGroup = res.data.data

      router.push(`/chat/${newGroup._id}`)
    } catch (err) {
      console.error(err)
      alert('Failed to create group')
    }
  }

  /* ---------------- SEARCH FILTER ---------------- */
  const filteredContacts = contacts.filter(c =>
    c.name?.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="min-h-screen flex flex-col bg-gray-100 xl:w-[400px] xl:m-auto">
      <Header title="Create Group" />

      {/* GROUP NAME */}
      <div className="p-4 bg-white border-b">
        <input
          value={groupName}
          onChange={(e) => setGroupName(e.target.value)}
          placeholder="Enter group name"
          className="w-full p-3 border rounded-lg outline-none"
        />
      </div>

      {/* SEARCH */}
      <div className="px-4 py-2 bg-white flex items-center gap-2 border-b">
        <FaSearch className="text-gray-400" />
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search contacts..."
          className="flex-1 h-10 px-3 rounded-full bg-gray-100 outline-none text-sm"
        />
      </div>

      {/* CONTACT LIST */}
      <div className="flex-1 overflow-y-auto">
        {loading ? (
          <p className="text-center mt-6 text-gray-500">Loading...</p>
        ) : error ? (
          <p className="text-center mt-6 text-red-500">{error}</p>
        ) : (
          filteredContacts.map(contact => {
            const isSelected = selectedUsers.includes(contact._id)

            return (
              <div
                key={contact._id}
                onClick={() => toggleUser(contact._id)}
                className="flex items-center p-4 bg-white border-b cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={isSelected}
                  onChange={() => toggleUser(contact._id)}
                  className="mr-3"
                />

                <img
                  src={
                    contact.avatar
                      ? `${API_BASE_URL}${contact.avatar}`
                      : '/img/v-logo.png'
                  }
                  className="w-12 h-12 rounded-full object-cover"
                />

                <div className="ml-3">
                  <p className="font-semibold">{contact.name}</p>
                </div>
              </div>
            )
          })
        )}
      </div>

      {/* CREATE BUTTON */}
      <div className="p-4 bg-white border-t">
        <button
          onClick={handleCreateGroup}
          className="w-full bg-[#124d48] text-white py-3 rounded-full font-semibold"
        >
          Create Group ({selectedUsers.length})
        </button>
      </div>

      <Footer />
    </div>
  )
}