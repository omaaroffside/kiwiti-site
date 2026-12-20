// Counts visits to this site, with no cookies and nothing kept on your device.
// Sends the page, the site you came from (its name only) and, on the download
// buttons, which one was clicked. The server adds the country from the request
// and keeps only daily totals (server/supporter/web.js). Visit any page with
// #nocount once to stop counting this browser (for the site's owner).
(() => {
  const API = "https://kiwi-supporter.kiwi-pet.workers.dev/hit";
  if (navigator.webdriver) return;
  try {
    if (location.hash === "#nocount") localStorage.setItem("kiwiti-nocount", "1");
    if (localStorage.getItem("kiwiti-nocount")) return;
  } catch {}
  const send = (d) => {
    const body = JSON.stringify(d);
    try { if (navigator.sendBeacon && navigator.sendBeacon(API, body)) return; } catch {}
    fetch(API, { method: "POST", body, keepalive: true, mode: "no-cors" }).catch(() => {});
  };
  const q = new URLSearchParams(location.search);
  let r = q.get("utm_source") || q.get("ref") || "";
  if (!r && document.referrer) {
    try { const h = new URL(document.referrer).hostname; if (h !== location.hostname) r = h; } catch {}
  }
  send({ t: "view", p: location.pathname, r });
  // Download buttons carry data-dl="win" or "mac". Middle clicks count too.
  const dl = (e) => { const a = e.target.closest && e.target.closest("[data-dl]"); if (a && e.button < 2) send({ t: "dl", os: a.dataset.dl }); };
  addEventListener("click", dl, true);
  addEventListener("auxclick", dl, true);
})();
