(() => {
const W = window.WEDDING;
const $ = (s, el = document) => el.querySelector(s);
const app = $("#app");
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

/* ---------- state (localStorage) ---------- */
const KEY = "kw-wedding-v1";
const S = Object.assign({ name: "", quiz: {}, chal: {}, hunt: {} }, JSON.parse(localStorage.getItem(KEY) || "{}"));
const save = () => localStorage.setItem(KEY, JSON.stringify(S));
const toast = (m) => { const t = $("#toast"); t.textContent = m; t.classList.add("show"); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove("show"), 2200); };

/* ---------- IndexedDB for photos ---------- */
const db = new Promise((res, rej) => {
  const r = indexedDB.open("kw-wedding", 1);
  r.onupgradeneeded = () => r.result.createObjectStore("photos", { keyPath: "id", autoIncrement: true });
  r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
});
const dbOp = async (mode, fn) => { const d = await db; return new Promise((res, rej) => {
  const tx = d.transaction("photos", mode); const rq = fn(tx.objectStore("photos")); tx.oncomplete = () => res(rq && rq.result); tx.onerror = () => rej(tx.error); }); };
const addPhoto = (blob, kind) => dbOp("readwrite", s => s.add({ blob, kind, t: Date.now() }));
const allPhotos = () => dbOp("readonly", s => s.getAll());
const delPhoto = id => dbOp("readwrite", s => s.delete(id));
const getPhoto = id => dbOp("readonly", s => s.get(id));

/* ---------- helpers ---------- */
const points = () => {
  let p = 0;
  W.quizzes.forEach(q => { const r = S.quiz[q.id]; if (r) p += r.score * q.points; });
  W.challenges.forEach(c => { if (S.chal[c.id]) p += c.points; });
  W.hunt.clues.forEach(c => { if (S.hunt[c.id]) p += c.points; });
  return p;
};
const TZ = "America/New_York"; // everything is shown in Key West time, wherever the phone is
const fmt = (iso, o) => new Date(iso).toLocaleString("en-US", { timeZone: TZ, ...o });
const ics = ev => {
  const z = d => new Date(d).toISOString().replace(/[-:]|\.\d{3}/g, "");
  return "BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//KW Wedding//EN\r\nBEGIN:VEVENT\r\nUID:" + z(ev.start) + "@kwwedding\r\nDTSTAMP:" + z(new Date()) +
    "\r\nDTSTART:" + z(ev.start) + "\r\nDTEND:" + z(ev.end) + "\r\nSUMMARY:" + ev.title + "\r\nLOCATION:" + (ev.place ? ev.place + (ev.address ? ", " + ev.address : "") : "") +
    "\r\nDESCRIPTION:" + (ev.notes || "") + "\r\nEND:VEVENT\r\nEND:VCALENDAR";
};
const download = (blob, name) => { const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); };
// iPhone: the share sheet has "Save Image". Falls back to a normal download.
async function savePhoto(blob, name = "keywest-wedding.jpg") {
  const f = new File([blob], name, { type: blob.type });
  if (navigator.canShare && navigator.canShare({ files: [f] })) {
    try { await navigator.share({ files: [f], title: "Key West Wedding" }); return; } catch (e) { if (e.name === "AbortError") return; }
  }
  download(blob, name); toast("Saved to your downloads");
}
const stopCam = () => { if (mapObj) { mapObj.remove(); mapObj = null; } camOff(); };
const camOff = () => { if (cam.stream) { cam.stream.getTracks().forEach(t => t.stop()); cam.stream = null; } };

/* ---------- router ---------- */
const views = { home, events, map, booth, play, hunt };
let current = "home";
function go(v) {
  stopCam(); current = v;
  document.querySelectorAll("#tabs button").forEach(b => b.classList.toggle("on", b.dataset.view === v));
  app.scrollTop = 0; views[v]();
}
$("#tabs").addEventListener("click", e => { const b = e.target.closest("button"); if (b) go(b.dataset.view); });

/* ---------- HOME ---------- */
let timer;
function home() {
  const [a, b] = W.names;
  app.innerHTML = `
  <section class="hero">
    <div class="photo" id="hp">🌺</div>
    <h1>${esc(a)} &amp; ${esc(b)}</h1>
    <div class="where">${esc(W.location)} · ${fmt(W.date, { month: "long", day: "numeric", year: "numeric" })}</div>
    <div class="count" id="count"></div>
  </section>
  ${S.name && !S.editName ? `<h2>Hi ${esc(S.name)}! 👋 <button class="btn sm ghost" id="chg">Change name</button></h2>` : `<div class="card"><b>What's your name?</b><p class="muted">So we can keep your score and photos.</p>
    <div class="row" style="flex-wrap:nowrap"><input type="text" id="nm" placeholder="Your name" value="${esc(S.name || "")}" autocomplete="given-name" style="flex:1"><button class="btn" id="nmb">Save</button></div></div>`}
  <p>${esc(W.welcome)}</p>
  <div class="card score"><div><small>YOUR SCORE</small><br><b>${points()}</b> pts</div><div style="font-size:2.2rem">🏆</div></div>
  <div class="grid">
    <button class="tile" data-go="events"><span class="e">📅</span><b>Schedule</b><small>Events, maps &amp; your plans</small></button>
    <button class="tile" data-go="map"><span class="e">🗺️</span><b>Map</b><small>Ceremony, dinner &amp; stays</small></button>
    <button class="tile" data-go="booth"><span class="e">📸</span><b>Photo Booth</b><small>Props &amp; frames</small></button>
    <button class="tile" data-go="play"><span class="e">🎯</span><b>Quizzes</b><small>&amp; challenges</small></button>
    <button class="tile" data-go="hunt"><span class="e">🧭</span><b>Scavenger Hunt</b><small>Explore the island</small></button>
  </div>
  <p class="muted" style="text-align:center;margin-top:22px">${esc(W.hashtag)}</p>
  <p class="muted" style="text-align:center">Tip: tap Share ⬆️ → <b>Add to Home Screen</b> to install this app.</p>`;
  const img = new Image(); img.onload = () => { $("#hp").innerHTML = ""; $("#hp").appendChild(img); }; img.src = W.couplePhoto;
  app.querySelectorAll("[data-go]").forEach(t => t.onclick = () => go(t.dataset.go));
  const nb = $("#nmb"); if (nb) { const sv = () => { const v = $("#nm").value.trim(); if (v) { S.name = v; S.editName = false; save(); home(); } }; nb.onclick = sv; $("#nm").onkeydown = e => e.key === "Enter" && sv(); }
  const ch = $("#chg"); if (ch) ch.onclick = () => { S.editName = true; home(); };
  clearInterval(timer);
  const tick = () => { const c = $("#count"); if (!c) return clearInterval(timer);
    let d = Math.max(0, new Date(W.date) - Date.now()) / 1000;
    const parts = [["Days", d / 86400], ["Hours", d % 86400 / 3600], ["Min", d % 3600 / 60], ["Sec", d % 60]];
    c.innerHTML = parts.map(([l, v]) => `<div><b>${Math.floor(v)}</b><small>${l}</small></div>`).join(""); };
  tick(); timer = setInterval(tick, 1000);
}

/* ---------- SCHEDULE (official events + guests' own plan blocks) ---------- */
const mapLinks = e => { const q = encodeURIComponent(e.mapQuery || (e.place + " " + e.address));
  return `<a class="btn sm" target="_blank" rel="noopener" href="https://maps.apple.com/?q=${q}">📍 Apple Maps</a>
  <a class="btn sm ghost" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${q}">Google Maps</a>`; };
const dayKey = iso => fmt(iso, { year: "numeric", month: "2-digit", day: "2-digit" });
const toIso = (d, t) => new Date(d + "T" + (t || "09:00") + ":00-05:00").toISOString(); // entered as Key West time (EST in December)
function events() {
  S.plans = S.plans || [];
  const items = [
    ...W.events.map((e, i) => ({ ...e, official: true, i })),
    ...S.plans.map((p, i) => ({ ...p, official: false, i }))
  ].sort((a, b) => new Date(a.start) - new Date(b.start));
  const firstDay = new Date(W.events[0].start).toLocaleDateString("en-CA", { timeZone: TZ });
  let lastDay = "";
  app.innerHTML = `<h2>Schedule 📅</h2>
  <p class="muted">The wedding weekend is pinned here. Add your own plans — dinners, boat trips, whatever — and they'll show up in order.</p>` +
  items.map(e => {
    const day = fmt(e.start, { weekday: "long", month: "long", day: "numeric" });
    const head = day !== lastDay ? `<h3 style="margin:14px 2px 8px;color:var(--teal-d)">${day}</h3>` : ""; lastDay = day;
    const time = fmt(e.start, { hour: "numeric", minute: "2-digit" }) + (e.end ? " – " + fmt(e.end, { hour: "numeric", minute: "2-digit" }) : "");
    return head + `<div class="card ev ${e.official ? "" : "mine"}"><div class="ico">${e.icon || "📝"}</div><div style="flex:1">
      <h3>${esc(e.title)} ${e.official ? "" : '<span class="tag">My plan</span>'}</h3>
      <div class="when">${time}</div>
      ${e.place && !e.noMap ? `<div><b>${esc(e.place)}</b><div class="muted">${esc(e.address || "")}</div></div>` : ""}
      ${e.notes ? `<p>${esc(e.notes)}</p>` : ""}
      <div class="row">${e.place && !e.noMap ? mapLinks(e) : ""}
      <button class="btn sm ghost" data-ics="${e.official ? "o" : "p"}${e.i}">➕ Calendar</button>
      ${e.official ? "" : `<button class="btn sm coral" data-del="${e.i}">Remove</button>`}</div></div></div>`;
  }).join("") + `
  <div class="card" style="margin-top:18px"><h3>➕ Add my own plan</h3>
    <div class="form">
      <input type="text" id="pt" placeholder="What? (e.g. Snorkel trip)">
      <div class="row" style="flex-wrap:nowrap"><input type="date" id="pd" value="${firstDay}"><input type="time" id="ptm" value="10:00"></div>
      <input type="text" id="pp" placeholder="Where? (optional)">
      <input type="text" id="pn" placeholder="Notes (optional)">
      <button class="btn block" id="padd">Add to my schedule</button>
    </div></div>`;
  app.querySelectorAll("[data-ics]").forEach(b => b.onclick = () => {
    const k = b.dataset.ics, ev = (k[0] === "o" ? W.events : S.plans)[+k.slice(1)]; ev.end = ev.end || new Date(new Date(ev.start).getTime() + 36e5).toISOString();
    download(new Blob([ics({ ...ev, address: ev.address || "" })], { type: "text/calendar" }), ev.title.replace(/\W+/g, "-") + ".ics");
  });
  app.querySelectorAll("[data-del]").forEach(b => b.onclick = () => { S.plans.splice(+b.dataset.del, 1); save(); events(); });
  $("#padd").onclick = () => {
    const title = $("#pt").value.trim(), d = $("#pd").value; if (!title || !d) return toast("Add a title and date");
    const start = toIso(d, $("#ptm").value), place = $("#pp").value.trim();
    S.plans.push({ title, start, end: new Date(new Date(start).getTime() + 36e5).toISOString(), place, address: "", notes: $("#pn").value.trim(), icon: "📝" });
    save(); toast("Added!"); events();
  };
}

/* ---------- MAP ---------- */
const CATS = { wedding: ["💍", "Wedding", "#ff5fa2"], eat: ["🍽️", "Eat", "#e8892b"], stay: ["🛏️", "Stay", "#22b573"], hunt: ["🧭", "Hunt", "#7b61ff"], info: ["ℹ️", "Info", "#3a8fd8"] };
let mapObj = null, mapCat = "all";
function map() {
  const cats = [...new Set(W.places.map(p => p.cat))];
  app.innerHTML = `<h2>Map 🗺️</h2>
  <div class="chips" id="mchips"><button class="chip" data-c="all">All</button>${cats.map(k => `<button class="chip" data-c="${k}">${CATS[k][0]} ${CATS[k][1]}</button>`).join("")}</div>
  <div id="map"></div>
  <p class="muted" id="mnote"></p>
  <div id="plist"></div>
  ${W.info.length ? `<div class="card"><h3>Good to know</h3>${W.info.map(i => `<p>• ${esc(i)}</p>`).join("")}</div>` : ""}
  ${W.places.some(p => p.cat === "stay") ? "" : `<div class="card"><b>🛏️ Where everyone is staying</b><p class="muted">Lodging pins will appear here soon.</p></div>`}`;
  const draw = () => {
    $("#mchips").querySelectorAll(".chip").forEach(c => c.classList.toggle("on", c.dataset.c === mapCat));
    const shown = W.places.filter(p => mapCat === "all" || p.cat === mapCat);
    $("#plist").innerHTML = shown.map(p => `<div class="card ev"><div class="ico" style="background:${CATS[p.cat][2]}22">${CATS[p.cat][0]}</div><div style="flex:1">
      <h3>${esc(p.name)}</h3><p>${esc(p.note || "")}</p><div class="row">${mapLinks(p)}</div></div></div>`).join("");
    if (!mapObj) return;
    mapObj.eachLayer(l => { if (l instanceof L.Marker) mapObj.removeLayer(l); });
    shown.forEach(p => {
      const ic = L.divIcon({ className: "pin", html: `<span style="background:${CATS[p.cat][2]}">${CATS[p.cat][0]}</span>`, iconSize: [36, 36], iconAnchor: [18, 18] });
      L.marker([p.lat, p.lng], { icon: ic }).addTo(mapObj).bindPopup(`<b>${esc(p.name)}</b><br>${esc(p.note || "")}`);
    });
    if (shown.length > 1) mapObj.fitBounds(shown.map(p => [p.lat, p.lng]), { padding: [30, 30], maxZoom: 15 });
    else if (shown.length) mapObj.setView([shown[0].lat, shown[0].lng], 15);
  };
  $("#mchips").onclick = e => { const b = e.target.closest("button"); if (b) { mapCat = b.dataset.c; draw(); } };
  if (window.L) {
    mapObj = L.map("map", { zoomControl: true, attributionControl: true }).setView(W.mapCenter, 13);
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: "© OpenStreetMap" }).addTo(mapObj);
    $("#mnote").textContent = W.places.some(p => p.approx) ? "Pin positions are approximate — tap Apple Maps or Google Maps below for turn-by-turn directions." : "";
  } else { $("#map").innerHTML = `<div class="ph" style="padding:30px;text-align:center">Map couldn't load. Use the Apple Maps / Google Maps buttons below.</div>`; }
  draw();
}

/* ---------- PHOTO BOOTH ---------- */
const cam = { stream: null, facing: "user", stickers: [], sel: -1, frame: "sunset", file: false };
function booth() {
  app.innerHTML = `<h2>Photo Booth 📸</h2>
  <div class="stage" id="stage">
    <video id="vid" playsinline muted autoplay></video>
    <div class="ph" id="ph"><div><div style="font-size:3rem">📷</div><p>Tap <b>Start Camera</b> to begin</p></div></div>
    <div class="frame ${cam.frame}" id="frame"></div><div class="cap" id="cap" hidden></div>
  </div>
  <div class="row" style="margin:12px 0;justify-content:center">
    <button class="btn" id="start">Start Camera</button>
    <button class="btn ghost" id="flip">🔄 Flip</button>
    <label class="btn ghost">🖼️ Use a photo<input type="file" accept="image/*" id="pick" hidden></label>
  </div>
  <button class="shutter" id="snap" aria-label="Take photo"></button>
  <div class="chips" id="frames"></div>
  <b>Props</b> <span class="muted">— tap to add, drag to move</span>
  <div class="shelf" id="props">${W.stickers.map(s => `<button data-s="${s}">${s}</button>`).join("")}</div>
  <div class="shelf txt" id="banners">${W.banners.map(s => `<button data-b="${esc(s)}">${esc(s)}</button>`).join("")}</div>
  <div class="row" id="selbar"></div>
  <h3 style="margin-top:20px">My Photos</h3><div class="gal" id="gal"></div>`;
  renderFrames(); renderStickers(); renderGallery();
  $("#start").onclick = startCam; $("#flip").onclick = () => { cam.facing = cam.facing === "user" ? "environment" : "user"; startCam(); };
  $("#snap").onclick = snap;
  $("#pick").onchange = e => { const f = e.target.files[0]; if (!f) return; const img = new Image(); img.onload = () => { cam.file = img; $("#ph").hidden = true; $("#vid").hidden = true; drawFileBg(); }; img.src = URL.createObjectURL(f); };
  $("#props").onclick = e => { const b = e.target.closest("button"); if (b) addSticker({ t: b.dataset.s, size: 0.16 }); };
  $("#banners").onclick = e => { const b = e.target.closest("button"); if (b) addSticker({ t: b.dataset.b, size: 0.07, banner: true }); };
  setupDrag();
  if (cam.stream) startCam();
}
function drawFileBg() { // show picked photo as background in stage
  let bg = $("#filebg"); if (!bg) { bg = document.createElement("img"); bg.id = "filebg"; bg.style.cssText = "position:absolute;inset:0;width:100%;height:100%;object-fit:cover"; $("#stage").prepend(bg); }
  bg.src = cam.file.src;
}
async function startCam() {
  stopCam(); cam.file = false; const fb = $("#filebg"); if (fb) fb.remove(); $("#vid").hidden = false;
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return toast("Camera not available — use “Use a photo”");
  try {
    cam.stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: cam.facing, width: { ideal: 1280 }, height: { ideal: 1706 } }, audio: false });
    const v = $("#vid"); v.srcObject = cam.stream; v.classList.toggle("mirror", cam.facing === "user"); await v.play().catch(() => {});
    $("#ph").hidden = true; $("#start").textContent = "Camera On";
  } catch (e) { toast("Camera blocked — allow it in Settings, or use “Use a photo”"); }
}
function renderFrames() {
  const fr = [["none", "No frame"], ["sunset", "Sunset"], ["palm", "Island"], ["polaroid", "Polaroid"]];
  $("#frames").innerHTML = fr.map(([k, l]) => `<button class="chip ${cam.frame === k ? "on" : ""}" data-f="${k}">${l}</button>`).join("");
  $("#frames").onclick = e => { const b = e.target.closest("button"); if (!b) return; cam.frame = b.dataset.f; renderFrames(); applyFrame(); };
  applyFrame();
}
function applyFrame() {
  $("#frame").className = "frame " + (cam.frame === "none" ? "" : cam.frame);
  const c = $("#cap"); c.hidden = cam.frame !== "polaroid"; c.textContent = capText();
}
const capText = () => `${W.names[0]} & ${W.names[1]} · Key West`;
function addSticker(s) { Object.assign(s, { x: 0.5, y: 0.45, rot: 0 }); cam.stickers.push(s); cam.sel = cam.stickers.length - 1; renderStickers(); }
function renderStickers() {
  const st = $("#stage"); st.querySelectorAll(".stk").forEach(n => n.remove());
  const w = st.clientWidth || 300;
  cam.stickers.forEach((s, i) => {
    const n = document.createElement("div"); n.className = "stk" + (i === cam.sel ? " sel" : ""); n.dataset.i = i; n.textContent = s.t;
    n.style.cssText = `left:${s.x * 100}%;top:${s.y * 100}%;font-size:${s.size * w}px;transform:translate(-50%,-50%) rotate(${s.rot}deg)` + (s.banner ? ";background:#ff5fa2;color:#fff;padding:.25em .7em;border-radius:.4em;font-family:'Snell Roundhand','Brush Script MT',cursive" : "");
    st.appendChild(n);
  });
  const bar = $("#selbar");
  bar.innerHTML = cam.sel >= 0 ? `<span class="muted">Selected:</span><button class="btn sm ghost" data-a="big">＋ Bigger</button><button class="btn sm ghost" data-a="small">－ Smaller</button><button class="btn sm ghost" data-a="rot">⟳ Rotate</button><button class="btn sm coral" data-a="del">🗑 Remove</button>` : "";
  bar.onclick = e => { const a = e.target.closest("button")?.dataset.a; const s = cam.stickers[cam.sel]; if (!a || !s) return;
    if (a === "big") s.size *= 1.15; if (a === "small") s.size /= 1.15; if (a === "rot") s.rot += 15;
    if (a === "del") { cam.stickers.splice(cam.sel, 1); cam.sel = -1; } renderStickers(); };
}
function setupDrag() {
  const st = $("#stage"); let drag = null;
  st.onpointerdown = e => { const n = e.target.closest(".stk"); if (!n) { cam.sel = -1; renderStickers(); return; }
    cam.sel = +n.dataset.i; drag = { i: cam.sel }; st.setPointerCapture(e.pointerId); renderStickers(); };
  st.onpointermove = e => { if (!drag) return; const r = st.getBoundingClientRect(); const s = cam.stickers[drag.i];
    s.x = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)); s.y = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height));
    const n = st.querySelector(`.stk[data-i="${drag.i}"]`); if (n) { n.style.left = s.x * 100 + "%"; n.style.top = s.y * 100 + "%"; } };
  st.onpointerup = st.onpointercancel = () => { drag = null; };
}
async function snap() {
  const v = $("#vid"); let src, sw, sh;
  if (cam.file) { src = cam.file; sw = src.naturalWidth; sh = src.naturalHeight; }
  else if (cam.stream && v.videoWidth) { src = v; sw = v.videoWidth; sh = v.videoHeight; }
  else return toast("Start the camera first!");
  const W_ = 1080, H_ = 1440, c = document.createElement("canvas"); c.width = W_; c.height = H_; const x = c.getContext("2d");
  x.fillStyle = "#000"; x.fillRect(0, 0, W_, H_);
  // cover-crop to 3:4
  const sa = sw / sh, ta = W_ / H_; let cx = 0, cy = 0, cw = sw, ch = sh;
  if (sa > ta) { cw = sh * ta; cx = (sw - cw) / 2; } else { ch = sw / ta; cy = (sh - ch) / 2; }
  x.save(); if (!cam.file && cam.facing === "user") { x.translate(W_, 0); x.scale(-1, 1); }
  x.drawImage(src, cx, cy, cw, ch, 0, 0, W_, H_); x.restore();
  // frame (scaled from stage px: 10px of ~340 => 3%)
  const b = W_ * 0.03;
  if (cam.frame === "sunset") { const g = x.createLinearGradient(0, 0, W_, H_); g.addColorStop(0, "#ff7eb6"); g.addColorStop(.5, "#ffc2d9"); g.addColorStop(1, "#22b573"); x.strokeStyle = g; x.lineWidth = b * 2; x.strokeRect(0, 0, W_, H_); }
  if (cam.frame === "palm") { x.strokeStyle = "#fff"; x.lineWidth = b * 2; x.strokeRect(0, 0, W_, H_); x.strokeStyle = "#22b573"; x.lineWidth = 8; x.strokeRect(b, b, W_ - 2 * b, H_ - 2 * b); }
  if (cam.frame === "polaroid") { x.fillStyle = "#fff"; x.fillRect(0, 0, W_, b); x.fillRect(0, 0, b, H_); x.fillRect(W_ - b, 0, b, H_); x.fillRect(0, H_ - b * 5.6, W_, b * 5.6);
    x.fillStyle = "#128a55"; x.font = `700 ${W_ * 0.06}px "Snell Roundhand","Brush Script MT",cursive`; x.textAlign = "center"; x.fillText(capText(), W_ / 2, H_ - b * 1.9); }
  // stickers (positions are relative to the stage, which is 3:4 too)
  cam.stickers.forEach(s => {
    const px = s.size * W_; x.save(); x.translate(s.x * W_, s.y * H_); x.rotate(s.rot * Math.PI / 180); x.textAlign = "center"; x.textBaseline = "middle";
    if (s.banner) { x.font = `800 ${px}px "Snell Roundhand","Brush Script MT",cursive`; const tw = x.measureText(s.t).width, pw = px * .7, ph = px * .5;
      x.fillStyle = "#ff5fa2"; x.beginPath(); x.roundRect(-tw / 2 - pw, -px / 2 - ph / 2, tw + pw * 2, px + ph, px * .3); x.fill(); x.fillStyle = "#fff"; x.fillText(s.t, 0, 0); }
    else { x.font = `${px}px sans-serif`; x.shadowColor = "#0006"; x.shadowBlur = 8; x.fillText(s.t, 0, 0); }
    x.restore();
  });
  const fl = document.createElement("div"); fl.className = "flash go"; document.body.appendChild(fl); setTimeout(() => fl.remove(), 400);
  c.toBlob(async blob => { await addPhoto(blob, "booth"); renderGallery(); showPhoto(blob); }, "image/jpeg", 0.92);
}
function showPhoto(blob) {
  const m = document.createElement("div"); m.className = "modal"; const u = URL.createObjectURL(blob);
  m.innerHTML = `<img src="${u}"><div class="row"><button class="btn" id="sv">💾 Save to Phone</button><button class="btn ghost" id="cl" style="background:#fff">Close</button></div><p class="muted" style="color:#fff">Tap Save → “Save Image” to add to Photos</p>`;
  document.body.appendChild(m); $("#sv", m).onclick = () => savePhoto(blob); $("#cl", m).onclick = () => { m.remove(); URL.revokeObjectURL(u); };
}
async function renderGallery() {
  const g = $("#gal"); if (!g) return; const ps = (await allPhotos()).filter(p => p.kind === "booth").reverse();
  g.innerHTML = ps.length ? "" : `<p class="muted" style="grid-column:1/-1">No photos yet — strike a pose!</p>`;
  ps.forEach(p => { const i = new Image(); i.src = URL.createObjectURL(p.blob); i.onclick = () => showPhotoWithDelete(p); g.appendChild(i); });
}
function showPhotoWithDelete(p) {
  showPhoto(p.blob); const row = $(".modal .row");
  const d = document.createElement("button"); d.className = "btn coral"; d.textContent = "🗑"; d.onclick = async () => { await delPhoto(p.id); $(".modal").remove(); renderGallery(); }; row.appendChild(d);
}

/* ---------- PLAY: quizzes + challenges ---------- */
let playTab = "quiz";
function play() {
  app.innerHTML = `<h2>Play 🎯</h2>
  <div class="score"><div><small>YOUR SCORE</small><br><b>${points()}</b> pts</div><div style="font-size:2rem">🏆</div></div>
  <div class="seg"><button data-t="quiz" class="${playTab === "quiz" ? "on" : ""}">Quizzes</button><button data-t="chal" class="${playTab === "chal" ? "on" : ""}">Challenges</button></div><div id="pb"></div>`;
  app.querySelectorAll(".seg button").forEach(b => b.onclick = () => { playTab = b.dataset.t; play(); });
  playTab === "quiz" ? quizList() : challenges();
}
function quizList() {
  $("#pb").innerHTML = W.quizzes.map(q => { const r = S.quiz[q.id];
    return `<button class="tile" style="margin-bottom:12px" data-q="${q.id}"><span class="e">${q.icon}</span><b>${esc(q.title)}</b>
    <small>${r ? `Best: ${r.score}/${q.questions.length} · tap to retake` : `${q.questions.length} questions · ${q.points} pts each`}</small></button>`; }).join("");
  app.querySelectorAll("[data-q]").forEach(b => b.onclick = () => runQuiz(W.quizzes.find(q => q.id === b.dataset.q)));
}
function runQuiz(q) {
  let i = 0, score = 0;
  const step = () => {
    if (i >= q.questions.length) {
      const best = Math.max(score, (S.quiz[q.id] || {}).score || 0); S.quiz[q.id] = { score: best }; save();
      $("#pb").innerHTML = `<div class="card" style="text-align:center"><div style="font-size:3rem">${score === q.questions.length ? "🎉" : "👏"}</div><h2>${score} / ${q.questions.length}</h2>
      <p>+${score * q.points} points</p><button class="btn block" id="bk">Back</button></div>`; $("#bk").onclick = play; return; }
    const it = q.questions[i];
    $("#pb").innerHTML = `<div class="muted">${esc(q.title)} · ${i + 1}/${q.questions.length}</div><div class="bar"><i style="width:${i / q.questions.length * 100}%"></i></div>
      <h3 style="margin-bottom:10px">${esc(it.q)}</h3>` + it.options.map((o, k) => `<button class="opt" data-k="${k}">${esc(o)}</button>`).join("");
    app.querySelectorAll(".opt").forEach(b => b.onclick = () => {
      const k = +b.dataset.k; app.querySelectorAll(".opt").forEach(o => { o.disabled = true; if (+o.dataset.k === it.a) o.classList.add("ok"); });
      if (k === it.a) score++; else b.classList.add("bad"); i++; setTimeout(step, 900); });
  };
  step();
}
function challenges() {
  $("#pb").innerHTML = `<p class="muted">Tap a challenge when you've done it.</p>` + W.challenges.map(c => `
    <div class="card ck ${S.chal[c.id] ? "done" : ""}" data-c="${c.id}"><div class="box">${S.chal[c.id] ? "✓" : ""}</div><div><span style="font-size:1.3rem">${c.icon}</span> <b>${esc(c.title)}</b></div><div class="pts">+${c.points}</div></div>`).join("");
  app.querySelectorAll("[data-c]").forEach(d => d.onclick = () => { const id = d.dataset.c; S.chal[id] = !S.chal[id]; save(); if (S.chal[id]) toast("Nice! 🎉"); play(); });
}

/* ---------- SCAVENGER HUNT ---------- */
function hunt() {
  const H = W.hunt, done = H.clues.filter(c => S.hunt[c.id]).length;
  app.innerHTML = `<h2>Scavenger Hunt 🗺️</h2><p>${esc(H.intro)}</p>
  <div class="muted">${done} of ${H.clues.length} found</div><div class="bar"><i style="width:${done / H.clues.length * 100}%"></i></div>` +
  H.clues.map((c, i) => {
    const isDone = !!S.hunt[c.id], locked = !isDone && i > done;
    return `<div class="card clue ${isDone ? "done" : ""} ${locked ? "locked" : ""}" data-i="${i}"><div class="row" style="flex-wrap:nowrap"><div class="n">${isDone ? "✓" : locked ? "🔒" : i + 1}</div>
      <div style="flex:1"><b>${locked ? "Locked" : esc(c.title)}</b></div><div class="pts">+${c.points}</div></div>
      ${locked ? "" : `<p>${esc(c.clue)}</p>`}
      ${isDone || locked ? "" : `<details><summary class="muted">Need a hint?</summary><p class="muted">${esc(c.hint)}</p></details>
        ${c.type === "photo" ? `<label class="btn block coral">📷 Snap proof photo<input type="file" accept="image/*" capture="environment" data-p="${c.id}" hidden></label>`
          : `<div class="row" style="flex-wrap:nowrap"><input type="text" placeholder="Secret word" data-code="${c.id}" autocapitalize="none"><button class="btn" data-sub="${c.id}">Submit</button></div>`}`}
      ${isDone && c.type === "photo" ? `<img class="proof" data-proof="${c.id}" hidden>` : ""}</div>`; }).join("") +
  (done === H.clues.length ? `<div class="card" style="text-align:center"><div style="font-size:3rem">🏴‍☠️</div><h3>You found all the treasure!</h3><p>Find the couple to claim your prize.</p></div>` : "");
  app.querySelectorAll("[data-p]").forEach(inp => inp.onchange = async () => {
    const f = inp.files[0]; if (!f) return; const id = await addPhoto(f, "hunt"); S.hunt[inp.dataset.p] = { photo: id }; save(); toast("Clue solved! 🎉"); hunt(); });
  app.querySelectorAll("[data-sub]").forEach(b => b.onclick = () => {
    const c = H.clues.find(x => x.id === b.dataset.sub), v = $(`[data-code="${c.id}"]`).value.trim().toLowerCase();
    if (v === c.code.toLowerCase()) { S.hunt[c.id] = { ok: 1 }; save(); toast("Correct! 🎉"); hunt(); } else toast("Not quite — try again!"); });
  app.querySelectorAll("[data-proof]").forEach(async img => { const r = S.hunt[img.dataset.proof]; if (r && r.photo) { const p = await getPhoto(r.photo); if (p) { img.src = URL.createObjectURL(p.blob); img.hidden = false; } } });
}

if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
go("home");
})();
