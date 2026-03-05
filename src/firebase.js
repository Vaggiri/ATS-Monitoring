// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getDatabase } from "firebase/database";

// Your web app's Firebase configuration
// REPLACE with your actual config object from Firebase Console
const firebaseConfig = {
    apiKey: "AIzaSyBdkNV2OoJYHzgaHYKmAkvqfPBVE4BraAo",
    authDomain: "ats-monitoring-c0e46.firebaseapp.com",
    databaseURL: "https://ats-monitoring-c0e46-default-rtdb.firebaseio.com",
    projectId: "ats-monitoring-c0e46",
    storageBucket: "ats-monitoring-c0e46.firebasestorage.app",
    messagingSenderId: "810573686609",
    appId: "1:810573686609:web:aee9be07b283be89f99570"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const db = getDatabase(app);
