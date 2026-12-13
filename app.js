(() => {
const W = window.WEDDING;
const $ = (s, el = document) => el.querySelector(s);
const app = $("#app");
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

/* ---------- state (localStorage) ---------- */
const KEY = "kw-wedding-v1";
const S = Object.assign({ name: "", quiz: {}, chal: {}, hunt: {}, pred: {} }, JSON.parse(localStorage.getItem(KEY) || "{}"));
const save = () => { localStorage.setItem(KEY, JSON.stringify(S)); setTimeout(checkLevel, 0); };
const toast = (m) => { const t = $("#toast"); t.textContent = m; t.classList.add("show"); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove("show"), 2200); };

/* ---------- IndexedDB for photos ---------- */
const db = new Promise((res, rej) => {
  const r = indexedDB.open("kw-wedding", 1);
  r.onupgradeneeded = () => r.result.createObjectStore("photos", { keyPath: "id", autoIncrement: true });
  r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
});
const dbOp = async (mode, fn) => { const d = await db; return new Promise((res, rej) => {
  const tx = d.transaction("photos", mode); const rq = fn(tx.objectStore("photos")); tx.oncomplete = () => res(rq && rq.result); tx.onerror = () => rej(tx.error); }); };
const addPhoto = (blob, kind) => dbOp("readwrite", s => s.add({ blob, kind, t: Date.now() })).then(r => { refreshBooth(); return r; });
const allPhotos = () => dbOp("readonly", s => s.getAll());
const delPhoto = id => dbOp("readwrite", s => s.delete(id)).then(r => { refreshBooth(); return r; });
const getPhoto = id => dbOp("readonly", s => s.get(id));

/* ---------- helpers ---------- */
// Two separate scores: "party" points (quizzes + challenges) and the scavenger hunt score.
let BOOTH_N = 0; // booth photos taken (used by the "use the photo booth five times" challenge and a badge)
function refreshBooth() { photoCount().then(n => { BOOTH_N = n; checkLevel(); }); }
const autoDone = c => c.auto.startsWith("booth") ? BOOTH_N >= +c.auto.slice(5) : c.auto === "love" ? !!S.loveSent : c.auto === "toast" ? !!S.toasted : false;
const chDone = c => c.auto ? autoDone(c) : !!S.chal[c.id];
// Guests who can't come ("remote") play the same game with their own challenges and level thresholds.
const CH = () => (isRemote() ? W.remote.challenges : W.challenges);
const CHCATS = () => (isRemote() ? W.remote.challengeCats : W.challengeCats);
const LV = () => (isRemote() ? W.remote.levels : W.levels);
// Predictions: everyone guesses before the ceremony; you earn points once the answer is filled in (config.js).
const PRED = () => W.predictions || [];
const predLocked = () => Date.now() >= new Date(W.date).getTime();
const predPts = () => PRED().reduce((p, x) => p + (x.answer != null && S.pred && S.pred[x.id] === x.answer ? x.points : 0), 0);
// A quiz question only ever scores once, however many times the quiz is retaken. (r.got = indexes answered right.)
const quizGot = q => { const r = S.quiz[q.id]; return r ? (r.got || Array.from({ length: r.score || 0 }, (_, k) => k)) : []; };
const quizPerfect = q => q.questions.length > 0 && quizGot(q).length === q.questions.length;
const quizPts = q => quizGot(q).length * q.points + (quizPerfect(q) ? (q.bonus || 0) : 0);
const partyPts = () => W.quizzes.reduce((p, q) => p + quizPts(q), 0) + CH().reduce((p, c) => p + (chDone(c) ? c.points : 0), 0) + predPts();
const totalPts = () => partyPts() + (isRemote() ? 0 : huntPts()); // Party Points + Hunt Score (two separate ledgers)
// ----- levels -----
const levelOf = t => LV().reduce((L, l) => (t >= l.min ? l : L), LV()[0]);
const nextLevel = L => LV().find(l => l.n === L.n + 1);
function checkLevel() {
  const L = levelOf(totalPts());
  if (S.lvl == null) { S.lvl = L.n; localStorage.setItem(KEY, JSON.stringify(S)); return; }
  if (L.n > S.lvl) { S.lvl = L.n; localStorage.setItem(KEY, JSON.stringify(S)); if (!S.noFx) showLevelUp(L); }
}
function showLevelUp(L) {
  const o = document.createElement("div"); o.className = "lvlup";
  o.innerHTML = `<div class="confetti">${"🎉✨🫧⭐🍍🎊".repeat(4).split(/(?:)/u).filter(Boolean).slice(0, 18).map((c, k) => `<i style="left:${(k * 37) % 100}%;animation-delay:${(k % 6) * .25}s">${c}</i>`).join("")}</div>
    <div class="lvlbox"><div class="lvbig">${L.icon}</div><small>LEVEL ${L.n}</small><h2>${esc(L.title)}</h2><p>${esc(L.msg)}</p><button class="btn">Keep going!</button></div>`;
  document.body.appendChild(o); const off = () => o.remove(); o.querySelector("button").onclick = off; setTimeout(off, 6500);
}
// The hunt is NOT in the app files. It ships encrypted (hunt.enc.json); the key (hunt-key.txt) is only
// published to the site at reveal time, so nobody can read it before then — not even by viewing the source.
let HUNT = null; try { HUNT = JSON.parse(localStorage.getItem("kw-hunt-data") || "null"); if (HUNT && !HUNT.sections) HUNT = null; } catch (e) {}
const huntItems = () => (HUNT ? HUNT.sections.flatMap(s => s.items) : []);
const b64 = t => Uint8Array.from(atob(t), c => c.charCodeAt(0));
async function openHunt(key) {
  try {
    const enc = await (await fetch("hunt.enc.json", { cache: "no-store" })).json(), te = new TextEncoder();
    const base = await crypto.subtle.importKey("raw", te.encode(key.trim()), "PBKDF2", false, ["deriveKey"]);
    const k = await crypto.subtle.deriveKey({ name: "PBKDF2", salt: b64(enc.salt), iterations: enc.iter, hash: "SHA-256" }, base, { name: "AES-GCM", length: 256 }, false, ["decrypt"]);
    const pt = await crypto.subtle.decrypt({ name: "AES-GCM", iv: b64(enc.iv) }, k, b64(enc.ct));
    HUNT = JSON.parse(new TextDecoder().decode(pt)); localStorage.setItem("kw-hunt-data", JSON.stringify(HUNT)); return true;
  } catch (e) { return false; }
}
// Always re-fetches the key + hunt so a copy saved on the phone never goes stale (keeps the saved copy only when offline).
async function loadHunt() {
  try { const r = await fetch("hunt-key.txt?" + Date.now(), { cache: "no-store" }); if (r.ok && await openHunt(await r.text())) return true; } catch (e) {}
  return !!HUNT;
}
// Hunt Score = completed challenges + judge-awarded competitive bonuses. It is its own ledger, separate from Party Points.
const huntDone = id => id === "L24" ? ["L19", "L21", "L23"].every(x => !!S.hunt[x]) : !!S.hunt[id]; // L24 is awarded automatically
const itemPts = c => (!huntDone(c.id) || (c.id === "L25" && huntDone("L26")) ? 0 : c.points); // a successful fish toss (L26) replaces L25
const bonusPts = () => ({ 1: 30, 2: 20, 3: 10 }[(S.bonus || {}).life] || 0);
const huntPts = () => (HUNT ? huntItems().reduce((p, c) => p + itemPts(c), 0) + bonusPts() : 0);
const judgeOn = () => sessionStorage.getItem("kw-judge") === "1";
const huntClosed = () => !!(HUNT && HUNT.closesAt && Date.now() >= new Date(HUNT.closesAt).getTime() && !judgeOn());
const photoCount = async () => (await allPhotos()).filter(p => p.kind === "booth").length;
const CHM = Object.fromEntries(W.challenges.concat((W.remote || {}).challenges || []).map(c => [c.id, c]));
const dn = id => (id[0] === "L" || id[0] === "W") ? huntDone(id) : !!CHM[id] && chDone(CHM[id]);
const cnt = ids => ids.filter(dn).length;
const rng = (p, a, b) => Array.from({ length: b - a + 1 }, (_, k) => p + String(a + k).padStart(2, "0"));
const huntCount = () => huntItems().filter(c => huntDone(c.id)).length;
const GD = ["P01", "P02", "P03", "P04", "P09"], BB = rng("P", 53, 69), PW = rng("P", 70, 86), KWC = rng("P", 13, 37), CRE = rng("P", 38, 52), MEM = rng("P", 87, 100);
const DANCE = ["P04", "P05", "P06", "P07", "P10", "P11", "P12", "P63", "P78", "P79", "W08", "W09"], SING = ["P04", "P05", "P06", "P10"];
const BOATS = rng("L", 1, 18), WATER = rng("L", 1, 23), PEOPLE = rng("W", 1, 15);
const LANDMARKS = [["L25", "L26"], ["L27"], ["L29"], ["L30"], ["L31"], ["L32"], ["L33", "L34"], ["L35"], ["L36"], ["L37"], ["L38"]];
const atLeast = (ids, n) => ({ test: () => cnt(ids) >= n, prog: () => [Math.min(cnt(ids), n), n] });
const allOf = ids => ({ test: () => cnt(ids) === ids.length, prog: () => [cnt(ids), ids.length] });
const perfect = id => ({ test: () => { const q = W.quizzes.find(x => x.id === id); return !!q && quizPerfect(q); }, prog: () => null });
const B = (icon, name, desc, o, hunt) => Object.assign({ icon, name, desc, hunt: !!hunt }, o);
const BADGES = [
  B("🧠", "Trivia Whiz", "Get a perfect score on every available quiz.", { test: () => { const qs = W.quizzes.filter(q => q.questions.length); return qs.length > 0 && qs.every(quizPerfect); }, prog: () => { const qs = W.quizzes.filter(q => q.questions.length); return [qs.filter(quizPerfect).length, qs.length]; } }),
  B("💑", "Knows the Couple", "Get a perfect score on the Matthew & Toni quiz.", perfect("us")),
  B("🌴", "Local Expert", "Answer at least 3 Key West trivia questions correctly.", { test: () => { const q = W.quizzes.find(x => x.id === "kw"); return !!q && quizGot(q).length >= 3; }, prog: () => { const q = W.quizzes.find(x => x.id === "kw"); return [Math.min(q ? quizGot(q).length : 0, 3), 3]; } }),
  B("🎉", "Party Starter", "Complete 3 Party Points challenges.", { test: () => W.challenges.filter(chDone).length >= 3, prog: () => [Math.min(W.challenges.filter(chDone).length, 3), 3] }),
  B("💃", "Dance Floor Legend", "Complete 5 different dance or musical performance challenges.", atLeast(DANCE, 5)),
  B("🧭", "Explorer", "Complete 3 location-based scavenger hunt challenges.", atLeast(rng("L", 1, 41), 3), 1),
  B("🏴‍☠️", "Treasure Hunter", "Complete 25 scavenger hunt challenges.", { test: () => huntCount() >= 25, prog: () => [Math.min(huntCount(), 25), 25] }, 1),
  B("📸", "Shutterbug", "Take 5 photos with the app's photo booth.", { test: () => BOOTH_N >= 5, prog: () => [Math.min(BOOTH_N, 5), 5] }),
  B("🍍", "I'm Ready!", "Complete your first Party Points challenge.", atLeast(W.challenges.map(c => c.id), 1)),
  B("🪼", "Jellyfisher", "Complete 5 Bikini Bottom challenges.", atLeast(BB, 5)),
  B("🥜", "Goofy Goober", "Sing a SpongeBob song with a stranger.", allOf(["P05"])),
  B("🍔", "Krabby Patty", "Complete the Krabby Patty burger challenge.", allOf(["P55"])),
  B("🐿️", "Sandy's Sidekick", "Complete the Sandy Cheeks challenge.", allOf(["P66"])),
  B("⭐", "Patrick's Best Friend", "Complete the SpongeBob and Patrick friendship challenge.", allOf(["P62"])),
  B("🎨", "Imagination", "Complete the imagination pose and SpongeBob meme challenges.", allOf(["P56", "P67"])),
  B("🦀", "Employee of the Month", "Complete 10 Bikini Bottom challenges.", atLeast(BB, 10)),
  B("🧽", "Bikini Bottom Expert", "Get a perfect score on SpongeBob trivia.", perfect("sb")),
  B("🔱", "King of Bikini Bottom", "Complete 15 Bikini Bottom challenges.", atLeast(BB, 15)),
  B("🤝", "Did We Just Become Best Friends?", "Complete the best-friends reenactment.", allOf(["P71"])),
  B("🛏️", "Room for Activities", "Complete the bunk bed challenge.", allOf(["P81"])),
  B("🥁", "Drum Kit Defender", "Complete the imaginary drum solo challenge.", allOf(["P78"])),
  B("💼", "Prestige Worldwide", "Complete the Prestige Worldwide sales pitch.", allOf(["P74"])),
  B("🛥️", "Boats & Hoes", "Complete 8 boat-related scavenger hunt challenges.", atLeast(BOATS, 8), 1),
  B("🍷", "Catalina Wine Mixer VIP", "Complete the Catalina performance and beverage challenges.", allOf(["P79", "P85"])),
  B("🥋", "Karate in the Garage", "Complete the karate reenactment challenge.", allOf(["P72"])),
  B("🎬", "Brennan & Dale", "Recreate the Step Brothers movie poster.", allOf(["P70"])),
  B("🕶️", "Step Brothers Superfan", "Get a perfect score on Step Brothers trivia.", perfect("sbro")),
  B("🌎", "Global Entrepreneur", "Complete 10 Prestige Worldwide challenges.", atLeast(PW, 10)),
  B("🐟", "Fish Whisperer", "Successfully land the quarter in the fish's mouth.", allOf(["L26"]), 1),
  B("✈️", "Pan Am Pioneer", "Complete both First Flight challenges.", allOf(["L33", "L34"]), 1),
  B("🎄", "Holiday Hero", "Complete all three official harbor Christmas tree challenges.", allOf(["L19", "L21", "L23"]), 1),
  B("🌹", "Deadhead", "Complete 3 Grateful Dead challenges.", atLeast(GD, 3)),
  B("💀", "Grateful Legend", "Complete all 5 Grateful Dead challenges.", allOf(GD)),
  B("🐓", "Conch Local", "Complete 8 Only in Key West challenges.", atLeast(KWC, 8)),
  B("📍", "Southernmost Explorer", "Complete the Southernmost Expedition.", allOf(["W63"]), 1),
  B("⚓", "Captain of the Bight", "Complete 12 waterfront scavenger hunt challenges.", atLeast(WATER, 12), 1),
  B("🍪", "Sweet Victory", "Reach the finish line by the official scavenger hunt deadline.", allOf(["L41"]), 1),
  B("⛵", "Admiral of the Fleet", "Complete 15 Deck the Hulls challenges.", atLeast(BOATS, 15), 1),
  B("🗺️", "Old Town Adventurer", "Complete 8 different Old Town landmark challenges.", { test: () => LANDMARKS.filter(g => g.some(dn)).length >= 8, prog: () => [Math.min(LANDMARKS.filter(g => g.some(dn)).length, 8), 8] }, 1),
  B("💍", "Love Detective", "Find newlyweds and a couple married at least 40 years.", allOf(["W17", "W18"]), 1),
  B("❤️", "Lifetime of Love", "Win the longest-married couple competitive challenge.", { test: () => (S.bonus || {}).life === 1, prog: () => null }, 1),
  B("🍹", "Drinks on Us", "Complete the buy-a-stranger-a-drink and receive-a-drink challenges.", allOf(["W14", "W15"]), 1),
  B("🤗", "Professional Hugger", "Complete the stranger hug challenge.", allOf(["W02"]), 1),
  B("🎤", "Karaoke King or Queen", "Complete 3 challenges that involve singing with other people.", atLeast(SING, 3)),
  B("📣", "Social Butterfly", "Complete 8 people-based scavenger hunt challenges.", atLeast(PEOPLE, 8), 1),
  B("🎥", "Hollywood Producer", "Complete 5 Creative Weekend challenges.", atLeast(CRE, 5)),
  B("👨‍👩‍👧‍👦", "Family First", "Complete 5 Wedding Weekend Memories challenges.", atLeast(MEM, 5)),
  B("💒", "Wedding VIP", "Complete 10 Wedding Weekend Memories challenges.", atLeast(MEM, 10)),
  B("🏆", "Weekend Warrior", "Earn at least 500 Total Weekend Points.", { test: () => totalPts() >= 500, prog: () => [Math.min(totalPts(), 500), 500] }),
  B("👑", "Key West Royalty", "Earn at least 1,500 Total Weekend Points.", { test: () => totalPts() >= 1500, prog: () => [Math.min(totalPts(), 1500), 1500] })
];
const earnedBadges = () => BADGES.filter(b => b.test());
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
async function sendPhoto(blob) {
  const L = (W.love || {}).emails || [], f = new File([blob], "keywest-wedding.jpg", { type: blob.type || "image/jpeg" });
  if (navigator.canShare && navigator.canShare({ files: [f] })) {
    try { await navigator.share({ files: [f], title: "A photo for " + W.names.join(" & "), text: `A photo for ${W.names.join(" & ")}! ${W.hashtag}` }); return; } catch (e) { if (e.name === "AbortError") return; }
  }
  location.href = `mailto:${L.join(",")}?subject=${encodeURIComponent("A photo for " + W.names.join(" & "))}&body=${encodeURIComponent("Add your saved photo here! " + W.hashtag)}`;
  toast("Save the photo first, then attach it to the email.");
}
const stopCam = () => { if (mapObj) { mapObj.remove(); mapObj = null; } camOff(); };
const camOff = () => { if (cam.stream) { cam.stream.getTracks().forEach(t => t.stop()); cam.stream = null; } };

/* ---------- router ---------- */
const views = { saver, home, events, map, music, love, story, booth: () => (boothOpen() ? booth() : boothLocked()), play, hunt: () => (huntOpen() ? hunt() : huntLocked()) };
let current = "home";
function go(v) {
  if (isRemote() && ["events", "map", "hunt", "saver"].includes(v)) v = "home"; // guests celebrating from afar never see the in-person screens
  stopCam(); current = v;
  document.querySelectorAll("#tabs button").forEach(b => b.classList.toggle("on", b.dataset.view === v));
  app.scrollTop = 0; views[v]();
}
buildNav();
$("#tabs").addEventListener("click", e => { const b = e.target.closest("button"); if (b) go(b.dataset.view); });

/* ---------- HOME ---------- */
let timer;
// Collage tile layout: [left %, top px, width %, height px, rotation deg, z-index]
const COLLAGE = [[2, 12, 40, 218, -4, 2], [45, 0, 53, 100, 3, 3], [45, 106, 26, 112, -3, 4], [73, 110, 25, 104, 4, 5], [38, 220, 42, 78, -2, 6]];
// First-run walkthrough. Edit the steps in W.tour (config.js) to change what it says.
function showTour(force) {
  const T = W.tour || []; if (!T.length || (S.tourSeen && !force)) return;
  let i = 0;
  const o = document.createElement("div"); o.className = "tourov"; document.body.appendChild(o);
  o.innerHTML = `<div class="tourblock"></div><div class="tourhl" hidden></div><div class="toursheet"></div>`;
  const hl = o.querySelector(".tourhl"), sheet = o.querySelector(".toursheet"), block = o.querySelector(".tourblock");
  const done = () => { S.tourSeen = true; save(); o.remove(); window.removeEventListener("resize", place); go("home"); window.scrollTo(0, 0); };
  let target = null;
  function place() {
    if (!target || !document.body.contains(target)) { hl.hidden = true; block.classList.add("dim"); return; }
    const r = target.getBoundingClientRect(); hl.hidden = false; block.classList.remove("dim");
    hl.style.cssText = `left:${r.left - 6}px;top:${r.top - 6}px;width:${r.width + 12}px;height:${r.height + 12}px`;
  }
  window.addEventListener("resize", place);
  const draw = () => { const s = T[i], last = i === T.length - 1;
    if (s.view) go(s.view);
    sheet.innerHTML = `<div class="tsh"><span class="tsi">${s.icon}</span><b>${esc(s.title)}</b><button class="tipx2" aria-label="Skip tour">✕</button></div><p>${esc(s.text)}</p>
      <div class="dots">${T.map((_, k) => `<i class="${k === i ? "on" : ""}"></i>`).join("")}</div>
      <div class="row" style="flex-wrap:nowrap;margin-top:10px">${i ? `<button class="btn ghost" id="tb" style="flex:1">Back</button>` : ""}<button class="btn" id="tn" style="flex:2">${last ? "Let's go! 🎉" : "Next"}</button></div>`;
    sheet.querySelector(".tipx2").onclick = done;
    sheet.querySelector("#tn").onclick = () => { if (last) done(); else { i++; draw(); } };
    const bk = sheet.querySelector("#tb"); if (bk) bk.onclick = () => { i--; draw(); };
    target = null; hl.hidden = true; block.classList.add("dim");
    setTimeout(() => { // let the screen render, then point at the feature
      if (!s.target) return; const el = document.querySelector(s.target); if (!el) return;
      el.scrollIntoView({ block: "center", behavior: "instant" });
      const r = el.getBoundingClientRect(), lim = innerHeight - sheet.offsetHeight - 80; if (r.bottom > lim) window.scrollBy(0, r.bottom - lim + 12);
      target = el; place(); }, s.view ? 350 : 50); };
  draw();
}
// Full-screen "buy us a drink" QR codes, easy to hold up to a stranger's phone camera.
function showTip(i = 0) {
  const T = W.tips || []; if (!T.length) return;
  let o = $("#tipov"); if (!o) { o = document.createElement("div"); o.id = "tipov"; o.className = "tipov"; document.body.appendChild(o); }
  if (isRemote() && !S.toasted) { S.toasted = true; save(); }
  const t = T[i];
  o.innerHTML = `<button class="tipx" aria-label="Close">✕</button>
    <h2>${isRemote() ? "🥂 Raise a virtual toast!" : `🍹 Buy ${esc(W.names.join(" &amp; "))} a drink!`}</h2>${isRemote() ? `<p class="muted" style="margin:0 0 8px;text-align:center">Can't celebrate with us in person? You can still raise a virtual toast! Totally optional.</p>` : ""}
    <div class="tabsm">${T.map((x, k) => `<button class="${k === i ? "on" : ""}" data-k="${k}">${esc(x.name)}</button>`).join("")}</div>
    <img src="${esc(t.qr)}" alt="${esc(t.name)} QR code">
    <b>${esc(t.handle)}</b>
    <p class="muted">${isRemote() ? "Tap the button to open it on this phone:" : "Scan with your phone camera, or"}</p>
    <a class="btn block" style="background:${esc(t.color || "var(--teal)")}" href="${esc(t.url)}" target="_blank" rel="noopener">Open ${esc(t.name)}</a>
    <button class="closebtn" id="tipclose">✕ Close</button>`;
  o.querySelector(".tipx").onclick = o.querySelector("#tipclose").onclick = () => o.remove();
  o.querySelector(".tabsm").onclick = e => { const b = e.target.closest("button"); if (b) showTip(+b.dataset.k); };
}
function lvlCard(badges) {
  const t = totalPts(), L = levelOf(t), nx = nextLevel(L), pct = nx ? Math.round((t - L.min) / (nx.min - L.min) * 100) : 100;
  return `<div class="lvlcard" id="lvlgo" style="cursor:pointer"><div class="lvico">${L.icon}</div><div style="flex:1;min-width:0"><small>${isRemote() ? "YOUR POINTS" : "YOUR WEEKEND POINTS"}</small><div class="tot">${t}</div>
      <div class="lvname">Level ${L.n} · ${esc(L.title)}</div><div class="bar"><i style="width:${pct}%"></i></div>
      <small>${nx ? `${nx.min - t} points to ${nx.icon} ${esc(nx.title)}` : "Highest level reached! 👑"}</small><div class="muted" style="margin-top:4px;font-size:.75rem">Tap to see all levels ›</div></div></div>
      ${badges ? `<div class="muted" style="text-align:center;margin:-4px 0 12px">🏅 ${earnedBadges().length} of ${BADGES.length} badges earned</div>` : ""}`;
}
function home() {
  if (isRemote()) return rhome();
  const [a, b] = W.names;
  app.innerHTML = `
  <section class="hero">
    ${W.collage && W.collage.length ? `<div class="collage">${COLLAGE.map((p, i) => `<div class="ct" style="left:${p[0]}%;top:${p[1]}px;width:${p[2]}%;height:${p[3]}px;transform:rotate(${p[4]}deg);z-index:${p[5]}"><img src="${esc(W.collage[i % W.collage.length])}" alt="" onerror="this.remove()"></div>`).join("")}</div>` : `<div class="photo" id="hp">🌺</div>`}
    <h1>${esc(a)} &amp; ${esc(b)}</h1>
    <div class="where">${esc(W.location)} · ${fmt(W.date, { month: "long", day: "numeric", year: "numeric" })}</div>
    <div class="count" id="count"></div>
  </section>
  ${S.name && !S.editName ? `<h2>Hi ${esc(S.name)}! 👋 <button class="btn sm ghost" id="chg">Change name</button></h2>` : `<div class="card"><b>What's your name?</b><p class="muted">So we can keep your score and photos.</p>
    <div class="row" style="flex-wrap:nowrap"><input type="text" id="nm" placeholder="Your name" value="${esc(S.name || "")}" autocomplete="given-name" style="flex:1"><button class="btn" id="nmb">Save</button></div></div>`}
  <p>${esc(W.welcome)}</p>
  ${W.howWeMet ? `<button class="card hwm" data-go="story"><img src="${esc(W.howWeMet.photo)}" alt="" loading="lazy"><div><b>${esc(W.howWeMet.title)} 🥓💗</b><p>${esc(W.howWeMet.text)}</p><small>Tap for our story</small></div></button>` : ""}
  ${totalPts() === 0 && !S.startDone ? `<div class="card starthere"><b>👋 Start here</b>
    <ol>${S.name ? "" : "<li>Type your name above.</li>"}<li>Try the <b>Photo Booth</b>, <b>Quizzes</b> and <b>Challenges</b> to earn points and level up.</li><li>The <b>Scavenger Hunt</b> unlocks Saturday at 6 PM.</li><li>Want the wedding music? Tap the 🔇 button at the bottom right.</li></ol>
    <button class="btn sm" id="shdone">Got it</button></div>` : ""}
  ${lvlCard(true)}  <button class="btn block sun" id="drink" style="margin-bottom:12px">🍹 Buy the couple a drink! (show a stranger)</button>
  <div class="grid">
    <button class="tile" data-go="events"><span class="e">📅</span><b>Schedule</b><small>Events, maps &amp; your plans</small></button>
    <button class="tile" data-go="map"><span class="e">🗺️</span><b>Map</b><small>Ceremony, dinner &amp; stays</small></button>
    <button class="tile" data-go="booth"><span class="e">📸</span><b>Photo Booth</b><small>Filters &amp; props</small></button>
    <button class="tile" data-go="play"><span class="e">🎯</span><b>Quizzes</b><small>&amp; challenges</small></button>
    <button class="tile" data-go="music"><span class="e">🎵</span><b>Playlist</b><small>Our wedding songs</small></button>
    <button class="tile" data-go="hunt"><span class="e">🧭</span><b>Scavenger Hunt</b><small>${huntOpen() ? "Explore the island" : "Revealed Sat 6 PM 🙈"}</small></button>
    ${W.albumUrl ? `<a class="tile" href="${esc(W.albumUrl)}" target="_blank" rel="noopener"><span class="e">📷</span><b>Wedding Album</b><small>Share your photos</small></a>` : `<div class="tile soon"><span class="e">📷</span><b>Wedding Album</b><small>Coming soon</small></div>`}
    <button class="tile" data-go="story"><span class="e">💗</span><b>Our Story</b><small>Photos &amp; how we got here</small></button>
  </div>
  <p class="muted" style="text-align:center;margin-top:22px">${esc(W.hashtag)}</p>
  <p style="text-align:center"><button class="linkbtn" id="swm">Not in Key West? Switch to Celebrating From Afar</button></p>`;
  $("#swm").onclick = () => setGuestMode("remote");
  if ($("#hp")) { const img = new Image(); img.onload = () => { $("#hp").innerHTML = ""; $("#hp").appendChild(img); }; img.src = W.couplePhoto; }
  app.querySelectorAll("[data-go]").forEach(t => t.onclick = () => go(t.dataset.go));
  const nb = $("#nmb"); if (nb) { const sv = () => { const v = $("#nm").value.trim(); if (v) { S.name = v; S.editName = false; save(); home(); } }; nb.onclick = sv; $("#nm").onkeydown = e => { if (e.key === "Enter") sv(); }; }
  const sd = $("#shdone"); if (sd) sd.onclick = () => { S.startDone = true; save(); home(); };
  const lg = $("#lvlgo"); if (lg) lg.onclick = () => { playTab = "lvl"; go("play"); };
  const dk = $("#drink"); if (dk) dk.onclick = () => showTip(0);
  const ch = $("#chg"); if (ch) ch.onclick = () => { S.editName = true; home(); };
  clearInterval(timer);
  const tick = () => { const c = $("#count"); if (!c) return clearInterval(timer);
    let d = Math.max(0, new Date(W.date) - Date.now()) / 1000;
    const parts = [["Days", d / 86400], ["Hours", d % 86400 / 3600], ["Min", d % 3600 / 60], ["Sec", d % 60]];
    c.innerHTML = parts.map(([l, v]) => `<div><b>${Math.floor(v)}</b><small>${l}</small></div>`).join(""); };
  tick(); timer = setInterval(tick, 1000);
}

/* ---------- PLAYLIST ---------- */
function songCard(sg) {
  const q = encodeURIComponent(sg.query);
  const L = [["Apple Music", sg.apple, `https://music.apple.com/us/search?term=${q}`], ["Spotify", sg.spotify, `https://open.spotify.com/search/${q}`], ["YouTube", sg.youtube, `https://www.youtube.com/results?search_query=${q}`]];
  return `<div class="card"><div class="row" style="flex-wrap:nowrap"><div style="font-size:2rem">🎵</div><div><div class="muted">${esc(sg.role)}</div><b>“${esc(sg.title)}”</b>${sg.from ? `<div class="muted">${esc(sg.from)}</div>` : ""}</div></div>
    ${sg.file ? `<audio controls src="${esc(sg.file)}" style="width:100%;margin-top:10px"></audio>` : ""}
    <div class="row" style="margin-top:10px">${L.map(([n, direct, search], i) => `<a class="btn sm ${i ? "ghost" : ""}" target="_blank" rel="noopener" href="${esc(direct || search)}">${direct ? "▶ " : ""}${n}</a>`).join("")}</div></div>`;
}
function music() {
  const groups = [...new Set((W.songs || []).map(s => s.group || "Songs"))];
  app.innerHTML = `<h2>Wedding Playlist 🎵</h2><p class="muted">Tap a song to open it in your music app. ▶ means it goes straight to the song; otherwise it opens a search.</p>` +
    groups.map(g => `<h3 style="margin:16px 2px 8px;color:var(--teal-d)">${esc(g)}</h3>` + W.songs.filter(s => (s.group || "Songs") === g).map(songCard).join("")).join("");
}

/* ---------- SCHEDULE (official events + guests' own plan blocks) ---------- */
const mapLinks = e => { const q = encodeURIComponent(e.mapQuery || (e.place + " " + e.address));
  // Exact coordinates (ll) win over a text search, so the pin lands on the precise spot.
  const apple = e.ll ? `https://maps.apple.com/?ll=${e.ll[0]},${e.ll[1]}&q=${q}` : `https://maps.apple.com/?q=${q}`;
  const google = e.ll ? `https://www.google.com/maps/search/?api=1&query=${e.ll[0]},${e.ll[1]}` : `https://www.google.com/maps/search/?api=1&query=${q}`;
  return `<a class="btn sm" target="_blank" rel="noopener" href="${apple}">📍 Apple Maps</a>
  <a class="btn sm ghost" target="_blank" rel="noopener" href="${google}">Google Maps</a>`; };
const dayKey = iso => fmt(iso, { year: "numeric", month: "2-digit", day: "2-digit" });
const toIso = (d, t) => new Date(d + "T" + (t || "09:00") + ":00-05:00").toISOString(); // entered as Key West time (EST in December)
function events() {
  setTimeout(() => { const tm = $("#tomap"); if (tm) tm.onclick = () => go("map"); }, 0);
  S.plans = S.plans || [];
  const items = [
    ...W.events.map((e, i) => ({ ...e, official: true, i })),
    ...S.plans.map((p, i) => ({ ...p, official: false, i }))
  ].sort((a, b) => new Date(a.start) - new Date(b.start));
  const firstDay = new Date(W.events[0].start).toLocaleDateString("en-CA", { timeZone: TZ });
  let lastDay = "";
  app.innerHTML = `<h2>Schedule 📅</h2>
  <button class="btn ghost block" id="tomap" style="margin-bottom:10px">🗺️ Open the map: ceremony, dinners &amp; where everyone is staying</button>
  <p class="muted">The wedding weekend is pinned here. Add your own plans — dinners, boat trips, whatever — and they'll show up in order.</p>` +
  items.map(e => {
    const day = fmt(e.start, { weekday: "long", month: "long", day: "numeric" });
    const head = day !== lastDay ? `<h3 style="margin:14px 2px 8px;color:var(--teal-d)">${day}</h3>` : ""; lastDay = day;
    const time = fmt(e.start, { hour: "numeric", minute: "2-digit" }) + (e.endLabel ? " – " + e.endLabel : e.end ? " – " + fmt(e.end, { hour: "numeric", minute: "2-digit" }) : "");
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
  const PL = [...W.places]; // hunt stops use Apple Maps buttons inside the hunt; // hunt spots only exist once the hunt is revealed
  const cats = [...new Set(PL.map(p => p.cat))];
  app.innerHTML = `<h2>Map 🗺️</h2>
  <div class="chips" id="mchips"><button class="chip" data-c="all">All</button>${cats.map(k => `<button class="chip" data-c="${k}">${CATS[k][0]} ${CATS[k][1]}</button>`).join("")}</div>
  <div id="map"></div>
  <p class="muted" id="mnote"></p>
  <div id="plist"></div>
  ${W.info.length ? `<div class="card"><h3>Good to know</h3>${W.info.map(i => `<p>• ${esc(i)}</p>`).join("")}</div>` : ""}
  ${PL.some(p => p.cat === "stay") ? "" : `<div class="card"><b>🛏️ Where everyone is staying</b><p class="muted">Lodging pins will appear here soon.</p></div>`}`;
  const draw = () => {
    $("#mchips").querySelectorAll(".chip").forEach(c => c.classList.toggle("on", c.dataset.c === mapCat));
    const shown = PL.filter(p => mapCat === "all" || p.cat === mapCat);
    $("#plist").innerHTML = shown.map(p => `<div class="card ev"><div class="ico" style="background:${CATS[p.cat][2]}22">${CATS[p.cat][0]}</div><div style="flex:1">
      <h3>${esc(p.name)}</h3><p>${esc(p.note || "")}</p><div class="row">${mapLinks(p)}</div></div></div>`).join("");
    if (!mapObj) return;
    mapObj.eachLayer(l => { if (l instanceof L.Marker) mapObj.removeLayer(l); });
    const pinned = shown.filter(p => p.lat != null && p.lng != null); // places without coordinates show in the list only
    pinned.forEach(p => {
      const ic = L.divIcon({ className: "pin", html: `<span style="background:${CATS[p.cat][2]}">${CATS[p.cat][0]}</span>`, iconSize: [36, 36], iconAnchor: [18, 18] });
      L.marker([p.lat, p.lng], { icon: ic }).addTo(mapObj).bindPopup(`<b>${esc(p.name)}</b><br>${esc(p.note || "")}`);
    });
    if (pinned.length > 1) mapObj.fitBounds(pinned.map(p => [p.lat, p.lng]), { padding: [30, 30], maxZoom: 15 });
    else if (pinned.length) mapObj.setView([pinned[0].lat, pinned[0].lng], 15);
  };
  $("#mchips").onclick = e => { const b = e.target.closest("button"); if (b) { mapCat = b.dataset.c; draw(); } };
  if (window.L) {
    mapObj = L.map("map", { zoomControl: true, attributionControl: true }).setView(W.mapCenter, 13);
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: "© OpenStreetMap" }).addTo(mapObj);
    $("#mnote").textContent = PL.some(p => p.approx) ? "Pin positions are approximate — tap Apple Maps or Google Maps below for turn-by-turn directions." : "";
  } else { $("#map").innerHTML = `<div class="ph" style="padding:30px;text-align:center">Map couldn't load. Use the Apple Maps / Google Maps buttons below.</div>`; }
  draw();
}

/* ---------- PHOTO BOOTH LOCK (opens on the wedding day) ---------- */
const boothOpen = () => !W.boothOpensAt || S.boothUnlocked || Date.now() >= new Date(W.boothOpensAt);
const huntOpen = () => !!HUNT;
function lockScreen(title, emoji, headline, msg, opensAt, onHost) {
  app.innerHTML = `<h2>${title}</h2><div class="card" style="text-align:center;padding:34px 20px">
    <div style="font-size:3.4rem" id="lk">${emoji}</div><h3 style="margin:10px 0 6px">${headline}</h3>
    <p class="muted">${msg}</p><div class="count" id="bc" style="color:var(--ink)"></div></div>`;
  let taps = 0; $("#lk").onclick = () => { if (++taps >= 5) { taps = 0; onHost(); } }; // 5 taps = host test mode
  const tick = () => { const c = $("#bc"); if (!c) return; const d = Math.max(0, new Date(opensAt) - Date.now()) / 1000;
    c.innerHTML = [["Days", d / 86400], ["Hours", d % 86400 / 3600], ["Min", d % 3600 / 60]].map(([l, v]) => `<div style="background:#22b57322"><b>${Math.floor(v)}</b><small>${l}</small></div>`).join(""); };
  tick();
}
const boothLocked = () => lockScreen("Photo Booth 📸", "🔒", "Opens on the wedding day!",
  `The photo booth unlocks ${fmt(W.boothOpensAt, { weekday: "long", month: "long", day: "numeric" })}, Key West time. Dress up and get ready to strike a pose.`, W.boothOpensAt, () => { S.boothUnlocked = true; save(); toast("Host preview unlocked"); go("booth"); });
let huntPoll;
const huntLocked = () => {
  lockScreen("Scavenger Hunt 🧭", "🙈", "No peeking!",
    `Your scavenger hunt assignments are a secret until ${fmt(W.huntOpensAt, { weekday: "long", month: "long", day: "numeric" })} at ${fmt(W.huntOpensAt, { hour: "numeric", minute: "2-digit" })} (Key West time). They aren't even in the app yet — see you then!`, W.huntOpensAt,
    () => { const c = $(".card"); c.insertAdjacentHTML("beforeend", `<div class="form" style="margin-top:14px"><input type="text" id="hk" placeholder="Host key (testing only)" autocapitalize="none"><button class="btn" id="hkb">Unlock</button></div>`);
      $("#hkb").onclick = async () => { if (await openHunt($("#hk").value)) go("hunt"); else toast("That key didn't work"); }; });
  const check = async () => { if (current !== "hunt") return clearInterval(huntPoll); if (await loadHunt()) { clearInterval(huntPoll); go("hunt"); } };
  clearInterval(huntPoll); check(); huntPoll = setInterval(check, 30000);
};

/* ---------- PHOTO BOOTH ---------- */
const cam = { stream: null, facing: "user", stickers: [], sel: -1, filter: "wedding", tab: "props", grp: "hats", mode: "say", theme: 0, file: false, set: 0, fromCam: false };
function booth() {
  app.innerHTML = `<h2>Photo Booth 📸</h2>
  <p class="muted boothnote">📬 Your photos stay on your phone, so we can't see them. After you take one, tap <b>Send to Toni &amp; Matthew</b> to share your favorites with us.</p>
  <div class="stage" id="stage">
    <video id="vid" playsinline muted autoplay></video>
    <div class="ph" id="ph"><div><p style="font-size:1.15rem;margin:0">Tap below to <b>start camera</b></p><div class="phar" aria-hidden="true">⬇️</div></div></div>
    <img class="fil" id="fil" alt="" hidden>
  </div>
  <div class="chips fchips" id="frames"></div>
  <div id="livebar">
    <div class="row" style="margin:12px 0;justify-content:center">
      <button class="btn" id="start">Start Camera</button>
      <button class="btn ghost" id="flip">🔄 Flip</button>
      <label class="btn ghost">🖼️ Use a photo<input type="file" accept="image/*" id="pick" hidden></label>
    </div>
    <button class="shutter" id="snap" aria-label="Take photo"></button>
    <p class="muted" style="text-align:center">Take the photo first, then add your props!</p>
  </div>
  <div id="editbar" hidden>
    <p style="text-align:center;margin:10px 0 0"><b>Now add props!</b> <span class="muted">Tap to add, drag to move.</span></p>
    <div class="row selbar" id="selbar"></div>
    <div class="row" style="margin:10px 0;justify-content:center"><button class="btn" id="save">💾 Save photo</button><button class="btn ghost" id="retake">↩ Retake</button></div>
    <div class="chips tabs" id="btabs"></div><div id="pane"></div>
  </div>
  <h3 style="margin-top:20px">My Photos</h3><div class="gal" id="gal"></div>`;
  renderFrames(); renderStickers(); renderGallery();
  $("#start").onclick = startCam; $("#flip").onclick = () => { cam.facing = cam.facing === "user" ? "environment" : "user"; startCam(); };
  $("#snap").onclick = capture; $("#save").onclick = snap; $("#retake").onclick = retake;
  $("#pick").onchange = e => { const f = e.target.files[0]; e.target.value = ""; if (!f) return; const img = new Image();
    if (cam.filter === "argyle") { img.onload = async () => { // a picked photo counts as one person's photo: cover-crop it to 3:4 and use the same two-step flow
      const c = document.createElement("canvas"); c.width = 1080; c.height = 1440; const x = c.getContext("2d"), sw = img.naturalWidth, sh = img.naturalHeight, ta = 0.75; let cx = 0, cy = 0, cw = sw, ch = sh;
      if (sw / sh > ta) { cw = sh * ta; cx = (sw - cw) / 2; } else { ch = sw / ta; cy = (sh - ch) / 2; } x.drawImage(img, cx, cy, cw, ch, 0, 0, 1080, 1440);
      const out = await argyleStep(c); if (!out) return toast("Person 1 saved! Now pick or take person 2's photo. Close-ups with the face in the middle work best.");
      const r = new Image(); r.onload = () => { cam.file = r; cam.fromCam = false; camOff(); $("#ph").hidden = true; $("#vid").hidden = true; drawFileBg(); setMode(); renderStickers(); }; r.src = out.toDataURL("image/jpeg", 0.95); };
      img.src = URL.createObjectURL(f); return; }
    img.onload = () => { cam.file = img; cam.fromCam = false; camOff(); $("#ph").hidden = true; $("#vid").hidden = true; drawFileBg(); setMode(); }; img.src = URL.createObjectURL(f); };
  renderPane();
  $("#editbar").addEventListener("click", e => { if (e.target.closest("#pane,#btabs")) paneClick(e); });
  setupDrag(); setMode();
  if (cam.file) { $("#ph").hidden = true; $("#vid").hidden = true; drawFileBg(); } else if (cam.stream) startCam();
}
const TABS = [["props", "🎩 Props"], ["talk", "💬 Speech bubbles"], ["banners", "🏷️ Banners"]];
function renderPane() {
  $("#btabs").innerHTML = TABS.map(([k, l]) => `<button class="chip ${cam.tab === k ? "on" : ""}" data-t="${k}">${l}</button>`).join("");
  const pane = $("#pane"), themes = W.propSets.filter(p => p.bubbles);
  if (cam.tab === "props") {
    const g = PROPGROUPS.find(x => x.id === cam.grp) || PROPGROUPS[0];
    pane.innerHTML = `<div class="chips grp">${PROPGROUPS.map(x => `<button class="chip ${x.id === g.id ? "on" : ""}" data-g="${x.id}">${x.icon} ${x.name}</button>`).join("")}</div>
      <div class="shelf art">${g.items.map(i => `<button data-art="${i.art}"><img src="${artUrl(i.art)}" alt=""><span>${esc(i.label)}</span></button>`).join("")}</div>`;
  } else if (cam.tab === "talk") {
    const th = themes[cam.theme] || themes[0], say = cam.mode === "say";
    pane.innerHTML = `<div class="modes"><button class="${say ? "on" : ""}" data-m="say"><span class="mb say">Hello!</span><small>Say it · pointed tail</small></button><button class="${say ? "" : "on"}" data-m="think"><span class="mb think">Hmm…</span><small>Think it · bubbles</small></button></div>
      <div class="chips grp">${themes.map((x, i) => `<button class="chip ${x === th ? "on" : ""}" data-th="${i}">${esc(x.name)}</button>`).join("")}</div>
      <div class="blist">${th.bubbles.map((q, i) => `<button data-qi="${i}">${esc(q.t || q)}</button>`).join("")}<button data-own="1" class="own">✏️ Write your own…</button></div>`;
  } else {
    const all = [...new Set(W.propSets.flatMap(p => p.banners || []))];
    pane.innerHTML = `<p class="muted" style="margin:6px 0">Tap a banner to add it to your photo.</p><div class="blist">${all.map(b => `<button data-b="${esc(b)}" class="ban">${esc(b)}</button>`).join("")}</div>`;
  }
}
function paneClick(e) {
  const b = e.target.closest("button"); if (!b) return; const d = b.dataset;
  if (d.t) cam.tab = d.t; else if (d.g) cam.grp = d.g; else if (d.m) cam.mode = d.m; else if (d.th) cam.theme = +d.th;
  else if (d.art) { const it = PROPGROUPS.flatMap(g => g.items).find(i => i.art === d.art); addSticker({ art: d.art, size: it.size, y: it.y + (Math.random() - .5) * .06 }); return; }
  else if (d.qi) { const th = W.propSets.filter(p => p.bubbles)[cam.theme], q = th.bubbles[+d.qi]; addSticker({ t: q.t || q, size: q.size || 0.05, bubble: true, think: cam.mode === "think", fill: q.fill }); return; }
  else if (d.own) { const t = (prompt("Type what to say:") || "").trim().slice(0, 60); if (t) addSticker({ t, size: 0.05, bubble: true, think: cam.mode === "think" }); return; }
  else if (d.b) { addSticker({ t: d.b, size: Math.min(0.07, 1.5 / d.b.length), banner: true }); return; }
  renderPane();
}
// Two steps: 1) take (or pick) the photo, 2) add props, then save.
function setMode() { const edit = !!cam.file; $("#livebar").hidden = edit; $("#editbar").hidden = !edit; }
async function capture() {
  const v = $("#vid"); if (!(cam.stream && v.videoWidth)) return toast("Start the camera first!");
  const W_ = 1080, H_ = 1440; let c = document.createElement("canvas"); c.width = W_; c.height = H_; const x = c.getContext("2d"), sw = v.videoWidth, sh = v.videoHeight;
  const sa = sw / sh, ta = W_ / H_; let cx = 0, cy = 0, cw = sw, ch = sh; if (sa > ta) { cw = sh * ta; cx = (sw - cw) / 2; } else { ch = sw / ta; cy = (sh - ch) / 2; }
  x.save(); if (cam.facing === "user") { x.translate(W_, 0); x.scale(-1, 1); } x.drawImage(v, cx, cy, cw, ch, 0, 0, W_, H_); x.restore();
  const fl = document.createElement("div"); fl.className = "flash go"; document.body.appendChild(fl); setTimeout(() => fl.remove(), 400);
  if (cam.filter === "argyle") { c = await argyleStep(c); if (!c) return; } // two-person portrait: one photo per person
  const img = new Image(); img.onload = () => { cam.file = img; cam.fromCam = true; camOff(); $("#vid").hidden = true; $("#ph").hidden = true; $("#start").textContent = "Start Camera"; drawFileBg(); setMode(); renderStickers(); }; img.src = c.toDataURL("image/jpeg", 0.95);
}
function retake() {
  cam.pA = null; renderFrames();
  cam.stickers = []; cam.sel = -1; const back = cam.fromCam; cam.file = false; const fb = $("#filebg"); if (fb) fb.remove(); renderStickers(); setMode();
  $("#vid").hidden = false; $("#ph").hidden = false; if (back) startCam();
}
function drawFileBg() { // show picked photo as background in stage
  let bg = $("#filebg"); if (!bg) { bg = document.createElement("img"); bg.id = "filebg"; bg.style.cssText = "position:absolute;inset:0;width:100%;height:100%;object-fit:cover"; $("#stage").prepend(bg); }
  bg.src = cam.file.src;
}
async function startCam() {
  stopCam(); cam.file = false; const fb = $("#filebg"); if (fb) fb.remove(); $("#vid").hidden = false;
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return toast("Camera not available — use “Use a photo”");
  try {
    const get = vc => navigator.mediaDevices.getUserMedia({ video: Object.assign({ facingMode: cam.facing }, vc), audio: false });
    const v = $("#vid"), want = 3 / 4, ar = () => v.videoWidth / (v.videoHeight || 1);
    // Ask for the full 4:3 sensor view (not a cropped 16:9 one) so it isn't zoomed in.
    cam.stream = await get({ width: { ideal: 1440 }, height: { ideal: 1920 }, aspectRatio: { ideal: want } });
    v.srcObject = cam.stream; await v.play().catch(() => {});
    const e1 = Math.abs(ar() - want);
    if (e1 > 0.06) { // some phones want the numbers in sensor (landscape) order; keep whichever is closer to 3:4
      try { const old = cam.stream, s2 = await get({ width: { ideal: 1920 }, height: { ideal: 1440 } }); v.srcObject = s2; await v.play().catch(() => {});
        if (Math.abs(ar() - want) < e1) { cam.stream = s2; old.getTracks().forEach(t => t.stop()); } else { v.srcObject = old; s2.getTracks().forEach(t => t.stop()); await v.play().catch(() => {}); } } catch (e) {}
    }
    try { const tr = cam.stream.getVideoTracks()[0], cap = tr.getCapabilities ? tr.getCapabilities() : {}; if (cap.zoom && cap.zoom.min != null) await tr.applyConstraints({ advanced: [{ zoom: cap.zoom.min }] }); } catch (e) {}
    v.classList.toggle("mirror", cam.facing === "user");
    $("#ph").hidden = true; $("#start").textContent = "Camera On";
  } catch (e) { toast("Camera blocked — allow it in Settings, or use “Use a photo”"); }
}
function renderFrames() {
  $("#frames").innerHTML = FILTERS.map(f => `<button class="chip ${cam.filter === f.id ? "on" : ""}" data-f="${f.id}">${f.icon} ${f.name}</button>`).join("");
  $("#frames").onclick = e => { const b = e.target.closest("button"); if (!b) return; if (b.dataset.f !== "argyle") cam.pA = null; cam.filter = b.dataset.f; renderFrames(); const hf = FILTERS.find(f => f.id === cam.filter); if (hf && hf.hint) toast(hf.hint); };
  const fl = $("#fil"); fl.hidden = cam.filter === "none"; if (cam.filter !== "none") fl.src = cam.filter === "argyle" && !cam.file ? argyleGuide(cam.pA ? 2 : 1) : filterUrl(cam.filter);
}
// Argyle portrait: the guide oval shows where to put your face; each person's photo is placed into one opening.
const AG = { gx: 540, gy: 600, grx: 190, gry: 262, holes: [[429, 390, 158, 220], [677, 744, 158, 204]] };
const argyleGuide = n => "data:image/svg+xml;charset=utf-8," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1440"><path fill-rule="evenodd" fill="#000" fill-opacity=".5" d="M0 0H1080V1440H0Z M${AG.gx - AG.grx} ${AG.gy} a${AG.grx} ${AG.gry} 0 1 0 ${AG.grx * 2} 0 a${AG.grx} ${AG.gry} 0 1 0 ${-AG.grx * 2} 0Z"/><ellipse cx="${AG.gx}" cy="${AG.gy}" rx="${AG.grx}" ry="${AG.gry}" fill="none" stroke="#fff" stroke-width="7" stroke-dasharray="22 14"/><rect x="90" y="1180" width="900" height="130" rx="40" fill="#14313a" fill-opacity=".8"/><text x="540" y="1262" font-family="Arial,sans-serif" font-weight="800" font-size="56" text-anchor="middle" fill="#fff">Person ${n}: fill the oval</text></svg>`);
async function argyleStep(c) { // 1st call keeps person 1's photo; 2nd call returns both faces placed in the portrait
  if (!cam.pA) { cam.pA = c; renderFrames(); toast("Person 1 saved! Now person 2: fill the oval and tap the shutter, or pick a photo."); return null; }
  const out = await argyleCompose(cam.pA, c); cam.pA = null; cam.filter = "none"; renderFrames(); return out;
}
async function argyleCompose(a, b) {
  const out = document.createElement("canvas"); out.width = 1080; out.height = 1440; const x = out.getContext("2d"), s = Math.max(AG.holes[0][2] / AG.grx, AG.holes[1][3] / AG.gry);
  x.fillStyle = "#000"; x.fillRect(0, 0, 1080, 1440);
  [a, b].forEach((p, i) => { const [hx, hy, rx, ry] = AG.holes[i]; x.save(); x.beginPath(); x.ellipse(hx, hy, rx + 10, ry + 10, 0, 0, 7); x.clip(); x.drawImage(p, hx - AG.gx * s, hy - AG.gy * s, 1080 * s, 1440 * s); x.restore(); });
  try { x.drawImage(await filterImg("argyle"), 0, 0, 1080, 1440); } catch (e) {}
  return out;
}
const wrap = t => { const out = []; let line = ""; t.split(" ").forEach(w => { if (line && (line + " " + w).length > 17) { out.push(line); line = w; } else line = line ? line + " " + w : w; }); out.push(line); return out; };
const artCache = {};
const artImg = id => artCache[id] || (artCache[id] = new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = artUrl(id); }));
function addSticker(s) { s = Object.assign({ x: 0.5 + (Math.random() - .5) * .25, y: 0.45 + (Math.random() - .5) * .3, rot: 0 }, s); cam.stickers.push(s); cam.sel = cam.stickers.length - 1; renderStickers(); }
function renderStickers() {
  const st = $("#stage"); st.querySelectorAll(".stk").forEach(n => n.remove());
  const w = st.clientWidth || 300;
  cam.stickers.forEach((s, i) => {
    const n = document.createElement("div"); n.className = "stk" + (s.bubble ? " bubble" : "") + (s.think ? " think" : "") + (i === cam.sel ? " sel" : ""); n.dataset.i = i; if (s.art) n.innerHTML = `<img src="${artUrl(s.art)}" style="width:${s.size * w}px;display:block;pointer-events:none" draggable="false">`; else n.textContent = s.bubble ? wrap(s.t).join("\n") : s.t;
    n.style.cssText = `left:${s.x * 100}%;top:${s.y * 100}%;font-size:${s.size * w}px;transform:translate(-50%,-50%) rotate(${s.rot}deg)` + (s.bubble && s.fill ? ";background:" + s.fill : "") + (s.banner ? ";background:#ff5fa2;color:#fff;padding:.25em .7em;border-radius:.4em;font-family:'Snell Roundhand','Brush Script MT',cursive" : "");
    if (i === cam.sel) { const xb = document.createElement("span"); xb.className = "x"; xb.textContent = "✕"; xb.setAttribute("aria-label", "Remove"); n.appendChild(xb); }
    st.appendChild(n);
  });
  const bar = $("#selbar");
  const sel = cam.stickers[cam.sel], n = cam.stickers.length;
  bar.innerHTML = (sel ? `<button class="btn sm ghost" data-a="big">＋ Bigger</button><button class="btn sm ghost" data-a="small">－ Smaller</button><button class="btn sm ghost" data-a="rot">⟳ Rotate</button>${sel.bubble ? `<button class="btn sm ghost" data-a="think">${sel.think ? "💬 Say it" : "💭 Think it"}</button>` : ""}<button class="btn sm coral" data-a="del">🗑 Remove</button>` : n ? `<span class="muted">Tap a prop to resize or remove it</span>` : "")
    + (n ? `<button class="btn sm ghost" data-a="undo">↩ Undo</button><button class="btn sm ghost" data-a="clear">Clear all</button>` : "");
  bar.onclick = e => { const a = e.target.closest("button")?.dataset.a; const s = cam.stickers[cam.sel]; if (!a) return;
    if (a === "undo") { cam.stickers.pop(); cam.sel = -1; }
    else if (a === "clear") { cam.stickers = []; cam.sel = -1; }
    else if (!s) return;
    else { if (a === "big") s.size *= 1.15; if (a === "small") s.size /= 1.15; if (a === "rot") s.rot += 15; if (a === "think") s.think = !s.think;
      if (a === "del") { cam.stickers.splice(cam.sel, 1); cam.sel = -1; } }
    renderStickers(); };
}
function setupDrag() {
  const st = $("#stage"); let drag = null;
  st.onpointerdown = e => { if (e.target.closest(".x")) { cam.stickers.splice(cam.sel, 1); cam.sel = -1; renderStickers(); return; } const n = e.target.closest(".stk"); if (!n) { cam.sel = -1; renderStickers(); return; }
    cam.sel = +n.dataset.i; drag = { i: cam.sel }; st.setPointerCapture(e.pointerId); renderStickers(); };
  st.onpointermove = e => { if (!drag) return; const r = st.getBoundingClientRect(); const s = cam.stickers[drag.i];
    s.x = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)); s.y = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height));
    const n = st.querySelector(`.stk[data-i="${drag.i}"]`); if (n) { n.style.left = s.x * 100 + "%"; n.style.top = s.y * 100 + "%"; } };
  st.onpointerup = st.onpointercancel = () => { drag = null; };
}
async function snap() {
  let src, sw, sh;
  if (cam.file) { src = cam.file; sw = src.naturalWidth; sh = src.naturalHeight; } else return toast("Take a photo first!");
  const W_ = 1080, H_ = 1440, c = document.createElement("canvas"); c.width = W_; c.height = H_; const x = c.getContext("2d");
  x.fillStyle = "#000"; x.fillRect(0, 0, W_, H_);
  // cover-crop to 3:4
  const sa = sw / sh, ta = W_ / H_; let cx = 0, cy = 0, cw = sw, ch = sh;
  if (sa > ta) { cw = sh * ta; cx = (sw - cw) / 2; } else { ch = sw / ta; cy = (sh - ch) / 2; }
  x.save(); if (!cam.file && cam.facing === "user") { x.translate(W_, 0); x.scale(-1, 1); }
  x.drawImage(src, cx, cy, cw, ch, 0, 0, W_, H_); x.restore();
  // filter overlay
  if (cam.filter !== "none") { try { x.drawImage(await filterImg(cam.filter), 0, 0, W_, H_); } catch (e) {} }
  // stickers (positions are relative to the stage, which is 3:4 too)
  for (const s of cam.stickers) {
    const px = s.size * W_; x.save(); x.translate(s.x * W_, s.y * H_); x.rotate(s.rot * Math.PI / 180); x.textAlign = "center"; x.textBaseline = "middle";
    if (s.art) { const im = await artImg(s.art), pw = s.size * W_, ph = pw * artAspect(s.art); x.shadowColor = "#0004"; x.shadowBlur = 10; x.drawImage(im, -pw / 2, -ph / 2, pw, ph); }
    else if (s.bubble) { const ls = wrap(s.t), lh = px * 1.15; x.font = `800 ${px}px -apple-system,"Helvetica Neue",Arial,sans-serif`;
      const tw = Math.max(...ls.map(l => x.measureText(l).width)), pw = px * .7, ph = px * .5, bw = tw + pw * 2, bh = ls.length * lh + ph * 2;
      x.fillStyle = s.fill || "#fff"; x.strokeStyle = "#14313a"; x.lineWidth = px * .1; x.lineJoin = "round";
      x.beginPath(); x.roundRect(-bw / 2, -bh / 2, bw, bh, s.think ? px * 1.1 : px * .8); x.fill(); x.stroke();
      if (s.think) { const cx = -bw / 2 + bw * .24; [[bh / 2 + px * .3, px * .22], [bh / 2 + px * .72, px * .13]].forEach(([cy, r]) => { x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); x.stroke(); }); }
      else { const tx = -bw / 2 + bw * .2, ty = bh / 2; x.beginPath(); x.moveTo(tx, ty - 2); x.lineTo(tx + px * .75, ty - 2); x.lineTo(tx - px * .15, ty + px * .95); x.closePath(); x.fill();
      x.beginPath(); x.moveTo(tx, ty); x.lineTo(tx - px * .15, ty + px * .95); x.lineTo(tx + px * .75, ty); x.stroke(); }
      x.fillStyle = "#14313a"; ls.forEach((l, k) => x.fillText(l, 0, -bh / 2 + ph + lh * (k + .5))); }
    else if (s.banner) { x.font = `800 ${px}px "Snell Roundhand","Brush Script MT",cursive`; const tw = x.measureText(s.t).width, pw = px * .7, ph = px * .5;
      x.fillStyle = "#ff5fa2"; x.beginPath(); x.roundRect(-tw / 2 - pw, -px / 2 - ph / 2, tw + pw * 2, px + ph, px * .3); x.fill(); x.fillStyle = "#fff"; x.fillText(s.t, 0, 0); }
    else { x.font = `${px}px sans-serif`; x.shadowColor = "#0006"; x.shadowBlur = 8; x.fillText(s.t, 0, 0); }
    x.restore();
  }
  const fl = document.createElement("div"); fl.className = "flash go"; document.body.appendChild(fl); setTimeout(() => fl.remove(), 400);
  c.toBlob(async blob => { await addPhoto(blob, "booth"); renderGallery(); showPhoto(blob); retake(); }, "image/jpeg", 0.92);
}
function showPhoto(blob) {
  const m = document.createElement("div"); m.className = "modal"; const u = URL.createObjectURL(blob);
  m.innerHTML = `<img src="${u}"><div class="row"><button class="btn" id="sv">💾 Save to Phone</button><button class="btn sun" id="snd">💌 Send to Toni &amp; Matthew</button><button class="btn ghost" id="cl" style="background:#fff">Close</button></div><p class="muted" style="color:#fff">Save: tap “Save Image” to add it to Photos. Send: pick Messages or Mail, then choose Toni or Matthew.</p>`;
  document.body.appendChild(m); $("#sv", m).onclick = () => savePhoto(blob); $("#snd", m).onclick = () => sendPhoto(blob); $("#cl", m).onclick = () => { m.remove(); URL.revokeObjectURL(u); };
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
  const tabs = [["quiz", "Quizzes"], ["chal", "Challenges"], ["pred", "Predict"]].concat(isRemote() ? [] : [["badge", "Badges"]], [["lvl", "Levels"]]);
  if (!tabs.some(t => t[0] === playTab)) playTab = "quiz";
  app.innerHTML = `<h2>Play 🎯</h2>
  <div class="score"><div><small>${isRemote() ? "YOUR POINTS" : "PARTY POINTS"}</small><br><b>${partyPts()}</b> pts</div><div style="font-size:2rem">🏆</div></div>
  <div class="seg">${tabs.map(t => `<button data-t="${t[0]}" class="${playTab === t[0] ? "on" : ""}">${t[1]}</button>`).join("")}</div><div id="pb"></div>`;
  app.querySelectorAll(".seg button").forEach(b => b.onclick = () => { playTab = b.dataset.t; play(); });
  ({ quiz: quizList, chal: challenges, pred: predictions, lvl: levelsView, badge: badges })[playTab]();
}
function predictions() {
  const lock = predLocked(), P = PRED(), got = predPts();
  $("#pb").innerHTML = `<div class="card" style="background:#fff4c8"><b>Make your predictions 🔮</b><p class="muted" style="margin:6px 0 0">${lock ? "Predictions are locked in now that the ceremony has started. Points are added once the answers are known." : "Guess what will happen at the wedding. You can change your answers until the ceremony starts, then they lock. Each right answer is worth points!"}${got ? ` You've earned <b>${got}</b> from predictions so far.` : ""}</p></div>` +
    P.map(x => { const mine = S.pred[x.id], known = x.answer != null;
      return `<div class="card pred"><b>${esc(x.q)}</b> <small class="muted">+${x.points}</small>${x.options.map((o, k) => `<button class="opt ${mine === k ? "pick" : ""} ${known && k === x.answer ? "ok" : ""} ${known && mine === k && k !== x.answer ? "bad" : ""}" data-p="${x.id}" data-k="${k}" ${lock ? "disabled" : ""}>${esc(o)}${known && mine === k ? (k === x.answer ? " ✅" : " ❌") : ""}</button>`).join("")}
      ${known ? `<div class="muted" style="margin-top:6px">${mine === x.answer ? `🎉 You got it! +${x.points}` : `Answer: <b>${esc(x.options[x.answer])}</b>`}</div>` : lock && mine == null ? `<div class="muted" style="margin-top:6px">No pick this time.</div>` : ""}</div>`; }).join("");
  app.querySelectorAll("[data-p]").forEach(b => b.onclick = () => { if (predLocked()) return; S.pred[b.dataset.p] = +b.dataset.k; save(); toast("Saved! You can change it until the ceremony."); predictions(); });
}
function quizList() {
  $("#pb").innerHTML = W.quizzes.filter(q => q.questions.length).map(q => { const g = quizGot(q).length, n = q.questions.length;
    return `<button class="tile" style="margin-bottom:12px" data-q="${q.id}"><span class="e">${q.icon}</span><b>${esc(q.title)}</b>
    <small>${g ? `${g}/${n} right so far${quizPerfect(q) ? " · perfect! 🎉" : " · tap to keep going"}` : `${n} questions · ${q.points} pts each${q.bonus ? ` · +${q.bonus} for a perfect score` : ""}`}</small></button>`; }).join("");
  app.querySelectorAll("[data-q]").forEach(b => b.onclick = () => runQuiz(W.quizzes.find(q => q.id === b.dataset.q)));
}
function runQuiz(q) {
  let i = 0; const n = q.questions.length; let right = 0; const before = quizPts(q);
  const pill = () => `<div class="qtop"><span>${esc(q.title)} · ${i + 1}/${n}</span><span class="qpts">🏆 ${partyPts()} ${isRemote() ? "points" : "Party Points"}</span></div><div class="bar"><i style="width:${i / n * 100}%"></i></div>`;
  const step = () => {
    if (i >= n) {
      const gained = quizPts(q) - before;
      $("#pb").innerHTML = `<div class="card" style="text-align:center"><div style="font-size:3rem">${right === n ? "🎉" : "👏"}</div><h2>${right} / ${n}</h2>
      <p>${gained > 0 ? `+${gained} ${isRemote() ? "points" : "Party Points"} this round!` : "No new points this time. Each question only scores once."}</p><button class="btn block" id="bk">Back</button></div>`; $("#bk").onclick = () => go("play"); return; }
    const it = q.questions[i];
    $("#pb").innerHTML = pill() + `<h3 style="margin:10px 0">${esc(it.q)}</h3>` + it.options.map((o, k) => `<button class="opt" data-k="${k}">${esc(o)}</button>`).join("") + `<div id="fb"></div>`;
    app.querySelectorAll(".opt").forEach(b => b.onclick = () => {
      const k = +b.dataset.k, ok = k === it.a; app.querySelectorAll(".opt").forEach(o => { o.disabled = true; if (+o.dataset.k === it.a) o.classList.add("ok"); });
      let msg;
      if (ok) { right++; const got = quizGot(q), p0 = quizPts(q);
        if (!got.includes(i)) { S.quiz[q.id] = { score: got.length + 1, got: [...got, i] }; save(); const d = quizPts(q) - p0; msg = `<div class="fb good">✅ Correct! +${d} ${isRemote() ? "points" : "Party Points"}${d > q.points ? " (perfect-score bonus included! 🎉)" : ""}</div>`; }
        else msg = `<div class="fb good">✅ Correct! (You already got this one, so no new points.)</div>`; }
      else { b.classList.add("bad"); msg = `<div class="fb badm">❌ Not quite. The answer is <b>${esc(it.options[it.a])}</b>.</div>`; }
      { const qp = $(".qpts"); if (qp) qp.textContent = `🏆 ${partyPts()} ${isRemote() ? "points" : "Party Points"}`; } const sb = app.querySelector(".score b"); if (sb) sb.textContent = partyPts();
      $("#fb").innerHTML = msg + `<button class="btn block" id="nx" style="margin-top:10px">${i + 1 >= n ? "See results" : "Next question ➜"}</button>`; $("#nx").onclick = () => { i++; step(); }; });
  };
  step();
}
let chFilter = "all", openCats = new Set(), openCh = null;
const EV = { "Photo": "📷 Photo", "Photos": "📷 Photos", "Video": "🎥 Video", "Photo or video": "📷/🎥 Photo or video", "Tracked by the app": "🤖 Tracked by the app" };
function challenges() {
  const all = CH(), done = all.filter(chDone).length;
  const seg = (k, t) => `<button data-f="${k}" class="${chFilter === k ? "on" : ""}">${t}</button>`;
  $("#pb").innerHTML = `<p class="muted"><b>${done} of ${all.length}</b> challenges done. ${isRemote() ? "Tap one, then confirm you did it. Want us to see it? Add your photos to the Wedding Album." : "Tap one, then confirm you have the photo or video. Evidence stays on your phone."}</p>
    <div class="seg fseg">${seg("all", "All")}${seg("todo", "To do")}${seg("done", "Done")}</div>` +
    CHCATS().map(cat => { const list = all.filter(c => c.cat === cat.id), d = list.filter(chDone).length;
      const shown = list.filter(c => chFilter === "all" || (chFilter === "done") === chDone(c)); if (!shown.length) return "";
      return `<details class="cat" data-cat="${cat.id}" ${openCats.has(cat.id) || chFilter !== "all" ? "open" : ""}><summary><span>${cat.icon} ${esc(cat.name)}</span><span class="cnt">${d}/${list.length}</span></summary>` +
      shown.map(c => { const dd = chDone(c), op = openCh === c.id && !dd && !c.auto;
        return `<div class="card ck ${dd ? "done" : ""}" data-c="${c.id}"><div class="box">${dd ? "✓" : ""}</div>
          <div style="flex:1;min-width:0"><b>${esc(c.title)}</b><div class="muted ev">${EV[c.ev] || esc(c.ev)}${c.auto ? (c.auto.startsWith("booth") ? ` · ${Math.min(BOOTH_N, +c.auto.slice(5))} of ${+c.auto.slice(5)} so far` : " · tracked by the app") : ""}</div>
          ${op ? `<button class="btn sm" data-ok="${c.id}" style="margin-top:8px">${c.yes || `✅ Yes, I have the ${c.ev === "Video" ? "video" : c.ev === "Photo or video" ? "photo or video" : "photo"}!`}</button>` : ""}</div><div class="pts">+${c.points}</div></div>`; }).join("") + `</details>`; }).join("");
  app.querySelectorAll(".fseg button").forEach(b => b.onclick = () => { chFilter = b.dataset.f; challenges(); });
  app.querySelectorAll("details.cat").forEach(d => d.addEventListener("toggle", () => { d.open ? openCats.add(d.dataset.cat) : openCats.delete(d.dataset.cat); }));
  app.querySelectorAll("[data-ok]").forEach(b => b.onclick = e => { e.stopPropagation(); S.chal[b.dataset.ok] = true; openCh = null; save(); toast("Nice! 🎉"); play(); });
  app.querySelectorAll(".ck").forEach(d => d.onclick = () => { const c = CHM[d.dataset.c]; if (!c || c.auto) return;
    if (chDone(c)) { S.chal[c.id] = false; save(); toast("Unchecked"); play(); } else { openCh = openCh === c.id ? null : c.id; challenges(); } });
}

function badges() {
  const got = earnedBadges(), open = huntOpen();
  $("#pb").innerHTML = `<p class="muted"><b>${got.length} of ${BADGES.length}</b> badges earned</p><div class="grid">` + BADGES.map(b => {
    const ok = got.includes(b), secret = b.hunt && !open && !ok, pr = !ok && !secret && b.prog ? b.prog() : null;
    return `<div class="card badge ${ok ? "got" : ""}" style="text-align:center;${ok ? "" : "opacity:.55;filter:grayscale(1)"}"><div style="font-size:2.2rem">${secret ? "❓" : b.icon}</div><b>${secret ? "Secret badge" : esc(b.name)}</b>
      <div class="muted">${secret ? "Unlocks during Saturday's scavenger hunt." : esc(b.desc)}</div>${pr ? `<div class="bar"><i style="width:${pr[0] / pr[1] * 100}%"></i></div><small>${pr[0]} of ${pr[1]}</small>` : ""}</div>`; }).join("") + `</div>`;
}

/* ---------- image helpers ---------- */
function thumb(blob, max, q) { // -> {url (JPEG data URL), w, h}
  return new Promise((res, rej) => { const u = URL.createObjectURL(blob), im = new Image();
    im.onload = () => { const k = Math.min(1, max / Math.max(im.naturalWidth, im.naturalHeight)), w = Math.max(1, Math.round(im.naturalWidth * k)), h = Math.max(1, Math.round(im.naturalHeight * k));
      const c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, w, h); x.drawImage(im, 0, 0, w, h); URL.revokeObjectURL(u);
      res({ url: c.toDataURL("image/jpeg", q), w, h, canvas: c }); };
    im.onerror = rej; im.src = u; });
}
const toBlob = (c, q) => new Promise(r => c.toBlob(r, "image/jpeg", q));

/* ---------- SAVE / RESTORE (backup file) ---------- */
const backupData = () => ({ app: "keywell-wedding", v: 1, saved: new Date().toISOString(), name: S.name || "", state: S });
async function saveBackup() {
  const blob = new Blob([JSON.stringify(backupData(), null, 1)], { type: "application/json" }), nm = `keywell-wedding-${(S.name || "guest").replace(/\W+/g, "-")}-backup.json`;
  const f = new File([blob], nm, { type: "application/json" });
  if (navigator.canShare && navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f], title: "My Keywell Wedding backup" }); return; } catch (e) { if (e.name === "AbortError") return; } }
  download(blob, nm); toast("Backup saved — keep it somewhere safe");
}
const makeCode = () => "KWW1:" + btoa(unescape(encodeURIComponent(JSON.stringify(backupData()))));
async function copyCode() {
  const code = makeCode();
  try { await navigator.clipboard.writeText(code); toast("Copied! Now paste it into a Note or text to yourself"); }
  catch (e) { const ta = $("#codebox"); if (ta) { ta.value = code; ta.hidden = false; ta.select(); } toast("Select all the text and copy it"); }
}
// Merging is a union of what each side has done, so nothing can be counted twice, even if you restore the same backup again.
function mergeState(inc) {
  const obj = x => (x && typeof x === "object" ? x : {});
  S.name = S.name || inc.name || ""; S.team = S.team || inc.team || "";
  Object.keys(obj(inc.chal)).forEach(k => { if (inc.chal[k]) S.chal[k] = true; });
  Object.keys(obj(inc.hunt)).forEach(k => { if (inc.hunt[k] && !S.hunt[k]) S.hunt[k] = inc.hunt[k]; });
  Object.keys(obj(inc.quiz)).forEach(id => { const r = inc.quiz[id], g = r.got || Array.from({ length: r.score || 0 }, (_, k) => k), mine = (S.quiz[id] && (S.quiz[id].got || Array.from({ length: S.quiz[id].score || 0 }, (_, k) => k))) || [], all = [...new Set([...mine, ...g])].sort((x, y) => x - y); S.quiz[id] = { score: all.length, got: all }; });
  S.couples = S.couples || []; (inc.couples || []).forEach(c => { if (!S.couples.some(x => x.name === c.name && x.y === c.y && x.m === c.m)) S.couples.push(c); });
  S.contrib = S.contrib || []; (inc.contrib || []).forEach(n => { if (!S.contrib.some(x => x.toLowerCase() === String(n).toLowerCase())) S.contrib.push(n); });
  S.bonus = S.bonus || {}; Object.keys(obj(inc.bonus)).forEach(k => { if (inc.bonus[k] && !S.bonus[k]) S.bonus[k] = inc.bonus[k]; });
  S.huntVerified = S.huntVerified || inc.huntVerified; S.lvl = Math.max(S.lvl || 1, inc.lvl || 1); S.tourSeen = S.tourSeen || inc.tourSeen;
}
function applyBackup(d) {
  if (!d || d.app !== "keywell-wedding" || !d.state || typeof d.state !== "object") return toast("That isn't a Keywell Wedding backup");
  const when = fmt(d.saved, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
  if (!confirm(`Add the progress from the backup saved ${when} (${d.name || "guest"}) to this phone? Nothing will be counted twice.`)) return;
  mergeState(d.state); save(); toast("Progress restored ✅"); saver();
}
async function restoreFile(file) { if (!file) return; try { applyBackup(JSON.parse(await file.text())); } catch (e) { toast("Couldn't read that file"); } }
function restoreCode(t) { try { const m = String(t).trim().match(/KWW1:([A-Za-z0-9+/=]+)/); if (!m) return toast("That doesn\'t look like copied progress"); applyBackup(JSON.parse(decodeURIComponent(escape(atob(m[1]))))); } catch (e) { toast("Couldn't read that code"); } }
function saver() {
  app.innerHTML = `<h2>Backup 💾</h2>
  <div class="card" style="background:#fff4c8"><b>📲 Safari or Home Screen app: pick one!</b><p class="muted" style="margin:6px 0 0">Using this in Safari and using it from an icon on your Home Screen are two separate places. They don't share your points. Pick one and stick with it. The Home Screen app is best: it opens like a real app and works with weak signal.</p></div>
  <div class="card"><b>💾 Save a backup</b><p class="muted" style="margin:6px 0 10px">Your points live on this phone. Save a backup now and then (Saturday night and Sunday morning are good times) in case anything gets cleared.</p>
    <div class="row"><button class="btn" id="bak">💾 Save backup file</button></div>
    <p class="muted" style="margin:12px 0 6px"><b>Or copy your progress as text.</b> This makes a short block of letters and numbers that holds all your points. Tap the button, then press and hold in a Note, a text to yourself, or an email and tap <b>Paste</b>. Keep it somewhere safe.</p>
    <button class="btn ghost" id="cpc">📋 Copy my progress as text</button><textarea id="codebox" hidden rows="3" style="width:100%;margin-top:8px" readonly></textarea></div>
  <div class="card"><b>♻️ Restore</b><p class="muted" style="margin:6px 0 10px">Switching between Safari and the Home Screen app, or got a new phone? Save a backup in the old one, then open the new one and restore it here. It's added to whatever is already here, so nothing is counted twice.</p>
    <div class="row"><label class="btn ghost">📁 From a backup file<input type="file" accept=".json,application/json" id="rest" hidden></label></div>
    <p class="muted" style="margin:12px 0 6px">Or, if you copied your progress as text, paste it here:</p><button class="btn ghost" id="pcode">📋 Paste copied text</button>
    <div id="pastebox" hidden><textarea id="pastein" rows="3" placeholder="Press and hold here, then tap Paste" style="width:100%;margin-top:8px"></textarea><button class="btn sm" id="pgo" style="margin-top:6px">Restore from this text</button></div></div>
  <div class="card"><b>📄 Scores report</b><p class="muted" style="margin:6px 0 10px">A PDF of your scores and badges to text to the couple.</p><button class="btn coral" id="rep">📄 Make my scores PDF</button></div>
  <div class="card"><b>⚙️ Extras</b><div class="row" style="margin-top:8px"><button class="btn sm ghost" id="tour">▶ Replay the app tour</button><button class="btn sm ghost" id="fx">🎊 Celebrations: ${S.noFx ? "Off" : "On"}</button></div>
    <p class="muted" style="margin:10px 0 0">To install on iPhone: tap Share ⬆️ in Safari, then <b>Add to Home Screen</b>.</p></div>`;
  $("#bak").onclick = saveBackup; $("#cpc").onclick = copyCode; $("#rest").onchange = e => restoreFile(e.target.files[0]);
  $("#pcode").onclick = () => { $("#pastebox").hidden = !$("#pastebox").hidden; }; $("#pgo").onclick = () => restoreCode($("#pastein").value);
  $("#rep").onclick = sendReport; $("#tour").onclick = () => showTour(true); $("#fx").onclick = () => { S.noFx = !S.noFx; save(); saver(); };
}

/* ---------- PDF SCORE REPORT ---------- */
async function sendReport() {
  try { await buildReport(); } catch (e) { console.error(e); toast("Couldn't make the PDF — try again"); }
}
async function buildReport() {
  if (!window.jspdf) return toast("PDF tool didn't load — check your connection");
  const { jsPDF } = window.jspdf, d = new jsPDF({ unit: "pt", format: "letter" });
  const pw = 612; let y = 0;
  d.setFillColor(34, 181, 115); d.rect(0, 0, pw, 110, "F"); d.setFillColor(255, 95, 162); d.rect(0, 100, pw, 10, "F");
  d.setTextColor(255); d.setFont("helvetica", "bold"); d.setFontSize(26); d.text(`${W.names[0]} & ${W.names[1]}'s Wedding`, 40, 52);
  d.setFontSize(13); d.setFont("helvetica", "normal"); d.text(`${W.location}  |  Guest score report`, 40, 78);
  d.setTextColor(20, 49, 58); y = 150;
  const H = t => { if (y > 690) { d.addPage(); y = 50; } d.setFont("helvetica", "bold"); d.setFontSize(15); d.setTextColor(18, 138, 85); d.text(t, 40, y); y += 8; d.setDrawColor(255, 95, 162); d.line(40, y, pw - 40, y); y += 20; d.setTextColor(20, 49, 58); };
  const L = (l, r) => { if (y > 730) { d.addPage(); y = 50; } d.setFont("helvetica", "normal"); d.setFontSize(11); d.text(String(l).slice(0, 78), 46, y); d.setFont("helvetica", "bold"); d.text(String(r), pw - 46, y, { align: "right" }); y += 17; };
  const t = totalPts(), Lv = levelOf(t), chd = W.challenges.filter(chDone), hc = huntItems().filter(c => huntDone(c.id));
  d.setFont("helvetica", "bold"); d.setFontSize(20); d.text(S.name || "Guest", 40, y); d.setFont("helvetica", "normal"); d.setFontSize(10);
  d.text("Exported " + fmt(new Date().toISOString(), { month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit" }), pw - 40, y, { align: "right" }); y += 18;
  d.setFontSize(12); d.text("Scavenger hunt team: " + (S.team || "(none entered)"), 40, y); y += 26;
  const box = (x, w, label, val, rgb) => { d.setFillColor(...rgb); d.roundedRect(x, y - 18, w, 62, 8, 8, "F"); d.setFont("helvetica", "bold"); d.setFontSize(10); d.text(label, x + 10, y - 2); d.setFontSize(26); d.text(String(val), x + 10, y + 30); };
  box(40, 168, "PARTY POINTS", partyPts(), [231, 248, 240]); box(222, 168, S.huntVerified ? "HUNT SCORE (verified)" : "HUNT SCORE (provisional)", huntPts(), [255, 232, 242]); box(404, 168, "TOTAL WEEKEND POINTS", t, [255, 244, 200]); y += 70;
  d.setFont("helvetica", "bold"); d.setFontSize(13); d.text(`Level ${Lv.n}: ${Lv.title}`, 40, y); y += 22;
  H("Summary");
  L("Party Points challenges completed", `${chd.length} of ${W.challenges.length}`); L("Scavenger hunt challenges completed", String(hc.length)); L("Badges earned", `${earnedBadges().length} of ${BADGES.length}`); y += 8;
  H("Quizzes");
  W.quizzes.filter(q => q.questions.length).forEach(q => { const g = quizGot(q).length; L(q.title, g ? `${g}/${q.questions.length} right  (+${quizPts(q)})` : "not played"); }); y += 8;
  H("Party Points challenges completed");
  if (!chd.length) L("None yet", ""); chd.forEach(c => L(`[x] ${c.title}`, "+" + c.points)); y += 8;
  H("Scavenger hunt" + (S.huntVerified ? " (verified)" : " (provisional)"));
  if (!huntOpen()) L("Not revealed yet", ""); else { if (!hc.length) L("None yet", ""); hc.forEach(c => L(`[x] ${c.id}  ${c.title}`, "+" + itemPts(c))); } y += 8;
  H("Competitive bonuses");
  const bo = S.bonus || {}, cps = S.couples || [], ct = (S.contrib || []);
  if (!bo.life) L("None verified yet", ""); if (bo.life) L("Longest-married couple ranking: place " + bo.life, "+" + ({ 1: 30, 2: 20, 3: 10 }[bo.life]));
  if (cps.length) { const b = [...cps].sort((x, y2) => (y2.y * 12 + y2.m) - (x.y * 12 + x.m))[0]; L("Longest-married couple found", `${b.y} yrs ${b.m} mo  (${b.name})`); }
  y += 8;
  H("Badges");
  const eb = earnedBadges(); if (!eb.length) L("None yet", ""); eb.forEach(b => L(`${b.name}`, b.desc.slice(0, 40)));
  const blob = d.output("blob"), f = new File([blob], `${(S.name || "guest").replace(/\W+/g, "-")}-wedding-scores.pdf`, { type: "application/pdf" });
  if (navigator.canShare && navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f], title: "My wedding scores" }); return; } catch (e) { if (e.name === "AbortError") return; } }
  download(blob, f.name); toast("PDF saved — send it to the couple!");
}

/* ---------- SCAVENGER HUNT ---------- */
let hFilter = "all", hOpen = new Set(["s1"]), hItem = null, judgeTaps = 0;
const mapsBtn = q => `<a class="btn sm" target="_blank" rel="noopener" href="https://maps.apple.com/?q=${encodeURIComponent(q)}" onclick="event.stopPropagation()">📍 Apple Maps</a>`;
function huntRulesGate() {
  const H = HUNT, al = W.albumUrl;
  app.innerHTML = `<h2>Scavenger Hunt 🧭</h2><div class="card"><b>📜 Read the rules first!</b><p class="muted" style="margin:6px 0 0">${esc(H.intro)}</p>
    <ul class="muted" style="margin:10px 0 10px 18px;padding:0">${H.rules.map(r => `<li style="margin-bottom:6px">${esc(r)}</li>`).join("")}</ul>
    ${al ? `<a class="btn block ghost" style="text-align:center;text-decoration:none;margin-bottom:8px" href="${esc(al)}" target="_blank" rel="noopener">📸 Open the wedding album</a>` : ""}
    <button class="btn block" id="rok">✅ I've read the rules. Let's hunt!</button></div>`;
  $("#rok").onclick = () => { S.rulesOk = true; save(); window.scrollTo(0, 0); hunt(); };
}
function hunt() {
  if (HUNT && !S.rulesOk && !judgeOn()) return huntRulesGate();
  const H = HUNT, items = huntItems(), done = items.filter(c => huntDone(c.id)).length, closed = huntClosed(), judge = judgeOn();
  const bo = S.bonus || {}, cps = S.couples || [], ct = S.contrib || [];
  const seg = (k, t) => `<button data-f="${k}" class="${hFilter === k ? "on" : ""}">${t}</button>`;
  const evWord = c => /video/i.test(c.ev) && !/photo/i.test(c.ev) ? "video" : /payment/i.test(c.ev) ? "evidence" : "photo";
  const best = cps.length ? [...cps].sort((x, y) => (y.y * 12 + y.m) - (x.y * 12 + x.m))[0] : null;
  app.innerHTML = `<h2 id="hh">Scavenger Hunt 🧭</h2><p>${esc(H.intro)}</p>
  ${closed ? `<div class="card" style="background:#ffe8f2"><b>🔒 Scoring closed at 11:00 PM.</b><p class="muted" style="margin:4px 0 0">Your Hunt Score is locked. See you at the finish line!</p></div>` : ""}
  ${judge ? `<div class="card judge"><b>⚖️ Judge mode</b>
    <label class="row"><input type="checkbox" id="jv" ${S.huntVerified ? "checked" : ""}> Hunt Score verified</label>
    <label class="row">Longest-married couple place: <select id="jl"><option value="">none</option><option ${bo.life === 1 ? "selected" : ""}>1</option><option ${bo.life === 2 ? "selected" : ""}>2</option><option ${bo.life === 3 ? "selected" : ""}>3</option></select> (+30 / +20 / +10)</label>
    <p class="muted" style="margin:4px 0">Edits stay open for judge corrections after 11:00 PM.</p><button class="btn sm ghost" id="jx">Exit judge mode</button></div>` : ""}
  <div class="score" style="background:linear-gradient(90deg,var(--coral),#e0407f)"><div><small>HUNT SCORE · ${S.huntVerified ? "VERIFIED ✅" : "PROVISIONAL"}</small><br><b>${huntPts()}</b> pts
    <div class="muted" style="color:#fff9">${S.team ? "Team " + esc(S.team) + " · " : ""}${done} of ${items.length} done</div></div><div style="font-size:2rem">🧭</div></div>
  <div class="card"><b>👥 Your team</b><div class="row" style="flex-wrap:nowrap;margin-top:8px"><input type="text" id="team" placeholder="Team name" value="${esc(S.team || "")}" style="flex:1;min-width:0"><button class="btn sm ghost" id="teamb">Save</button></div></div>
  <a class="btn block ghost" style="margin-bottom:10px;text-align:center;text-decoration:none" href="https://maps.apple.com/?q=${encodeURIComponent(W.finishLine.name + " " + W.finishLine.address)}" target="_blank" rel="noopener">🍪 Finish line: ${esc(W.finishLine.name)} · ${esc(W.finishLine.time)} · Open in Maps</a>
  <details class="cat"><summary><span>📜 Hunt rules</span></summary><ul class="muted" style="margin:6px 0 10px 18px;padding:0">${H.rules.map(r => `<li>${esc(r)}</li>`).join("")}</ul></details>
  <div class="seg fseg">${seg("all", "All")}${seg("todo", "To do")}${seg("done", "Done")}</div>` +
  H.sections.map(s => { const d = s.items.filter(c => huntDone(c.id)).length, shown = s.items.filter(c => hFilter === "all" || (hFilter === "done") === huntDone(c.id)); if (!shown.length) return "";
    return `<details class="cat" data-cat="${s.id}" ${hOpen.has(s.id) || hFilter !== "all" ? "open" : ""}><summary><span>${s.icon} ${esc(s.title)}</span><span class="cnt">${d}/${s.items.length}</span></summary>
      <p class="muted" style="margin:0 4px 8px">${esc(s.blurb)}</p>${s.mapQuery ? `<div class="row" style="margin-bottom:8px">${mapsBtn(s.mapQuery)}</div>` : ""}` +
      shown.map(c => { const dd = huntDone(c.id), op = hItem === c.id && !dd && !c.auto && !closed, sup = c.id === "L25" && huntDone("L26");
        return `<div class="card ck ${dd ? "done" : ""}" data-h="${c.id}"><div class="box">${dd ? "✓" : ""}</div><div style="flex:1;min-width:0"><b>${esc(c.title)}</b>
          <div class="muted ev">${c.id} · ${esc(c.ev)}${c.loc ? " · " + esc(c.loc) : ""}${sup ? " · replaced by L26" : ""}${dd && S.hunt[c.id] && S.hunt[c.id].note ? " · " + esc(S.hunt[c.id].note) : ""}</div>
          ${c.mapQuery ? `<div class="row" style="margin-top:6px">${mapsBtn(c.mapQuery)}</div>` : ""}
          ${op ? `${c.input ? `<input type="text" class="hin" data-in="${c.id}" placeholder="${esc(c.input)}" style="width:100%;margin-top:8px" onclick="event.stopPropagation()">` : ""}<button class="btn sm" data-hok="${c.id}" style="margin-top:8px">✅ Yes, I have the ${evWord(c)}!</button>` : ""}</div><div class="pts">+${c.points}</div></div>`; }).join("") + `</details>`; }).join("") +
  `<details class="cat"><summary><span>🏅 Competitive bonuses</span></summary>
    <div class="card"><b>❤️ A Lifetime of Love</b><p class="muted">${esc(H.bonuses.love)}</p>
      <div class="row" style="flex-wrap:nowrap"><input type="text" id="cn" placeholder="Couple (e.g. Bob & Jan, Ohio)" style="flex:2;min-width:0"><input type="number" id="cy" placeholder="Yrs" style="width:64px"><input type="number" id="cm" placeholder="Mo" style="width:64px"><button class="btn sm" id="cadd">Add</button></div>
      ${cps.map((x, k) => `<div class="row" style="justify-content:space-between;margin-top:6px"><span>${esc(x.name)}: <b>${x.y} yrs ${x.m} mo</b></span>${closed ? "" : `<button class="btn sm ghost" data-cdel="${k}">✕</button>`}</div>`).join("")}
      ${best ? `<p><b>Longest so far: ${esc(best.name)} (${best.y} yrs ${best.m} mo)</b></p>` : ""}</div></details>`;
  const reopen = () => hunt();
  app.querySelectorAll(".fseg button").forEach(b => b.onclick = () => { hFilter = b.dataset.f; hunt(); });
  app.querySelectorAll("details.cat[data-cat]").forEach(d => d.addEventListener("toggle", () => { d.open ? hOpen.add(d.dataset.cat) : hOpen.delete(d.dataset.cat); }));
  app.querySelectorAll("[data-hok]").forEach(b => b.onclick = e => { e.stopPropagation(); const id = b.dataset.hok, inp = app.querySelector(`[data-in="${id}"]`);
    if (huntClosed()) return toast("Scoring is closed"); S.hunt[id] = { t: Date.now(), note: inp ? inp.value.trim() : "" };
    if (inp && /years/i.test(inp.placeholder)) { const y = parseFloat(inp.value); if (y > 0 && !(S.couples || []).some(c => c.name === id)) { (S.couples = S.couples || []).push({ name: "Found for " + id, y: Math.floor(y), m: Math.round((y % 1) * 12) }); } }
    hItem = null; save(); toast("Nice! 🎉"); hunt(); });
  app.querySelectorAll("[data-h]").forEach(d => d.onclick = () => { if (huntClosed()) return toast("Scoring closed at 11:00 PM"); const id = d.dataset.h, c = items.find(x => x.id === id); if (!c || c.auto) return;
    if (huntDone(id)) { delete S.hunt[id]; save(); toast("Unchecked"); hunt(); } else { hItem = hItem === id ? null : id; hunt(); } });
  $("#teamb").onclick = () => { S.team = $("#team").value.trim(); save(); toast(S.team ? "Team saved" : "Team cleared"); hunt(); };
  $("#cadd").onclick = () => { if (huntClosed()) return toast("Scoring is closed"); const n = $("#cn").value.trim(), y = Math.max(0, parseInt($("#cy").value) || 0), m = Math.min(11, Math.max(0, parseInt($("#cm").value) || 0)); if (!n || (!y && !m)) return toast("Add a name and years/months"); (S.couples = S.couples || []).push({ name: n, y, m }); save(); hunt(); };
  app.querySelectorAll("[data-cdel]").forEach(b => b.onclick = () => { S.couples.splice(+b.dataset.cdel, 1); save(); hunt(); });
  $("#hh").onclick = () => { if (++judgeTaps < 5) return; judgeTaps = 0; if (judgeOn()) return; const pin = prompt("Judge PIN"); if (pin && pin === String(HUNT.judgePin)) { sessionStorage.setItem("kw-judge", "1"); hunt(); } else if (pin) toast("Wrong PIN"); };
  if (judge) { $("#jv").onchange = e => { S.huntVerified = e.target.checked; save(); hunt(); };
    $("#jl").onchange = e => { S.bonus = S.bonus || {}; S.bonus.life = parseInt(e.target.value) || 0; save(); hunt(); };
    $("#jx").onclick = () => { sessionStorage.removeItem("kw-judge"); hunt(); }; }
}

if ("serviceWorker" in navigator) {
  const hadController = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.register("sw.js", { updateViaCache: "none" }).then(reg => {
    document.addEventListener("visibilitychange", () => { if (!document.hidden) reg.update().catch(() => {}); }); // check for a new version whenever the app comes back to the screen
    setInterval(() => reg.update().catch(() => {}), 30 * 60 * 1000);
  }).catch(() => {});
  navigator.serviceWorker.addEventListener("controllerchange", () => { // a new version just took over: offer a refresh (never reload by surprise, it could lose a photo in progress)
    if (!hadController || document.getElementById("upd")) return;
    const u = document.createElement("div"); u.id = "upd"; u.innerHTML = `✨ A new version is ready <button>Refresh</button>`; u.querySelector("button").onclick = () => location.reload(); document.body.appendChild(u); });
}

/* ---------- GUEST EXPERIENCE (in Key West / from afar) ---------- */
function isRemote() { return S.mode === "remote"; }
function buildNav() {
  const T = isRemote() ? [["home", "🏠", "Home"], ["music", "🎵", "Music"], ["booth", "📸", "Booth"], ["play", "🎯", "Play"]]
    : [["home", "🏠", "Home"], ["events", "📅", "Schedule"], ["map", "🗺️", "Map"], ["booth", "📸", "Booth"], ["play", "🎯", "Play"], ["hunt", "🧭", "Hunt"], ["saver", "💾", "Backup"]];
  $("#tabs").innerHTML = T.map(([v, i, l]) => `<button data-view="${v}"><span>${i}</span>${l}</button>`).join("");
  $("#tabs").dataset.n = T.length; document.body.classList.toggle("remote", isRemote());
}
function setGuestMode(m) { S.mode = m; if (m === "remote") S.tourSeen = true; save(); buildNav(); go("home"); window.scrollTo(0, 0); musicIntro(() => { if (m === "inperson") showTour(); }); }
function pickMode() {
  const o = document.createElement("div"); o.className = "tipov tour modepick"; document.body.appendChild(o);
  o.innerHTML = `<div class="tourbody"><div class="tourico">💍</div><h2>Welcome to ${esc(W.names[0])} &amp; ${esc(W.names[1])}'s wedding!</h2><p>How are you celebrating?</p></div>
    <button class="bigbtn" id="m1"><span class="bi">🌴</span><span><b>Celebrating in Key West</b><small>The full wedding weekend app</small></span></button>
    <button class="bigbtn" id="m2"><span class="bi">💗</span><span><b>Celebrating From Afar</b><small>Watch the wedding, send love, join the fun</small></span></button>
    <p class="muted" style="color:#fff;margin:0">You can change this any time.</p>`;
  $("#m1", o).onclick = () => { o.remove(); setGuestMode("inperson"); }; $("#m2", o).onclick = () => { o.remove(); setGuestMode("remote"); };
}
// Full-screen celebration card with falling confetti. D: {icon,kicker,title,msg,button,confetti,song,music,link,later}
function celebrateCard(D, then) {
  const o = document.createElement("div"); o.className = "lvlup daycard";
  const bits = D.confetti.split(/(?:)/u).filter(Boolean);
  o.innerHTML = `<div class="confetti">${Array.from({ length: 34 }, (_, k) => `<i style="left:${(k * 29) % 100}%;animation-delay:${(k % 9) * .3}s;font-size:${1.3 + (k % 4) * .4}rem">${bits[k % bits.length]}</i>`).join("")}</div>
    <div class="lvlbox"><div class="lvbig">${D.icon}</div><small>${esc(D.kicker)}</small>${D.big ? `<div class="biglet">${D.big.split(" ").map((w, wi, arr) => `<span class="bw">${[...w].map((ch, ci) => `<b style="--i:${arr.slice(0, wi).join("").length + ci}">${esc(ch)}</b>`).join("")}</span>`).join("")}</div>` : `<h2>${esc(D.title)}</h2>`}<p style="white-space:pre-line">${esc(D.msg)}</p>
    ${D.link ? `<a class="btn" id="dcgo" href="${esc(D.link)}" target="_blank" rel="noopener" style="display:block;text-decoration:none">${esc(D.button)}</a>` : `<button class="btn" id="dcgo">${esc(D.button)}</button>`}
    ${D.later ? `<button class="linkbtn" id="dclater" style="margin-top:8px">${esc(D.later)}</button>` : ""}</div>`;
  document.body.appendChild(o);
  let song = null;
  if (D.song) { fetch(D.song, { method: "HEAD" }).then(r => { if (r.ok && o.isConnected) { song = new Audio(D.song); song.volume = .7; song.play().catch(() => {}); } }).catch(() => {}); }
  const done = () => { if (song) { song.pause(); song = null; } o.remove(); if (D.music) { S.musicAsked = true; S.musicOff = false; save(); musicStart(); } then(); };
  o.querySelector("#dcgo").onclick = done;
  const l = o.querySelector("#dclater"); if (l) l.onclick = done;
}
// Winner announcement: fireworks + confetti + flashing title + the winners' card. Shown once per phone, to everyone.
function showWinner(then) {
  const X = W.winner, o = document.createElement("div"); o.className = "winov";
  const bits = X.confetti.split(/(?:)/u).filter(Boolean);
  o.innerHTML = `<canvas id="fwc"></canvas><div class="confetti">${Array.from({ length: 40 }, (_, k) => `<i style="left:${(k * 23) % 100}%;animation-delay:${(k % 10) * .28}s;font-size:${1.3 + (k % 4) * .45}rem">${bits[k % bits.length]}</i>`).join("")}</div>
    <div class="winin"><div class="winkick">🎆 AND THE WINNER IS 🎆</div>
    <div class="winflash"><div class="winname">${esc(X.name)}</div><div class="wintitle">${esc(X.title)}</div></div>
    <img class="wincard" src="${esc(X.photo)}" alt="${esc(X.name)}, ${esc(X.title)}">
    <p class="winsub">${esc(X.sub)}</p><button class="btn" id="winok">${esc(X.button)}</button></div>`;
  document.body.appendChild(o);
  const cv = o.querySelector("#fwc"), cx = cv.getContext("2d"); let P = [], alive = true, last = 0, nextShot = 0;
  const size = () => { cv.width = innerWidth; cv.height = innerHeight; }; size(); addEventListener("resize", size);
  const cols = ["#ffd54a", "#ff4f9a", "#3df2a6", "#4fc3ff", "#ff7a3d", "#ffffff", "#c58bff"];
  const burst = () => { const x = innerWidth * (.12 + Math.random() * .76), y = innerHeight * (.1 + Math.random() * .45), c = cols[Math.floor(Math.random() * cols.length)], n = 70;
    for (let i = 0; i < n; i++) { const a = Math.PI * 2 * i / n, v = 1.5 + Math.random() * 3.6; P.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, c: Math.random() < .25 ? "#fff" : c }); } };
  const frame = t => { if (!alive) return; const dt = Math.min(2, (t - last) / 16.7 || 1); last = t;
    cx.globalCompositeOperation = "destination-out"; cx.fillStyle = "rgba(0,0,0,.22)"; cx.fillRect(0, 0, cv.width, cv.height); cx.globalCompositeOperation = "lighter";
    if (t > nextShot) { burst(); if (Math.random() < .5) burst(); nextShot = t + 450 + Math.random() * 450; }
    P = P.filter(p => p.life > 0); P.forEach(p => { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += .045 * dt; p.vx *= .992; p.life -= .011 * dt; cx.globalAlpha = Math.max(0, p.life); cx.fillStyle = p.c; cx.beginPath(); cx.arc(p.x, p.y, 2.4, 0, 7); cx.fill(); });
    cx.globalAlpha = 1; requestAnimationFrame(frame); };
  requestAnimationFrame(frame);
  o.querySelector("#winok").onclick = () => { alive = false; removeEventListener("resize", size); o.remove(); then(); };
}
// Wedding-weekend splash: 1st open = "Coronation Day", 2nd = "Wedding Day" (+ wedding music), only until the ceremony is over.
// After the wedding: a thank-you card, then (separately) the photo-album card. Each shows once per guest.
function showDayCard(then) {
  if (W.winner && !S.winnerSeen) { S.winnerSeen = true; save(); return showWinner(() => showDayCard(then)); }
  const t0 = new Date(W.date).getTime(), now = Date.now(), st = S.dayStage || 0, h0 = new Date(W.huntOpensAt).getTime();
  // First open at/after the hunt reveal time: "THE HUNT IS ON!" then straight to the Hunt tab (rules come first).
  if (!isRemote() && W.huntCard && now >= h0 && now < h0 + 8 * 3600e3 && !S.huntOn) {
    S.huntOn = true; save();
    return loadHunt().then(() => celebrateCard(W.huntCard, () => go("hunt")));
  }
  if (now < t0 + 2 * 3600e3) {
    if (st >= 2 || !W.dayCards) return then();
    S.dayStage = st + 1; save(); return celebrateCard(W.dayCards[st], then);
  }
  const T = W.thanks; if (!T) return then();
  const album = () => { if (S.albumCard || !W.albumUrl) return then(); S.albumCard = true; save(); celebrateCard({ ...T.album, link: W.albumUrl }, then); };
  if (S.thanked) return album();
  S.thanked = true; save();
  const who = isRemote() ? T.remote : T.inperson;
  celebrateCard({ ...T.card, msg: who + "\n\n" + T.card.msg }, album);
}
function startup() {
  if (!S.mode) { if (S.tourSeen || S.name) { S.mode = "inperson"; save(); } else return pickMode(); }
  showDayCard(() => musicIntro(() => { if (!isRemote()) showTour(); }));
}
const linkOrSoon = (url, cls, icon, title, desc, soon) => url
  ? `<a class="bigbtn ${cls}" href="${esc(url)}" target="_blank" rel="noopener"><span class="bi">${icon}</span><span><b>${title}</b><small>${desc}</small></span></a>`
  : `<div class="bigbtn soon ${cls}"><span class="bi">${icon}</span><span><b>${title}</b><small>${soon}</small></span></div>`;
function startCount() {
  clearInterval(timer);
  const tick = () => { const c = $("#count"); if (!c) return clearInterval(timer);
    let d = Math.max(0, new Date(W.date) - Date.now()) / 1000;
    c.innerHTML = [["Days", d / 86400], ["Hours", d % 86400 / 3600], ["Min", d % 3600 / 60], ["Sec", d % 60]].map(([l, v]) => `<div><b>${Math.floor(v)}</b><small>${l}</small></div>`).join(""); };
  tick(); timer = setInterval(tick, 1000);
}
function rhome() {
  const [a, b] = W.names, ls = W.livestream || {}, t0 = new Date(W.date).getTime(), now = Date.now();
  const phase = now < t0 ? "before" : now < t0 + 2 * 3600e3 ? "live" : "after";
  const watch = phase === "after"
    ? linkOrSoon(ls.replayUrl, "watch", "▶️", "Watch the Replay", "Watch the ceremony any time.", "The replay will be posted here if one is available.")
    : linkOrSoon(ls.url, "watch", "▶️", phase === "live" ? "🔴 Watch Live Now" : "Watch Our Wedding", "Tap here when it's time. It opens in your browser.", "Coming soon! The link will appear here before the ceremony.");
  app.innerHTML = `
  <section class="hero">
    ${W.collage && W.collage.length ? `<div class="collage">${COLLAGE.map((p, i) => `<div class="ct" style="left:${p[0]}%;top:${p[1]}px;width:${p[2]}%;height:${p[3]}px;transform:rotate(${p[4]}deg);z-index:${p[5]}"><img src="${esc(W.collage[i % W.collage.length])}" alt="" style="object-position:${esc((W.collagePos || [])[i] || "50% 40%")}"></div>`).join("")}</div>` : ""}
    <h1>${esc(a)} &amp; ${esc(b)}</h1>
    <div class="where">${esc(W.location)} · ${fmt(W.date, { month: "long", day: "numeric", year: "numeric" })}</div>
    ${phase === "before" ? `<div class="count" id="count"></div>` : ""}
  </section>
  <h2 style="text-align:center;margin:6px 0 4px">Celebrating Together, Wherever We Are</h2>
  <p class="muted" style="text-align:center;margin:0 0 14px">The ceremony is ${fmt(W.date, { weekday: "long", month: "long", day: "numeric" })} at ${fmt(W.date, { hour: "numeric", minute: "2-digit" })} Eastern (Key West time).</p>
  <div class="bigs">
    ${lvlCard(false)}
    ${watch}${ls.note && phase !== "after" ? `<p class="muted" style="margin:-4px 4px 4px;text-align:center">${esc(ls.note)}</p>` : ""}
    ${linkOrSoon(W.albumUrl, "", "📷", "Wedding Album", "See what we've been up to in Key West and share your own wedding celebration photographs with us.", "Coming soon! A shared photo album for everyone.")}
    <button class="bigbtn" data-go="love"><span class="bi">💌</span><span><b>Send Us Love</b><small>Write us a note by email. It's ready for you to edit.</small></span></button>
    <button class="bigbtn" data-go="booth"><span class="bi">📸</span><span><b>Virtual Photo Booth</b><small>Dress up in fun filters and props, then save your photo.</small></span></button>
    <button class="bigbtn" data-go="music"><span class="bi">🎵</span><span><b>Our Playlist</b><small>Listen to the songs from our wedding.</small></span></button>
    <button class="bigbtn" data-go="story"><span class="bi">💗</span><span><b>Our Story</b><small>How we got here.</small></span></button>
    <button class="bigbtn" data-go="play"><span class="bi">🎯</span><span><b>Play &amp; Earn Points</b><small>Trivia, photo missions and predictions. Level up from anywhere!</small></span></button>
    ${(W.tips || []).length ? `<button class="bigbtn sun" id="vtoast"><span class="bi">🥂</span><span><b>Raise a Virtual Toast</b><small>Can't celebrate with us in person? You can still raise a virtual toast!</small></span></button>` : ""}
  </div>
  <p class="muted" style="text-align:center;margin:22px 0 4px;font-size:1rem"><b>Miles apart, together at heart.</b></p>
  <p class="muted" style="text-align:center;margin:0">${esc(W.hashtag)}</p>
  <p style="text-align:center"><button class="linkbtn" id="swm">I'm actually in Key West! Switch to the full weekend app</button></p>`;
  app.querySelectorAll("[data-go]").forEach(t => t.onclick = () => go(t.dataset.go));
  const tb = $("#vtoast"); if (tb) tb.onclick = () => showTip(0);
  const lg2 = $("#lvlgo"); if (lg2) lg2.onclick = () => { playTab = "lvl"; go("play"); };
  $("#swm").onclick = () => setGuestMode("inperson");
  if ($("#count")) startCount(); else clearInterval(timer);
}
function story() {
  const st = W.story || {};
  app.innerHTML = `<h2>${esc(st.title || "Our Story")} 💗</h2>
  <div class="storyph"><img src="${esc(W.couplePhoto)}" alt="" onerror="this.parentNode.remove()"></div>
  ${(st.paras || []).map(p => `<p class="storyp">${esc(p)}</p>`).join("")}
  ${(st.photos || []).length ? `<h3 style="margin:18px 2px 8px;color:var(--teal-d)">Some of our favorite moments</h3><div class="pgal">${st.photos.map((u, i) => `<button data-p="${i}"><img src="${esc(u)}" alt="" loading="lazy"></button>`).join("")}</div>` : ""}
  ${st.closing ? `<p class="storyp" style="text-align:center;color:var(--coral);font-weight:800">${esc(st.closing)}</p>` : ""}
  <p class="muted" style="text-align:center">${esc(W.hashtag)}</p>`;
  app.querySelectorAll("[data-p]").forEach(b => b.onclick = () => { const m = document.createElement("div"); m.className = "modal"; m.innerHTML = `<img src="${esc(st.photos[+b.dataset.p])}" alt=""><div class="row"><button class="btn ghost" style="background:#fff">Close</button></div>`; m.onclick = () => m.remove(); document.body.appendChild(m); });
}
function love() {
  const L = W.love || {}, to = (L.emails || []).join(",");
  const body = t => t.body + (S.name ? `\n\n— ${S.name}` : "");
  app.innerHTML = `<h2>Send Us Love 💌</h2>
  <p class="muted">Pick a note. It opens your email app with the words ready to go. Change anything you like, then press send. This app doesn't send or save anything.</p>
  <div class="card"><b>Your name (optional)</b><input type="text" id="lname" placeholder="So we know who it's from" value="${esc(S.name || "")}" style="width:100%;margin-top:6px"></div>
  ${(L.templates || []).map((t, i) => `<div class="card lovecard"><div class="lt"><span class="bi">${t.icon}</span><b>${esc(t.title)}</b></div>
    <p class="muted" style="white-space:pre-line;margin:6px 0 10px">${esc(t.body.trim())}</p>
    <div class="row"><button class="btn" data-w="${i}">✉️ Write this email</button><button class="btn ghost" data-c="${i}">📋 Copy message</button></div></div>`).join("")}
  <p class="muted" style="text-align:center">Emails go to ${esc((L.emails || []).join(" and "))}.<br>If the button doesn't open your email, use Copy message and paste it into any app.</p>`;
  $("#lname").onchange = e => { S.name = e.target.value.trim(); save(); };
  app.querySelectorAll("[data-w]").forEach(b => b.onclick = () => { S.name = $("#lname").value.trim() || S.name; save(); const t = L.templates[+b.dataset.w]; S.loveSent = true; save();
    location.href = `mailto:${to}?subject=${encodeURIComponent((L.subject || "Love for the newlyweds") + " – " + t.title)}&body=${encodeURIComponent(body(t))}`; });
  app.querySelectorAll("[data-c]").forEach(b => b.onclick = async () => { const t = L.templates[+b.dataset.c], txt = body(t); S.loveSent = true; save();
    try { await navigator.clipboard.writeText(txt); toast("Copied! Paste it into any app."); }
    catch (e) { const ta = document.createElement("textarea"); ta.value = txt; document.body.appendChild(ta); ta.select(); try { document.execCommand("copy"); toast("Copied! Paste it into any app."); } catch (e2) { toast("Press and hold to copy"); } ta.remove(); } });
}

function levelsView() {
  const t = totalPts(), cur = levelOf(t), L = LV();
  $("#pb").innerHTML = `<div class="card" style="background:#fff4c8"><b>How levels work</b><p class="muted" style="margin:6px 0 0">${isRemote() ? `Your points come from trivia, challenges and predictions. The more you play, the higher your level goes. You have <b>${t}</b> points right now.` : `Your <b>Total Weekend Points</b> are your Party Points (quizzes, party challenges and predictions) plus your Hunt Score. The more you play, the higher your level goes. You have <b>${t}</b> points right now: <b>${partyPts()}</b> Party Points + <b>${huntPts()}</b> Hunt Score.`}</p></div>
  <div class="lvlist">${L.map(l => { const state = l.n < cur.n ? "done" : l.n === cur.n ? "now" : "next", nx = L[l.n];
    return `<div class="lvrow ${state}"><div class="lvico">${l.icon}</div><div style="flex:1;min-width:0"><b>Level ${l.n} · ${esc(l.title)}</b><div class="muted" style="font-size:.82rem">${l.min === 0 ? "Everyone starts here" : `${l.min} points`}${state === "now" && nx ? ` · ${nx.min - t} more to ${nx.icon} Level ${nx.n}` : ""}</div>
      ${state === "now" && nx ? `<div class="bar2"><i style="width:${Math.round((t - l.min) / (nx.min - l.min) * 100)}%"></i></div>` : ""}</div><div class="lvst">${state === "done" ? "✅" : state === "now" ? "📍" : "🔒"}</div></div>`; }).join("")}</div>
  <div class="card"><b>Ways to earn points</b><ul class="muted" style="margin:6px 0 0 18px;padding:0"><li>Answer quiz questions right (instant points, plus a bonus for a perfect score)</li><li>Complete challenges, then tap to confirm</li><li>Make predictions about the wedding. Right answers score once the day has happened.</li>${isRemote() ? "<li>Take photos in the booth, send us love, watch the ceremony and spot Key West at home</li>" : "<li>Join the Saturday night scavenger hunt</li><li>Earn badges for milestones</li>"}</ul></div>`;
}

/* ---------- BACKGROUND MUSIC ---------- */
let bgm, bgmI = 0, bgmOn = false;
let musicStart = () => {};
function musicIntro(then) {
  const M = W.bgMusic; if (!M || !(M.tracks || []).length || S.musicAsked) return then();
  const o = document.createElement("div"); o.className = "tipov tour modepick"; document.body.appendChild(o);
  o.innerHTML = `<div class="tourbody"><div class="tourico">🎶</div><h2>Our wedding music</h2><p>Here's the music Toni and Matthew will be walking in to:</p>
    <ol style="text-align:left;margin:4px auto;max-width:280px">${(M.intro || []).map((x, i) => `<li><b>${esc(x[0])}</b><br>${esc(x[1])}</li>`).join("")}</ol>
    <p class="muted">You can mute it any time with the 🔊 button at the bottom right.</p></div>
    <button class="bigbtn" id="mp"><span class="bi">▶️</span><span><b>Play the music</b><small>Starts now</small></span></button>
    <button class="linkbtn" id="mn">Not now</button>`;
  const end = off => { S.musicAsked = true; S.musicOff = off; save(); o.remove(); then(); };
  $("#mp", o).onclick = () => { end(false); musicStart(); };
  $("#mn", o).onclick = () => end(true);
}
function initMusic() {
  const M = W.bgMusic; if (!M || !(M.tracks || []).length) return;
  const btn = document.createElement("button"); btn.id = "mbtn"; document.body.appendChild(btn);
  bgm = new Audio(); bgm.preload = "none"; bgm.volume = M.volume || 0.4; bgm.playsInline = true;
  const draw = () => { btn.textContent = bgmOn ? "🔊" : "🔇"; btn.setAttribute("aria-label", bgmOn ? "Mute music" : "Play music"); btn.classList.toggle("off", !bgmOn); };
  const play = () => { bgm.src = M.tracks[bgmI % M.tracks.length]; return bgm.play().then(() => { bgmOn = true; draw(); }).catch(() => { bgmOn = false; draw(); }); };
  bgm.addEventListener("ended", () => { bgmI++; play(); });
  btn.onclick = e => { e.stopPropagation(); if (bgmOn) { bgm.pause(); bgmOn = false; S.musicOff = true; draw(); } else { S.musicOff = false; if (bgm.src) bgm.play().then(() => { bgmOn = true; draw(); }).catch(() => play()); else play(); } save(); };
  musicStart = () => { if (bgmOn) return; if (bgm.src) bgm.play().then(() => { bgmOn = true; draw(); }).catch(() => play()); else play(); };
  // Phones only allow sound after a touch, so for guests who already chose music, the first tap anywhere starts it.
  const first = () => { document.removeEventListener("pointerdown", first, true); if (S.musicAsked && !S.musicOff && !bgmOn) musicStart(); };
  document.addEventListener("pointerdown", first, true);
  draw();
  let was = false; document.addEventListener("visibilitychange", () => { if (document.hidden) { was = bgmOn; } else if (was && !S.musicOff) bgm.play().then(() => { bgmOn = true; draw(); }).catch(() => { bgmOn = false; draw(); }); });
}
initMusic();
refreshBooth();
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
go("home");
setTimeout(startup, 400);
const refreshHunt = () => { const before = JSON.stringify(HUNT); loadHunt().then(ok => { if (ok && JSON.stringify(HUNT) !== before && (current === "hunt" || current === "home")) go(current); }); };
refreshHunt();
document.addEventListener("visibilitychange", () => { if (!document.hidden) refreshHunt(); });
})();
