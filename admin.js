import { db, auth, ADMIN_TOKEN } from "./fb.js";
import { signInWithEmailAndPassword, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";
import { collection, addDoc, updateDoc, deleteDoc, doc, setDoc, onSnapshot, query, orderBy } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

let projCache = [], pageCache = [], currentPin = "2026", pinUnlocked = false, ready = false;
const esc = (s) => { const d = document.createElement("div"); d.textContent = s || ""; return d.innerHTML; };

function syncView() {
  const u = auth.currentUser;
  authBox.style.display = u ? "none" : "grid";
  pinBox.style.display = u && !pinUnlocked ? "grid" : "none";
  appShell.style.display = u && pinUnlocked ? "grid" : "none";
  if (u) signedEmail.textContent = `Account: ${u.email}`;
}

navMenu.onclick = (e) => {
  const btn = e.target.closest("button"); if (!btn) return;
  document.querySelectorAll("#navMenu button").forEach((b) => b.classList.remove("active"));
  document.querySelectorAll(".tab-pane").forEach((p) => p.classList.remove("active"));
  btn.classList.add("active");
  document.getElementById("tab-" + btn.dataset.tab).classList.add("active");
  tabTitle.textContent = btn.textContent;
};

authForm.onsubmit = async (e) => {
  e.preventDefault(); authErr.textContent = "";
  try { await signInWithEmailAndPassword(auth, email.value.trim(), pass.value); pinUnlocked = true; syncView(); }
  catch { authErr.textContent = "Invalid Gmail or password."; }
};

pinUnlockForm.onsubmit = (e) => {
  e.preventDefault();
  if (unlockPin.value.trim() !== currentPin) return (pinErr.textContent = "Wrong PIN.");
  pinErr.textContent = ""; unlockPin.value = ""; pinUnlocked = true; syncView();
};

lockBtn.onclick = () => { pinUnlocked = false; syncView(); };
outBtn.onclick = async () => { pinUnlocked = false; await signOut(auth); syncView(); };
pinSignOut.onclick = async () => { pinUnlocked = false; await signOut(auth); syncView(); };

pinChangeForm.onsubmit = async (e) => {
  e.preventDefault();
  if (newPin.value.trim() !== confirmPin.value.trim()) return (pinMsg.textContent = "PINs do not match.");
  await setDoc(doc(db, "settings", "adminPin"), { pin: newPin.value.trim(), updatedAt: Date.now(), adminToken: ADMIN_TOKEN }, { merge: true });
  currentPin = newPin.value.trim(); pinChangeForm.reset(); pinMsg.textContent = "New PIN saved!";
};

onAuthStateChanged(auth, (u) => {
  syncView();
  if (!u || ready) return; ready = true;

  onSnapshot(doc(db, "settings", "adminPin"), (s) => { if (s.exists() && s.data().pin) currentPin = String(s.data().pin); });
  onSnapshot(doc(db, "settings", "siteStats"), (s) => { if (s.exists() && s.data().uptime) kUp.textContent = s.data().uptime; });

  onSnapshot(query(collection(db, "companyProjects"), orderBy("createdAt", "desc")), (s) => {
    projCache = s.docs.map((x) => ({ id: x.id, ...x.data() }));
    kProj.textContent = String(projCache.length);
    ovProjList.innerHTML = projCache.slice(0, 5).map((p) => `<div class="row-item"><div><b>${esc(p.title)}</b><small>${esc(p.category)}</small></div></div>`).join("") || "<small>No projects</small>";
    projList.innerHTML = projCache.map((p) => `<div class="row-item"><div><b>${esc(p.title)}</b><small>${esc(p.category)}</small></div><div class="row-gap"><button class="btn-dark" data-pe="${p.id}">Edit</button><button class="btn-red" data-pd="${p.id}">Del</button></div></div>`).join("") || "<small>No projects yet</small>";
  });

  onSnapshot(query(collection(db, "signals"), orderBy("createdAt", "desc")), (s) => {
    const arr = s.docs.map((x) => x.data());
    kSig.textContent = String(arr.length);
    ovSigList.innerHTML = arr.slice(0, 5).map((x) => `<div class="row-item"><div><b>${esc(x.code)}</b><small>${esc(x.type)} • ${esc(String(x.strength))}%</small></div><span class="info">${esc(x.status)}</span></div>`).join("") || "<small>No signals</small>";
  });

  onSnapshot(query(collection(db, "customPages"), orderBy("updatedAt", "desc")), (s) => {
    pageCache = s.docs.map((x) => ({ id: x.id, ...x.data() }));
    kPages.textContent = String(pageCache.length);
    pageList.innerHTML = pageCache.map((pg) => `<div class="row-item"><div><b>${esc(pg.title)}</b><small>/page.html?slug=${esc(pg.slug)}</small></div><div class="row-gap"><a href="page.html?slug=${encodeURIComponent(pg.slug)}" target="_blank">Open</a><button class="btn-dark" data-pge="${pg.slug}">Edit</button><button class="btn-red" data-pgd="${pg.slug}">Del</button></div></div>`).join("") || "<small>No custom pages yet</small>";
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
  const ed = e.target.dataset.pe, dl = e.target.dataset.pd;
  if (ed) { const it = projCache.find((x) => x.id === ed); if (!it) return; pId.value = it.id; pTitle.value = it.title; pCat.value = it.category; pDesc.value = it.description; pLive.value = it.liveUrl || ""; pRepo.value = it.repoUrl || ""; }
  if (dl) await deleteDoc(doc(db, "companyProjects", dl));
};

sigForm.onsubmit = async (e) => {
  e.preventDefault();
  await addDoc(collection(db, "signals"), { code: sgCode.value.trim(), type: sgType.value.trim(), status: sgStatus.value, strength: Number(sgStr.value), createdAt: Date.now(), adminToken: ADMIN_TOKEN });
  sigForm.reset(); sgStr.value = "90";
};

srvForm.onsubmit = async (e) => {
  e.preventDefault();
  await addDoc(collection(db, "services"), { icon: sIcon.value.trim() || "⚡", title: sTitle.value.trim(), description: sDesc.value.trim(), createdAt: Date.now(), adminToken: ADMIN_TOKEN });
  srvForm.reset(); sIcon.value = "⚡";
};

pageForm.onsubmit = async (e) => {
  e.preventDefault();
  const slug = pgSlug.value.trim().toLowerCase().replace(/[^a-z0-9-]/g, "-");
  if (!slug) return;
  await setDoc(doc(db, "customPages", slug), { slug, title: pgTitle.value.trim(), html: pgHtml.value, css: pgCss.value, updatedAt: Date.now(), adminToken: ADMIN_TOKEN });
  pgMsg.textContent = `Published: page.html?slug=${slug}`;
};

pageList.onclick = async (e) => {
  const ed = e.target.dataset.pge, dl = e.target.dataset.pgd;
  if (ed) { const pg = pageCache.find((x) => x.slug === ed); if (!pg) return; pgSlug.value = pg.slug; pgTitle.value = pg.title; pgHtml.value = pg.html || ""; pgCss.value = pg.css || ""; }
  if (dl) await deleteDoc(doc(db, "customPages", dl));
};

noticeForm.onsubmit = async (e) => {
  e.preventDefault();
  await setDoc(doc(db, "settings", "notice"), { text: nText.value.trim(), active: nAct.checked, adminToken: ADMIN_TOKEN }, { merge: true });
  if (stP.value.trim() || stC.value.trim()) {
    await setDoc(doc(db, "settings", "siteStats"), { ...(stP.value.trim() && { projects: stP.value.trim() }), ...(stC.value.trim() && { clients: stC.value.trim() }), adminToken: ADMIN_TOKEN }, { merge: true });
  }
  alert("Updated!");
};