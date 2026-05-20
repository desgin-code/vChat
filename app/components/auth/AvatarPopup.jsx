'use client'
import React from 'react'
import { FaCommentDots } from 'react-icons/fa'
import { IoInformationCircleOutline } from 'react-icons/io5'
import { useRouter } from 'next/navigation'

const API_BASE_URL = 'https://api.vchat.ai.in'

export default function AvatarPopup({ contact, onClose, onChatClick, fromPage }) {
    if (!contact) return null

    const router = useRouter()

    return (
        <div
            className="fixed inset-0 flex items-center justify-center bg-black/40 z-50"
            onClick={onClose}
        >
            <div
                className="bg-transparent w-80  flex flex-col overflow-hidden shadow-xl transform transition-transform duration-300 hover:scale-105 relative"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Avatar Section */}
                <div className="relative w-full h-80">
                    <img
                        src={contact.avatar ? `${API_BASE_URL}${contact.avatar}` : '/img/v-logo.png'}
                        alt={contact.name}
                        className="w-full h-full object-cover"
                    />


                    <div className="absolute top-0 left-0 w-full bg-black/40 px-4 py-0.5 flex items-center">
                        <h2 className="text-white text-xl font-semibold truncate">
                            {contact.name}
                        </h2>
                    </div>

                </div>


                {fromPage !== 'contactListPage' && (

                    <div className="bg-white flex justify-around py-2">
                        <button
                            className="flex flex-col items-center cursor-pointer text-[#738988] hover:text-[#556b6b]"
                            onClick={() =>
                                fromPage !== 'contactListPage'
                                    ? onChatClick(contact._id, contact)
                                    : onChatClick(contact)
                            }
                        >
                            <FaCommentDots size={25} />
                            <span className="text-xs mt-1">Chat</span>
                        </button>

                        <button
                            className="flex flex-col items-center cursor-pointer text-[#738988] hover:text-[#556b6b]"
                            onClick={() =>
                                router.push(
                                    `/profile/${contact.otherUser}`
                                )
                            }
                        >
                            <IoInformationCircleOutline size={25} />
                            <span className="text-xs mt-1">Info</span>
                        </button>


                    </div>
                )}



            </div>
        </div>
    )
}