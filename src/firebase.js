import { initializeApp } from "firebase/app";

import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDbtxNQr3ht0gyBvRtaGDoPyrqjLtxtXQ8",
  authDomain: "energy-streak.firebaseapp.com",
  projectId: "energy-streak",
  storageBucket: "energy-streak.firebasestorage.app",
  messagingSenderId: "359064627765",
  appId: "1:359064627765:web:dfe94057a78a20844c1f7c",
};

const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);