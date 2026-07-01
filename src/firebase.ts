import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyA1A8T3-rGf0YyD6AC7VBGyfl-GoZBrjeI",
  authDomain: "elaborate-keep-s6ppv.firebaseapp.com",
  projectId: "elaborate-keep-s6ppv",
  storageBucket: "elaborate-keep-s6ppv.firebasestorage.app",
  messagingSenderId: "1055841047280",
  appId: "1:1055841047280:web:56a2edf2bda060b0512835"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firestore with the specific custom database ID
export const db = getFirestore(app, "ai-studio-705471a7-9280-4d11-b87e-927bef8446ec");
