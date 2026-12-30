// SignalCraft Admin - firebase.js - Admin er Data Connection!
const firebaseConfig = {
  apiKey: "AIzaSyDZyNK-zG3MYPf4bIXZLqTaFvjvf_LVgEc",
  authDomain: "js-signalcraft.firebaseapp.com",
  databaseURL: "https://js-signalcraft-default-rtdb.firebaseio.com",
  projectId: "js-signalcraft",
  storageBucket: "js-signalcraft.firebasestorage.app",
  messagingSenderId: "640265379878",
  appId: "1:640265379878:web:6ae531777cc20663dc46e7",
  measurementId: "G-DHK4FZHBNY"
};
firebase.initializeApp(firebaseConfig);
const db = firebase.database();

// Company Server - Central Hub!
const COMPANY_SERVER = "https://js-signalcraft-server.onrender.com";
const OWNER_EMAIL = "jsakir21@gmail.com";
const ADMIN_KEY = "SignalCraft-Ostad-2026-Secret-Key";