'use client'
import React from 'react';
import { FaWhatsapp, FaLink, FaTimes } from 'react-icons/fa';

export default function InviteModal({ isOpen, onClose, contact }) {
  if (!isOpen) return null;

  const inviteLink = `https://chat.vchat.ai.in/`;

  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(
    `Hey, join me on VChat 🚀 ${inviteLink}`
  )}`;

  const copyLink = async () => {
    await navigator.clipboard.writeText(inviteLink);
    alert('Invite link copied!');
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white w-[90%] max-w-sm rounded-xl p-5 relative">

        <button
          onClick={onClose}
          className="absolute right-3 top-3 text-gray-400 hover:text-gray-600"
        >
          <FaTimes />
        </button>

        <h3 className="text-lg font-semibold text-gray-800 mb-2">
          Invite {contact.name}
        </h3>

        <p className="text-sm text-gray-500 mb-4">
          This contact is not on VChat. Invite them to start chatting.
        </p>

        <div className="flex gap-3">
          <a
            href={whatsappUrl}
            target="_blank"
            className="flex-1 flex items-center justify-center gap-2 bg-green-500 text-white py-2 rounded-lg hover:bg-green-600"
          >
            <FaWhatsapp /> WhatsApp
          </a>

          <button
            onClick={copyLink}
            className="flex-1 flex items-center justify-center gap-2 bg-gray-200 text-gray-700 py-2 rounded-lg hover:bg-gray-300"
          >
            <FaLink /> Copy Link
          </button>
        </div>
      </div>
    </div>
  );
}
