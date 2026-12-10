import { getAuth, signInWithEmailAndPassword, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { app, db, fsOps } from "./fb.js";

const { collection, doc, setDoc, getDoc, getDocs, deleteDoc, serverTimestamp } = fsOps;
const auth = getAuth(app);

const authGate = document.getElementById("authGate");
const adminWorkspace = document.getElementById("adminWorkspace");
const authError = document.getElementById("authError");
const searchInput = document.getElementById("quickSearch");

let cachedSites = [];

function switchSection(secId) {
  document.querySelectorAll(".rail-item").forEach((b) => b.classList.toggle("active", b.dataset.section === secId));
  document.querySelectorAll(".view-sec").forEach((s) => s.classList.toggle("active", s.id === secId));
}

document.querySelectorAll(".rail-item").forEach((btn) => {
  btn.onclick = () => switchSection(btn.dataset.section);
});

document.querySelectorAll("[data-jump]").forEach((btn) => {
  btn.onclick = () => switchSection(btn.dataset.jump);
});

onAuthStateChanged(auth, async (user) => {
  if (user) {
    authGate.classList.add("hidden");
    adminWorkspace.classList.remove("hidden");
    authError.textContent = "";
    await refreshDashboard();
  } else {
    authGate.classList.remove("hidden");
    adminWorkspace.classList.add("hidden");
  }
});

document.getElementById("loginBtn").onclick = async () => {
  const email = document.getElementById("loginEmail").value.trim();
  const pass = document.getElementById("loginPassword").value;
  if (!email || !pass) {
    authError.textContent = "Gmail ও Password লিখুন।";
    return;
  }
  try {
    await signInWithEmailAndPassword(auth, email, pass);
  } catch (err) {
    authError.textContent = err.message || "লগইন ব্যর্থ হয়েছে।";
  }
};

document.getElementById("logoutBtn").onclick = async () => {
  await signOut(auth);
};

document.getElementById("genSnippetBtn").onclick = () => {
  const sid = document.getElementById("siteIdInput").value.trim() || "js-signalcraft-main";
  document.getElementById("snippetOut").value =
    `<script type="module" src="jssc-connector.js" data-site-id="${sid}"></script>`;
};

document.getElementById("saveSiteBtn").onclick = async () => {
  const id = document.getElementById("siteIdInput").value.trim();
  if (!id) return alert("Site ID দিন");
  await setDoc(doc(db, "jssc_sites", id), {
    name: document.getElementById("siteNameInput").value.trim() || id,
    url: document.getElementById("siteUrlInput").value.trim(),
    status: document.getElementById("siteStatusInput").value,
    featured: document.getElementById("siteFeaturedInput").checked,
    notice: document.getElementById("siteNoticeInput").value.trim(),
    updatedAt: serverTimestamp()
  }, { merge: true });
  await refreshDashboard();
  switchSection("secDashboard");
  alert("প্রজেক্ট/সাইট সেভ হয়েছে");
};

function renderTable(list) {
  const tbody = document.getElementById("recentSitesBody");
  if (!tbody) return;
  if (!list.length) {
    tbody.innerHTML = `<tr><td colspan="5">কোনো প্রজেক্ট বা সাইট পাওয়া যায়নি।</td></tr>`;
    return;
  }
  tbody.innerHTML = list.map((s) => `
    <tr>
      <td>${escapeHtml(s.id)}</td>
      <td><strong>${escapeHtml(s.name || s.id)}</strong></td>
      <td>${escapeHtml(s.status || "active")}</td>
      <td>${escapeHtml(s.notice || s.url || "-")}</td>
      <td>
        <button class="btn-dark" data-edit="${escapeHtml(s.id)}">Edit</button>
        <button class="btn-dark" data-del="${escapeHtml(s.id)}">Del</button>
      </td>
    </tr>
  `).join("");

  tbody.querySelectorAll("[data-edit]").forEach((btn) => {
    btn.onclick = () => {
      const target = cachedSites.find((x) => x.id === btn.dataset.edit);
      if (!target) return;
      document.getElementById("siteIdInput").value = target.id;
      document.getElementById("siteNameInput").value = target.name || "";
      document.getElementById("siteUrlInput").value = target.url || "";
      document.getElementById("siteStatusInput").value = target.status || "active";
      document.getElementById("siteFeaturedInput").checked = !!target.featured;
      document.getElementById("siteNoticeInput").value = target.notice || "";
      switchSection("secSites");
    };
  });

  tbody.querySelectorAll("[data-del]").forEach((btn) => {
    btn.onclick = async () => {
      await deleteDoc(doc(db, "jssc_sites", btn.dataset.del));
      await refreshDashboard();
    };
  });
}

async function refreshDashboard() {
  const snap = await getDocs(collection(db, "jssc_sites"));
  cachedSites = [];
  snap.forEach((d) => cachedSites.push({ id: d.id, ...d.data() }));

  document.getElementById("kpiTotalSites").textContent = String(cachedSites.length);
  document.getElementById("kpiActiveSites").textContent = String(cachedSites.filter((x) => x.status === "active").length);
  document.getElementById("kpiMaintSites").textContent = String(cachedSites.filter((x) => x.status === "maintenance").length);

  const aiSnap = await getDoc(doc(db, "jssc_config", "ai_server"));
  if (aiSnap.exists()) {
    const ai = aiSnap.data();
    document.getElementById("kpiAiState").textContent = ai.enabled ? "ON" : "OFF";
    document.getElementById("kpiAiModel").textContent = ai.model || "gemini-2.5-flash";
  }

  renderTable(cachedSites);
}

searchInput?.addEventListener("input", () => {
  const q = searchInput.value.trim().toLowerCase();
  if (!q) return renderTable(cachedSites);
  renderTable(cachedSites.filter((s) =>
    `${s.id} ${s.name || ""} ${s.status || ""} ${s.notice || ""}`.toLowerCase().includes(q)
  ));
});

document.getElementById("syncCheckBtn").onclick = async () => {
  await refreshDashboard();
  document.getElementById("syncStatusText").textContent = "সিঙ্ক সম্পন্ন হয়েছে—সর্বশেষ ডাটা লোড করা আছে।";
};

document.getElementById("saveAdsBtn").onclick = async () => {
  await setDoc(doc(db, "jssc_config", "ads"), {
    enabled: document.getElementById("globalAdsEnabled").checked,
    adsenseClient: document.getElementById("adsenseClientInput").value.trim(),
    customAdCode: document.getElementById("customAdCodeInput").value,
    updatedAt: serverTimestamp()
  }, { merge: true });
  alert("Ad Config সেভ হয়েছে");
};

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
}