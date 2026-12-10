import { db, auth, ADMIN_TOKEN } from "./fb.js";
import { signInWithEmailAndPassword, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";
import { collection, addDoc, updateDoc, deleteDoc, doc, setDoc, onSnapshot, query, orderBy } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

let cache = [], ready = false, currentPin = "2026", pinUnlocked = false;
const esc = (s) => { const d = document.createElement("div"); d.textContent = s || ""; return d.innerHTML; };

function showView() {
  const user = auth.currentUser;
  authBox.style.display = user ? "none" : "grid";
  pinBox.style.display = user && !pinUnlocked ? "grid" : "none";
  panel.style.display = user && pinUnlocked ? "block" : "none";
  if (user) signedEmail.textContent = `Signed in: ${user.email}`;
}

authForm.onsubmit = async (e) => {
  e.preventDefault();
  authErr.textContent = "";
  try {
    await signInWithEmailAndPassword(auth, email.value.trim(), pass.value);
    pinUnlocked = true;
    showView();
  } catch {
    authErr.textContent = "Invalid Gmail or password.";
  }
};

pinUnlockForm.onsubmit = (e) => {
  e.preventDefault();
  if (unlockPin.value.trim() !== currentPin) return (pinErr.textContent = "Wrong PIN.");
  pinErr.textContent = "";
  unlockPin.value = "";
  pinUnlocked = true;
  showView();
};

lockBtn.onclick = () => { pinUnlocked = false; showView(); };
outBtn.onclick = async () => { pinUnlocked = false; await signOut(auth); showView(); };
pinSignOut.onclick = async () => { pinUnlocked = false; await signOut(auth); showView(); };

pinChangeForm.onsubmit = async (e) => {
  e.preventDefault();
  pinMsg.textContent = "";
  const a = newPin.value.trim(), b = confirmPin.value.trim();
  if (a !== b) return (pinMsg.textContent = "PINs do not match.");
  await setDoc(doc(db, "settings", "adminPin"), { pin: a, updatedAt: Date.now(), adminToken: ADMIN_TOKEN }, { merge: true });
  currentPin = a;
  pinChangeForm.reset();
  pinMsg.textContent = "New PIN saved!";
};

onAuthStateChanged(auth, (u) => {
  showView();
  if (!u || ready) return;
  ready = true;

  onSnapshot(doc(db, "settings", "adminPin"), (s) => {
    if (s.exists() && s.data().pin) currentPin = String(s.data().pin);
  });

  onSnapshot(query(collection(db, "companyProjects"), orderBy("createdAt", "desc")), (s) => {
    cache = s.docs.map((x) => ({ id: x.id, ...x.data() }));
    projList.innerHTML = cache.map((p) => `<div class="row"><div><b>${esc(p.title)}</b><small>${esc(p.category)}</small></div><div class="acts"><button data-e="${p.id}">Edit</button><button class="del" data-d="${p.id}">Del</button></div></div>`).join("") || "<small>No projects yet</small>";
  });
});

projForm.onsubmit = async (e) => {
  e.preventDefault();
  const data = { title: pTitle.value.trim(), category: pCat.value, description: pDesc.value.trim(), liveUrl: pLive.value.trim(), repoUrl: pRepo.value.trim(), adminToken: ADMIN_TOKEN };
  if (pId.value) await updateDoc(doc(db, "companyProjects", pId.value), data);
  else await addDoc(collection(db, "companyProjects"), { ...data, createdAt: Date.now() });
  pId.value = ""; projForm.reset();
};

projList.onclick = async (e) => {
  const ed = e.target.dataset.e, dl = e.target.dataset.d;
  if (ed) { const item = cache.find((x) => x.id === ed); if (!item) return; pId.value = item.id; pTitle.value = item.title; pCat.value = item.category; pDesc.value = item.description; pLive.value = item.liveUrl || ""; pRepo.value = item.repoUrl || ""; }
  if (dl) await deleteDoc(doc(db, "companyProjects", dl));
};

srvForm.onsubmit = async (e) => {
  e.preventDefault();
  await addDoc(collection(db, "services"), { icon: sIcon.value.trim() || "⚡", title: sTitle.value.trim(), description: sDesc.value.trim(), createdAt: Date.now(), adminToken: ADMIN_TOKEN });
  srvForm.reset(); sIcon.value = "⚡";
};

noticeForm.onsubmit = async (e) => {
  e.preventDefault();
  await setDoc(doc(db, "settings", "notice"), { text: nText.value.trim(), active: nAct.checked, adminToken: ADMIN_TOKEN }, { merge: true });
  if (stP.value.trim() || stC.value.trim()) {
    await setDoc(doc(db, "settings", "siteStats"), { ...(stP.value.trim() && { projects: stP.value.trim() }), ...(stC.value.trim() && { clients: stC.value.trim() }), adminToken: ADMIN_TOKEN }, { merge: true });
  }
  alert("Updated!");
};