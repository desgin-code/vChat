'use client';

import Cookies from "js-cookie";
import React, { useEffect, useState } from "react";
import { countries } from "../data/countries";
import { useRouter } from "next/navigation";
import InnerLoader from '../components/InnerLoader';

import { RecaptchaVerifier, signInWithPhoneNumber } from "firebase/auth";
import { getFirebaseAuth } from "../lib/firebase";

export default function Page() {
  const [selectedCountry, setSelectedCountry] = useState(countries[183]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [phone, setPhone] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const router = useRouter();
  const auth = getFirebaseAuth();

    // --- NEW: AUTO-DETECT COUNTRY ON LOAD ---
useEffect(() => {
  if ("geolocation" in navigator) {
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;

        try {
          // ✅ Correct BigDataCloud API
          const res = await fetch(
            `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=en`
          );

          if (!res.ok) throw new Error("Primary API failed");

          const data = await res.json();
          const countryName = data.countryName;

          if (countryName) {
            const matched = countries.find(
              (c) => c.name.toLowerCase() === countryName.toLowerCase()
            );

            if (matched) {
              setSelectedCountry(matched);
              console.log("Detected Country:", matched.name);
            }
          }
        } catch (err) {
          console.error("Geocoding failed:", err);

          // ✅ Better fallback (OpenStreetMap Nominatim)
          try {
            const fallbackRes = await fetch(
              `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`
            );

            const fallbackData = await fallbackRes.json();
            const name = fallbackData.address?.country;

            if (name) {
              const matched = countries.find(
                (c) => c.name.toLowerCase() === name.toLowerCase()
              );

              if (matched) setSelectedCountry(matched);
            }
          } catch (fallbackErr) {
            console.error("All geocoding methods failed");
          }
        }
      },
      (geoError) => {
        console.warn("User blocked location access:", geoError.message);
      },
      { enableHighAccuracy: true, timeout: 5000 }
    );
  }
}, []);


  const handlePhone = (e) => {
    let value = e.target.value.replace(/\D/g, "");
    const countryCode = selectedCountry.code.replace(/\D/g, "");
    if (value.startsWith(countryCode)) {
      value = value.slice(countryCode.length);
    }

    value = value.slice(0, selectedCountry.maxLength);
    setPhone(value);
  };

  const setupRecaptcha = () => {
    if (typeof window !== "undefined") {

      if (!window.recaptchaVerifier) {
        window.recaptchaVerifier = new RecaptchaVerifier(
          auth, // ✅ FIRST PARAM
          "recaptcha-container", // ✅ SECOND PARAM
          {
            size: "invisible",
          }
        );
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!phone) {
      setError("Phone number is required");
      return;
    }

    if (phone.length !== selectedCountry.maxLength) {
      setError(
        `Phone number must be ${selectedCountry.maxLength} digits for ${selectedCountry.name}`
      );
      return;
    }

    setError("");
    setLoading(true);

    try {
      setupRecaptcha();

      const fullPhone = `${selectedCountry.code}${phone}`;

      const confirmation = await signInWithPhoneNumber(
        auth,
        fullPhone,
        window.recaptchaVerifier,

      );

      window.confirmationResult = confirmation;

      let country = selectedCountry;

      Cookies.set(
        "pendingLogin",
        JSON.stringify({ phoneNumber: fullPhone, country: country }),
        { expires: 1 }
      );


      router.push("/otp");

    } catch (err) {
      console.error(err);
      setError("Failed to send OTP");
    }

    setLoading(false);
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

    setPhone(cleaned);
  };

  return (
    <>
      {loading && <InnerLoader />}

      <div id="recaptcha-container"></div>

      <div className="flex min-h-[80vh] items-center justify-center bg-gray-100">
        <div className="w-full lg:max-w-95 min-h-screen bg-white p-6 shadow-lg">

          <h2 className="text-center text-xl font-semibold mb-2">
            Enter Your Mobile Number
          </h2>

          <p className="text-center text-sm text-gray-500 mb-6">
            We’ll send you a verification code
          </p>

          {error && (
            <p className="mb-4 text-center font-bold text-red-500">
              {error}
            </p>
          )}

          <form onSubmit={handleSubmit}>
            <div className="relative mb-5 flex items-center rounded-lg bg-gray-200 border border-gray-300">

              <div
                onClick={() => setShowDropdown(!showDropdown)}
                className="flex h-12 w-[72px] cursor-pointer items-center justify-center gap-1 border-r border-gray-400 bg-gray-100"
              >
                <img src={selectedCountry.flag} className="h-4 w-6" />
                <span className="text-sm">{selectedCountry.code}</span>
              </div>

              <input
                type="tel"
                inputMode="numeric"
                placeholder="Phone Number"
                maxLength={selectedCountry.maxLength}
                value={phone}
                onChange={handlePhone}
                onPaste={handlePaste}
                className="h-12 flex-1 bg-transparent px-3 text-center"
              />

              {showDropdown && (
                <ul className="absolute left-0 top-full z-10 mt-1 max-h-60 w-full overflow-y-auto rounded-md border bg-white shadow-lg">
                  {countries.map((c) => (
                    <li
                      key={c.code}
                      onClick={() => {
                        setSelectedCountry(c);
                        setShowDropdown(false);
                      }}
                      className="flex cursor-pointer items-center px-3 py-2 hover:bg-gray-100"
                    >
                      <img src={c.flag} className="mr-2 h-4 w-6" />
                      <span>{c.name}</span>
                      <span className="ml-auto">{c.code}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <button className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-black text-white">
              ➜
            </button>
          </form>
        </div>
      </div>
    </>
  );
}