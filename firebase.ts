import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDwZRmo0l3bWTG-uWUJXzBNUWuIEhPfqHQ",
  authDomain: "assurances-2a543.firebaseapp.com",
  projectId: "assurances-2a543",
  storageBucket: "assurances-2a543.firebasestorage.app",
  messagingSenderId: "1005587376979",
  appId: "1:1005587376979:web:cdd5f1ed93f39ce90b8fa6",
  measurementId: "G-PQYH163W0L"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
// Exporte la base de données pour l'utiliser ailleurs
export const db = getFirestore(app);