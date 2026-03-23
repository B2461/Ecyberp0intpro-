/// <reference types="vite/client" />
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyB6AQf2LDYX6ndKhvmvxI2fCeldDUaolAs",
  authDomain: "e-cyber-point-90.firebaseapp.com",
  projectId: "e-cyber-point-90",
  storageBucket: "e-cyber-point-90.firebasestorage.app",
  messagingSenderId: "718396869097",
  appId: "1:718396869097:web:f352293a400834a06c2378"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
