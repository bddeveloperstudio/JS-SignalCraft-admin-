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
// =====================================================
// SignalCraft - Admin Panel - admin.js - PART 2 / 2
// WEBSITES + PAGES + DESIGN + TOOLS + ADS + USERS + LOGS
// Sob Firebase siteConfig/main + Server er Sathe Jukto!
// =====================================================
async function loadWebsites(){
  try{
    let res = await fetch(COMPANY_SERVER + "/api/hub/websites");
    let data = await res.json();
    let h = "";
    (data.websites || []).forEach((w)=>{ h += '<div class="item"><div><b>' + w.name + ' (' + w.id + ')</b><span>' + w.url + ' | ' + w.type + ' | ' + w.status + '</span></div><a href="' + w.url + '" target="_blank"><button>Visit →</button></a></div>'; });
    document.getElementById("websitesList").innerHTML = h || "Kono website nai!";
  }catch(e){ document.getElementById("websitesList").innerText = "Server offline!"; }
}
document.getElementById("addWebsiteBtn").onclick = async ()=>{
  let id = document.getElementById("newSiteId").value.trim().toLowerCase().replace(/\s/g, "");
  let name = document.getElementById("newSiteName").value.trim();
  let url = document.getElementById("newSiteUrl").value.trim();
  let repo = document.getElementById("newSiteRepo").value.trim();
  let desc = document.getElementById("newSiteDesc").value.trim();
  let msg = document.getElementById("addWebsiteMsg");
  if(!id || !name || !url){ msg.innerText = "ID, Name, URL - 3 tai lagbe!"; msg.style.color = "#ff5555"; return; }
  try{
    let res = await fetch(COMPANY_SERVER + "/api/hub/websites/add?email=" + OWNER_EMAIL + "&key=" + ADMIN_KEY, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: id, name: name, url: url, repo: repo, description: desc, type: "Website", category: "General" }) });
    let data = await res.json();
    if(data.success){ msg.innerText = "✅ Website jog hoye gese! Company Server e connected!"; msg.style.color = "#00ff88"; document.getElementById("newSiteId").value = ""; document.getElementById("newSiteName").value = ""; document.getElementById("newSiteUrl").value = ""; loadWebsites(); loadDashboard(); }
    else { msg.innerText = data.error || "Error!"; msg.style.color = "#ff5555"; }
  }catch(e){ msg.innerText = "Server Error: " + e.message; }
};
function loadPages(){
  db.ref("pages").on("value", (snap)=>{
    let pages = snap.val() || {}; let h = "";
    for(let id in pages){ let p = pages[id]; h += '<div class="item"><div><b>' + (p.title || id) + '</b><span>' + (p.content || "").substring(0, 80) + '... | ' + (p.enabled === false ? "OFF ❌" : "ON ✅") + '</span></div><div><button class="btn-red" onclick="deletePage(\'' + id + '\')">Delete ❌</button> <button onclick="togglePage(\'' + id + '\',' + (p.enabled === false ? "true" : "false") + ')">' + (p.enabled === false ? "ON ✅" : "OFF ❌") + '</button></div></div>'; }
    document.getElementById("pagesList").innerHTML = h || "Ekhono kono page nai!";
  });
}
document.getElementById("addPageBtn").onclick = ()=>{
  let title = document.getElementById("newPageTitle").value.trim();
  let content = document.getElementById("newPageContent").value.trim();
  let msg = document.getElementById("addPageMsg");
  if(!title || !content){ msg.innerText = "Title + Content lagbe!"; msg.style.color = "#ff5555"; return; }
  let id = title.toLowerCase().replace(/\s/g, "-").replace(/[^a-z0-9-]/g, "") + "-" + Date.now();
  db.ref("pages/" + id).set({ title: title, content: content, enabled: true, createdAt: new Date().toISOString() });
  msg.innerText = "✅ Page banano hoye gese! Main Website e chole asche!"; msg.style.color = "#00ff88";
  document.getElementById("newPageTitle").value = ""; document.getElementById("newPageContent").value = "";
};
function deletePage(id){ if(!confirm("Ei page ta delete korben Ostad?")) return; db.ref("pages/" + id).remove(); }
function togglePage(id, val){ db.ref("pages/" + id + "/enabled").set(val); }
function loadDesign(){
  db.ref("siteConfig/main").once("value", (snap)=>{
    let cfg = snap.val() || { background: "#040818", adsEnabled: true };
    document.getElementById("currentDesign").innerHTML = "<b>Background:</b> " + (cfg.background || "#040818") + "<br><b>Background Image:</b> " + (cfg.backgroundImage || "Nai") + "<br><b>Ads:</b> " + (cfg.adsEnabled === false ? "OFF ❌" : "ON ✅");
  });
}
function saveDesign(bg, img){
  let update = {}; if(bg) update.background = bg; if(img !== undefined) update.backgroundImage = img;
  db.ref("siteConfig/main").update(update);
  document.getElementById("designMsg").innerText = "✅ Design bodle gese! Main Website e sathe sathe bodle gese!"; document.getElementById("designMsg").style.color = "#00ff88"; loadDesign();
}
document.querySelectorAll(".color-btn").forEach((btn)=>{ btn.onclick = ()=>{ saveDesign(btn.dataset.bg, ""); }; });
document.getElementById("applyBgBtn").onclick = ()=>{ let c = document.getElementById("customBgText").value.trim() || document.getElementById("customBg").value; if(c) saveDesign(c, ""); };
document.getElementById("applyBgImageBtn").onclick = ()=>{ let img = document.getElementById("bgImageUrl").value.trim(); if(!img){ alert("Image URL den!"); return; } saveDesign(null, img); };
document.getElementById("removeBgImageBtn").onclick = ()=>{ saveDesign(null, ""); };
function loadToolsControl(){
  db.ref("siteConfig/main/toolsEnabled").once("value", (snap)=>{
    let enabled = snap.val() || {}; let h = "";
    TOOLS_LIST.forEach((t)=>{ let isOn = enabled[t] !== false; h += '<div class="item"><div><b>' + t + '</b><span>' + (isOn ? "ON ✅ - User ra use korte parbe" : "OFF ❌ - User ra dekhte parbe na") + '</span></div><button class="' + (isOn ? "btn-red" : "btn-green") + '" onclick="toggleTool(\'' + t + '\',' + (!isOn) + ')">' + (isOn ? "OFF ❌" : "ON ✅") + '</button></div>'; });
    document.getElementById("toolsControlList").innerHTML = h;
  });
}
function toggleTool(tool, val){ db.ref("siteConfig/main/toolsEnabled/" + tool).set(val); setTimeout(loadToolsControl, 500); }
function loadAds(){
  db.ref("siteConfig/main").once("value", (snap)=>{
    let cfg = snap.val() || {};
    document.getElementById("adsEnabled").value = String(cfg.adsEnabled !== false);
    document.getElementById("adsClient").value = cfg.adsenseClient || "ca-pub-XXXXXXXXXXXXXXXX";
    document.getElementById("adsSlot").value = cfg.adsenseSlot || "XXXXXXXXXX";
    document.getElementById("adsStatus").innerHTML = "<b>Ads:</b> " + (cfg.adsEnabled === false ? "OFF ❌" : "ON ✅") + "<br><b>Client:</b> " + (cfg.adsenseClient || "Not Set") + "<br><b>Slot:</b> " + (cfg.adsenseSlot || "Not Set");
  });
}
document.getElementById("saveAdsBtn").onclick = ()=>{
  let enabled = document.getElementById("adsEnabled").value === "true";
  let client = document.getElementById("adsClient").value.trim();
  let slot = document.getElementById("adsSlot").value.trim();
  db.ref("siteConfig/main").update({ adsEnabled: enabled, adsenseClient: client, adsenseSlot: slot });
  document.getElementById("adsMsg").innerText = "✅ AdSense Save hoye gese! Main Website e apply hoye gese!"; document.getElementById("adsMsg").style.color = "#00ff88"; loadAds();
};
function loadUsers(){
  db.ref("visits").limitToLast(20).once("value", (snap)=>{
    let v = snap.val() || {}; let h = ""; let keys = Object.keys(v).reverse();
    keys.forEach((k)=>{ let x = v[k]; h += '<div class="log-item">Visit - Site: ' + x.site + ' - Page: ' + x.page + '<br><small>' + x.time + '</small></div>'; });
    document.getElementById("usersVisits").innerHTML = h || "Kono visit nai!";
  });
  db.ref("toolsUsed").limitToLast(20).once("value", (snap)=>{
    let v = snap.val() || {}; let h = ""; let keys = Object.keys(v).reverse();
    keys.forEach((k)=>{ let x = v[k]; h += '<div class="log-item"><b>' + x.tool + '</b> - URL: ' + x.url + '<br><small>' + x.time + '</small></div>'; });
    document.getElementById("usersTools").innerHTML = h || "Ekhono keu tool use kore nai!";
  });
}
async function loadLogs(){
  try{
    let res = await fetch(COMPANY_SERVER + "/api/hub/dashboard?email=" + OWNER_EMAIL + "&key=" + ADMIN_KEY + "&pin=" + SECRET_PIN + "&master=" + MASTER_CODE);
    let data = await res.json();
    let h = "";
    (data.recentLogs || []).forEach((l)=>{ h += '<div class="log-item"><b>' + (l.event || "visit") + '</b> - Site: ' + (l.siteId || "") + ' - Tool: ' + (l.tool || "-") + ' - User: ' + (l.user || "Guest") + ' - IP: ' + (l.ip || "") + '<br><small>' + l.time + '</small></div>'; });
    document.getElementById("logsList").innerHTML = h || "Kono log nai!";
  }catch(e){ document.getElementById("logsList").innerText = "Server offline - Firebase theke dekhun!"; }
}