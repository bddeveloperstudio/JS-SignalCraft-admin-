// SignalCraft Admin - admin.js
function showSection(id, btn){
  document.querySelectorAll('.main > div').forEach(d => d.classList.add('hidden'));
  document.getElementById(id).classList.remove('hidden');
  document.querySelectorAll('.sidebar button').forEach(b => b.classList.remove('active'));
  if(btn) btn.classList.add('active');
}
function addWebsite(){
  let name = document.getElementById('siteName').value.trim();
  let url = document.getElementById('siteUrl').value.trim();
  let logo = document.getElementById('siteLogo').value.trim() || "🌐";
  let status = document.getElementById('siteStatus').value;
  if(!name || !url){ alert("Ostad, Name ar URL 2 tai dite hobe!"); return; }
  let tr = document.createElement('tr');
  tr.innerHTML = `<td>${logo} ${name}</td><td>${url}</td><td><span class="badge">${status}</span></td><td><button class="btn-red" onclick="this.parentElement.parentElement.remove()">Delete</button></td>`;
  document.getElementById('siteList').appendChild(tr);
  document.getElementById('totalSites').innerText = parseInt(document.getElementById('totalSites').innerText) + 1;
  let sites = JSON.parse(localStorage.getItem('my_websites') || "[]");
  sites.push({ name, url, logo, status });
  localStorage.setItem('my_websites', JSON.stringify(sites));
  alert("✅ Website Add hoye geche!");
  document.getElementById('siteName').value = ""; document.getElementById('siteUrl').value = ""; document.getElementById('siteLogo').value = "";
}
function saveAds(){
  let code = document.getElementById('adsenseCode').value.trim();
  if(!code){ alert("Ostad, age AdSense code paste koren!"); return; }
  localStorage.setItem('adsense_code', code);
  localStorage.setItem('ads_position', document.getElementById('adPosition').value);
  document.getElementById('adPreview').innerHTML = "<b>AD PREVIEW:</b><br>" + code.substring(0,100) + "...";
  document.getElementById('adsMsg').innerText = "✅ Ads Save hoye geche! Sob website e ads dekhabe!";
  alert("✅ Ads Sob Website e Chole Geche!");
}
function previewPage(){
  let code = document.getElementById('pageCode').value;
  document.getElementById('pagePreview').innerHTML = code || "Code likhen, tarpor Preview diben!";
}
function savePage(){
  let name = document.getElementById('pageName').value.trim();
  let slug = document.getElementById('pageSlug').value.trim();
  let code = document.getElementById('pageCode').value;
  if(!name || !slug){ alert("Ostad, Page Name ar Link dite hobe!"); return; }
  let tr = document.createElement('tr');
  tr.innerHTML = `<td>${name}</td><td>${slug}</td><td><button class="btn">Edit</button> <button class="btn-red" onclick="this.parentElement.parentElement.remove()">Delete</button></td>`;
  document.getElementById('pageList').appendChild(tr);
  localStorage.setItem('page_' + slug, code);
  alert("✅ Page Save hoye geche! Main Website e " + slug + " link e pawa jabe!");
}
window.onload = function(){
  let savedAds = localStorage.getItem('adsense_code');
  if(savedAds){ document.getElementById('adsenseCode').value = savedAds; document.getElementById('adPreview').innerHTML = "<b>Saved Ad:</b><br>" + savedAds.substring(0,100) + "..."; }
  let sites = JSON.parse(localStorage.getItem('my_websites') || "[]");
  sites.forEach(s => {
    let tr = document.createElement('tr');
    tr.innerHTML = `<td>${s.logo} ${s.name}</td><td>${s.url}</td><td><span class="badge">${s.status}</span></td><td><button class="btn-red" onclick="this.parentElement.parentElement.remove()">Delete</button></td>`;
    document.getElementById('siteList').appendChild(tr);
  });
  console.log("SignalCraft Admin Loaded - Ostad Welcome!");
}