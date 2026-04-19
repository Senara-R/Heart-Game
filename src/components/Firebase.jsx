// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyC1TUoipqn5ICdHmFKJX67b9TSxObIbMHU",
  authDomain: "login-8ae01.firebaseapp.com",
  projectId: "login-8ae01",
  storageBucket: "login-8ae01.firebasestorage.app",
  messagingSenderId: "557964603519",
  appId: "1:557964603519:web:141c7710e09af363874f4a"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

export const auth= getAuth();
export const db = getFirestore(app);
export default app;