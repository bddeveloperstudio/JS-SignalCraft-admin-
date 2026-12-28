export function buildAdminTrackerSnippet(siteId, siteName, dbUrl) {
  return `<script type="module">
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getDatabase, ref, runTransaction } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";
const db = getDatabase(initializeApp({ databaseURL: "${dbUrl}" }));
const day = new Date().toISOString().slice(0, 10);
const guard = "sc_track_${siteId}_" + day;
if (!sessionStorage.getItem(guard)) {
  sessionStorage.setItem(guard, "1");
  runTransaction(ref(db, "sites/${siteId}/name"), (v) => v || "${siteName}");
  runTransaction(ref(db, "sites/${siteId}/totalVisits"), (v) => (v || 0) + 1);
  runTransaction(ref(db, "sites/${siteId}/daily/" + day), (v) => (v || 0) + 1);
}
<\/script>`;
}