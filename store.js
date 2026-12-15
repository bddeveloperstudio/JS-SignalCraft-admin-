const SC_STORAGE_KEY = "js_signalcraft_live_state_v3";
const SC_ADMIN_EMAIL = "jszakir21@gmail.com";
const SC_CONTACT_EMAIL = "mdzakir2007zakir@gmail.com";

const SC_DEFAULT_STATE = {
  design: {
    accentPrimary: "#22d3ee",
    accentSecondary: "#a78bfa",
    accentTertiary: "#fbbf24",
    heroHeadline: "Empowering Innovation with Signal & Software Solutions",
    heroSubtext: "We build cutting-edge signal processing, web utilities, audio tools, and connected software engineered for speed and reliability.",
    contactEmail: SC_CONTACT_EMAIL,
    showStats: true,
    showServices: true,
    showFeatured: true,
    stats: {
      projectsCount: "4+",
      clientsCount: "50+",
      uptime: "99.9%",
      support: "24/7"
    }
  },
  projects: [
    {
      id: "cyber-world",
      name: "Cyber-world",
      url: "https://example.com/cyber-world",
      status: "active",
      description: "Cybersecurity concepts, network checks, and interactive web tools.",
      firebaseEnabled: true,
      adEnabled: true,
      visits: 0
    },
    {
      id: "femtone-studio",
      name: "JS-SignalCraft-FemTone-Studio",
      url: "https://example.com/femtone-studio",
      status: "active",
      description: "Browser audio & voice/music studio for creators.",
      firebaseEnabled: true,
      adEnabled: true,
      visits: 0
    },
    {
      id: "rf-lab",
      name: "JS-SignalCraft-RF-Lab",
      url: "https://example.com/rf-lab",
      status: "active",
      description: "Signal and radio-wave analysis learning environment.",
      firebaseEnabled: false,
      adEnabled: false,
      visits: 0
    },
    {
      id: "multi-calculator",
      name: "Multi-calculator",
      url: "https://example.com/multi-calculator",
      status: "active",
      description: "Fast daily calculation and utility hub.",
      firebaseEnabled: true,
      adEnabled: true,
      visits: 0
    }
  ],
  siteVisits: {
    mainSite: 0
  },
  ads: {
    enabled: false,
    provider: "custom", // "custom" | "adsense"
    adsenseClient: "",
    adsenseSlot: "",
    customHtml: ""
  }
};

function normalizeProjects(rawProjects) {
  if (!rawProjects) return [];
  const arr = Array.isArray(rawProjects) ? rawProjects : Object.values(rawProjects);
  return arr.filter(Boolean).map((p, idx) => ({
    id: String(p.id || `proj-${idx + 1}`),
    name: String(p.name || "Untitled Project"),
    url: String(p.url || "#"),
    status: p.status === "maintenance" ? "maintenance" : "active",
    description: String(p.description || "JS SignalCraft connected web project."),
    firebaseEnabled: Boolean(p.firebaseEnabled),
    adEnabled: Boolean(p.adEnabled),
    visits: Number(p.visits || 0)
  }));
}

function mergeState(incoming) {
  const base = JSON.parse(JSON.stringify(SC_DEFAULT_STATE));
  if (!incoming || typeof incoming !== "object") return base;
  return {
    design: {
      ...base.design,
      ...(incoming.design || {}),
      stats: {
        ...base.design.stats,
        ...((incoming.design && incoming.design.stats) || {})
      }
    },
    projects: incoming.projects ? normalizeProjects(incoming.projects) : base.projects,
    siteVisits: {
      ...base.siteVisits,
      ...(incoming.siteVisits || {})
    },
    ads: {
      ...base.ads,
      ...(incoming.ads || {})
    }
  };
}

function loadLocalState() {
  try {
    const raw = localStorage.getItem(SC_STORAGE_KEY);
    if (!raw) return mergeState(null);
    return mergeState(JSON.parse(raw));
  } catch (_) {
    return mergeState(null);
  }
}

function saveLocalState(state) {
  const merged = mergeState(state);
  localStorage.setItem(SC_STORAGE_KEY, JSON.stringify(merged));
  return merged;
}

function getDbRef(path = "") {
  if (window.SC_FIREBASE && window.SC_FIREBASE.ready && window.SC_FIREBASE.db) {
    const baseRef = window.SC_FIREBASE.db.ref("jsSignalCraftState");
    return path ? baseRef.child(path) : baseRef;
  }
  return null;
}

async function persistFullState(state) {
  const merged = saveLocalState(state);
  const ref = getDbRef();
  if (ref) {
    await ref.set(merged);
  }
  return merged;
}

function subscribeState(onUpdate) {
  const initial = loadLocalState();
  onUpdate(initial);

  const ref = getDbRef();
  if (ref) {
    ref.on("value", (snap) => {
      const val = snap.val();
      if (val) {
        const merged = saveLocalState(val);
        onUpdate(merged);
      } else {
        ref.set(initial).catch(() => {});
      }
    });
  }
}

async function trackMainVisit() {
  const current = loadLocalState();
  const nextCount = Number(current.siteVisits.mainSite || 0) + 1;
  current.siteVisits.mainSite = nextCount;
  saveLocalState(current);

  const ref = getDbRef("siteVisits/mainSite");
  if (ref) {
    try {
      const res = await ref.transaction((val) => (Number(val || 0) + 1));
      if (res.committed && typeof res.snapshot.val() === "number") {
        const updated = loadLocalState();
        updated.siteVisits.mainSite = res.snapshot.val();
        saveLocalState(updated);
        return res.snapshot.val();
      }
    } catch (_) {}
  }
  return nextCount;
}

async function trackProjectVisit(projectId) {
  const current = loadLocalState();
  const idx = current.projects.findIndex((p) => p.id === projectId);
  if (idx === -1) return;

  current.projects[idx].visits = Number(current.projects[idx].visits || 0) + 1;
  saveLocalState(current);

  const ref = getDbRef(`projects/${idx}/visits`);
  if (ref) {
    try {
      await ref.transaction((val) => (Number(val || 0) + 1));
    } catch (_) {}
  }
}

function sanitizeUrl(url) {
  const clean = String(url || "").trim();
  return /^https?:\/\//i.test(clean) ? clean : "#";
}

function escapeHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}