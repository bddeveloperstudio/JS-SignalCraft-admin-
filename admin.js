import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";
import {
  getFirestore,
  collection,
  addDoc,
  deleteDoc,
  doc,
  setDoc,
  onSnapshot,
  query,
  orderBy
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyDZyNK-zG3MYPf4bIXZLqTaFvjvf_LVgEc",
  authDomain: "js-signalcraft.firebaseapp.com",
  projectId: "js-signalcraft",
  storageBucket: "js-signalcraft.firebasestorage.app",
  messagingSenderId: "640265379878",
  appId: "1:640265379878:web:6ae531777cc20663dc46e7",
  measurementId: "G-DHK4FZHBNY"
};

const ADMIN_PIN = "2026"; // Change this PIN anytime
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

const lockScreen = document.getElementById("lockScreen");
const dashboardApp = document.getElementById("dashboardApp");
const unlockForm = document.getElementById("unlockForm");
const pinInput = document.getElementById("pinInput");
const lockError = document.getElementById("lockError");
const lockNowBtn = document.getElementById("lockNowBtn");
const fbStatus = document.getElementById("fbStatus");
const signalsTbody = document.getElementById("signalsTbody");

unlockForm.addEventListener("submit", (e) => {
  e.preventDefault();
  if (pinInput.value.trim() === ADMIN_PIN) {
    lockScreen.style.display = "none";
    dashboardApp.style.display = "flex";
    lockError.textContent = "";
    pinInput.value = "";
  } else {
    lockError.textContent = "Wrong PIN. Access denied.";
  }
});

lockNowBtn.addEventListener("click", () => {
  dashboardApp.style.display = "none";
  lockScreen.style.display = "grid";
});

// Publish new signal to Firestore
document.getElementById("signalForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const payload = {
    code: document.getElementById("sigCode").value.trim(),
    type: document.getElementById("sigType").value.trim(),
    status: document.getElementById("sigStatus").value,
    strength: Number(document.getElementById("sigStrength").value) || 0,
    createdAt: Date.now()
  };

  try {
    await addDoc(collection(db, "signals"), payload);
    e.target.reset();
    document.getElementById("sigStrength").value = "95";
  } catch (err) {
    alert("Firestore write blocked. Check Firestore rules.");
  }
});

// Update public site stats in Firestore
document.getElementById("statsForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  try {
    await setDoc(doc(db, "settings", "siteStats"), {
      projects: document.getElementById("inpProjects").value.trim(),
      clients: document.getElementById("inpClients").value.trim(),
      uptime: document.getElementById("inpUptime").value.trim(),
      updatedAt: Date.now()
    });
    alert("Main website stats updated!");
  } catch (err) {
    alert("Could not update stats. Check Firestore rules.");
  }
});

// Delete signal
signalsTbody.addEventListener("click", async (e) => {
  const id = e.target.getAttribute("data-id");
  if (!id) return;
  try {
    await deleteDoc(doc(db, "signals", id));
  } catch (err) {
    alert("Delete failed. Check Firestore rules.");
  }
});

// Live listener
const q = query(collection(db, "signals"), orderBy("createdAt", "desc"));
onSnapshot(
  q,
  (snap) => {
    fbStatus.textContent = "Connected to Firebase (js-signalcraft) • Live Sync";
    document.getElementById("kpiActive").textContent = String(124 + snap.size);

    signalsTbody.innerHTML = snap.docs
      .map((d, index) => {
        const s = d.data();
        const cls =
          s.status === "Active"
            ? "badge-active"
            : s.status === "Degraded"
            ? "badge-degraded"
            : "badge-lost";
        return `
          <tr>
            <td>${index + 1}</td>
            <td><strong>${s.code}</strong></td>
            <td>${s.type}</td>
            <td><span class="${cls}">${s.status}</span></td>
            <td>${s.strength}%</td>
            <td><button type="button" class="btn-del" data-id="${d.id}">Delete</button></td>
          </tr>
        `;
      })
      .join("");
  },
  () => {
    fbStatus.textContent = "Check Firestore Database & Rules in Firebase Console";
  }
);