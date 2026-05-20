'use client';
import React, { useEffect, useState } from 'react';
import Header from '../../components/auth/Header';
import Footer from '../../components/auth/Footer';
import { FaChevronDown } from 'react-icons/fa';
import { countries } from '../../data/countries';
import { useRouter } from 'next/navigation';
import Cookies from 'js-cookie';
import { jwtDecode } from "jwt-decode";
import api from '@/app/services/api';

export default function AddContact() {
  const [contact, setContact] = useState({
    fullName: '',
    phone: '',
  });

  const [selectedCountry, setSelectedCountry] = useState(countries[183]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [error, setError] = useState('');
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(false);

  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem('accessToken')
    if (!token) return
    setToken(token)
  }, [])

  // Extract _id from token
  let userId = '';
  try {
    const decoded = jwtDecode(token);
    userId = decoded.id; // assuming the JWT payload has "id"
  } catch (err) {
    console.error('Invalid token');
  }

  const handleChange = (e) => {
    const { name, value } = e.target;
    setContact((prev) => ({ ...prev, [name]: value }));
  };

  const handlePhone = (e) => {
    let value = e.target.value.replace(/\D/g, '');
    const countryCode = selectedCountry.code.replace(/\D/g, "");

    if (value.startsWith(countryCode)) {
      value = value.slice(countryCode.length);
    }

    value = value.slice(0, selectedCountry.maxLength);

    setContact((prev) => ({ ...prev, phone: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!contact.phone) {
      setError('Phone number is required');
      return;
    }

    if (contact.phone.length !== selectedCountry.maxLength) {
      setError(
        `Phone number must be ${selectedCountry.maxLength} digits for ${selectedCountry.name}`
      );
      return;
    }


    let phoneNumber = selectedCountry.code + contact.phone;


    const payload = {
      name: contact.fullName,
      phoneNumber: phoneNumber,
      country: selectedCountry.name || null,
      createdBy: userId,
    };

    try {
      setLoading(true);
      const { data } = await api.post(
        '/contacts/new',
        payload,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
            withCredentials: true,
          },
        }
      );

      router.push('/contacts');
    } catch (err) {
      console.error(err?.response?.data?.message || err.message || err);
      setError(err?.response?.data?.message || 'Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();

    let pasted = e.clipboardData.getData("text");
    let cleaned = pasted.replace(/\D/g, "");
    const countryCode = selectedCountry.code.replace(/\D/g, "");

    if (cleaned.startsWith("00" + countryCode)) {
      cleaned = cleaned.slice(2 + countryCode.length);
    } else if (cleaned.startsWith(countryCode)) {
      cleaned = cleaned.slice(countryCode.length);
    }

    cleaned = cleaned.slice(0, selectedCountry.maxLength);

    setContact((prev) => ({ ...prev, phone: cleaned }));
  };
  return (
    <div className="flex xl:w-[400px] xl:m-auto flex-col min-h-screen bg-gray-100">
      <Header title="Add Contact" />

      <div className="flex-1 p-4">
        <form
          className="bg-white rounded-lg p-6 shadow-md max-w-md mx-auto space-y-4"
          onSubmit={handleSubmit}
        >


          <div className="flex flex-col relative">
            <label htmlFor="phone" className="text-gray-700 mb-1">
              Phone
            </label>
            <div className="flex items-center border border-gray-300 rounded-md overflow-hidden focus-within:ring-2 focus-within:ring-[#124d48]">
              {/* Country Selector */}
              <div
                className="flex items-center gap-1 px-3 py-2 bg-gray-100 cursor-pointer relative"
                onClick={() => setShowDropdown(!showDropdown)}
              >
                <img
                  src={selectedCountry.flag}
                  alt={selectedCountry.name}
                  className="h-4 w-6 object-cover"
                />
                <span className="text-sm">{selectedCountry.code}</span>
                <FaChevronDown className="text-xs ml-1" />
              </div>

              <input
                type="tel"
                inputMode="numeric"
                placeholder="Phone Number"
                value={contact.phone}
                onChange={handlePhone}
                onPaste={handlePaste}
                className="flex-1 px-3 py-2 outline-none text-sm"
              />

              {/* Country Dropdown */}
              {showDropdown && (
                <ul className="absolute left-0 top-full z-20 mt-1 max-h-60 w-full overflow-y-auto bg-white border rounded-md shadow-lg">
                  {countries.map((c) => (
                    <li
                      key={c.code + c.name}
                      onClick={() => {
                        setSelectedCountry(c);
                        setShowDropdown(false);
                      }}
                      className="flex items-center justify-between px-3 py-2 hover:bg-gray-100 cursor-pointer"
                    >
                      <div className="flex items-center gap-2">
                        <img
                          src={c.flag}
                          alt={c.name}
                          className="h-4 w-6 object-cover"
                        />
                        <span className="text-sm">{c.name}</span>
                      </div>
                      <span className="text-sm font-medium">{c.code}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          <div className="flex flex-col">
            <label htmlFor="fullName" className="text-gray-700 mb-1">
              Full Name
            </label>
            <input
              type="text"
              id="fullName"
              name="fullName"
              value={contact.fullName}
              onChange={handleChange}
              placeholder="Enter full name"
              className="border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#124d48]"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2 bg-[#124d48] text-white rounded-full hover:bg-[#0f3a35] transition disabled:opacity-50"
          >
            {loading ? 'Adding...' : 'Add Contact'}
          </button>

          {error && (
            <p className="text-red-500 font-bold text-center text-sm">{error}</p>
          )}
        </form>
      </div>

      <Footer />
    </div>
  );
}
