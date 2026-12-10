import { db } from "./fb.js";
import { doc, getDoc } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

const slug = new URLSearchParams(location.search).get("slug") || "home";
const snap = await getDoc(doc(db, "customPages", slug));
if (snap.exists()) {
  const d = snap.data();
  document.title = `${d.title} | JS SignalCraft`;
  pgHead.textContent = d.title;
  dynamicCss.textContent = d.css || "";
  pgContent.innerHTML = d.html || "";
} else {
  pgContent.innerHTML = "<h2>Page not found</h2><p>This custom page has not been published yet.</p>";
}