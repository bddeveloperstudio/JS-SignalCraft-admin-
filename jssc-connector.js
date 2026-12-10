import { db, fsOps } from "./fb.js";
import { renderAds } from "./jssc-ads.js";
import { applyPatchAndMenu } from "./jssc-patch.js";

const { doc, getDoc, collection, getDocs } = fsOps;
const currentScript = document.currentScript || document.querySelector("script[data-site-id]");
const siteId = currentScript?.dataset?.siteId || "default-site";

async function initConnector() {
  const siteSnap = await getDoc(doc(db, "jssc_sites", siteId));
  const adsSnap = await getDoc(doc(db, "jssc_config", "ads"));
  const aiSnap = await getDoc(doc(db, "jssc_config", "ai_server"));
  const globalPatch = await getDoc(doc(db, "jssc_patches", "global"));
  const sitePatch = await getDoc(doc(db, "jssc_patches", siteId));
  const allSitesSnap = await getDocs(collection(db, "jssc_sites"));

  const siteData = siteSnap.exists() ? siteSnap.data() : { status: "active" };
  if (siteData.status === "disabled") {
    document.body.innerHTML = "<h2 style='padding:40px;font-family:sans-serif'>This site is currently offline.</h2>";
    return;
  }
  if (siteData.status === "maintenance") {
    document.body.innerHTML = "<h2 style='padding:40px;font-family:sans-serif'>Under Maintenance — JS SignalCraft</h2>";
    return;
  }

  window.JSSC_RUNTIME = {
    siteId,
    siteData,
    aiConfig: aiSnap.exists() ? aiSnap.data() : { enabled: false, serverUrl: "", bridgeToken: "", model: "gemini-2.5-flash" }
  };

  if (adsSnap.exists()) renderAds(adsSnap.data());
  applyPatchAndMenu({
    siteNotice: siteData.notice || "",
    globalPatch: globalPatch.exists() ? globalPatch.data() : {},
    sitePatch: sitePatch.exists() ? sitePatch.data() : {},
    allSitesSnap
  });
}

initConnector();