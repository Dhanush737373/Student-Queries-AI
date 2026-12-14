import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup } from 'firebase/auth';

// Firebase configuration from environment variables
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyDummyKeyForLocalDevOnly12345678",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "student-queries-ai.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "student-queries-ai",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "student-queries-ai.appspot.com",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "123456789012",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:123456789012:web:abcdef123456"
};

let app = null;
let auth = null;
let googleProvider = null;

try {
  app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  googleProvider = new GoogleAuthProvider();
} catch (e) {
  console.warn("Firebase initialization warning (running in development mode):", e.message);
}

export const signInWithGoogle = async () => {
  if (!auth || !googleProvider) {
    throw new Error("Firebase Auth is not configured. Please supply VITE_FIREBASE_API_KEY in .env");
  }
  return await signInWithPopup(auth, googleProvider);
};

export { auth };
