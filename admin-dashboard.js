import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
  getDatabase,
  ref,
  set,
  update,
  remove,
  onValue
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";
import { adminFirebaseConfig, ADMIN_DEFAULTS } from "./admin-config.js";
import { initAdminAuth } from "./admin-auth.js";
import { buildAdminTrackerSnippet } from "./admin-tracker-gen.js";

const adminApp = initializeApp(adminFirebaseConfig);
const adminDb = getDatabase(adminApp);

const loginBox = document.getElementById("login-box");
const panelBox = document.getElementById("panel-box");
const loginForm = document.getElementById("login-form");
const loginEmail = document.getElementById("loginEmail");
const loginPass = document.getElementById("loginPass");
const loginMsg = document.getElementById("loginMsg");
const logoutBtn = document.getElementById("logoutBtn");

const totalAllVisits = document.getElementById("totalAllVisits");
const visitCards = document.getElementById("visitCards");
const ownedControlsBox = document.getElementById("ownedControlsBox");
const customPagesList = document.getElementById("customPagesList");

const pageTitle = document.getElementById("pageTitle");
const pageSlug = document.getElementById("pageSlug");
const pageBadge = document.getElementById("pageBadge");
const pageSummary = document.getElementById("pageSummary");
const pageExternalUrl = document.getElementById("pageExternalUrl");
const pageContent = document.getElementById("pageContent");
const createPageBtn = document.getElementById("createPageBtn");
const pageStatus = document.getElementById("pageStatus");

const newSiteName = document.getElementById("newSiteName");
const newSiteUrl = document.getElementById("newSiteUrl");
const connectSiteBtn = document.getElementById("connectSiteBtn");
const connectStatus = document.getElementById("connectStatus");
const trackerCodeBox = document.getElementById("trackerCodeBox");
const copyTrackerBtn = document.getElementById("copyTrackerBtn");

const companyName = document.getElementById("companyName");
const ownerName = document.getElementById("ownerName");
const contactEmail = document.getElementById("contactEmail");
const logoUrl = document.getElementById("logoUrl");
const bgUrl = document.getElementById("bgUrl");
const accentColor = document.getElementById("accentColor");
const announcement = document.getElementById("announcement");
const adsenseClient = document.getElementById("adsenseClient");
const adsenseEnabled = document.getElementById("adsenseEnabled");
const maintenanceMode = document.getElementById("maintenanceMode");
const privacyText = document.getElementById("privacyText");
const termsText = document.getElementById("termsText");
const saveConfigBtn = document.getElementById("saveConfigBtn");
const saveStatus = document.getElementById("saveStatus");

const slugify = (str) =>
  str.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "page";

const authApi = initAdminAuth(adminApp, ADMIN_DEFAULTS.adminEmail, (user) => {
  loginBox.style.display = user ? "none" : "block";
  panelBox.style.display = user ? "block" : "none";
  if (user) startAdminListeners();
});

loginForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  loginMsg.textContent = "Signing in...";
  try {
    await authApi.login(loginEmail.value.trim(), loginPass.value);
    loginMsg.textContent = "";
  } catch (err) {
    loginMsg.textContent = err.message;
  }
});

logoutBtn.addEventListener("click", () => authApi.logout());

function renderOwnedControls(tools) {
  const defs = [
    ["voiceAnalyzer", "Voice Analyzer"],
    ["codeDecoder", "Code Decoder"],
    ["ipLocator", "IP Locator"]
  ];

  ownedControlsBox.innerHTML = defs
    .map(([key, label]) => {
      const t = { ...ADMIN_DEFAULTS.ownedTools[key], ...(tools?.[key] || {}) };
      return `
        <div class="card" data-tool="${key}">
          <h4>${label}</h4>
          <input class="t-title" value="${t.title}" placeholder="Title" />
          <input class="t-badge" value="${t.badge}" placeholder="Badge" />
          <label class="row"><input type="checkbox" class="t-enabled" ${t.enabled ? "checked" : ""} /> Enabled</label>
          <label class="row"><input type="checkbox" class="t-maint" ${t.maintenance ? "checked" : ""} /> Maintenance</label>
          <label class="row"><input type="checkbox" class="t-adlock" ${t.adLock ? "checked" : ""} /> Ad-Lock</label>
        </div>`;
    })
    .join("");
}

function startAdminListeners() {
  onValue(ref(adminDb, "config"), (snap) => {
    const c = { ...ADMIN_DEFAULTS, ...(snap.val() || {}) };
    companyName.value = c.companyName;
    ownerName.value = c.ownerName;
    contactEmail.value = c.contactEmail;
    logoUrl.value = c.logoUrl;
    bgUrl.value = c.bgUrl;
    accentColor.value = c.accentColor;
    announcement.value = c.announcement;
    adsenseClient.value = c.adsenseClient;
    adsenseEnabled.checked = !!c.adsenseEnabled;
    maintenanceMode.checked = !!c.maintenanceMode;
    privacyText.value = c.privacyText;
    termsText.value = c.termsText;
    renderOwnedControls(c.ownedTools);
  });

  onValue(ref(adminDb, "customPages"), (snap) => {
    const pages = snap.val() || {};
    customPagesList.innerHTML =
      Object.entries(pages)
        .map(
          ([slug, p]) => `
          <div class="card">
            <span class="badge">${slug}</span>
            <h4>${p.title}</h4>
            <p style="color:var(--muted);">${p.summary || ""}</p>
            <button class="btn secondary del-page-btn" data-slug="${slug}">Delete</button>
          </div>`
        )
        .join("") || "<p>No custom pages yet.</p>";

    document.querySelectorAll(".del-page-btn").forEach((btn) => {
      btn.onclick = async () => {
        const s = btn.dataset.slug;
        await remove(ref(adminDb, `customPages/${s}`));
        await remove(ref(adminDb, `sites/page-${s}`));
      };
    });
  });

  onValue(ref(adminDb, "sites"), (snap) => {
    const sites = snap.val() || {};
    const today = new Date().toISOString().slice(0, 10);
    let grandTotal = 0;

    visitCards.innerHTML =
      Object.entries(sites)
        .map(([id, s]) => {
          const total = s.totalVisits || 0;
          const todayCount = s.daily?.[today] || 0;
          grandTotal += total;
          return `
            <div class="card">
              <span class="badge">${id}</span>
              <h4>${s.name || id}</h4>
              <p>Total: <b>${total}</b> | Today: <b>${todayCount}</b></p>
            </div>`;
        })
        .join("") || "<p>No visit cards yet.</p>";

    totalAllVisits.textContent = grandTotal;
  });
}

createPageBtn.addEventListener("click", async () => {
  const title = pageTitle.value.trim();
  if (!title) return;
  const slug = slugify(pageSlug.value || title);
  const pageData = {
    title,
    badge: pageBadge.value.trim() || "New Page",
    summary: pageSummary.value.trim(),
    content: pageContent.value,
    externalUrl: pageExternalUrl.value.trim(),
    enabled: true
  };

  await set(ref(adminDb, `customPages/${slug}`), pageData);
  await set(ref(adminDb, `sites/page-${slug}`), {
    name: title,
    url: pageData.externalUrl || `custom-page.html?slug=${slug}`,
    totalVisits: 0,
    daily: {}
  });

  pageStatus.textContent = `Created "${title}" — added to Home Menu & Visit Cards.`;
  pageTitle.value = "";
  pageSlug.value = "";
  pageBadge.value = "";
  pageSummary.value = "";
  pageExternalUrl.value = "";
  pageContent.value = "";
});

saveConfigBtn.addEventListener("click", async () => {
  const ownedTools = {};
  document.querySelectorAll("#ownedControlsBox [data-tool]").forEach((card) => {
    const key = card.dataset.tool;
    ownedTools[key] = {
      ...ADMIN_DEFAULTS.ownedTools[key],
      title: card.querySelector(".t-title").value.trim(),
      badge: card.querySelector(".t-badge").value.trim(),
      enabled: card.querySelector(".t-enabled").checked,
      maintenance: card.querySelector(".t-maint").checked,
      adLock: card.querySelector(".t-adlock").checked
    };
  });

  await update(ref(adminDb, "config"), {
    companyName: companyName.value.trim(),
    ownerName: ownerName.value.trim(),
    contactEmail: contactEmail.value.trim(),
    logoUrl: logoUrl.value.trim(),
    bgUrl: bgUrl.value.trim(),
    accentColor: accentColor.value,
    announcement: announcement.value.trim(),
    adsenseClient: adsenseClient.value.trim(),
    adsenseEnabled: adsenseEnabled.checked,
    maintenanceMode: maintenanceMode.checked,
    privacyText: privacyText.value,
    termsText: termsText.value,
    ownedTools
  });

  saveStatus.textContent = "All settings saved live!";
});

connectSiteBtn.addEventListener("click", async () => {
  const name = newSiteName.value.trim();
  const url = newSiteUrl.value.trim();
  if (!name || !url) return;
  const siteId = slugify(name);

  await set(ref(adminDb, `sites/${siteId}`), {
    name,
    url,
    totalVisits: 0,
    daily: {}
  });

  trackerCodeBox.value = buildAdminTrackerSnippet(
    siteId,
    name,
    adminFirebaseConfig.databaseURL
  );
  connectStatus.textContent = `Connected "${name}" — Auto visit card & tracker ready.`;
});

copyTrackerBtn.addEventListener("click", async () => {
  if (!trackerCodeBox.value) return;
  try {
    await navigator.clipboard.writeText(trackerCodeBox.value);
    connectStatus.textContent = "Tracker code copied!";
  } catch {
    trackerCodeBox.select();
    connectStatus.textContent = "Select and copy from box.";
  }
});