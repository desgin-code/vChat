'use client';
import React, { useState, useEffect } from 'react';
import Header from '../components/auth/Header';
import ContactInfoAvatarPopup from '../components/auth/ContactInfoAvatarPopup'
import Footer from '../components/auth/Footer';
import { FaChevronDown, FaPen } from 'react-icons/fa';
import { countries } from '../data/countries';
import Cookies from 'js-cookie';
import api from '../services/api';
import Link from 'next/link';
import InnerLoader from '../components/InnerLoader';
import { useRouter } from 'next/navigation'
import DeleteAccountDialog from "@/components/DeleteAccountDialog"

const API_BASE_URL = 'https://api.vchat.ai.in'


export default function EditProfile() {
  const [selectedCountry, setSelectedCountry] = useState(
    countries.find(c => c.name === 'India')
  );
  const [showDropdown, setShowDropdown] = useState(false);
  const [user, setUser] = useState({
    fullName: '',
    gender: '',
    phone: '',
    about: '',
    country: '',
    avatar: '',
  });
  const [imageFile, setImageFile] = useState(null)
  const [imagePreview, setImagePreview] = useState('')

  const [token, setToken] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(true);
  const [loading1, setLoading1] = useState(false);
  const [defaultLanguage, setDefaultLanguage] = useState('en')
  const [image, setImage] = useState(null);
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false)
  const router = useRouter()



  useEffect(() => {
    const token = localStorage.getItem('accessToken')
    if (!token) return
    setToken(token)
  }, [])

  useEffect(() => {
    if (!token) return;

    const fetchUser = async () => {
      try {
        const { data } = await api.get('/users/me');

        const userData = data;
        let number = userData.phoneNumber;
        if (userData.country) {
          const country = countries.find(c => c.name === userData.country);

          if (country && country.code && number.startsWith(country.code)) {
            number = number.slice(country.code.length);
          }
        }

        setDefaultLanguage(userData.defaultLanguage);
        setUser({
          fullName: userData.name || '',
          gender: userData.gender || '',
          phone: number || '',
          about: userData.about || '',
          country: userData.country || 'India',
          avatar: userData.profilePic ? API_BASE_URL + userData.profilePic : '',
        });

        if (userData.profilePic) {
          setImagePreview(`${API_BASE_URL}${userData.profilePic}`)
        } else {
          setImagePreview('')
        }

        setImageFile(null)


        // Set country if provided
        if (userData.countryCode) {
          const country = countries.find(c => c.code === userData.countryCode);
          if (country) setSelectedCountry(country);
        }



        setLoading(false);
      } catch (err) {
        console.error(err);
        setError('Failed to load user data');
        setLoading(false);
      }
    };

    fetchUser();
  }, [token]);

  const handleChange = e => {
    const { name, value } = e.target;
    setUser(prev => ({ ...prev, [name]: value }));
  };

  const handleImageChange = e => {
    const file = e.target.files[0]
    if (!file) return

    if (file.size > 10 * 1024 * 1024) {
      setError('Image size must be less than 10MB')
      return
    }

    setError('')
    setImageFile(file)
    setImagePreview(URL.createObjectURL(file))
  }


  const handleSubmit = async e => {
    e.preventDefault();
    setError('');
    setSuccess('');

    // Ensure country is set
    const country = selectedCountry || countries.find(c => c.name === 'India');

    try {
      setLoading1(true);
      // Prepare form data for update (including image if needed)
      const formData = new FormData();
      formData.append('name', user.fullName);
      formData.append('gender', user.gender);
      formData.append('about', user.about || '');
      formData.append('country', country.name);
      formData.append('defaultLanguage', defaultLanguage);
      if (imageFile) formData.append('image', imageFile);

      const { data } = await api.put('/users/me/update', formData);


      localStorage.setItem("user", JSON.stringify(data));

      setSuccess('Profile updated successfully!');
      setLoading1(false);
      router.push('/');
    } catch (err) {
      console.error(err);
      setError('Failed to update profile');
      setLoading1(false);
    }
  };

  useEffect(() => {
    if (user?.country && countries.length) {
      const matched = countries.find(
        c => c.name === user.country || c.code === user.country
      );

      if (matched) {
        setSelectedCountry(matched);
      }
    }
  }, [user, countries]);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen xl:w-[400px] xl:m-auto">
        <p className="text-gray-500">Loading profile...</p>
      </div>
    );
  }

  const handleLogout = () => {
    localStorage.removeItem('accessToken')
    Cookies.remove('accessToken')
    window.location.href = '/login'
  }

  const handleDeleteAccount = () => {
    setOpenDeleteDialog(true)
  }

const handleSupport = () => {
  router.push("/support")
}


  return (
    <>
      {loading1 && <InnerLoader />}
      <div className="flex xl:w-[400px] xl:m-auto flex-col min-h-screen bg-gray-100">
        <Header title="Edit Profile" />

        <div className="flex-1 p-4">
          <form
            className="bg-white rounded-lg p-6 shadow-md max-w-md mx-auto space-y-6"
            onSubmit={handleSubmit}
          >
            {/* Profile Photo */}
            <div className="flex justify-center">
              <div className="relative">
                <img
                  src={imagePreview || '/img/v-logo.png'}

                  onClick={(e) => {
                    e.stopPropagation()
                    setImage(user)
                  }}


                  alt="Profile"
                  className="w-24 h-24 rounded-full  border-2 object-cover border-gray-300"
                />

                <label className="absolute bottom-0 right-0 bg-[#124d48] text-white p-2 rounded-full cursor-pointer hover:bg-[#0f3a35] transition">
                  <FaPen />
                  <input
                    type="file"
                    accept=".png, .jpeg, .webp, .jpg"
                    onChange={handleImageChange}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            {/* Full Name */}
            <div className="flex flex-col">
              <label htmlFor="fullName" className="text-gray-700 mb-1">
                Full Name
              </label>
              <input
                type="text"
                id="fullName"
                name="fullName"
                placeholder="Full Name"
                value={user.fullName}
                onChange={handleChange}
                className="border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#124d48]"
                required
              />
            </div>

            {/* Gender */}
            <div className="flex flex-col">
              <label htmlFor="gender" className="text-gray-700 mb-1">
                Gender
              </label>

              <select
                id="gender"
                name="gender"
                value={user.gender}
                onChange={handleChange}
                className="border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#124d48]"
                required
              >
                <option value="">Select Gender</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
            </div>

            {/* Phone */}
            <div className="flex flex-col relative">
              <label htmlFor="phone" className="text-gray-700 mb-1">
                Phone
              </label>
              <div className="flex items-center border border-gray-300 rounded-md overflow-hidden focus-within:ring-2 focus:ring-[#124d48]">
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
                  type="text"
                  id="phone"
                  name="phone"
                  placeholder="Phone Number"
                  value={user.phone}
                  readOnly
                  className="flex-1 px-3 py-2 outline-none text-sm"
                />

                {showDropdown && (
                  <ul className="absolute left-0 top-full z-20 mt-1 max-h-60 w-full overflow-y-auto bg-white border rounded-md shadow-lg">
                    {countries.map(c => (
                      <li
                        key={c.code + c.name}
                        onClick={() => {
                          setSelectedCountry(c);
                          setShowDropdown(false);
                        }}
                        className="flex items-center justify-between px-3 py-2 hover:bg-gray-100 cursor-pointer"
                      >
                        <div className="flex items-center gap-2">
                          <img src={c.flag} alt={c.name} className="h-4 w-6 object-cover" />
                          <span className="text-sm">{c.name}</span>
                        </div>
                        <span className="text-sm font-medium">{c.code}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>

            <div>
              <label htmlFor="fullName" className="text-gray-700 mb-1">
                Default Language
              </label>

              <select
                value={defaultLanguage}
                onChange={e => setDefaultLanguage(e.target.value)}
                className="w-full border p-2 mt-3 mb-3 outline-none"
              >
                <optgroup label="🌍 International Languages">
                  <option value="ar">Arabic (العربية)</option>
                  <option value="zh-CN">Chinese (Simplified) – 中文（简体）</option>
                  <option value="zh-TW">Chinese (Traditional) – 中文（傳統）</option>
                  <option value="nl">Dutch (Nederlands)</option>
                  <option value="en">English (English)</option>
                  <option value="et">Estonian (eesti keel)</option>
                  <option value="fa">Persian (فارسی)</option>
                  <option value="fr">French (Français)</option>
                  <option value="lg">Ganda (Ganda)</option>
                  <option value="de">German (Deutsch)</option>
                  <option value="he">Hebrew (עברית)</option>
                  <option value="id">Indonesian (Bahasa Indonesia)</option>
                  <option value="it">Italian (Italiano)</option>
                  <option value="ja">Japanese (日本語)</option>
                  <option value="rw">Kinyarwanda (Kinyarwanda)</option>
                  <option value="ko">Korean (한국어)</option>
                  <option value="luo">Luo (Luo)</option>
                  <option value="ne">Nepali (नेपाली)</option>
                  <option value="pl">Polish (Polski)</option>
                  <option value="pt">Portuguese (Português)</option>
                  <option value="ru">Russian (Русский)</option>
                  <option value="so">Somali (Somali)</option>
                  <option value="es">Spanish (Español)</option>
                  <option value="sw">Swahili (Kiswahili)</option>
                  <option value="sv">Swedish (Svenska)</option>
                  <option value="th">Thai (ไทย)</option>
                  <option value="tr">Turkish (Türkçe)</option>
                  <option value="vi">Vietnamese (Tiếng Việt)</option>
                </optgroup>

                <optgroup label="🇮🇳 Indian Languages">
                  <option value="as">Assamese (অসমীয়া)</option>
                  <option value="bn">Bengali (বাংলা)</option>
                  <option value="bho">Bhojpuri (भोजपुरी)</option>
                  <option value="brx">Bodo (बर')</option>
                  <option value="doi">Dogri (डोगरी)</option>
                  <option value="gu">Gujarati (ગુજરાતી)</option>
                  <option value="hi">Hindi (हिंदी)</option>
                  <option value="kn">Kannada (ಕನ್ನಡ)</option>
                  <option value="ks">Kashmiri (कॉशुर)</option>
                  <option value="kok">Konkani (कोंकणी)</option>
                  <option value="ma">Maithili (मैथिली)</option>
                  <option value="ml">Malayalam (മലയാളം)</option>
                  <option value="mni">Manipuri (ꯃꯤꯇꯩ)</option>
                  <option value="mr">Marathi (मराठी)</option>
                  <option value="or">Odia (ଓଡ଼ିଆ)</option>
                  <option value="pa">Punjabi (ਪੰਜਾਬੀ)</option>
                  <option value="sa">Sanskrit (संस्कृतम्)</option>
                  <option value="sat">Santali (ᱥᱟᱱᱛᱟᱲᱤ)</option>
                  <option value="sd">Sindhi (سنڌي)</option>
                  <option value="ta">Tamil (தமிழ்)</option>
                  <option value="te">Telugu (తెలుగు)</option>
                  <option value="ur">Urdu (اردو)</option>
                </optgroup>
              </select>

              <small className="text-gray-500">
                Received messages are translated into the default language.
              </small>

            </div>


            {/* About */}
            <div className="flex flex-col">
              <label htmlFor="about" className="text-gray-700 mb-1">
                About
              </label>
              <input
                type="text"
                id="about"
                name="about"
                placeholder="About"
                value={user.about}
                onChange={handleChange}
                className="border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#124d48]"
              />
            </div>

            {success && <p className="text-green-500 font-bold text-center">{success}</p>}
            {error && <p className="text-red-500 font-bold text-center">{error}</p>}

            <button
              type="submit"
              className="w-full py-2 bg-[#124d48] text-white rounded-full cursor-pointer hover:bg-[#0f3a35] transition"
            >
              Save Changes
            </button>
          </form>
          {/* Account Actions Card */}
          <div className="bg-white rounded-lg p-4 shadow-md max-w-md mx-auto mt-4 space-y-3">


            <Link href="/support" className="block w-full bg-white rounded-lg shadow p-4 text-gray-700 hover:bg-gray-50">
              
                💬 Help & Support
              
            </Link>


            <button
              onClick={handleLogout}
              className="w-full text-left px-4 py-3 rounded-md cursor-pointer hover:bg-gray-100 transition text-red-600"
            >
              🚪 Logout
            </button>

            <button
              onClick={handleDeleteAccount}
              className="w-full text-left px-4 py-3 rounded-md cursor-pointer hover:bg-red-50 transition text-red-700"
            >
              🗑️ Delete Account
            </button>

            <Link
              href="/privacy-policy"
              className="block w-full bg-white rounded-lg shadow p-4 text-gray-700 hover:bg-gray-50"
            >
              📜 Privacy Policy
            </Link>

          </div>
        </div>

        <ContactInfoAvatarPopup
          user={image}
          onClose={() => setImage(null)}
        />

        <Footer />
      </div>
      <DeleteAccountDialog
        open={openDeleteDialog}
        setOpen={setOpenDeleteDialog}
      />
    </>

  );
}
