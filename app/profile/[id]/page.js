'use client';
import React, { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Header from '../../components/auth/Header';
import ContactInfoAvatarPopup from '../../components/auth/ContactInfoAvatarPopup'
import Footer from '../../components/auth/Footer';
import { FaChevronDown, FaBan, FaFlag } from 'react-icons/fa';
import { countries } from '../../data/countries';
import api from '../../services/api';
import Link from 'next/link';
import InnerLoader from '../../components/InnerLoader';
import { DiVisualstudio } from 'react-icons/di';


const API_BASE_URL = 'https://api.vchat.ai.in'


export default function EditProfile() {
  const params = useParams();
  const userId = params.id;
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loading1, setLoading1] = useState(false);
  const [image, setImage] = useState(null);



  const [user, setUser] = useState({
    fullName: '',
    phone: '',
    about: '',
    avatar: ''

  });



  useEffect(() => {
    const token = localStorage.getItem('accessToken')
    if (!token) return
    setToken(token)
  }, [])

  useEffect(() => {
    if (!token) return;

    const fetchUser = async () => {
      try {
        const { data } = await api.get(`/users/${userId}`);

        const userData = data;


        setUser({
          fullName: userData.name || '',
          phone: userData.phoneNumber || '',
          about: userData.about || '',
          avatar: userData.profilePic ? `${API_BASE_URL}${userData.profilePic}` : '/img/v-logo.png',
        });

        setLoading(false);
      } catch (err) {
        console.error(err);
        setError('Failed to load user data');
        setLoading(false);
      }
    };

    fetchUser();
  }, [token]);



  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen xl:w-[400px] xl:m-auto">
        <p className="text-gray-500">Loading Contact Info...</p>
      </div>
    );
  }

  console.log("contact info image :", user.avatar)

  return (
    <>
      {loading1 && <InnerLoader />}
      <div className="flex xl:w-[400px] xl:m-auto flex-col min-h-screen bg-gray-100">
        <Header title="Contact Info" />

        <div className="flex-1 p-4">
          <div
            className="bg-white rounded-lg p-6 shadow-md max-w-md mx-auto space-y-6"

          >
            {/* Profile Photo */}
            <div className="flex justify-center mb-0">
              <div className="relative">
                <img
                  src={user.avatar || '/img/v-logo.png'}
                  alt={user.fullName}
                  onClick={(e) => {
                    e.stopPropagation()
                    setImage(user)
                  }}

                  className="w-24 h-24 rounded-full object-cover border-2 cursor-pointer border-gray-300"
                />
              </div>
            </div>

            <h2 className="text-xl text-center font-semibold mb-0 mt-0 text-gray-800">
              {user.fullName || "Unknown User"}
            </h2>
            <p className="text-gray-500 text-center text-sm ">{user.phone}</p>

            {user.about && (
              <div className="bg-white rounded-lg shadow max-w-md mx-auto  p-2">
                <p className="text-sm text-gray-500 mb-1">About</p>
                <p className="text-gray-700">{user.about}</p>
              </div>
            )}

            <div>

            </div>


          </div>

          <div className="bg-white rounded-lg p-4 shadow-md max-w-md mx-auto mt-4 space-y-3">

            <button
              className="w-full text-left px-4 py-3 rounded-md cursor-pointer hover:bg-gray-100 transition text-red-600 flex items-center gap-2"
            >
              <FaBan size={18} /> Block
            </button>

            <button
              className="w-full text-left px-4 py-3 rounded-md cursor-pointer hover:bg-red-50 transition text-red-700 flex items-center gap-2"
            >
              <FaFlag size={18} /> Report
            </button>

          </div>
        </div>

        <ContactInfoAvatarPopup
          user={image}
          onClose={() => setImage(null)}
        />



        <Footer />
      </div >
    </>

  );
}
