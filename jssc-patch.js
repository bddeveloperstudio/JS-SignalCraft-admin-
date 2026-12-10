export function applyPatchAndMenu({ siteNotice, globalPatch, sitePatch, allSitesSnap }) {
  const noticeText = sitePatch?.banner || globalPatch?.banner || siteNotice;
  if (noticeText) {
    const bar = document.createElement("div");
    bar.style.cssText = "background:#111d36;color:#38bdf8;padding:10px 16px;text-align:center;font-size:14px;border-bottom:1px solid #233863;";
    bar.textContent = noticeText;
    document.body.prepend(bar);
  }

  const cssCode = `${globalPatch?.css || ""}\n${sitePatch?.css || ""}`.trim();
  if (cssCode) {
    const style = document.createElement("style");
    style.textContent = cssCode;
    document.head.appendChild(style);
  }

  const htmlCode = `${globalPatch?.html || ""}\n${sitePatch?.html || ""}`.trim();
  if (htmlCode) {
    const box = document.createElement("div");
    box.innerHTML = htmlCode;
    document.body.appendChild(box);
  }

  const links = [];
  allSitesSnap?.forEach((d) => {
    const x = d.data();
    if (x.status === "active" && x.featured && x.url) {
      links.push(`<a href="${x.url}" style="color:#93c5fd;margin-right:14px;text-decoration:none">${x.name}</a>`);
    }
  });
  if (links.length) {
    const nav = document.createElement("div");
    nav.style.cssText = "background:#0b1220;padding:10px 16px;border-top:1px solid #1e2f52;font-size:13px;";
    nav.innerHTML = `<strong style="color:#e2e8f0;margin-right:10px">JS SignalCraft:</strong>${links.join("")}`;
    document.body.appendChild(nav);
  }

  const jsCode = `${globalPatch?.js || ""}\n${sitePatch?.js || ""}`.trim();
  if (jsCode) {
    const fn = new Function(jsCode);
    fn();
  }
}