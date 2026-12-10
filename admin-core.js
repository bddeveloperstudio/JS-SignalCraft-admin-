import { db, fsOps } from "./fb.js";
const { collection, doc, setDoc, getDocs, deleteDoc, serverTimestamp } = fsOps;

const ADMIN_PIN = "2026";
const lockScreen = document.getElementById("lockScreen");
const appShell = document.getElementById("appShell");
const lockMsg = document.getElementById("lockMsg");

function checkSession() {
  const unlocked = sessionStorage.getItem("jssc_admin_ok") === "1";
  lockScreen.classList.toggle("hidden", unlocked);
  appShell.classList.toggle("hidden", !unlocked);
  if (unlocked) loadSites();
}

document.getElementById("unlockBtn").onclick = () => {
  const pin = document.getElementById("pinInput").value.trim();
  if (pin === ADMIN_PIN) {
    sessionStorage.setItem("jssc_admin_ok", "1");
    lockMsg.textContent = "";
    checkSession();
  } else {
    lockMsg.textContent = "ভুল PIN!";
  }
};

document.getElementById("lockBtn").onclick = () => {
  sessionStorage.removeItem("jssc_admin_ok");
  checkSession();
};

document.querySelectorAll(".nav-btn").forEach((btn) => {
  btn.onclick = () => {
    document.querySelectorAll(".nav-btn").forEach((b) => b.classList.remove("active"));
    document.querySelectorAll(".tab-panel").forEach((p) => p.classList.remove("active"));
    btn.classList.add("active");
    document.getElementById(btn.dataset.tab).classList.add("active");
    document.getElementById("pageTitle").textContent = btn.textContent;
  };
});

document.getElementById("genSnippetBtn").onclick = () => {
  const sid = document.getElementById("siteIdInput").value.trim() || "my-site";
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
  loadSites();
};

async function loadSites() {
  const box = document.getElementById("sitesList");
  box.innerHTML = "";
  const snap = await getDocs(collection(db, "jssc_sites"));
  snap.forEach((d) => {
    const data = d.data();
    const row = document.createElement("div");
    row.className = "item";
    row.innerHTML = `
      <div>
        <strong>${data.name}</strong> <span class="badge">${d.id}</span> <span class="badge">${data.status}</span>
        <div class="muted">${data.url || ""}</div>
      </div>
      <div class="row">
        <button class="btn ghost edit-btn">Edit</button>
        <button class="btn ghost del-btn">Delete</button>
      </div>`;
    row.querySelector(".edit-btn").onclick = () => {
      document.getElementById("siteIdInput").value = d.id;
      document.getElementById("siteNameInput").value = data.name || "";
      document.getElementById("siteUrlInput").value = data.url || "";
      document.getElementById("siteStatusInput").value = data.status || "active";
      document.getElementById("siteFeaturedInput").checked = !!data.featured;
      document.getElementById("siteNoticeInput").value = data.notice || "";
    };
    row.querySelector(".del-btn").onclick = async () => {
      await deleteDoc(doc(db, "jssc_sites", d.id));
      loadSites();
    };
    box.appendChild(row);
  });
}

document.getElementById("saveAdsBtn").onclick = async () => {
  await setDoc(doc(db, "jssc_config", "ads"), {
    enabled: document.getElementById("globalAdsEnabled").checked,
    adsenseClient: document.getElementById("adsenseClientInput").value.trim(),
    customAdCode: document.getElementById("customAdCodeInput").value,
    updatedAt: serverTimestamp()
  }, { merge: true });
  alert("Ad Settings সংরক্ষিত হয়েছে");
};

checkSession();