'use client'
import React from 'react';
import Link from 'next/link';
import { FaHome, FaBell, FaCommentDots, FaUser, FaUsers } from 'react-icons/fa';

const navItems = [
  { icon: FaHome, label: 'Home', link: '/chat' },
  { icon: FaCommentDots, label: 'Chats', link: '/chat' },
  { icon: FaUsers, label: 'Groups', link: '/groups' },
  { icon: FaUser, label: 'Contacts', link: '/contacts' },
];

function Footer() {
  return (
    <nav className="sticky bottom-0 left-0 xl:w-[400px] bg-white border-t border-gray-200 flex justify-around py-2 z-50 shadow-md">
      {navItems.map((item, index) => {
        const Icon = item.icon;
        return (
          <Link
            key={index}
            href={item.link}
            className="relative flex flex-col items-center group"
          >
            <Icon className="text-2xl text-gray-700 cursor-pointer" />

            
            {/* Tooltip */}
            <span className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 
                             bg-gray-800 text-white text-xs rounded px-2 py-1 
                             opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-50">
              {item.label}
            </span>
          </Link>
        );
      })}
    </nav>
  );
}

export default Footer;
