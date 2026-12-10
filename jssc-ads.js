export function renderAds(adsCfg) {
  if (!adsCfg?.enabled) return;
  const host = document.getElementById("jssc-ad-slot") || document.body.appendChild(Object.assign(document.createElement("div"), { id: "jssc-ad-slot" }));

  if (adsCfg.adsenseClient && !document.querySelector("script[data-jssc-adsense]")) {
    const s = document.createElement("script");
    s.async = true;
    s.dataset.jsscAdsense = "1";
    s.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(adsCfg.adsenseClient)}`;
    s.crossOrigin = "anonymous";
    document.head.appendChild(s);
  }

  if (adsCfg.customAdCode) {
    host.innerHTML = adsCfg.customAdCode;
  }
}