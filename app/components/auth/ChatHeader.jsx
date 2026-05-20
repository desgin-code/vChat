'use client'
import React, { useState } from 'react'
import { FaArrowLeft, FaEllipsisV, FaUserAlt, FaBan, FaEraser, FaTrashAlt, FaPen, FaUnlock } from 'react-icons/fa'
import { useRouter } from 'next/navigation'
import Link from 'next/link';
import api from '@/app/services/api';



function ChatHeader({ chat }) {
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const router = useRouter()

  const handleBlockUser = async (userId) => {
    if (!userId) return;

    const isConfirmed = confirm('Are you sure to block this contact?');
    if (!isConfirmed) return;

    try {

      const response = await api.put(`/contacts/block/${userId}`);

      if (response.status === 200) {
        console.log("User blocked successfully");
        alert("User has been blocked!");
         router.push('/contacts');
      } else {
        console.error("Failed to block user", response.data);
      }
    } catch (error) {
      console.error("Error blocking user:", error);
    }
  };

  const handleUnblockUser = (userId) => {
        const isConfirmed = window.confirm("Are you sure you want to unblock this user?");
        if (!isConfirmed) return;
        api.put(`/contacts/unblock/${userId}`)
          .then((res) => {
            if (res.status === 200) {
              alert("User has been unblocked successfully!");
              router.push('/contacts');

            }
          })
          .catch((err) => {
            console.error(err);
            alert("Failed to unblock user.");
          });
    };



  return (
    <div className="flex items-center justify-between bg-white px-4 py-3 shadow-md z-50 sticky top-0 w-full">
      {/* Left: Back + Avatar + User Info */}
      <div className="flex items-center gap-3">
        <FaArrowLeft
          className="text-xl text-gray-700 cursor-pointer"
          onClick={() => router.push('/chat')}
        />
        {
          !chat?.isGroup ? (
            <>
            <Link href={`/profile/${chat.userId}`}>
              <img
                src={chat.avatar || '/img/v-chat.png'}
                alt={chat.name}
                className="w-10 h-10 rounded-full object-cover border border-gray-200"
              />
            </Link>

            <Link href={`/profile/${chat.userId}`}>
              <div className="flex flex-col">
                <h6 className="text-sm font-semibold text-gray-800">{chat.name}</h6>
                {/* <small className="text-xs text-green-500">online</small> */}
              </div>
            </Link>
            
            </>
            
          ) : (
            <>
            <Link href={`/group/${chat.userId}`}>
                <img
                  src={chat.avatar || '/img/v-chat.png'}
                  alt={chat.name}
                  className="w-10 h-10 rounded-full object-cover border border-gray-200"
                />
              </Link>

               <Link href={`/group/${chat.userId}`}>
                  <div className="flex flex-col">
                    <h6 className="text-sm font-semibold text-gray-800">{chat.name}</h6>
                    {/* <small className="text-xs text-green-500">online</small> */}
                  </div>
              </Link>
            </>
              
          )
        }
       

        
        
      </div>

      {/* Right: Dropdown Menu */}
      <div className="relative">
        <FaEllipsisV
          className="text-xl text-gray-700 cursor-pointer"
          onClick={() => setDropdownOpen(!dropdownOpen)}
        />

        {dropdownOpen && (
          <div className="absolute right-0 mt-2 w-44 bg-white border border-gray-200 rounded-lg shadow-lg z-50">
            <ul className="flex flex-col py-2">
              {
          !chat?.isGroup ? (
            <li
                className="flex items-center gap-2 px-4 py-2 text-gray-600 hover:bg-gray-100 cursor-pointer rounded transition"
                onClick={() => router.push(`/profile/${chat.userId}`)}
              >
                <FaUserAlt /> Contact Info
              </li>
          ) : (
              <li
                className="flex items-center gap-2 px-4 py-2 text-gray-600 hover:bg-gray-100 cursor-pointer rounded transition"
                onClick={() => router.push(`/group/${chat.userId}`)}
              >
                <FaUserAlt /> Group Info
              </li>
          )
        }

        {
          !chat?.isGroup && (
               <li
                className="flex items-center gap-2 px-4 py-2 text-gray-600 hover:bg-gray-100 cursor-pointer rounded transition"
                onClick={() => {
                  if (!chat.isBlocked) {
                    handleBlockUser(chat.contactId);   
                  } else {
                    handleUnblockUser(chat.contactId); 
                  }
                }}
              >
                {!chat.isBlocked ? (
                  <>
                    <FaBan className="text-red-500" /> Block
                  </>
                ) : (
                  <>
                    <FaUnlock className="text-green-500" /> Unblock
                  </>
                )}
              </li>
          )
        }
              

              

              {chat.contactId && (

                <li className="flex items-center gap-2 px-4 py-2 text-gray-600 hover:bg-gray-100 cursor-pointer rounded transition"
                  onClick={() => router.push(`/contacts/edit/${chat.contactId}`)}
                >
                  <FaPen /> Edit Contact
                </li>

              )}



              {/* <li className="flex items-center gap-2 px-4 py-2 text-gray-600 hover:bg-gray-100 cursor-pointer rounded transition">
                <FaEraser /> Clear Chat
              </li>
              <li className="flex items-center gap-2 px-4 py-2 text-gray-600 hover:bg-gray-100 cursor-pointer rounded transition">
                <FaTrashAlt /> Delete Chat
              </li> */}
            </ul>
          </div>
        )}
      </div>
    </div>
  )
}

export default ChatHeader
