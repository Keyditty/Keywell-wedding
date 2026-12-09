// Snapchat-style photo-booth filters: full-frame 1080x1440 SVG overlays with transparent centers.
// Each filter: { id, name, icon, svg(W) } where W = window.WEDDING.
(function () {
  const SCRIPT = "Snell Roundhand,Brush Script MT,cursive", SANS = "-apple-system,Helvetica Neue,Arial,sans-serif";
  const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const T = (x, y, size, text, o = {}) => `<text x="${x}" y="${y}" font-size="${size}" font-family="${o.font || SANS}" font-weight="${o.w || 800}" fill="${o.fill || "#fff"}" text-anchor="${o.a || "middle"}"${o.stroke ? ` stroke="${o.stroke}" stroke-width="${o.sw || 8}" stroke-linejoin="round" paint-order="stroke"` : ""}${o.ls ? ` letter-spacing="${o.ls}"` : ""}>${esc(text)}</text>`;
  const emo = (x, y, size, e, rot = 0) => `<text x="${x}" y="${y}" font-size="${size}" text-anchor="middle" transform="rotate(${rot} ${x} ${y})">${e}</text>`;
  const svg = body => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1440" width="1080" height="1440">${body}</svg>`;
  const names = W => `${W.names[0]} & ${W.names[1]}`;
  const dateStr = "December 11, 2026";
  // points along the inside edge of the frame (clockwise), spaced by step
  const edge = (inset, step) => { const p = [], x0 = inset, y0 = inset, x1 = 1080 - inset, y1 = 1440 - inset;
    for (let x = x0; x < x1; x += step) p.push([x, y0, 0]); for (let y = y0; y < y1; y += step) p.push([x1, y, 90]);
    for (let x = x1; x > x0; x -= step) p.push([x, y1, 180]); for (let y = y1; y > y0; y -= step) p.push([x0, y, 270]); return p; };
  const flower = (x, y, r, c, c2) => { let s = ""; for (let i = 0; i < 5; i++) { const a = i * 72 * Math.PI / 180; s += `<circle cx="${(x + Math.cos(a) * r).toFixed(1)}" cy="${(y + Math.sin(a) * r).toFixed(1)}" r="${r * .75}" fill="${c}"/>`; } return s + `<circle cx="${x}" cy="${y}" r="${r * .55}" fill="${c2}"/>`; };
  const leaf = (x, y, rot, len, c) => `<ellipse cx="${x}" cy="${y}" rx="${len}" ry="${len * .38}" fill="${c}" transform="rotate(${rot} ${x} ${y})"/>`;
  const frameRect = (inset, bottom, fill) => `<path fill-rule="evenodd" fill="${fill}" d="M0 0H1080V1440H0Z M${inset} ${inset}H${1080 - inset}V${1440 - bottom}H${inset}Z"/>`;

  const FILTERS = [
    { id: "none", name: "No filter", icon: "🚫", svg: () => "" },

    { id: "wedding", name: "Our Wedding", icon: "💍", svg: W => svg(
      `<defs><filter id="sh"><feDropShadow dx="0" dy="0" stdDeviation="8" flood-opacity=".25"/></filter></defs>
      <g filter="url(#sh)">${frameRect(48, 330, "#fffdf9")}</g>
      <rect x="48" y="48" width="984" height="1062" fill="none" stroke="#ffc2d9" stroke-width="4"/>
      ${T(540, 1215, 74, `${names(W)}'s Wedding`, { font: SCRIPT, fill: "#128a55", w: 700 })}
      ${T(540, 1282, 44, `${dateStr} · Key West, Florida`, { fill: "#ff5fa2", w: 700 })}
      ${T(540, 1345, 40, W.hashtag, { fill: "#8a8a8a", w: 600, ls: 2 })}
      ${emo(150, 1370, 56, "💗")}${emo(930, 1370, 56, "🌴")}`) },

    { id: "smathers", name: "Smathers Beach", icon: "🌺", svg: W => { const r = rng(7); let g = "";
      edge(30, 46).forEach(([x, y, a], i) => { const jitter = (r() - .5) * 26; const c = ["#2fa66a", "#1f8f58", "#5cc18a", "#168a52"][i % 4]; const rot = a + 40 * (i % 2 ? 1 : -1) + (r() - .5) * 40; g += leaf(x + jitter * Math.cos(a * Math.PI / 180 + 1.57), y + jitter * Math.sin(a * Math.PI / 180 + 1.57), rot, 44 + r() * 18, c); });
      edge(36, 138).forEach(([x, y], i) => { g += flower(x, y, 17 + (i % 3) * 3, i % 2 ? "#ff7eb6" : "#fff", i % 2 ? "#ffe14d" : "#ffb3d1"); });
      return svg(`${g}
      <rect x="140" y="80" width="800" height="210" rx="40" fill="#fff" opacity=".86"/>
      ${T(540, 190, 104, names(W), { font: SCRIPT, fill: "#128a55", w: 700 })}
      ${T(540, 252, 40, "are getting married!", { fill: "#ff5fa2", w: 700 })}
      <rect x="110" y="1090" width="860" height="280" rx="40" fill="#fff" opacity=".88"/>
      ${T(540, 1160, 56, "Smathers Beach · Entrance 8", { fill: "#128a55" })}
      ${T(540, 1224, 46, "Friday, December 11, 2026 · 4:30 PM", { fill: "#ff5fa2", w: 700 })}
      ${T(540, 1282, 40, "Key West, Florida", { fill: "#555", w: 600 })}
      ${T(540, 1340, 38, W.hashtag, { fill: "#128a55", w: 700, ls: 2 })}`); } },

    { id: "keywest", name: "Key West Keywells", icon: "🐚", svg: W => svg(
      `<defs><linearGradient id="sun" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff7eb6" stop-opacity=".85"/><stop offset=".6" stop-color="#ffb347" stop-opacity=".35"/><stop offset="1" stop-color="#ffb347" stop-opacity="0"/></linearGradient>
      <linearGradient id="sea" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#0fa3b1" stop-opacity=".85"/><stop offset="1" stop-color="#0fa3b1" stop-opacity="0"/></linearGradient></defs>
      <rect width="1080" height="330" fill="url(#sun)"/><rect y="1100" width="1080" height="340" fill="url(#sea)"/>
      ${T(540, 150, 140, "KEY WEST", { fill: "#fff", stroke: "#0fa3b1", sw: 16, ls: 6 })}
      <rect x="250" y="178" width="580" height="64" rx="32" fill="#ff5fa2"/>${T(540, 224, 36, "CONCH REPUBLIC · EST. 1982", { ls: 3 })}
      ${emo(110, 330, 170, "🌴", -8)}${emo(985, 330, 170, "🌴", 8)}
      ${emo(130, 1090, 120, "🐓")}${emo(130, 1250, 110, "🐚", -10)}${emo(260, 1210, 90, "🐈")}${emo(960, 780, 100, "🌺", 10)}
      <g transform="translate(790 1010)"><rect width="230" height="62" rx="10" fill="#14313a"/><rect y="62" width="230" height="46" fill="#ffd23f"/><rect y="108" width="230" height="86" rx="0" fill="#e63946"/>
      <rect y="194" width="230" height="22" rx="8" fill="#14313a"/>
      ${T(115, 38, 24, "SOUTHERNMOST", { fill: "#fff", w: 800 })}${T(115, 54, 15, "CONTINENTAL U.S.A.", { fill: "#fff", w: 600 })}${T(115, 96, 26, "★ ★ ★", { fill: "#14313a" })}
      ${T(115, 148, 34, "90 MILES", { fill: "#fff" })}${T(115, 180, 30, "TO CUBA", { fill: "#fff" })}</g>
      <g transform="translate(900 640)"><circle r="62" fill="#9be15d" stroke="#fff" stroke-width="8"/><circle r="46" fill="#d6f5a3"/>${[0, 45, 90, 135].map(a => `<line x1="-46" y1="0" x2="46" y2="0" stroke="#9be15d" stroke-width="5" transform="rotate(${a})"/>`).join("")}</g>
      ${T(540, 1330, 76, "Key West Keywells", { font: SCRIPT, fill: "#fff", stroke: "#0b6e78", sw: 10, w: 700 })}
      ${T(540, 1390, 38, `Dec 11, 2026 · ${W.hashtag}`, { fill: "#fff", stroke: "#0b6e78", sw: 8, w: 700 })}`) },

    { id: "bikini", name: "Bikini Bottom Wedding Guest", icon: "🧽", svg: W => { const r = rng(11); let b = "";
      for (let i = 0; i < 26; i++) { const left = i % 2, x = left ? 30 + r() * 150 : 900 + r() * 150, y = 200 + r() * 1000, rr = 14 + r() * 38; b += `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${rr.toFixed(0)}" fill="#bdf0ff" fill-opacity=".25" stroke="#fff" stroke-width="4"/><circle cx="${(x - rr * .35).toFixed(0)}" cy="${(y - rr * .35).toFixed(0)}" r="${(rr * .2).toFixed(0)}" fill="#fff" opacity=".9"/>`; }
      const im = (id, x, y, w, rot = 0) => `<image href="${artUrl(id)}" x="${x}" y="${y}" width="${w}" height="${(w * artAspect(id)).toFixed(0)}" transform="rotate(${rot} ${x + w / 2} ${y + w * artAspect(id) / 2})"/>`;
      const weed = [60, 150, 240, 840, 930, 1010].map((x, i) => `<path d="M${x} 1440 C${x - 40} 1340 ${x + 40} 1290 ${x} 1200 C${x - 30} 1150 ${x + 30} 1130 ${x} 1080" fill="none" stroke="${i % 2 ? "#2fa66a" : "#1f8f58"}" stroke-width="22" stroke-linecap="round"/>`).join("");
      return svg(`<rect y="1160" width="1080" height="280" fill="#f2d49b" opacity=".9"/><path d="M0 1160 Q135 1120 270 1160 T540 1160 T810 1160 T1080 1160 V1190 H0Z" fill="#f2d49b" opacity=".9"/>${weed}${b}
      <rect x="130" y="60" width="820" height="200" rx="44" fill="#ffe14d" stroke="#14313a" stroke-width="10"/>
      ${T(540, 150, 92, "Bikini Bottom", { font: SCRIPT, fill: "#e63946", w: 700 })}${T(540, 222, 46, "Wedding Guest", { fill: "#14313a" })}
      ${im("jelly", 20, 300, 190, -10)}${im("star", 850, 290, 190, 12)}${im("pineapple", 20, 960, 170, -6)}${im("sponge", 860, 940, 190, 6)}
      ${T(540, 1330, 52, "Key West · December 11, 2026", { fill: "#14313a", stroke: "#fff", sw: 10 })}${T(540, 1394, 42, W.hashtag, { fill: "#14313a", stroke: "#fff", sw: 8, ls: 2 })}`); } },

    { id: "prestige", name: "Prestige Worldwide Wedding Division", icon: "🥁", svg: W => svg(
      `${frameRect(26, 26, "#14131a")}<rect x="26" y="26" width="1028" height="1388" fill="none" stroke="#d4af37" stroke-width="8"/><rect x="40" y="40" width="1000" height="1360" fill="none" stroke="#d4af37" stroke-width="2"/>
      <rect x="0" y="80" width="1080" height="190" fill="#14131a" opacity=".92"/><rect x="0" y="80" width="1080" height="8" fill="#d4af37"/><rect x="0" y="262" width="1080" height="8" fill="#d4af37"/>
      ${T(540, 190, 84, "PRESTIGE WORLDWIDE", { fill: "#d4af37", ls: 2 })}${T(540, 244, 34, "WEDDING DIVISION", { fill: "#fff", ls: 8, w: 700 })}
      <rect x="0" y="1090" width="1080" height="290" fill="#14131a" opacity=".92"/><rect x="0" y="1090" width="1080" height="8" fill="#d4af37"/><rect x="0" y="1372" width="1080" height="8" fill="#d4af37"/>
      ${T(540, 1170, 78, names(W).toUpperCase(), { fill: "#fff", ls: 4 })}${T(540, 1230, 40, "KEY WEST · DECEMBER 11, 2026", { fill: "#d4af37", ls: 3 })}
      ${T(540, 1296, 36, "“Did we just become best friends?” — “Yep!”", { fill: "#fff", w: 600 })}${T(540, 1346, 32, W.hashtag, { fill: "#d4af37", w: 700, ls: 2 })}
      ${emo(110, 380, 110, "🥁", -10)}${emo(970, 380, 110, "🍷", 10)}${emo(110, 1020, 100, "🚤", -8)}${emo(970, 1020, 100, "🎤", 8)}`) },

    { id: "afar", name: "Celebrating From Afar", icon: "💗", svg: W => svg(
      `<defs><filter id="sh"><feDropShadow dx="0" dy="0" stdDeviation="8" flood-opacity=".25"/></filter></defs>
      <g filter="url(#sh)">${frameRect(48, 330, "#fffdf9")}</g><rect x="48" y="48" width="984" height="1062" fill="none" stroke="#ffc2d9" stroke-width="4"/>
      ${T(540, 1205, 70, "Celebrating From Afar", { font: SCRIPT, fill: "#128a55", w: 700 })}
      ${T(540, 1270, 42, `${names(W)}'s Wedding · Dec 11, 2026`, { fill: "#ff5fa2", w: 700 })}
      ${T(540, 1325, 38, "Miles apart, together at heart", { fill: "#777", w: 600 })}${T(540, 1380, 36, W.hashtag, { fill: "#128a55", w: 700, ls: 2 })}
      ${emo(130, 1380, 56, "✈️")}${emo(950, 1380, 56, "💗")}`) },

    { id: "spirit", name: "I Was There in Spirit", icon: "✨", svg: W => { const r = rng(5); let sp = ""; for (let i = 0; i < 40; i++) sp += emo(Math.round(r() * 1000 + 40), Math.round(r() < .5 ? r() * 360 + 100 : r() * 300 + 1000), 34 + r() * 40, "✨");
      return svg(`<defs><radialGradient id="gl" cx=".5" cy=".5" r=".75"><stop offset=".55" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity=".85"/></radialGradient></defs>
      <rect width="1080" height="1440" fill="url(#gl)"/>${sp}
      <ellipse cx="540" cy="300" rx="190" ry="42" fill="none" stroke="#ffd23f" stroke-width="22"/><ellipse cx="540" cy="300" rx="190" ry="42" fill="none" stroke="#fff3a8" stroke-width="8"/>
      ${T(540, 150, 108, "I Was There", { font: SCRIPT, fill: "#fff", stroke: "#ff5fa2", sw: 20, w: 700 })}${T(540, 232, 68, "in Spirit", { font: SCRIPT, fill: "#fff", stroke: "#ff5fa2", sw: 16, w: 700 })}
      ${T(540, 1290, 54, `${names(W)}'s Wedding`, { fill: "#fff", stroke: "#128a55", sw: 12 })}${T(540, 1352, 40, `Key West · Dec 11, 2026 · ${W.hashtag}`, { fill: "#fff", stroke: "#128a55", sw: 10, w: 700 })}`); } },

    { id: "catalina", name: "Catalina Wedding Mixer Guest", icon: "🍷", svg: W => svg(
      `${frameRect(26, 26, "#1b1f4b")}<rect x="26" y="26" width="1028" height="1388" fill="none" stroke="#d4af37" stroke-width="8"/>
      <rect x="0" y="90" width="1080" height="200" fill="#1b1f4b" opacity=".94"/><rect x="0" y="90" width="1080" height="7" fill="#d4af37"/><rect x="0" y="283" width="1080" height="7" fill="#d4af37"/>
      ${T(540, 185, 76, "CATALINA WEDDING MIXER", { fill: "#d4af37", ls: 2 })}${T(540, 245, 40, "OFFICIAL GUEST", { fill: "#fff", ls: 10, w: 700 })}
      <rect x="0" y="1100" width="1080" height="270" fill="#1b1f4b" opacity=".94"/><rect x="0" y="1100" width="1080" height="7" fill="#d4af37"/><rect x="0" y="1363" width="1080" height="7" fill="#d4af37"/>
      ${T(540, 1185, 70, names(W).toUpperCase(), { fill: "#fff", ls: 4 })}${T(540, 1245, 38, "KEY WEST · DECEMBER 11, 2026", { fill: "#d4af37", ls: 3 })}${T(540, 1310, 34, "Boats, wine, and a wedding.", { fill: "#fff", w: 600 })}
      ${emo(120, 400, 110, "🍷", -10)}${emo(960, 400, 110, "🥂", 10)}${emo(120, 1000, 100, "🚤", -6)}${emo(960, 1000, 100, "🎶", 8)}`) },

    { id: "portrait", name: "Step Brothers Portrait", icon: "👔", hint: "Line up your two faces in the ovals!", svg: W => { const r = rng(21); let hair1 = "", hair2 = "";
      const curls = (cx, cy, rx, ry, col, n) => { let o = ""; for (let i = 0; i < n; i++) { const a = Math.PI * (1.05 + .9 * i / (n - 1)), x = cx + Math.cos(a) * (rx + 10 + r() * 20), y = cy + Math.sin(a) * (ry + 6 + r() * 18); o += `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${(34 + r() * 20).toFixed(0)}" fill="${col}"/>`; } return o + `<ellipse cx="${cx}" cy="${cy - ry + 18}" rx="${rx + 20}" ry="60" fill="${col}"/>`; };
      // Two people, drawn with real proportions: head, neck, sloped shoulders, torso, arms, a hand resting on a shoulder.
      const skin = "#e3b08a", skinD = "#c98f68", ink = "#14316b", shirt = "#b9a9de", shirtD = "#8e7cc0";
      hair1 = curls(400, 380, 124, 158, "#7a4a22", 12); hair2 = curls(680, 850, 134, 170, "#2a1a12", 13);
      const dim = ink;
      const ear = (x, y) => `<ellipse cx="${x}" cy="${y}" rx="17" ry="32" fill="${skin}" stroke="${skinD}" stroke-width="4"/>`;
      return svg(`<defs>
        <radialGradient id="bg" cx=".5" cy=".4" r=".8"><stop offset="0" stop-color="#4b7bc4"/><stop offset="1" stop-color="#173a7a"/></radialGradient>
        <pattern id="arg1" width="100" height="130" patternUnits="userSpaceOnUse"><rect width="100" height="130" fill="#4a4d3e"/><polygon points="50,0 100,65 50,130 0,65" fill="#8a8a74" opacity=".55"/><polygon points="50,25 78,65 50,105 22,65" fill="#6b3f35"/><path d="M0 0 L100 130 M100 0 L0 130" stroke="#d9d3b8" stroke-width="3" opacity=".6"/></pattern>
        <pattern id="arg2" width="110" height="140" patternUnits="userSpaceOnUse"><rect width="110" height="140" fill="#5d1f3d"/><polygon points="55,0 110,70 55,140 0,70" fill="#9b8f86" opacity=".6"/><polygon points="55,28 86,70 55,112 24,70" fill="#6f7a5c"/><path d="M0 0 L110 140 M110 0 L0 140" stroke="#e5d9c9" stroke-width="3" opacity=".6"/></pattern>
        <mask id="m"><rect width="1080" height="1440" fill="#fff"/><ellipse cx="400" cy="380" rx="122" ry="158" fill="#000"/><ellipse cx="680" cy="850" rx="132" ry="170" fill="#000"/></mask></defs>
      <g mask="url(#m)" stroke-linejoin="round" stroke-linecap="round">
        <rect width="1080" height="1440" fill="url(#bg)"/>${Array.from({ length: 14 }, () => `<circle cx="${(r() * 1080).toFixed(0)}" cy="${(r() * 1440).toFixed(0)}" r="${(90 + r() * 160).toFixed(0)}" fill="#fff" opacity=".05"/>`).join("")}
        <!-- back person: hair, ears, neck, shirt with sloped shoulders, argyle vest, collar -->
        ${hair1}${ear(272, 392)}${ear(528, 392)}
        <path d="M345 520 L335 640 Q400 690 465 640 L455 520Z" fill="${skin}" stroke="${skinD}" stroke-width="4"/>
        <path d="M335 632 Q215 640 150 690 Q105 725 100 810 L92 1440 H708 L700 810 Q695 725 650 690 Q585 640 465 632 Q400 700 335 632Z" fill="${shirt}" stroke="${ink}" stroke-width="5"/>
        <path d="M222 1440 L238 790 Q262 700 345 655 L400 790 L455 655 Q538 700 562 790 L578 1440Z" fill="url(#arg1)" stroke="#2c2e24" stroke-width="5"/>
        <path d="M335 632 L400 770 L465 632 L440 612 L400 660 L360 612Z" fill="#e4dcf5" stroke="${ink}" stroke-width="4"/>
        <!-- front person: hair, ears, neck, shirt, vest, collar -->
        ${hair2}${ear(542, 862)}${ear(818, 862)}
        <path d="M620 1000 L610 1125 Q680 1175 750 1125 L740 1000Z" fill="${skin}" stroke="${skinD}" stroke-width="4"/>
        <path d="M612 1118 Q500 1130 440 1175 Q392 1210 388 1295 L378 1440 H1010 L1002 1295 Q998 1210 950 1175 Q880 1130 748 1118 Q680 1190 612 1118Z" fill="${shirt}" stroke="${ink}" stroke-width="5"/>
        <path d="M505 1440 L510 1240 Q525 1175 620 1140 L680 1270 L740 1140 Q835 1175 850 1240 L855 1440Z" fill="url(#arg2)" stroke="#2f0f20" stroke-width="5"/>
        <path d="M612 1118 L680 1250 L748 1118 L724 1098 L680 1142 L636 1098Z" fill="#e4dcf5" stroke="${ink}" stroke-width="4"/>
        <!-- back person's bent arm: forearm crosses to rest his hand on the front person's shoulder -->
        <path d="M95 1010 Q120 1000 150 1010 L455 1080 L440 1170 L120 1110Q92 1080 95 1010Z" fill="${shirt}" stroke="${ink}" stroke-width="5"/>
        <path d="M418 1074 L470 1086 L452 1176 L400 1164Z" fill="${shirtD}" stroke="${ink}" stroke-width="5"/>
        <g stroke="${ink}" stroke-width="5"><path d="M462 1080 Q520 1060 548 1092 L560 1148 Q500 1190 452 1170Z" fill="${skin}"/><path d="M505 1076 L520 1150 M530 1084 L540 1156 M552 1100 L556 1156" fill="none" stroke="${skinD}" stroke-width="4"/></g>
      </g>
      <ellipse cx="400" cy="380" rx="122" ry="158" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="5" stroke-dasharray="14 10"/><ellipse cx="680" cy="850" rx="132" ry="170" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="5" stroke-dasharray="14 10"/>`); } },

    { id: "argyle", name: "Argyle Portrait", icon: "🧥", hint: "Line up your two faces in the openings!", png: "assets/filters/argyle.webp", svg: () => "" },
    { id: "married", name: "Just Married", icon: "🎉", svg: W => { const r = rng(3), cols = ["#ff5fa2", "#22b573", "#ffd23f", "#4aa3df", "#fff", "#ffc2d9"]; let c = "";
      for (let i = 0; i < 120; i++) { const x = r() * 1080, y = r() < .5 ? r() * 360 : 1080 + r() * 360, w = 12 + r() * 22; c += `<rect x="${x.toFixed(0)}" y="${y.toFixed(0)}" width="${w.toFixed(0)}" height="${(w * .5).toFixed(0)}" rx="3" fill="${cols[i % 6]}" transform="rotate(${(r() * 360).toFixed(0)} ${x.toFixed(0)} ${y.toFixed(0)})"/>`; }
      let p = ""; for (let i = 0; i < 9; i++) { const x = i * 135, sag = 40 + Math.sin(i / 8 * Math.PI) * 50; p += `<path d="M${x} 40 Q${x + 67} ${40 + sag * .9} ${x + 135} 40" fill="none" stroke="#fff" stroke-width="4"/>`; for (let k = 0; k < 4; k++) { const t = (k + .6) / 4.2, px = x + 135 * t, py = 40 + 2 * t * (1 - t) * sag * .9 * 1.0 * 1.1; p += `<polygon points="${(px - 26).toFixed(0)},${py.toFixed(0)} ${(px + 26).toFixed(0)},${py.toFixed(0)} ${px.toFixed(0)},${(py + 62).toFixed(0)}" fill="${cols[(i * 4 + k) % 4]}"/>`; } }
      return svg(`${c}${p}
      ${T(540, 1230, 170, "Just Married!", { font: SCRIPT, fill: "#fff", stroke: "#ff5fa2", sw: 22, w: 700 })}
      ${T(540, 1318, 54, names(W), { fill: "#fff", stroke: "#128a55", sw: 12 })}${T(540, 1382, 40, `${W.hashtag} · Key West`, { fill: "#fff", stroke: "#128a55", sw: 10, w: 700, ls: 2 })}`); } }
  ];
  const cache = {};
  window.FILTERS = FILTERS;
  window.filterSvg = id => { const f = FILTERS.find(x => x.id === id); return f ? f.svg(window.WEDDING) : ""; };
  window.filterUrl = id => { const f = FILTERS.find(x => x.id === id); return f && f.png ? f.png : "data:image/svg+xml;charset=utf-8," + encodeURIComponent(window.filterSvg(id)); };
  window.filterImg = id => cache[id] || (cache[id] = new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = window.filterUrl(id); }));
})();
