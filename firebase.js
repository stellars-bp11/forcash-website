// FORCASH Firebase configuration and shared services.
// This file uses browser ES modules so it works on GitHub Pages without a build step.

import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";
import { getAnalytics, isSupported } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-analytics.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyCbjEUh3DDznehcvAGN6pOMsctQKa_obUQ",
  authDomain: "forcash-69ae3.firebaseapp.com",
  projectId: "forcash-69ae3",
  storageBucket: "forcash-69ae3.firebasestorage.app",
  messagingSenderId: "1070854533272",
  appId: "1:1070854533272:web:4a60dcebeddd8a509f60ed",
  measurementId: "G-B8QRLSQK8S"
};

// Initialize Firebase once and share these instances across the app.
export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);

// Analytics is optional and only starts when the browser environment supports it.
export const analyticsReady = isSupported()
  .then((supported) => supported ? getAnalytics(app) : null)
  .catch((error) => {
    console.info("FORCASH: Analytics is unavailable in this environment.", error);
    return null;
  });

console.info("FORCASH Firebase initialized:", app.options.projectId);
