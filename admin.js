import { db, auth, ADMIN_PIN, ADMIN_TOKEN } from "./fb.js";
import { signInAnonymously, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";
import { collection, addDoc, updateDoc, deleteDoc, doc, setDoc, onSnapshot, query, orderBy } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

let cache = [], ready = false;
const esc = (s) => { const d = document.createElement("div"); d.textContent = s || ""; return d.innerHTML; };

loginForm.onsubmit = async (e) => {
  e.preventDefault();
  if (pin.value.trim() !== ADMIN_PIN) return (err.textContent = "Wrong PIN");
  try { await signInAnonymously(auth); lockBox.style.display = "none"; panel.style.display = "block"; err.textContent = ""; }
  catch { err.textContent = "Enable Anonymous Auth in Firebase"; }
};

lockBtn.onclick = async () => { await signOut(auth); panel.style.display = "none"; lockBox.style.display = "grid"; };

onAuthStateChanged(auth, (u) => {
  if (!u || ready) return; ready = true;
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