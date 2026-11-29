import { getApp, getApps, initializeApp } from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js';
import { getAuth } from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js';
import { getFirestore } from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js';

const app = getApps().length ? getApp() : initializeApp(window.FIREBASE_CONFIG);

export const auth = getAuth(app);
export const db = getFirestore(app);
