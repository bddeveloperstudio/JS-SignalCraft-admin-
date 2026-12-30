// =====================================================
// SignalCraft - Admin Panel - admin.js - PART 1 / 2
// Malik: jszakir21@gmail.com - 4 Dorja! - Sob File er Sathe Mil!
// Server + Firebase + Main Website - Sob Ek Sathe!
// =====================================================

// --- MALIK ER INFO - Server er Sathe 100% Mil! ---
const OWNER_EMAIL = "jszakir21@gmail.com"; // Gmail - js + z + akir21 - jszakir21@gmail.com
const ADMIN_KEY = "SignalCraft-Ostad-2026-Secret-Key"; // Dorja 2
const SECRET_PIN = "7777"; // Dorja 3
const MASTER_CODE = "OSTAD-7777-SIGNAL"; // Dorja 4
const COMPANY_SERVER = "https://js-signalcraft-server.onrender.com";

// --- 15 TOOLS - Main Website er Sathe 100% Mil - Banane Vul Hobe Na! ---
const TOOLS_LIST = [
  "SSL Checker","Password Checker","Fake Link Checker","Security Header Checker","Port Scanner",
  "DNS Lookup","Admin Panel Checker","Directory Checker","SQL Injection Checker","XSS Checker",
  "Firewall Checker","Malware Scanner","Whois Lookup","Subdomain Finder","Full Security Report"
];

// --- TABS ---
document.querySelectorAll(".tab").forEach((btn)=>{
  btn.onclick = ()=>{
    document.querySelectorAll(".tab").forEach((b)=>b.classList.remove("active"));
    document.querySelectorAll(".tab-content").forEach((c)=>c.classList.remove("active"));
    btn.classList.add("active");
    document.getElementById("tab-" + btn.dataset.tab).classList.add("active");
  };
});

// --- 🔐 LOGIN - 4 DORJA! - Server er Sathe Mil! ---
document.getElementById("loginBtn").onclick = async ()=>{
  let email = document.getElementById("adminEmail").value.trim();
  let key = document.getElementById("adminKey").value.trim();
  let pin = document.getElementById("adminPin") ? document.getElementById("adminPin").value.trim() : prompt("Dorja 3 - Secret PIN den (7777):");
  let master = document.getElementById("adminMaster") ? document.getElementById("adminMaster").value.trim() : prompt("Dorja 4 - Master Code den (OSTAD-7777-SIGNAL):");
  let err = document.getElementById("loginError");
  if(!email || !key || !pin || !master){ err.innerText = "4 ta Dorjai Puron Koren Ostad! Email + Key + PIN + Master Code!"; return; }
  if(email !== OWNER_EMAIL){ err.innerText = "Dorja 1 Bondho! Gmail vul! Shudhu jszakir21@gmail.com dhukte parbe!"; return; }
  if(key !== ADMIN_KEY){ err.innerText = "Dorja 2 Bondho! Admin Key vul!"; return; }
  if(pin !== SECRET_PIN){ err.innerText = "Dorja 3 Bondho! Secret PIN vul!"; return; }
  if(master !== MASTER_CODE){ err.innerText = "Dorja 4 Bondho! Master Code vul!"; return; }
  // Server keo janai - Server o 4 Dorja diye check korbe!
  try{
    let res = await fetch(COMPANY_SERVER + "/admin-login?email=" + encodeURIComponent(email) + "&key=" + encodeURIComponent(key) + "&pin=" + encodeURIComponent(pin) + "&master=" + encodeURIComponent(master));
    let data = await res.json();
    if(data.error){ err.innerText = data.error; return; }
  }catch(e){ console.log("Server Offline - Tobuo Admin Khulbe - " + e.message); }
  err.innerText = "";
  document.getElementById("loginBox").style.display = "none";
  document.getElementById("adminPanel").style.display = "block";
  localStorage.setItem("signalcraft_admin", "yes");
  loadAll();
};

document.getElementById("logoutBtn").onclick = ()=>{
  localStorage.removeItem("signalcraft_admin");
  location.reload();
};

if(localStorage.getItem("signalcraft_admin") === "yes"){
  document.getElementById("loginBox").style.display = "none";
  document.getElementById("adminPanel").style.display = "block";
  loadAll();
}

async function loadAll(){
  loadDashboard();
  loadWebsites();
  loadPages();
  loadDesign();
  loadToolsControl();
  loadAds();
  loadUsers();
  loadLogs();
  try{
    let res = await fetch(COMPANY_SERVER + "/health");
    let d = await res.json();
    document.getElementById("serverStatus").innerText = "● Server: Live ✅";
    document.getElementById("serverStatus").style.color = "#00ff88";
  }catch(e){
    document.getElementById("serverStatus").innerText = "● Server: Offline ❌ - Render e Deploy den!";
    document.getElementById("serverStatus").style.color = "#ff5555";
  }
}

// --- DASHBOARD - Server + Firebase 2 tar Sathe Mil! ---
async function loadDashboard(){
  try{
    let res = await fetch(COMPANY_SERVER + "/api/hub/dashboard?email=" + OWNER_EMAIL + "&key=" + ADMIN_KEY + "&pin=" + SECRET_PIN + "&master=" + MASTER_CODE);
    let data = await res.json();
    if(data.summary){
      document.getElementById("dWebsites").innerText = data.summary.totalWebsites || 0;
      document.getElementById("dVisits").innerText = data.summary.totalVisits || 0;
      document.getElementById("dToolsUsed").innerText = data.summary.totalToolsUsed || 0;
      document.getElementById("dUsers").innerText = data.summary.totalUsers || 0;
      document.getElementById("dOrders").innerText = data.summary.totalOrders || 0;
      document.getElementById("dRevenue").innerText = data.summary.totalRevenue || "0 Taka";
      let wHtml = "";
      (data.websites || []).forEach((w)=>{ wHtml += '<div class="item"><div><b>' + w.name + '</b><span>' + w.url + ' | Visits: ' + w.visits + ' | Tools: ' + w.toolsUsed + '</span></div></div>'; });
      document.getElementById("dashWebsites").innerHTML = wHtml || "Kono website nai!";
      let tHtml = "";
      (data.topTools || []).forEach((t)=>{ tHtml += '<div class="item"><div><b>' + t.name + '</b></div><b>' + t.count + ' times</b></div>'; });
      document.getElementById("dashTopTools").innerHTML = tHtml || "Ekhono kono tool use hoy nai!";
      let lHtml = "";
      (data.recentLogs || []).slice(0,10).forEach((l)=>{ lHtml += '<div class="log-item"><b>' + (l.event || "visit") + '</b> - Site: ' + (l.siteId || "") + ' - Tool: ' + (l.tool || "-") + ' - User: ' + (l.user || "Guest") + '<br><small>' + l.time + '</small></div>'; });
      document.getElementById("dashLogs").innerHTML = lHtml || "Kono log nai!";
      return;
    }
  }catch(e){}
  db.ref("stats").once("value", (snap)=>{
    let s = snap.val() || {};
    document.getElementById("dVisits").innerText = s.totalVisits || 0;
    document.getElementById("dToolsUsed").innerText = s.totalToolsUsed || 0;
  });
  db.ref("visits").limitToLast(10).once("value", (snap)=>{
    let v = snap.val() || {}; let h = "";
    for(let k in v){ let x = v[k]; h += '<div class="log-item">Visit - Site: ' + x.site + ' - Page: ' + x.page + '<br><small>' + x.time + '</small></div>'; }
    document.getElementById("dashLogs").innerHTML = h || "Kono log nai!";
  });
}