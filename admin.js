// =====================================================
// SignalCraft - Admin Panel - admin.js - PART 1 / 2
// Malik: jszakir21@gmail.com - 4 Dorja!
// Sob Kichu Server + Firebase + Main Website er Sathe Jukto!
// =====================================================
const OWNER_EMAIL = "jszakir21@gmail.com";
const ADMIN_KEY = "SignalCraft-Ostad-2026-Secret-Key";
const SECRET_PIN = "7777";
const MASTER_CODE = "OSTAD-7777-SIGNAL";
const COMPANY_SERVER = "https://js-signalcraft-server.onrender.com";
const TOOLS_LIST = [
  "SSL Checker","Password Checker","Fake Link Checker","Security Header Checker","Port Scanner",
  "DNS Lookup","Admin Panel Checker","Directory Checker","SQL Injection Checker","XSS Checker",
  "Firewall Checker","Malware Scanner","Whois Lookup","Subdomain Finder","Full Security Report"
];
document.querySelectorAll(".tab").forEach((btn)=>{
  btn.onclick = ()=>{
    document.querySelectorAll(".tab").forEach((b)=>b.classList.remove("active"));
    document.querySelectorAll(".tab-content").forEach((c)=>c.classList.remove("active"));
    btn.classList.add("active");
    document.getElementById("tab-" + btn.dataset.tab).classList.add("active");
  };
});
// --- LOGIN - 4 DORJA! - Server + Admin 2 tai Check Korbe! ---
document.getElementById("loginBtn").onclick = async ()=>{
  let email = document.getElementById("adminEmail").value.trim();
  let key = document.getElementById("adminKey").value.trim();
  let pin = document.getElementById("adminPin").value.trim();
  let master = document.getElementById("adminMaster").value.trim();
  let err = document.getElementById("loginError");
  if(!email || !key || !pin || !master){ err.innerText = "4 ta Dorjai Puron Koren Ostad!"; return; }
  if(email !== OWNER_EMAIL){ err.innerText = "Dorja 1 Bondho! Gmail vul! Shudhu jszakir21@gmail.com!"; return; }
  if(key !== ADMIN_KEY){ err.innerText = "Dorja 2 Bondho! Admin Key vul!"; return; }
  if(pin !== SECRET_PIN){ err.innerText = "Dorja 3 Bondho! PIN vul!"; return; }
  if(master !== MASTER_CODE){ err.innerText = "Dorja 4 Bondho! Master Code vul!"; return; }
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
document.getElementById("logoutBtn").onclick = ()=>{ localStorage.removeItem("signalcraft_admin"); location.reload(); };
if(localStorage.getItem("signalcraft_admin") === "yes"){
  document.getElementById("loginBox").style.display = "none";
  document.getElementById("adminPanel").style.display = "block";
  loadAll();
}
async function loadAll(){
  loadDashboard(); loadWebsites(); loadPages(); loadDesign(); loadToolsControl(); loadAds(); loadUsers(); loadLogs(); loadMainUpdate();
  try{
    let res = await fetch(COMPANY_SERVER + "/health");
    document.getElementById("serverStatus").innerText = "● Server: Live ✅";
    document.getElementById("serverStatus").style.color = "#00ff88";
  }catch(e){
    document.getElementById("serverStatus").innerText = "● Server: Offline ❌ - Render e Deploy den!";
    document.getElementById("serverStatus").style.color = "#ff5555";
  }
}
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
  db.ref("stats").once("value", (snap)=>{ let s = snap.val() || {}; document.getElementById("dVisits").innerText = s.totalVisits || 0; document.getElementById("dToolsUsed").innerText = s.totalToolsUsed || 0; });
}
// --- MAIN WEBSITE UPDATE - Ekhan Theke Main Website Bodlabe! - Firebase siteConfig/main ---
function loadMainUpdate(){
  db.ref("siteConfig/main").once("value", (snap)=>{
    let cfg = snap.val() || {};
    document.getElementById("mainTitle").value = cfg.mainTitle || "";
    document.getElementById("mainSubtitle").value = cfg.mainSubtitle || "";
    document.getElementById("mainNotice").value = cfg.mainNotice || "";
    document.getElementById("mainButton").value = cfg.mainButton || "";
    document.getElementById("currentMain").innerHTML = "<b>Title:</b> " + (cfg.mainTitle || "Not Set") + "<br><b>Subtitle:</b> " + (cfg.mainSubtitle || "Not Set") + "<br><b>Notice:</b> " + (cfg.mainNotice || "Not Set") + "<br><b>Button:</b> " + (cfg.mainButton || "Not Set") + "<br><br><small>Main Website eikhan thekei pore! Ekhane bodlale Main Website e bodle jabe!</small>";
  });
}
document.getElementById("saveMainUpdateBtn").onclick = ()=>{
  let title = document.getElementById("mainTitle").value.trim();
  let subtitle = document.getElementById("mainSubtitle").value.trim();
  let notice = document.getElementById("mainNotice").value.trim();
  let button = document.getElementById("mainButton").value.trim();
  db.ref("siteConfig/main").update({ mainTitle: title, mainSubtitle: subtitle, mainNotice: notice, mainButton: button });
  document.getElementById("mainUpdateMsg").innerText = "✅ Main Website Update hoye gese! Main Website e sathe sathe bodle gese!";
  document.getElementById("mainUpdateMsg").style.color = "#00ff88";
  loadMainUpdate();
};