'use client'
import { useState } from 'react';
import Link from 'next/link';
import { FaArrowLeft, FaEllipsisV, FaCog, FaUser, FaSignOutAlt, FaUserPlus } from 'react-icons/fa';
import { useRouter, usePathname } from 'next/navigation';
import Cookies from 'js-cookie';

const API_BASE_URL = 'https://api.vchat.ai.in'

function Header({ title, user }) {
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const router = useRouter();
    const pathname = usePathname();

   

    const handleLogout = () => {
        localStorage.removeItem('accessToken')
        router.push("/login");
    };

    return (
        <header className="flex items-center justify-between bg-white px-4 py-3 shadow-md relative z-10">
            {/* Left: Logo or Back button */}
            <div className="flex items-center gap-3">
                {pathname === '/chat' ? (
                    <Link href="/profile">
                        <img src={user ? `${API_BASE_URL}${user?.profilePic}` : "/img/v-logo.png"}
                        alt="Logo" className="h-10 w-10 rounded-full object-cover border border-gray-200" 
                        onError={(e) => {
                            e.currentTarget.src = "/img/v-logo.png";
                        }}
                        
                        />
                    </Link>
                ) : (
                    <FaArrowLeft
                        className="text-xl cursor-pointer text-gray-700"
                        onClick={() => router.back()}
                    />
                )}

                <h2 className="text-lg font-semibold text-gray-800">{title}</h2>
            </div>

            {/* Right: Actions */}
            {(pathname === '/contacts' || pathname === '/chat') && (
                <div className="flex items-center gap-4 relative">

                    {/* Add Contact */}
                    <div className="relative group">
                        <Link href="/contacts/new">
                            <FaUserPlus className="text-gray-600 text-xl cursor-pointer" />
                        </Link>
                        <span className="absolute bottom-[-35px] left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-gray-800 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                            Add Contact
                        </span>
                    </div>

                    {/* Dropdown Menu */}
                    
                    <div className="relative">
                        <FaEllipsisV
                            className="text-gray-700 text-xl cursor-pointer"
                            onClick={() => setDropdownOpen(!dropdownOpen)}
                        />
                        <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-gray-800 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                            Menu
                        </span>

                        {dropdownOpen && (
                            <div className="absolute right-0 top-full mt-2 w-44 bg-white border border-gray-200 rounded-lg shadow-lg z-20">
                                <ul className="flex flex-col py-2">
                                    
                                    <li
                                        className="flex items-center gap-2 px-4 py-2 hover:bg-gray-100 cursor-pointer transition-colors"
                                        onClick={() => router.push('/profile')}
                                    >
                                        <FaUser className="text-gray-500" /> My Profile
                                    </li>
                                    <li
                                        className="flex items-center gap-2 px-4 py-2 hover:bg-gray-100 cursor-pointer transition-colors"
                                        onClick={handleLogout}
                                    >
                                        <FaSignOutAlt className="text-red-500" /> Logout
                                    </li>
                                </ul>
                            </div>
                        )}
                    </div>

                </div>
            )}
        </header>
    );
}

export default Header;
