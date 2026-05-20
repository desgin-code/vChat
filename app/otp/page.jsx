'use client'
import axios from "axios";
import Cookies from "js-cookie";
import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import InnerLoader from "../components/InnerLoader";
import { signInWithPhoneNumber, RecaptchaVerifier } from "firebase/auth";
import { getFirebaseAuth } from "../lib/firebase";

export default function Page() {
  const router = useRouter();
  const [otpInputs, setOtpInputs] = useState(["", "", "", "", "", ""]);
  const [timer, setTimer] = useState(60);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const timerRef = useRef(null);
  const recaptchaRef = useRef(null);
  const confirmationRef = useRef(
    typeof window !== "undefined" ? window.confirmationResult : null
  );
  const authRef = useRef(null);

  useEffect(() => {
    authRef.current = getFirebaseAuth();
  }, []);

  const pendingLogin = Cookies.get("pendingLogin");
  let country = null;
  let phoneNumber = null;

  if (pendingLogin){
    const parsed = JSON.parse(pendingLogin);
    country = parsed.country;
    phoneNumber = parsed.phoneNumber;
  } 

  useEffect(() => {
    if (!localStorage.getItem("deviceId")) {
      localStorage.setItem("deviceId", crypto.randomUUID());
    }

    startTimer();
    return () => clearInterval(timerRef.current);
  }, []);

  const startTimer = () => {
    clearInterval(timerRef.current);
    setTimer(60);
    timerRef.current = setInterval(() => {
      setTimer(prev => {
        if (prev <= 1) {
          clearInterval(timerRef.current);
          setOtpInputs(["", "", "", "", "", ""]);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const handleOtpChange = (e, index) => {
    const value = e.target.value;
    if (/^\d?$/.test(value)) {
      const newOtp = [...otpInputs];
      newOtp[index] = value;
      setOtpInputs(newOtp);

      if (value && index < otpInputs.length - 1) {
        const next = document.getElementById(`otp-${index + 1}`);
        if (next) next.focus();
      }
    }
  };

  const handleOtpPaste = (e, index) => {
    e.preventDefault();
    const pasteData = e.clipboardData.getData("text").trim();
    const digits = pasteData.replace(/\D/g, "").split("");
    const newOtp = [...otpInputs];
    let i = index;
    digits.forEach((digit) => {
      if (i < newOtp.length) {
        newOtp[i] = digit;
        i++;
      }
    });

    setOtpInputs(newOtp);

    if (i < otpInputs.length) {
      const nextInput = document.getElementById(`otp-${i}`);
      if (nextInput) nextInput.focus();
    } else {
      const lastInput = document.getElementById(`otp-5`);
      if (lastInput) lastInput.focus();
    }
  };

  const handleKeyDown = (e, index) => {
  if (e.key === "Backspace") {
    if (!otpInputs[index] && index > 0) {
      // move back if empty
      document.getElementById(`otp-${index - 1}`)?.focus();
    }
  }
};


  const handleVerifyOtp = async () => {
    try {
      const enteredOtp = otpInputs.join("");

      if (enteredOtp.length < 6) {
        setError("Enter valid OTP");
        return;
      }

      setLoading(true);


      const result = await confirmationRef.current.confirm(enteredOtp);
      const idToken = await result.user.getIdToken();
      const deviceId = localStorage.getItem("deviceId");


      const res = await axios.post(
        "https://api.vchat.ai.in/api/v1/auth/verify-otp",
        { idToken, deviceId, country },
        { withCredentials: true }
      );

      const data = res.data;


      localStorage.setItem("accessToken", data.accessToken);
      localStorage.setItem("user", JSON.stringify(data.user));

      window.dispatchEvent(new Event("tokenUpdated"));
      Cookies.remove("pendingLogin");

      if (!data.user.name || data.user.name.trim() === "") {
        router.push("/profile");
      } else {
        router.push("/chat");
      }

    } catch (err) {
      console.error(err);
      setError("Invalid OTP or expired");
    }

    setLoading(false);
  };

  const setupRecaptcha = (authInstance) => {
    if (typeof window === "undefined") return null;

    // 1. Clean up existing verifier if it exists
    if (recaptchaRef.current) {
      try {
        recaptchaRef.current.clear();
        // Important: Reset the inner HTML so Firebase can re-render into it
        const container = document.getElementById("recaptcha-container");
        if (container) container.innerHTML = '';
      } catch (e) {
        console.error("Cleanup error", e);
      }
    }

    // 2. Create new instance (Auth must be 1st param)
    const verifier = new RecaptchaVerifier(
      authInstance,
      "recaptcha-container",
      {
        size: "invisible",
        callback: (response) => {
          // reCAPTCHA solved
        },
        'expired-callback': () => {
          setError("reCAPTCHA expired. Please try resending.");
        }
      }
    );

    recaptchaRef.current = verifier;
    return verifier;
  };

  const handleResendOtp = async () => {
    if (loading || !phoneNumber) return;

    try {
      setLoading(true);
      setError("");

      // Ensure we have a fresh auth instance
      const authInstance = authRef.current || getFirebaseAuth();

      // Initialize/Reset Recaptcha
      const verifier = setupRecaptcha(authInstance);

      // Trigger the SMS
      const confirmation = await signInWithPhoneNumber(
        authInstance,
        phoneNumber,
        verifier
      );

      confirmationRef.current = confirmation;

      startTimer();
      setOtpInputs(["", "", "", "", "", ""]);
      alert("OTP Resent successfully!");

    } catch (err) {
      console.error("RESEND ERROR:", err);
      // Common Firebase error: 'auth/too-many-requests'
      setError(err?.message || "Failed to resend OTP");
    } finally {
      setLoading(false);
    }
  };


  return (
    <>
      {loading && <InnerLoader />}
      <div id="recaptcha-container"></div>

      <div className="otp-screen xl:w-[400px] mx-auto px-20 mt-10 font-sans flex flex-col items-center">
        <h2 className="title text-xl font-bold text-center mb-4">
          Enter OTP
        </h2>

        {phoneNumber && (
          <p className="text-center text-gray-700 mb-4">
            OTP has been sent to <strong>{phoneNumber}</strong>
          </p>
        )}

        {error && (
          <p className="text-red-500 font-bold text-center mb-4">{error}</p>
        )}

        <div className="otp-inputs flex justify-center gap-3 mb-6">
          {otpInputs.map((digit, index) => (
            <input
              key={index}
              id={`otp-${index}`}
              type="tel"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={1}
              value={digit}
              onChange={(e) => handleOtpChange(e, index)}
              onPaste={(e) => handleOtpPaste(e, index)}
              onKeyDown={(e) => handleKeyDown(e, index)}
              className="border border-gray-300 rounded w-12 h-12 text-center text-xl"
            />
          ))}
        </div>

        <p className="text-center text-gray-500 mb-4">
          {timer > 0 ? (
            `Resend in ${timer}s`
          ) : (
            <>
              Didn't receive OTP?{" "}
              <span
                onClick={handleResendOtp}
                className="text-blue-600 font-semibold underline cursor-pointer"
              >
                Resend OTP
              </span>
            </>
          )}
        </p>

        <button
          className="bg-[#657876] text-white p-3 rounded w-40 text-center mb-3"
          onClick={handleVerifyOtp}
        >
          Verify
        </button>


      </div>
    </>
  );
}