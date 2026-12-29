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
const auth = firebase.auth();
const db = firebase.database();

const ALLOWED_EMAIL = "jszakir21@gmail.com";
let activeCategory = "tools";

// Auth State Observer
auth.onAuthStateChanged((user) => {
    const loginBox = document.getElementById("loginBox");
    const dashboardBox = document.getElementById("dashboardBox");

    if (user && user.email === ALLOWED_EMAIL) {
        loginBox.style.display = "none";
        dashboardBox.style.display = "block";
        loadSettings();
        loadItemsList(activeCategory);
    } else {
        loginBox.style.display = "flex";
        dashboardBox.style.display = "none";
    }
});

// Login
document.getElementById("loginBtn").addEventListener("click", () => {
    const email = document.getElementById("loginEmail").value.trim();
    const pass = document.getElementById("loginPassword").value;
    const errEl = document.getElementById("loginError");

    if (email !== ALLOWED_EMAIL) {
        errEl.textContent = "Access denied. Unauthorized email.";
        return;
    }

    auth.signInWithEmailAndPassword(email, pass)
        .then(() => { errEl.textContent = ""; })
        .catch((err) => { errEl.textContent = err.message; });
});

// Logout
document.getElementById("logoutBtn").addEventListener("click", () => auth.signOut());

// Load Existing Settings
function loadSettings() {
    db.ref("siteSettings").once("value").then((snap) => {
        const d = snap.val() || {};
        document.getElementById("setSiteName").value = d.siteName || "JS SignalCraft";
        document.getElementById("setHeroBadge").value = d.heroBadge || "JS SIGNALCRAFT SUITE";
        document.getElementById("setHeroTitle").value = d.heroTitle || "JS SignalCraft Platform";
        document.getElementById("setHeroSubtitle").value = d.heroSubtitle || "Owned core tools, featured pages, connected websites, and live web utilities crafted by <strong>Zakir</strong>.";
        document.getElementById("setLogoUrl").value = d.logoUrl || "";
        document.getElementById("setBgUrl").value = d.bgUrl || "";
        document.getElementById("setContactEmail").value = d.contactEmail || "mdzakir2007zakir@gmail.com";
        document.getElementById("setAdsenseCode").value = d.adsenseCode || "";
    });
}

// Save Settings
document.getElementById("saveSettingsBtn").addEventListener("click", () => {
    const payload = {
        siteName: document.getElementById("setSiteName").value.trim(),
        heroBadge: document.getElementById("setHeroBadge").value.trim(),
        heroTitle: document.getElementById("setHeroTitle").value.trim(),
        heroSubtitle: document.getElementById("setHeroSubtitle").value.trim(),
        logoUrl: document.getElementById("setLogoUrl").value.trim(),
        bgUrl: document.getElementById("setBgUrl").value.trim(),
        contactEmail: document.getElementById("setContactEmail").value.trim(),
        adsenseCode: document.getElementById("setAdsenseCode").value.trim()
    };

    db.ref("siteSettings").set(payload).then(() => {
        document.getElementById("settingsStatus").textContent = "Settings saved live!";
        setTimeout(() => document.getElementById("settingsStatus").textContent = "", 3000);
    });
});

// Add New Item
document.getElementById("addItemBtn").addEventListener("click", () => {
    const cat = document.getElementById("itemCategory").value;
    const item = {
        tag: document.getElementById("itemTag").value.trim() || "Utility",
        title: document.getElementById("itemTitle").value.trim(),
        desc: document.getElementById("itemDesc").value.trim(),
        link: document.getElementById("itemLink").value.trim() || "#"
    };

    if (!item.title) {
        document.getElementById("itemStatus").textContent = "Title is required!";
        return;
    }

    db.ref(`items/${cat}`).push(item).then(() => {
        document.getElementById("itemTag").value = "";
        document.getElementById("itemTitle").value = "";
        document.getElementById("itemDesc").value = "";
        document.getElementById("itemLink").value = "";
        document.getElementById("itemStatus").textContent = "Item added live!";
        setTimeout(() => document.getElementById("itemStatus").textContent = "", 3000);
    });
});

// Tabs & Delete
document.querySelectorAll(".tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
        document.querySelectorAll(".tab-btn").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        activeCategory = btn.dataset.cat;
        loadItemsList(activeCategory);
    });
});

function loadItemsList(cat) {
    const listEl = document.getElementById("itemsList");
    db.ref(`items/${cat}`).on("value", (snap) => {
        const val = snap.val();
        if (!val) {
            listEl.innerHTML = `<p class="muted">No items found in this category.</p>`;
            return;
        }
        listEl.innerHTML = Object.entries(val).map(([key, item]) => `
            <div class="item-row">
                <div>
                    <strong>${item.title}</strong>
                    <small>${item.tag} • ${item.link}</small>
                </div>
                <button class="btn-danger" onclick="deleteItem('${cat}', '${key}')">Delete</button>
            </div>
        `).join("");
    });
}

window.deleteItem = (cat, key) => {
    if (confirm("Delete this item?")) {
        db.ref(`items/${cat}/${key}`).remove();
    }
};