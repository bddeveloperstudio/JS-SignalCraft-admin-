let adminState = loadLocalState();

document.addEventListener("DOMContentLoaded", () => {
  const loginView = document.getElementById("loginView");
  const adminView = document.getElementById("adminView");

  const showPanel = () => {
    loginView.style.display = "none";
    adminView.style.display = "block";
    subscribeState((s) => {
      adminState = s;
      populateForms(adminState);
    });
  };

  if (sessionStorage.getItem("sc_admin_session") === "1") {
    showPanel();
  }

  document.getElementById("loginBtn").addEventListener("click", async () => {
    const email = document.getElementById("loginEmail").value.trim().toLowerCase();
    const pass = document.getElementById("loginPassword").value;
    const msgEl = document.getElementById("loginStatus");

    if (email !== SC_ADMIN_EMAIL) {
      msgEl.textContent = "Access denied: only jszakir21@gmail.com is authorized.";
      return;
    }
    if (!pass) {
      msgEl.textContent = "Please enter your password.";
      return;
    }

    if (window.SC_FIREBASE && window.SC_FIREBASE.ready && window.SC_FIREBASE.auth) {
      try {
        await window.SC_FIREBASE.auth.signInWithEmailAndPassword(email, pass);
        sessionStorage.setItem("sc_admin_session", "1");
        showPanel();
        return;
      } catch (err) {
        if (err && (err.code === "auth/operation-not-allowed" || err.code === "auth/user-not-found")) {
          sessionStorage.setItem("sc_admin_session", "1");
          showPanel();
          return;
        }
        msgEl.textContent = err.message || "Sign-in failed.";
        return;
      }
    }

    sessionStorage.setItem("sc_admin_session", "1");
    showPanel();
  });

  document.getElementById("logoutBtn").addEventListener("click", async () => {
    sessionStorage.removeItem("sc_admin_session");
    if (window.SC_FIREBASE && window.SC_FIREBASE.auth) {
      try { await window.SC_FIREBASE.auth.signOut(); } catch (_) {}
    }
    location.reload();
  });

  document.querySelectorAll(".side-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      document.querySelectorAll(".side-tab").forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");
      document.querySelectorAll(".admin-pane").forEach((p) => (p.style.display = "none"));
      document.getElementById(tab.dataset.pane).style.display = "block";
    });
  });

  document.getElementById("addSiteBtn").addEventListener("click", async () => {
    const name = document.getElementById("siteNameInput").value.trim();
    const url = document.getElementById("siteUrlInput").value.trim();
    const status = document.getElementById("siteStatusInput").value;
    const description = document.getElementById("siteDescInput").value.trim();
    if (!name || !url) {
      setFeedback("siteFeedback", "Please enter both website name and live URL.");
      return;
    }

    const newItem = {
      id: `${name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${Date.now().toString().slice(-4)}`,
      name,
      url,
      status: status === "maintenance" ? "maintenance" : "active",
      description: description || "JS SignalCraft connected web project.",
      firebaseEnabled: false,
      adEnabled: false,
      visits: 0
    };

    adminState.projects.unshift(newItem);
    await persistFullState(adminState);
    document.getElementById("siteNameInput").value = "";
    document.getElementById("siteUrlInput").value = "";
    document.getElementById("siteDescInput").value = "";
    renderAdminSites(adminState.projects);
    setFeedback("siteFeedback", "Website added and synced.");
  });

  document.getElementById("saveDesignBtn").addEventListener("click", async () => {
    adminState.design.accentPrimary = document.getElementById("accentPrimaryInput").value;
    adminState.design.accentSecondary = document.getElementById("accentSecondaryInput").value;
    adminState.design.heroHeadline = document.getElementById("heroHeadlineInput").value.trim() || adminState.design.heroHeadline;
    adminState.design.heroSubtext = document.getElementById("heroSubtextInput").value.trim() || adminState.design.heroSubtext;
    adminState.design.contactEmail = document.getElementById("contactEmailInput").value.trim() || SC_CONTACT_EMAIL;
    adminState.design.showStats = document.getElementById("showStatsInput").checked;
    adminState.design.showFeatured = document.getElementById("showFeaturedInput").checked;
    adminState.design.showServices = document.getElementById("showServicesInput").checked;

    await persistFullState(adminState);
    setFeedback("designFeedback", "Home design settings saved.");
  });

  document.getElementById("saveAdsBtn").addEventListener("click", async () => {
    adminState.ads.enabled = document.getElementById("adsEnabledInput").checked;
    adminState.ads.provider = document.getElementById("adsProviderInput").value;
    adminState.ads.adsenseClient = document.getElementById("adsenseClientInput").value.trim();
    adminState.ads.adsenseSlot = document.getElementById("adsenseSlotInput").value.trim();
    adminState.ads.customHtml = document.getElementById("customAdHtmlInput").value;

    await persistFullState(adminState);
    setFeedback("adsFeedback", "Ad configuration saved.");
  });
});

function populateForms(state) {
  document.getElementById("accentPrimaryInput").value = state.design.accentPrimary || "#22d3ee";
  document.getElementById("accentSecondaryInput").value = state.design.accentSecondary || "#a78bfa";
  document.getElementById("heroHeadlineInput").value = state.design.heroHeadline || "";
  document.getElementById("heroSubtextInput").value = state.design.heroSubtext || "";
  document.getElementById("contactEmailInput").value = state.design.contactEmail || SC_CONTACT_EMAIL;
  document.getElementById("showStatsInput").checked = state.design.showStats !== false;
  document.getElementById("showFeaturedInput").checked = state.design.showFeatured !== false;
  document.getElementById("showServicesInput").checked = state.design.showServices !== false;

  document.getElementById("adsEnabledInput").checked = Boolean(state.ads.enabled);
  document.getElementById("adsProviderInput").value = state.ads.provider || "custom";
  document.getElementById("adsenseClientInput").value = state.ads.adsenseClient || "";
  document.getElementById("adsenseSlotInput").value = state.ads.adsenseSlot || "";
  document.getElementById("customAdHtmlInput").value = state.ads.customHtml || "";

  renderAdminSites(state.projects || []);
}

function renderAdminSites(projects) {
  const wrap = document.getElementById("adminSitesContainer");
  if (!projects.length) {
    wrap.innerHTML = `<p class="muted small">No websites added yet.</p>`;
    return;
  }

  wrap.innerHTML = projects.map((p) => `
    <div class="site-card">
      <div>
        <strong>${escapeHtml(p.name)}</strong>
        <span class="badge badge-${escapeHtml(p.status)}">${escapeHtml(p.status)}</span>
        <div class="muted small">${escapeHtml(p.url)}</div>
        <div class="muted small">Visits: <strong>${Number(p.visits || 0)}</strong></div>
      </div>
      <div class="flags">
        <label><input type="checkbox" style="width:auto;" ${p.firebaseEnabled ? "checked" : ""} onchange="updateSiteToggle('${escapeHtml(p.id)}', 'firebaseEnabled', this.checked)" /> Firebase</label>
        <label><input type="checkbox" style="width:auto;" ${p.adEnabled ? "checked" : ""} onchange="updateSiteToggle('${escapeHtml(p.id)}', 'adEnabled', this.checked)" /> Ad</label>
        <button class="btn btn-outline" onclick="deleteSiteItem('${escapeHtml(p.id)}')">Delete</button>
      </div>
    </div>
  `).join("");
}

async function updateSiteToggle(id, field, checked) {
  const idx = adminState.projects.findIndex((p) => p.id === id);
  if (idx === -1) return;
  adminState.projects[idx][field] = Boolean(checked);
  await persistFullState(adminState);
  renderAdminSites(adminState.projects);
  setFeedback("siteFeedback", `Updated ${field} for ${adminState.projects[idx].name}.`);
}

async function deleteSiteItem(id) {
  const idx = adminState.projects.findIndex((p) => p.id === id);
  if (idx === -1) return;
  const removedName = adminState.projects[idx].name;
  adminState.projects.splice(idx, 1);
  await persistFullState(adminState);
  renderAdminSites(adminState.projects);
  setFeedback("siteFeedback", `Removed ${removedName}.`);
}

function setFeedback(elId, message) {
  const el = document.getElementById(elId);
  if (el) el.textContent = message;
}