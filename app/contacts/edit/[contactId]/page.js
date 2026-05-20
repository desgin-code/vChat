'use client';

import React, { useEffect, useState, use } from 'react';
import Header from '../../../components/auth/Header';
import Footer from '../../../components/auth/Footer';
import { FaChevronDown } from 'react-icons/fa';
import { countries } from '../../../data/countries';
import { useRouter } from 'next/navigation';
import api from '../../../services/api';
import { jwtDecode } from "jwt-decode";

export default function EditContact({ params }) {

    const [contact, setContact] = useState({
        fullName: '',
        phone: '',
    });

    const [selectedCountry, setSelectedCountry] = useState(countries[183]);
    const [showDropdown, setShowDropdown] = useState(false);
    const [success, setSuccess] = useState('');
    const [error, setError] = useState('');
    const [token, setToken] = useState(null);
    const [loading, setLoading] = useState(false);
    const [userId, setUserId] = useState('');


    const { contactId } = use(params);


    const router = useRouter();


    const fetchContact = async () => {
        if (!contactId || !token) return;

        try {
            const { data } = await api.get(`/contacts/${contactId}`);

            let number = data.phoneNumber;
            if (data.country) {
                const country = countries.find(c => c.name === data.country);
                setSelectedCountry(country);
                if (country && country.code && number.startsWith(country.code)) {
                    number = number.slice(country.code.length);
                }


            }

            setContact({
                fullName: data?.name || '',
                phone: number || '',
            });

        } catch (err) {
            console.error(err);
        }
    };

    useEffect(() => {
        const storedToken = localStorage.getItem('accessToken');
        if (!storedToken) return;

        setToken(storedToken);

        try {
            const decoded = jwtDecode(storedToken);
            setUserId(decoded.id);
        } catch (err) {
            console.error('Invalid token');
        }

    }, []);

    useEffect(() => {
        if (token) {
            fetchContact();
        }
    }, [token]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setContact((prev) => ({ ...prev, [name]: value }));
    };

    const handlePhone = (e) => {
        const value = e.target.value.replace(/\D/g, '');
        if (value.length <= selectedCountry.maxLength) {
            setContact((prev) => ({ ...prev, phone: value }));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        // Validation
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

        const payload = {
            name: contact.fullName,
            phoneNumber: selectedCountry.code + contact.phone,
            contactId: contactId,
            country: selectedCountry.name,
        };

        try {
            setLoading(true);

            const { data } = await api.put(
                'contacts/update',
                payload,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        'Content-Type': 'application/json',
                    },
                    withCredentials: true,
                }
            );


            if (data?.success === false) {
                setError(data.message || 'Failed to add contact.');
                return;
            }

            fetchContact();
            setSuccess('Contact updated successfully!');

            // router.push('/contacts');


        } catch (err) {

            if (err.response?.data?.message) {
                setError(err.response.data.message);
            } else {
                setError('Failed to add contact. Please try again.');
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex xl:w-[400px] xl:m-auto flex-col min-h-screen bg-gray-100">
            <Header title="Edit Contact" />

            <div className="flex-1 p-4">
                <form
                    className="bg-white rounded-lg p-6 shadow-md max-w-md mx-auto space-y-4"
                    onSubmit={handleSubmit}
                >

                    {/* Phone */}
                    <div className="flex flex-col relative">
                        <label className="text-gray-700 mb-1">Phone</label>

                        <div className="flex items-center border rounded-md overflow-hidden">

                            <div
                                className="flex items-center gap-1 px-3 py-2 bg-gray-100 cursor-pointer"
                                onClick={() => setShowDropdown(!showDropdown)}
                            >
                                <img src={selectedCountry.flag} className="h-4 w-6" />
                                <span>{selectedCountry.code}</span>
                                <FaChevronDown />
                            </div>

                            <input
                                type="text"
                                placeholder="Phone Number"
                                value={contact.phone}
                                onChange={handlePhone}
                                className="flex-1 px-3 py-2 outline-none"
                            />

                            {showDropdown && (
                                <ul className="absolute top-full left-0 w-full bg-white border max-h-60 overflow-y-auto z-20">
                                    {countries.map((c) => (
                                        <li
                                            key={c.code}
                                            onClick={() => {
                                                setSelectedCountry(c);
                                                setShowDropdown(false);
                                            }}
                                            className="flex justify-between px-3 py-2 hover:bg-gray-100 cursor-pointer"
                                        >

                                            <img
                                                src={c.flag}
                                                alt={c.name}
                                                className="h-4 w-6 object-cover"
                                            />
                                            <span>{c.name}</span>
                                            <span>{c.code}</span>
                                        </li>
                                    ))}
                                </ul>
                            )}

                        </div>
                    </div>

                    {/* Name */}
                    <div>
                        <label className="text-gray-700 mb-1">Full Name</label>
                        <input
                            type="text"
                            name="fullName"
                            value={contact.fullName}
                            onChange={handleChange}
                            className="border px-3 py-2 w-full rounded-md"
                            required
                        />
                    </div>

                    {/* Button */}
                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full py-2 bg-[#124d48] text-white rounded-full"
                    >
                        {loading ? 'Submitting...' : 'Edit Contact'}
                    </button>

                    {success && <p className="text-green-500 font-bold text-center">{success}</p>}

                    {error && (
                        <p className="text-red-500 text-center">{error}</p>
                    )}

                </form>
            </div>

            <Footer />
        </div>
    );
}