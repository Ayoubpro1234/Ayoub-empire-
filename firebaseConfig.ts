import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';
import { getStorage } from 'firebase/storage';

// ⚙️ CONFIGURATION:
// The app tries to load keys from .env file (VITE_FIREBASE_...)
// If missing, it falls back to the strings below.

// Safe access to environment variables (handles cases where import.meta.env is undefined)
const env = (import.meta as any).env || {};

const firebaseConfig = {
  apiKey: env.VITE_FIREBASE_API_KEY || "REPLACE_WITH_API_KEY",
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN || "REPLACE_WITH_AUTH_DOMAIN",
  projectId: env.VITE_FIREBASE_PROJECT_ID || "REPLACE_WITH_PROJECT_ID",
  storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET || "REPLACE_WITH_STORAGE_BUCKET",
  messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID || "REPLACE_WITH_SENDER_ID",
  appId: env.VITE_FIREBASE_APP_ID || "REPLACE_WITH_APP_ID"
};

// Check if keys are actually set (not placeholders)
const isConfigured = 
    !!firebaseConfig.apiKey && 
    firebaseConfig.apiKey !== "REPLACE_WITH_API_KEY" && 
    !firebaseConfig.apiKey.includes("REPLACE_WITH");

let app;
let db: any = null;
let auth: any = null;
let storage: any = null;

if (isConfigured) {
    try {
        app = initializeApp(firebaseConfig);
        db = getFirestore(app);
        auth = getAuth(app);
        storage = getStorage(app);
        console.log("🔥 Firebase initialized successfully. REAL MODE ACTIVE.");
    } catch (e) {
        console.error("Firebase init failed:", e);
    }
} else {
    console.warn("⚠️ Firebase keys missing. Please add VITE_FIREBASE_API_KEY etc. to .env or update firebaseConfig.ts directly.");
}

export { db, auth, storage, isConfigured };