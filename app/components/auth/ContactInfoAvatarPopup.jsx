'use client'
import React from 'react'
import { useRouter } from 'next/navigation'

const API_BASE_URL = 'https://api.vchat.ai.in'

export default function ContactInfoAvatarPopup({ user, onClose }) {
    if (!user) return null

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
                        src={user.avatar ? user.avatar : '/img/v-logo.png'}
                        alt={user.fullName}
                        className="w-full h-full object-cover"
                    />


                    <div className="absolute top-0 left-0 w-full bg-black/40 px-4 py-0.5 flex items-center">
                        <h2 className="text-white text-xl font-semibold truncate">
                            {user.fullName}
                        </h2>
                    </div>

                </div>

            </div>
        </div>
    )
}