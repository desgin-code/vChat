'use client'
import React, { useEffect, useState } from 'react';
import { FaSearch } from 'react-icons/fa';
import Header from '../components/auth/Header';
import AvatarPopup from '../components/auth/AvatarPopup'
import Footer from '../components/auth/Footer';
import { useRouter } from 'next/navigation';
import Cookies from 'js-cookie';
import Link from 'next/link';
import InviteModal from '../components/InviteModal';
import api from '../services/api';
import { FaEllipsisV, FaTrash, FaPen, FaBan } from "react-icons/fa";
import { useChat } from '../context/ChatContext';


const API_BASE_URL = 'https://api.vchat.ai.in'

export default function Page() {
    const [search, setSearch] = useState('');
    const [contacts, setContacts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [token, setToken] = useState('');
    const [showInviteModal, setShowInviteModal] = useState(false);
    const [selectedContact, setSelectedContact] = useState(null);
    const [selectedContactProfile, setSelectedContactProfile] = useState(null)
    const [checkingAuth, setCheckingAuth] = useState(true);
    const [openMenuContactId, setOpenMenuContactId] = useState(null);


    const router = useRouter();
    const { setCurrentChat } = useChat()

    useEffect(() => {
        const token = localStorage.getItem('accessToken')
        if (!token) return
        setToken(token)
        setCheckingAuth(false)
    }, [])

    // Fetch contacts from API
    useEffect(() => {
        if (checkingAuth) return
        const fetchContacts = async () => {
            try {
                setLoading(true);
                const { data } = await api.get('/contacts');
                setContacts(data.contacts || []);

            } catch (err) {
                console.error(err);
                setError('Failed to load contacts.');
            } finally {
                setLoading(false);
            }
        };

        fetchContacts();
    }, [token, router]);

    console.log(contacts)


    const handleDeleteContact = async (contactId) => {
        try {

            const isConfirmed = confirm('Are you sure to delete this contact?');
            if (!isConfirmed) return;

            const response = await api.delete(`/contacts/${contactId}`);

            if (response.status === 200) {

                alert("Contact deleted successfully");

                setContacts(prev => prev.filter(contact => contact._id !== contactId));
            } else {
                console.error("Failed to delete contact", response.data);
            }
        } catch (error) {
            console.error("Error deleting contact:", error);
        }
    };

    const handleUnblockUser = (userId) => {
        const isConfirmed = window.confirm("Are you sure you want to unblock this user?");
        if (!isConfirmed) return;
        api.put(`/contacts/unblock/${userId}`)
          .then((res) => {
            if (res.status === 200) {
              alert("User has been unblocked successfully!");



            }
          })
          .catch((err) => {
            console.error(err);
            alert("Failed to unblock user.");
          });
    };


    const filteredContacts = contacts.filter((contact) => {
    const query = search.toLowerCase();

    return (
        contact.name?.toLowerCase().includes(query) ||
        contact.phoneNumber?.toLowerCase().includes(query)
    );
    });

    const openChat = async (contact) => {
        try {
            setLoading(true);

            const res = await api.post(
                '/chats',
                {
                    participants: [contact._id],
                }
            );

            if (res.data.success) {
                setCurrentChat(res.data.data)
                router.push(`/chat/${res.data.data._id}`);
            }
            else if (res.data.message === 'User not registered') {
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

   


    return (

        <div className="min-h-screen xl:w-[400px] xl:m-auto flex flex-col bg-gray-100">
            <Header title="Contacts List" />
            <InviteModal
                isOpen={showInviteModal}
                onClose={() => setShowInviteModal(false)}
                contact={selectedContact}
            />


            {/* Search */}
            <div className="px-4 py-2 bg-white flex items-center gap-2 border-b border-gray-200">
                <FaSearch className="text-gray-400" />
                <input
                    type="text"
                    placeholder="Search..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="flex-1 h-10 px-3 rounded-full bg-gray-100 outline-none text-sm"
                />
            </div>

            {/* Contacts List */}
            <div className="flex-1 overflow-y-auto">
                {loading ? (
                    <p className="text-center mt-6 text-gray-500">Loading contacts...</p>
                ) : error ? (
                    <p className="text-center mt-6 text-red-500">{error}</p>
                ) : filteredContacts.length > 0 ? (
                    filteredContacts.map((contact) => (
                        <div
                            key={contact._id}
                            className="flex items-center justify-between p-4 bg-white border-b border-gray-200 hover:bg-gray-50 cursor-pointer"
                            onClick={() => openChat(contact)}
                        >
                            <div className="relative flex-shrink-0">
                                <img
                                    src={
                                        contact.avatar
                                            ? `${API_BASE_URL}${contact.avatar}`
                                            : "/img/v-logo.png"
                                    }
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        setSelectedContactProfile(contact);
                                    }}
                                    alt={contact.name}
                                    className="w-14 h-14 object-cover rounded-full"
                                />
                            </div>

                            <div className="flex justify-between items-center w-full ">
                                <div className='ms-2'>
                                    <h4 className="font-semibold text-gray-700 text-xl truncate">
                                        {contact.name}
                                    </h4>
                                    <p className="text-gray-500 text-xl truncate">
                                        {contact.phoneNumber}
                                    </p>
                                </div>

                                <div className="relative">
                                    {!contact.isBlocked && (
                                        <>

                                            <button
                                                className="cursor-pointer"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    setOpenMenuContactId((prevId) =>
                                                        prevId === contact._id ? null : contact._id
                                                    );
                                                }}
                                            >
                                                <FaEllipsisV className="h-5" />
                                            </button>

                                        </>
                                    )}

                                    {contact.isBlocked && (<>

                                        <button
                                            className="flex items-center justify-center w-6 h-6 "
                                            // onClick={(e) => {
                                            //     e.stopPropagation();
                                            //     handleUnblockUser(contact?.otherUser);
                                            // }}
                                        >
                                            <FaBan className="text-red-500" size={15} />
                                        </button>
                                    </>)}


                                    {openMenuContactId === contact._id && (
                                        <div className="absolute right-0 mt-2 w-40 bg-white text-gray-800 rounded-md shadow-lg z-10">
                                            <button
                                                className="flex items-center w-full px-3 py-2 hover:bg-gray-100"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    handleDeleteContact(contact._id);
                                                }}
                                            >
                                                <FaTrash className="mr-2" /> Delete
                                            </button>

                                            <Link href={`/contacts/edit/${contact._id}`}
                                                className="flex items-center w-full px-3 py-2 hover:bg-gray-100"
                                                onClick={(e) => {
                                                    e.stopPropagation();

                                                }}
                                            >
                                                <FaPen className="mr-2" /> Edit
                                            </Link>
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div className="flex flex-col items-end ml-2">
                                <span className="text-gray-400 text-xs">
                                    {contact.lastMessageTime
                                        ? new Date(contact.lastMessageTime).toLocaleTimeString([], {
                                            hour: "2-digit",
                                            minute: "2-digit",
                                        })
                                        : ""}
                                </span>
                                {contact.unreadCount > 0 && (
                                    <span className="mt-1 w-5 h-5 bg-[#124d48] text-white text-[10px] font-bold flex items-center justify-center rounded-full shadow-md">
                                        {contact.unreadCount}
                                    </span>
                                )}
                            </div>
                        </div>
                    ))
                ) : (
                    <div className="flex flex-col items-center justify-center mt-12 space-y-3">
                        <p className="text-center text-gray-400 text-sm">
                            No contacts found
                        </p>
                        {
                            !search && (
                                <Link
                                    href="/contacts/new"
                                    className="px-4 py-2 bg-[#124d48] text-white rounded-full text-sm font-medium hover:bg-[#0f3a35] transition"
                                >
                                    Add Contact
                                </Link>
                            )
                        }
                        
                    </div>

                )}
            </div>

            <AvatarPopup
                contact={selectedContactProfile}
                onClose={() => setSelectedContactProfile(null)}
                onChatClick={openChat}
                fromPage="contactListPage"
            />

            <Footer />
        </div>
    );
}
