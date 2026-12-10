import { initializeApp, getApps, getApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
  getFirestore, collection, doc, setDoc, getDoc, getDocs, deleteDoc, serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

export const defaultFirebaseConfig = {
  apiKey: "AIzaSyDZyNK-zG3MYPf4bIXZLqTaFvjvf_LVgEc",
  authDomain: "js-signalcraft.firebaseapp.com",
  projectId: "js-signalcraft",
  storageBucket: "js-signalcraft.firebasestorage.app",
  messagingSenderId: "640265379878",
  appId: "1:640265379878:web:6ae531777cc20663dc46e7",
  measurementId: "G-DHK4FZHBNY"
};

function resolveSavedConfig() {
  try {
    const raw = localStorage.getItem("jssc_firebase_override");
    if (!raw) return defaultFirebaseConfig;
    const parsed = JSON.parse(raw);
    return parsed?.apiKey && parsed?.projectId ? parsed : defaultFirebaseConfig;
  } catch {
    return defaultFirebaseConfig;
  }
}

export const activeFirebaseConfig = resolveSavedConfig();
const appName = activeFirebaseConfig.projectId === "js-signalcraft"
  ? "[DEFAULT]"
  : `jssc_${activeFirebaseConfig.projectId}`;

export const app = getApps().some((a) => a.name === appName)
  ? getApp(appName)
  : initializeApp(activeFirebaseConfig, appName);

export const db = getFirestore(app);
export const fsOps = { collection, doc, setDoc, getDoc, getDocs, deleteDoc, serverTimestamp };