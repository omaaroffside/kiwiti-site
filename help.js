// The "Say hi" / "Need help" form, shared by the pages that have one.
// Up to three screenshots or files (4 MB each) ride along, kept for 180 days
// so we can see the bug. Posts to the same inbox as Report a bug in the app.
(() => {
  const API = "https://kiwi-supporter.kiwi-pet.workers.dev/contact";
  const MAX = 4 * 1024 * 1024;
  const form = document.getElementById("contact");
  if (!form) return;
  const card = document.getElementById("contactCard");
  const msg = document.getElementById("formMsg"), btn = document.getElementById("sendBtn");
  const pick = document.getElementById("files"), list = document.getElementById("fileList");
  const opened = Date.now();
  let files = [];

  const kb = (n) => (n > 1048576 ? (n / 1048576).toFixed(1) + " MB" : Math.max(1, Math.round(n / 1024)) + " KB");
  const draw = () => {
    if (!list) return;
    list.replaceChildren(...files.map((f, i) => {
      const s = document.createElement("span");
      s.className = "file";
      s.textContent = `${f.name} · ${kb(f.size)}`;
      const x = document.createElement("button");
      x.type = "button"; x.textContent = "×"; x.setAttribute("aria-label", "Remove " + f.name);
      x.onclick = () => { files.splice(i, 1); draw(); };
      s.append(x);
      return s;
    }));
    document.getElementById("addFiles").hidden = files.length >= 3;
  };
  if (pick) {
    document.getElementById("addFiles").onclick = () => pick.click();
    pick.onchange = () => {
      msg.className = "msg bad"; msg.textContent = "";
      for (const f of pick.files) {
        if (files.length >= 3) { msg.textContent = "Three files at most."; break; }
        if (f.size > MAX) { msg.textContent = `${f.name} is over 4 MB.`; continue; }
        files.push(f);
      }
      pick.value = "";
      draw();
    };
  }
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(form));
    delete f.files;
    msg.className = "msg bad";
    if (!f.name.trim()) return (msg.textContent = "What should we call you?"), form.name.focus();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(f.email.trim())) return (msg.textContent = "That email doesn't look right."), form.email.focus();
    if (f.message.trim().length < 5) return (msg.textContent = "Write a little more?"), form.message.focus();
    btn.disabled = true; msg.className = "msg"; msg.textContent = files.length ? "Sending your files…" : "Sending…";
    try {
      const fd = new FormData();
      for (const [k, v] of Object.entries({ ...f, t: Date.now() - opened, source: "site" })) fd.append(k, String(v));
      for (const x of files) fd.append("files", x, x.name);
      const r = await fetch(API, { method: "POST", body: fd });
      const j = await r.json().catch(() => ({}));
      if (!r.ok || !j.ok) throw new Error(j.error || "Something went wrong. Try again?");
      card.innerHTML = `<div class="sent"><div style="width:96px;height:50px;overflow:hidden;margin:0 auto;border-bottom:2px solid var(--ink)"><img src="img/happy.png" width="96" height="96" alt="" style="display:block"></div><h3>Got it. Thank you!</h3><p class="lede" style="margin:0 auto">We'll write back to <b></b> soon.</p></div>`;
      card.querySelector("b").textContent = f.email.trim();
    } catch (x) {
      msg.className = "msg bad";
      msg.textContent = x.message === "Failed to fetch" ? "Couldn't reach us. Check your connection and try again?" : x.message;
      btn.disabled = false;
    }
  });
})();
