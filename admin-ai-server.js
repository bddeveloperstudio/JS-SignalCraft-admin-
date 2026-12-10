import { db, fsOps, defaultFirebaseConfig } from "./fb.js";
const { doc, setDoc, serverTimestamp } = fsOps;

const fbInput = document.getElementById("fbConfigJsonInput");
if (fbInput) {
  fbInput.value = localStorage.getItem("jssc_firebase_override") || JSON.stringify(defaultFirebaseConfig, null, 2);
}

document.getElementById("savePatchBtn").onclick = async () => {
  const target = document.getElementById("patchSiteId").value.trim() || "global";
  await setDoc(doc(db, "jssc_patches", target), {
    banner: document.getElementById("globalBannerInput").value.trim(),
    css: document.getElementById("patchCssInput").value,
    html: document.getElementById("patchHtmlInput").value,
    js: document.getElementById("patchJsInput").value,
    updatedAt: serverTimestamp()
  }, { merge: true });
  alert(`${target} এর জন্য Patch পুশ হয়েছে`);
};

document.getElementById("saveAiBtn").onclick = async () => {
  await setDoc(doc(db, "jssc_config", "ai_server"), {
    enabled: document.getElementById("aiEnabledInput").checked,
    serverUrl: document.getElementById("aiServerUrlInput").value.trim(),
    bridgeToken: document.getElementById("aiBridgeTokenInput").value.trim(),
    model: document.getElementById("aiModelInput").value.trim() || "gemini-2.5-flash",
    dailyLimit: Number(document.getElementById("aiDailyLimitInput").value || 20),
    defaultPreset: document.getElementById("aiDefaultPresetInput").value.trim(),
    updatedAt: serverTimestamp()
  }, { merge: true });
  alert("AI & Server Bridge Config সংরক্ষিত হয়েছে");
};

document.getElementById("saveFbLocalBtn").onclick = async () => {
  try {
    const parsed = JSON.parse(fbInput.value);
    localStorage.setItem("jssc_firebase_override", JSON.stringify(parsed));
    await setDoc(doc(db, "jssc_config", "firebase_central"), {
      config: parsed,
      updatedAt: serverTimestamp()
    }, { merge: true });
    alert("Central Firebase Config সংরক্ষিত হয়েছে");
  } catch {
    alert("সঠিক JSON ফরম্যাটে Firebase Config দিন");
  }
};

document.getElementById("resetFbBtn").onclick = () => {
  localStorage.removeItem("jssc_firebase_override");
  fbInput.value = JSON.stringify(defaultFirebaseConfig, null, 2);
  alert("ডিফল্ট js-signalcraft কনফিগারেশনে ফিরে গেছে");
};