import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyB0EwVyZPVqs3c--usktJG_YdkNk14V0Ls",
  authDomain: "vchat-caad3.firebaseapp.com",
  projectId: "vchat-caad3",
  storageBucket: "vchat-caad3.firebasestorage.app",
  messagingSenderId: "320256275960",
  appId: "1:320256275960:web:c872805864ddf00248120d",
  measurementId: "G-EB80M25HQR"
};

// 🔥 ensure single app instance
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

// 🔥 always fresh auth
export const getFirebaseAuth = () => getAuth(app);