/* M.A. Construction Services — page behavior */
(function () {
  const D = window.MA, S = window.MAScenes;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const seg = (p, a, b) => clamp((p - a) / (b - a));
  const money = (n, short) => {
    if (!isFinite(n)) return "—";
    const neg = n < 0; n = Math.abs(n);
    let s;
    if (short && n >= 1000) s = "$" + (n >= 1e6 ? (n / 1e6).toFixed(2) + "M" : Math.round(n / 1000) + "K");
    else s = "$" + Math.round(n).toLocaleString("en-US");
    return (neg ? "−" : "") + s;
  };
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const TYPE = { flip: "Fix & flip", rental: "Rental / DSCR", makeready: "Make-ready", prelisting: "Pre-listing" };

  /* ---------- ribbon, nav, menu ---------- */
  const _rb = $("#ribbonClose"); if (_rb) _rb.addEventListener("click", () => ($("#ribbon").hidden = true));
  const nav = $("#nav");
  addEventListener("scroll", () => nav.classList.toggle("scrolled", scrollY > 10), { passive: true });
  const menu = $("#mobileMenu");
  const setMenu = (open) => { menu.hidden = !open; $("#menuBtn").setAttribute("aria-expanded", open); document.body.style.overflow = open ? "hidden" : ""; };
  $("#menuBtn").addEventListener("click", () => setMenu(true));
  $("#menuClose").addEventListener("click", () => setMenu(false));
  $$("a", menu).forEach((a) => a.addEventListener("click", () => setMenu(false)));


  /* ---------- reveal on scroll (content visible at rest) ---------- */
  function observeReveals(root = document) {
    if (reduced) return;
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px" });
    $$(".rv", root).forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.top < innerHeight && r.bottom > 0) return; // already on screen: leave as-is
      io.observe(el);
    });
  }

  /* ---------- before/after slider ---------- */
  function initBA(el, before, after, label) {
    el.innerHTML = `<div class="layer after">${S.render(after, label + " after")}</div>
      <div class="layer before">${S.render(before, label + " before")}</div>
      <div class="ba-line"></div><span class="ba-tag b">Before</span><span class="ba-tag a">After</span>
      <button class="ba-knob" type="button" role="slider" aria-label="${label}: drag to compare before and after" aria-valuemin="0" aria-valuemax="100" aria-valuenow="50">⟷</button>`;
    const knob = $(".ba-knob", el);
    let pos = 50, dragging = false, touched = false;
    const set = (v) => { pos = clamp(v, 0, 100); el.style.setProperty("--pos", pos + "%"); knob.setAttribute("aria-valuenow", Math.round(pos)); };
    const fromX = (x) => { const r = el.getBoundingClientRect(); set(((x - r.left) / r.width) * 100); };
    el.addEventListener("pointerdown", (e) => { dragging = true; touched = true; el.setPointerCapture(e.pointerId); fromX(e.clientX); });
    el.addEventListener("pointermove", (e) => dragging && fromX(e.clientX));
    ["pointerup", "pointercancel"].forEach((t) => el.addEventListener(t, () => (dragging = false)));
    knob.addEventListener("keydown", (e) => {
      const k = { ArrowLeft: -5, ArrowRight: 5, Home: -100, End: 100 }[e.key];
      if (k !== undefined) { e.preventDefault(); touched = true; set(pos + k); }
    });
    set(50);
    return {
      set,
      sweep() {
        if (reduced) return;
        const keys = [[0, 50], [900, 88], [2100, 12], [3000, 50]];
        const t0 = performance.now();
        const step = (t) => {
          if (touched) return;
          const dt = t - t0;
          let i = keys.findIndex((k) => k[0] > dt);
          if (i === -1) { set(50); return; }
          const [ta, va] = keys[i - 1], [tb, vb] = keys[i];
          const q = (dt - ta) / (tb - ta), e = q < .5 ? 2 * q * q : 1 - Math.pow(-2 * q + 2, 2) / 2;
          set(va + (vb - va) * e);
          requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      }
    };
  }

  /* ---------- hero ---------- */
  $("#heroCap").textContent = D.hero.caption;
  $("#heroPlace").textContent = D.hero.place;
  const heroBA = initBA($("#heroBA"), D.hero.before, D.hero.after, D.hero.caption);
  setTimeout(() => heroBA.sweep(), 700);

  /* ---------- ticker ---------- */
  const tick = ["Full gut rehabs", "Kitchens", "Bathrooms", "Shower retiles", "Single-room remodels", "Roofing", "Windows & doors", "HVAC", "Plumbing", "Electrical", "Flooring", "Paint", "Driveways", "Make-ready turns", "Pre-listing refresh", "Permits"];
  $("#ticker").innerHTML = [...tick, ...tick].map((t) => `<span>${t}</span>`).join("");

  /* ---------- walk counter ---------- */
  let hc = 3;
  const houseIcon = `<svg viewBox="0 0 46 42" fill="none" stroke="#1b1c19" stroke-width="1.4"><path d="M4 20 L23 4 L42 20"/><path d="M9 16 V38 H37 V16"/><rect x="19" y="25" width="8" height="13"/><rect x="12" y="21" width="6" height="6"/><rect x="28" y="21" width="6" height="6"/></svg>`;
  function drawHouses() {
    $("#houseCount").textContent = hc;
    const box = $("#houses"), cur = box.children.length;
    if (hc > cur) for (let i = cur; i < hc; i++) box.insertAdjacentHTML("beforeend", `<div class="house-chip" style="animation-delay:${(i - cur) * 60}ms">${houseIcon}<small>3–12 hrs</small></div>`);
    else while (box.children.length > hc) box.lastElementChild.remove();
    $("#houseNote").innerHTML = `<b>${hc} ${hc === 1 ? "walk" : "walks"}, ${hc} ${hc === 1 ? "estimate" : "estimates"}.</b> No charge, and each estimate is usually in your hand within 3 hours of its walk. Never more than 12.`;
  }
  $("#hcMinus").addEventListener("click", () => { hc = Math.max(1, hc - 1); drawHouses(); });
  $("#hcPlus").addEventListener("click", () => { hc = Math.min(10, hc + 1); drawHouses(); });
  drawHouses();

  /* ---------- surprises sheet ---------- */
  const SUR = [
    ["Range needs a new 240V / 50A circuit", 1100],
    ["Dryer vent isn't ducted to the exterior", 650],
    ["No GFCI protection in kitchen and baths", 450],
    ["Water heater missing drain pan and expansion tank", 550],
    ["Double-tapped breakers in the panel", 400],
    ["Soft subfloor under the toilet", 1200],
    ["Rotted fascia and soffit at the back eave", 1400]
  ];
  const sheet = $("#sheet");
  $("#surprises").innerHTML = SUR.map(([t, c]) => `<li><span class="mk" aria-hidden="true"></span><span class="what">${t}</span><span class="cost" data-c="${c}"></span></li>`).join("");
  let sheetVal = 0;
  function tween(el, from, to, fmt, ms = 700) {
    if (reduced) { el.textContent = fmt(to); return; }
    const t0 = performance.now();
    const step = (t) => { const q = clamp((t - t0) / ms); const e = 1 - Math.pow(1 - q, 3); el.textContent = fmt(from + (to - from) * e); if (q < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }
  function setSheet(mode) {
    sheet.dataset.mode = mode;
    $$(".seg button", sheet).forEach((b) => b.setAttribute("aria-pressed", b.dataset.mode === mode));
    $$("#surprises li").forEach((li) => {
      const c = +$(".cost", li).dataset.c;
      $(".mk", li).textContent = mode === "ma" ? "✓" : "!";
      $(".cost", li).textContent = mode === "ma" ? "In your bid" : "+" + money(c);
    });
    const total = mode === "ma" ? 0 : SUR.reduce((a, s) => a + s[1], 0);
    $("#sheetFootLbl").textContent = mode === "ma" ? "Surprises after you close" : "Change orders after you close";
    tween($("#sheetTotal"), sheetVal, total, (v) => money(v));
    sheetVal = total;
  }
  let sheetTouched = false;
  const settleHint = () => { $("#sheetHint").classList.add("done"); $$(".seg button", sheet).forEach((b) => b.classList.remove("pulse")); };
  $$(".seg button", sheet).forEach((b) => b.addEventListener("click", () => { sheetTouched = true; settleHint(); setSheet(b.dataset.mode); }));
  setSheet("typical");
  // Show the payoff once on its own: typical bid first, then the M.A. walk
  new IntersectionObserver((es, o) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    o.disconnect();
    setTimeout(() => { if (!sheetTouched) setSheet("ma"); }, reduced ? 600 : 2200);
  }), { threshold: .6 }).observe(sheet);

  /* ---------- gallery ---------- */
  const SPANS = [7, 5, 5, 7, 4, 4, 4];
  const touch = window.matchMedia("(hover: none)").matches;
  function placardNums(p) {
    if (p.purchase && p.arv) return `Before <b>${money(p.purchase, true)}</b><br>After <b>${money(p.arv, true)}</b>`;
    if (p.rentBefore) return `Rent <b>${money(p.rentBefore)} → ${money(p.rentAfter)}</b>`;
    if (p.arv) return `After <b>${money(p.arv, true)}</b>`;
    return "";
  }
  const gal = $("#galleryGrid");
  gal.innerHTML = D.projects.map((p, i) => `
    <button class="piece rv ${p.before ? "" : "no-before"}" type="button" data-id="${p.id}" data-type="${p.type}" aria-label="Open ${p.name}">
      <div class="piece-frame">
        <div class="layer after">${S.render(p.after, p.name + " after")}</div>
        <div class="layer before">${S.render(p.before, p.name + " before")}</div>
        <span class="piece-hint">${touch ? "Tap to open" : "Hover for before"}</span>
        <span class="piece-open" aria-hidden="true">↗</span>
      </div>
      <div class="placard">
        <h3>${p.name}</h3>
        <span class="meta">${p.city}, TX · ${TYPE[p.type]}</span>
        <span class="num">${placardNums(p)}</span>
      </div>
    </button>`).join("");
  function layoutGallery(filter) {
    let n = 0;
    $$(".piece", gal).forEach((el) => {
      const show = filter === "all" || el.dataset.type === filter;
      el.classList.toggle("hide", !show);
      if (show) el.style.setProperty("--span", SPANS[n++ % SPANS.length]);
    });
    // a lone item in the last row spans full width; two split evenly
    const vis = $$(".piece:not(.hide)", gal);
    if (vis.length === 1) vis[0].style.setProperty("--span", 12);
    if (vis.length === 2) vis.forEach((v) => v.style.setProperty("--span", 6));
    if (vis.length === 3) vis.forEach((v, i) => v.style.setProperty("--span", i === 0 ? 12 : 6));
  }
  $$("#filters .chip").forEach((c) => c.addEventListener("click", () => {
    $$("#filters .chip").forEach((x) => x.setAttribute("aria-pressed", x === c));
    layoutGallery(c.dataset.f);
  }));
  layoutGallery("all");

  /* ---------- room by room ---------- */
  const rt = $("#roomsTrack");
  rt.innerHTML = (D.rooms || []).map((r, i) => `<figure class="room"><div class="ba" id="room${i}"></div>
    <figcaption class="room-cap"><h3>${r.name}</h3><span>${r.city}, TX</span></figcaption>
    <div class="room-tags">${r.tags.map((t) => `<span>${t}</span>`).join("")}</div></figure>`).join("");
  (D.rooms || []).forEach((r, i) => initBA($("#room" + i), r.before, r.after, r.name));
  const roomStep = (dir) => { const c = $(".room", rt); if (c) rt.scrollBy({ left: dir * (c.offsetWidth + 24), behavior: reduced ? "auto" : "smooth" }); };
  $("#roomsPrev").addEventListener("click", () => roomStep(-1));
  $("#roomsNext").addEventListener("click", () => roomStep(1));

  /* ---------- case study dialog ---------- */
  const dlg = $("#caseDlg");
  let caseIdx = 0;
  function openCase(i) {
    caseIdx = (i + D.projects.length) % D.projects.length;
    const p = D.projects[caseIdx];
    const figs = [];
    if (p.purchase) figs.push(["Before value", money(p.purchase)]);
    if (p.arv) figs.push(["After value", money(p.arv), "up"]);
    if (p.rentBefore) figs.push(["Rent before", money(p.rentBefore)], ["Rent after", money(p.rentAfter), "up"]);
    figs.push(["Location", p.city + ", TX"]);
    const stages = ["The walk", "Rough-in", "Turnkey"];
    dlg.innerHTML = `
      <div class="case-bar"><div class="wrap">
        <span class="mono">Project ${caseIdx + 1} of ${D.projects.length} · ${TYPE[p.type]}</span>
        <div class="case-nav">
          <button class="icon-btn" data-go="-1" aria-label="Previous project">←</button>
          <button class="icon-btn" data-go="1" aria-label="Next project">→</button>
          <button class="icon-btn" data-close aria-label="Close">×</button>
        </div>
      </div></div>
      <div class="case-body"><div class="wrap">
        <div class="case-title"><h2>${p.name}</h2><span class="eyebrow">${p.city}, Texas · ${TYPE[p.type]}</span></div>
        <div class="ba" id="caseBA"></div>
        <div class="case-grid">
          <div>
            <p class="lede" style="color:var(--on-light);font-size:clamp(19px,1.6vw,23px)">${p.summary}</p>
            <div class="scope-tags">${p.scope.map((s) => `<span>${s}</span>`).join("")}</div>
            <div class="strip">${(p.progress || []).map((s, k) => `<figure><div class="thumb">${S.render(s, p.name + " " + stages[k])}</div><figcaption>${stages[k] || ""}</figcaption></figure>`).join("")}</div>
          </div>
          <div>
            <div class="figures">${figs.map(([k, v, c]) => `<div class="${c || ""}"><small>${k}</small><b>${v}</b></div>`).join("")}</div>
            <div style="margin-top:32px;display:grid;gap:12px">
              <a class="btn dark" href="#contact" data-intent="property" data-close>Start a project like this</a>
              <p style="font-size:13px;color:var(--on-light-2)">Placeholder project. Real photos and numbers are coming soon.</p>
            </div>
          </div>
        </div>
      </div></div>`;
    initBA($("#caseBA", dlg), p.before, p.after, p.name);
    if (!dlg.open) { dlg.showModal(); document.body.style.overflow = "hidden"; }
    dlg.scrollTop = 0;
  }
  gal.addEventListener("click", (e) => {
    const piece = e.target.closest(".piece");
    if (piece) openCase(D.projects.findIndex((p) => p.id === piece.dataset.id));
  });
  dlg.addEventListener("click", (e) => {
    const go = e.target.closest("[data-go]");
    if (go) openCase(caseIdx + +go.dataset.go);
    if (e.target.closest("[data-close]")) dlg.close();
  });
  dlg.addEventListener("keydown", (e) => {
    if (e.target.closest(".ba-knob")) return;
    if (e.key === "ArrowRight") openCase(caseIdx + 1);
    if (e.key === "ArrowLeft") openCase(caseIdx - 1);
  });
  dlg.addEventListener("close", () => (document.body.style.overflow = ""));

  /* ---------- scroll rebuild ---------- */
  const STAGES = [
    { t: "The walk", d: "Day 0", txt: "We walk it with you before you buy. Every hidden cost we can find goes into the number now, not into a change order later.", get: "Estimate in your hand within 12 hours" },
    { t: "Demo & haul-off", d: "Days 1–3", txt: "Our crews start on day one. The dumpster is on site, haul-off is included, and the site is cleaned up as we go.", get: "Post-demo walkthrough video & photos" },
    { t: "Rough-in", d: "Days 4–9", txt: "Plumbing, electrical and HVAC. Every open wall is photographed before it's closed up.", get: "Behind-the-wall photo archive, kept on file" },
    { t: "Roof, windows & exterior", d: "Days 10–16", txt: "Windows and doors were ordered before closing, so they're on site when we're ready for them.", get: "Progress photos every day we work" },
    { t: "Finishes", d: "Days 17–23", txt: "Everything you chose on your selections sheet, installed as specified. No mid-project calls asking you to pick tile.", get: "Video walkthroughs or FaceTime, anytime" },
    { t: "Turnkey", d: "Days 24–26", txt: "Cleaned, landscaped and irrigation set, with listing photos if you want them. Then the keys go back to you.", get: "Ready to list or lease" }
  ];
  const SHORT = ["Walk", "Demo", "Rough-in", "Exterior", "Finishes", "Turnkey"];
  $("#stageList").innerHTML = STAGES.map((s, i) => `<li><i></i><span>${SHORT[i]}</span></li>`).join("");

  function houseSVG() {
    const O = [{ x0: 300, x1: 410, y0: 420, y1: 510 }, { x0: 440, x1: 550, y0: 420, y1: 510 }, { x0: 610, x1: 680, y0: 420, y1: 556 }, { x0: 790, x1: 930, y0: 430, y1: 556 }];
    const roofY = (x) => 362 - 172 * (1 - Math.abs(x - 600) / 390);
    let studs = "";
    for (let x = 246; x <= 952; x += 30) {
      if (O.some((o) => x > o.x0 - 6 && x < o.x1 + 2)) continue;
      studs += `<rect x="${x}" y="374" width="5" height="180" fill="#d4a867"/>`;
    }
    O.forEach((o) => { studs += `<rect x="${o.x0 - 6}" y="${o.y0 - 14}" width="${o.x1 - o.x0 + 12}" height="14" fill="#c8995a"/><rect x="${o.x0 - 6}" y="${o.y0 - 14}" width="6" height="${556 - o.y0 + 14}" fill="#d4a867"/><rect x="${o.x1}" y="${o.y0 - 14}" width="6" height="${556 - o.y0 + 14}" fill="#d4a867"/>`; if (o.y1 < 550) studs += `<rect x="${o.x0}" y="${o.y1}" width="${o.x1 - o.x0}" height="6" fill="#c8995a"/>`; });
    let truss = `<path d="M222 362 L600 192 L978 362 Z" fill="none" stroke="#c8995a" stroke-width="6"/>`;
    [300, 390, 480, 600, 720, 810, 900].forEach((x) => (truss += `<line x1="${x}" y1="362" x2="${x}" y2="${roofY(x)}" stroke="#c8995a" stroke-width="4"/>`));
    [[300, 390], [390, 480], [480, 600], [720, 600], [810, 720], [900, 810]].forEach(([a, b]) => (truss += `<line x1="${a}" y1="362" x2="${b}" y2="${roofY(b)}" stroke="#c8995a" stroke-width="3"/>`));
    const win = (o) => `<rect x="${o.x0}" y="${o.y0}" width="${o.x1 - o.x0}" height="${o.y1 - o.y0}" fill="url(#hglass)"/><rect x="${o.x0}" y="${o.y0}" width="${o.x1 - o.x0}" height="${o.y1 - o.y0}" fill="none" stroke="#1f201d" stroke-width="9"/><rect x="${(o.x0 + o.x1) / 2 - 3}" y="${o.y0}" width="6" height="${o.y1 - o.y0}" fill="#1f201d"/><polygon points="${o.x0 + 6},${o.y0 + 6} ${o.x0 + 40},${o.y0 + 6} ${o.x0 + 6},${o.y0 + 46}" fill="#fff" opacity=".2"/>`;
    const glow = (o) => `<rect x="${o.x0 + 5}" y="${o.y0 + 5}" width="${o.x1 - o.x0 - 10}" height="${o.y1 - o.y0 - 10}" fill="#f5d796" opacity=".85"/><rect x="${(o.x0 + o.x1) / 2 - 3}" y="${o.y0}" width="6" height="${o.y1 - o.y0}" fill="#1f201d"/>`;
    let weeds = ""; { let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 90; i++) { const x = 230 + r() * 760; if (x > 780 && x < 940) continue; weeds += `<path d="M${x.toFixed(0)} 562 q${(-8 + r() * 16).toFixed(0)} -30 ${(-6 + r() * 12).toFixed(0)} -${(22 + r() * 40).toFixed(0)}" stroke="#7d7d4c" stroke-width="3" fill="none"/>`; } }
    const bush = (x, r, c = "#4f6545") => `<ellipse cx="${x}" cy="${560 - r * .55}" rx="${r}" ry="${r * .8}" fill="${c}"/><ellipse cx="${x - r * .25}" cy="${560 - r * .8}" rx="${r * .5}" ry="${r * .4}" fill="#62795a"/>`;
    return `<svg viewBox="0 0 1200 720" role="img" aria-label="A house being renovated as you scroll" xmlns="http://www.w3.org/2000/svg">
<defs>
  <linearGradient id="hskyA" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8d918f"/><stop offset="1" stop-color="#c9c7bf"/></linearGradient>
  <linearGradient id="hskyB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8eaabd"/><stop offset="1" stop-color="#e3e6df"/></linearGradient>
  <linearGradient id="hskyC" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#26303c"/><stop offset=".6" stop-color="#7a6a63"/><stop offset="1" stop-color="#e2b98a"/></linearGradient>
  <linearGradient id="hglass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3b4650"/><stop offset=".6" stop-color="#62717c"/><stop offset="1" stop-color="#2d353c"/></linearGradient>
  <pattern id="hlap" width="40" height="18" patternUnits="userSpaceOnUse"><rect width="40" height="18" fill="#c6b08a"/><rect y="15" width="40" height="3" fill="#a48d66"/></pattern>
  <pattern id="hbb" width="48" height="40" patternUnits="userSpaceOnUse"><rect width="48" height="40" fill="#f0eee9"/><rect width="6" height="40" fill="#dedbd3"/></pattern>
  <pattern id="hshOld" width="40" height="22" patternUnits="userSpaceOnUse"><rect width="40" height="22" fill="#6e5b45"/><path d="M0 21H40M20 0V11" stroke="#56462f" stroke-width="2"/></pattern>
  <pattern id="hshNew" width="40" height="22" patternUnits="userSpaceOnUse"><rect width="40" height="22" fill="#3a3b37"/><path d="M0 21H40M20 0V11" stroke="#2a2b28" stroke-width="2"/></pattern>
  <radialGradient id="hlamp" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#ffe2a6" stop-opacity=".8"/><stop offset="1" stop-color="#ffe2a6" stop-opacity="0"/></radialGradient>
  <clipPath id="hroofClip"><rect id="h-roofRect" x="180" y="180" width="840" height="0"/></clipPath>
  <clipPath id="hsideClip"><rect id="h-sideRect" x="236" y="350" width="0" height="215"/></clipPath>
</defs>
<rect width="1200" height="720" fill="url(#hskyA)"/>
<rect id="h-skyB" width="1200" height="720" fill="url(#hskyB)" opacity="0"/>
<g id="h-skyC" opacity="0"><rect width="1200" height="720" fill="url(#hskyC)"/><circle cx="1040" cy="470" r="60" fill="#f2c88c" opacity=".7"/></g>
<ellipse cx="70" cy="470" rx="150" ry="200" fill="#5e6a55" opacity=".85"/><ellipse cx="1160" cy="450" rx="150" ry="210" fill="#59664f" opacity=".85"/>
<rect id="h-lawnDead" x="0" y="560" width="1200" height="160" fill="#a3946a"/>
<rect id="h-lawnNew" x="0" y="560" width="1200" height="160" fill="#738b5d" opacity="0"/>
<polygon points="790,560 930,560 1050,720 690,720" fill="#d8d5ce"/>
<g id="h-driveOld"><polygon points="790,560 930,560 1050,720 690,720" fill="#aca697"/><path d="M820 600 l40 40 l-10 40 M900 570 l-20 60" stroke="#6d675c" stroke-width="3" fill="none"/></g>
<rect x="232" y="554" width="736" height="10" fill="#b9b6ad"/>
<g id="h-frame" opacity="0"><rect x="240" y="362" width="720" height="12" fill="#c8995a"/><rect x="240" y="552" width="720" height="6" fill="#c8995a"/>${studs}${truss}</g>
<g id="h-mep" opacity="0">
  <path d="M330 556 V470 H560 V440" stroke="#2f6fb5" stroke-width="6" fill="none"/><path d="M350 556 V484 H575" stroke="#c0392b" stroke-width="6" fill="none"/>
  <path d="M250 398 H596 V440 M596 398 H760 V455" stroke="#e8c33a" stroke-width="4" fill="none"/>
  <rect x="586" y="440" width="18" height="26" fill="#2c62a6"/><rect x="751" y="455" width="18" height="26" fill="#2c62a6"/>
  <rect x="380" y="320" width="440" height="20" fill="#b7bcbe"/><rect x="560" y="330" width="20" height="34" fill="#b7bcbe"/>
</g>
<g id="h-old">
  <polygon points="210,362 600,190 990,362" fill="url(#hshOld)"/>
  <polygon points="450,290 590,232 630,312 510,338" fill="#3c6ea3"/><polygon points="700,300 780,322 760,350 690,340" fill="#8a7357"/>
  <polyline points="210,362 600,190 990,362" fill="none" stroke="#4e3f2c" stroke-width="9"/>
  <rect x="240" y="362" width="720" height="194" fill="url(#hlap)"/>
  <ellipse cx="380" cy="400" rx="40" ry="20" fill="#e8dcc0" opacity=".5"/><ellipse cx="860" cy="520" rx="50" ry="18" fill="#e8dcc0" opacity=".5"/><ellipse cx="560" cy="540" rx="40" ry="12" fill="#e8dcc0" opacity=".4"/>
  <path d="M232 374 Q600 404 968 374" stroke="#9c9178" stroke-width="9" fill="none"/>
  <rect x="300" y="420" width="110" height="90" fill="#6c7072"/><rect x="300" y="420" width="110" height="90" fill="none" stroke="#e8e1cc" stroke-width="9"/><path d="M320 440 l30 30 l-6 20" stroke="#d9d4c4" stroke-width="2" fill="none"/>
  <rect x="440" y="420" width="110" height="90" fill="#b48c56"/><path d="M440 420 L550 510 M550 420 L440 510" stroke="#8a6a3c" stroke-width="10"/>
  <rect x="610" y="420" width="70" height="136" fill="#7a5a3c"/><rect x="614" y="424" width="62" height="128" fill="none" stroke="#d8d2bf" stroke-width="4"/>
  <rect x="790" y="430" width="140" height="126" fill="#d3c9af"/><path d="M790 460 H930 M790 490 H930 M790 520 H930" stroke="#a59a7f" stroke-width="3"/><path d="M840 500 q20 12 40 0" stroke="#8a7f66" stroke-width="4" fill="none"/>
</g>
<g clip-path="url(#hroofClip)"><polygon points="210,362 600,190 990,362" fill="url(#hshNew)"/><polyline points="210,362 600,190 990,362" fill="none" stroke="#22231f" stroke-width="10"/></g>
<g clip-path="url(#hsideClip)"><rect x="240" y="362" width="720" height="194" fill="url(#hbb)"/><rect x="240" y="362" width="720" height="12" fill="#2b2c28"/>
  ${O.map((o) => `<rect x="${o.x0}" y="${o.y0}" width="${o.x1 - o.x0}" height="${o.y1 - o.y0}" fill="#2a2621"/>`).join("")}</g>
<g id="h-windows" opacity="0">${win(O[0])}${win(O[1])}</g>
<g id="h-door" opacity="0">
  <rect x="610" y="420" width="70" height="136" fill="#7c8a73"/><rect x="622" y="434" width="46" height="60" fill="#6a7862"/><rect x="664" y="490" width="4" height="26" fill="#cdb68a"/>
  <rect x="790" y="430" width="140" height="126" fill="#3c3d39"/><path d="M790 460 H930 M790 490 H930 M790 520 H930" stroke="#2a2b28" stroke-width="3"/><rect x="800" y="440" width="120" height="12" fill="url(#hglass)"/>
  <rect x="232" y="370" width="736" height="8" fill="#2b2c28"/><rect x="954" y="370" width="8" height="186" fill="#2b2c28"/>
  <circle cx="696" cy="440" r="7" fill="#ffe2a6"/><text x="708" y="480" font-family="Georgia,serif" font-size="15" fill="#2b2c28">1104</text>
</g>
<g id="h-glow" opacity="0">${glow(O[0])}${glow(O[1])}<circle cx="696" cy="440" r="40" fill="url(#hlamp)"/><rect x="627" y="439" width="36" height="50" fill="#f5d796" opacity=".6"/></g>
<g id="h-land" transform="translate(0,560) scale(1,0) translate(0,-560)">
  <polygon points="620,560 670,560 700,720 590,720" fill="#e6e2da"/>
  <rect x="240" y="548" width="360" height="14" fill="#4a3a2c"/><rect x="690" y="548" width="90" height="14" fill="#4a3a2c"/>
  ${bush(280, 36)}${bush(345, 30)}${bush(410, 36)}${bush(480, 28)}${bush(548, 32)}${bush(735, 30)}
  <rect x="112" y="420" width="14" height="142" fill="#5b4a39"/><ellipse cx="119" cy="400" rx="80" ry="70" fill="#4f6545"/><ellipse cx="96" cy="380" rx="40" ry="34" fill="#62795a"/>
</g>
<g id="h-weeds">${weeds}<ellipse cx="300" cy="552" rx="70" ry="40" fill="#6e7048"/><ellipse cx="520" cy="556" rx="60" ry="30" fill="#77784e"/></g>
<g id="h-dump" transform="translate(320,0)">
  <g id="h-debris" transform="translate(0,500) scale(1,0) translate(0,-500)">
    <polygon points="1000,500 1030,470 1060,500" fill="#6e5b45"/><rect x="1050" y="476" width="60" height="10" fill="#c6b08a" transform="rotate(-12 1080 480)"/><polygon points="1090,500 1110,468 1140,500" fill="#8a7357"/><rect x="1020" y="482" width="40" height="8" fill="#b48c56" transform="rotate(20 1040 486)"/>
  </g>
  <polygon points="990,498 1150,498 1140,556 1000,556" fill="#3d4a3a"/><path d="M1020 504 V552 M1050 504 V552 M1090 504 V552 M1120 504 V552" stroke="#33402f" stroke-width="4"/>
  <text x="1046" y="536" font-family="Georgia,serif" font-size="18" fill="#cdb68a">M.A.</text>
</g>
<g id="h-sign" opacity="0"><rect x="148" y="470" width="6" height="92" fill="#2b2c28"/><rect x="96" y="452" width="110" height="52" fill="#f4f3ef" stroke="#2b2c28" stroke-width="2"/><text x="151" y="476" text-anchor="middle" font-family="Georgia,serif" font-size="16" fill="#1b1c19" letter-spacing="1">FOR SALE</text><text x="151" y="494" text-anchor="middle" font-family="Arial" font-size="8" fill="#7d6640" letter-spacing="1.5">JUST RENOVATED</text></g>
</svg>`;
  }
  $("#houseWrap").innerHTML = houseSVG();
  const H = (id) => document.getElementById("h-" + id);
  const rb = $("#rebuild");
  let lastStage = -1;
  function updateHouse() {
    if (rb.hidden) return;
    const r = rb.getBoundingClientRect();
    const total = rb.offsetHeight - innerHeight;
    const p = clamp(-r.top / total);
    const op = (id, v) => (H(id).style.opacity = v.toFixed(3));
    op("old", 1 - seg(p, .13, .24));
    H("old").setAttribute("transform", `translate(0,${(seg(p, .13, .24) * 24).toFixed(1)})`);
    op("weeds", 1 - seg(p, .12, .2));
    const dumpX = (1 - seg(p, .1, .17)) * 340 + seg(p, .86, .94) * 340;
    H("dump").setAttribute("transform", `translate(${dumpX.toFixed(1)},0)`);
    const deb = seg(p, .15, .3);
    H("debris").setAttribute("transform", `translate(0,500) scale(1,${deb.toFixed(3)}) translate(0,-500)`);
    op("frame", seg(p, .2, .3));
    op("mep", seg(p, .34, .44));
    H("roofRect").setAttribute("height", (seg(p, .5, .6) * 200).toFixed(1));
    H("sideRect").setAttribute("width", (seg(p, .56, .67) * 730).toFixed(1));
    op("windows", seg(p, .62, .68));
    H("windows").setAttribute("transform", `translate(0,${((1 - seg(p, .62, .68)) * -24).toFixed(1)})`);
    op("door", seg(p, .69, .77));
    op("glow", seg(p, .84, .96));
    const land = seg(p, .84, .94);
    H("land").setAttribute("transform", `translate(0,560) scale(1,${land.toFixed(3)}) translate(0,-560)`);
    op("lawnNew", seg(p, .83, .92));
    op("driveOld", 1 - seg(p, .85, .92));
    op("sign", seg(p, .92, .97));
    op("skyB", seg(p, .08, .3));
    op("skyC", seg(p, .82, .98));
    $("#dayNum").textContent = Math.round(seg(p, .03, .97) * 26);
    const st = Math.min(5, Math.floor(p * 6 * 0.999));
    $$("#stageList li").forEach((li, i) => { li.querySelector("i").style.setProperty("--f", clamp(p * 6 - i).toFixed(3)); li.classList.toggle("on", i === st); });
    if (st !== lastStage) {
      lastStage = st;
      const s = STAGES[st];
      $("#stTitle").textContent = s.t;
      $("#stText").textContent = s.txt;
      $("#stGet").textContent = s.d + " · " + s.get;
    }
  }
  let rbTick = false;
  addEventListener("scroll", () => { if (!rbTick) { rbTick = true; requestAnimationFrame(() => { updateHouse(); rbTick = false; }); } }, { passive: true });
  addEventListener("resize", updateHouse);
  updateHouse();

  /* ---------- vendor diagram ---------- */
  $("#vendorDiagram").innerHTML = `
  <svg viewBox="0 0 560 300" role="img" aria-label="Vendor A is back-ordered three weeks; Vendor B delivers the next day">
    <style>
      .vd-l{fill:none;stroke-width:2}
      .vd-ok{stroke:#cdb68a;stroke-dasharray:420;stroke-dashoffset:420}
      .vd-bad{stroke:#b4593b;stroke-dasharray:6 6;opacity:0}
      .vd-run .vd-ok{animation:vdraw 1.2s 1s cubic-bezier(.2,.7,.1,1) forwards}
      .vd-run .vd-bad{animation:vfade .5s .1s forwards}
      .vd-run .vd-x,.vd-run .vd-done{animation:vfade .4s forwards}
      .vd-run .vd-x{animation-delay:.6s}.vd-run .vd-done{animation-delay:2.1s}
      .vd-x,.vd-done{opacity:0}
      @keyframes vdraw{to{stroke-dashoffset:0}} @keyframes vfade{to{opacity:1}}
      text{font-family:'IBM Plex Mono',monospace}
    </style>
    <g font-size="12" fill="#a6a59c">
      <rect x="10" y="30" width="170" height="64" fill="#232420" stroke="rgba(236,235,229,.2)"/><text x="24" y="56" fill="#ecebe5" font-size="13">Vendor A</text><text x="24" y="78">usual LVP supplier</text>
      <rect x="10" y="118" width="170" height="64" fill="#232420" stroke="#cdb68a"/><text x="24" y="144" fill="#ecebe5" font-size="13">Vendor B</text><text x="24" y="166">near-identical color</text>
      <rect x="10" y="206" width="170" height="64" fill="#232420" stroke="rgba(236,235,229,.2)"/><text x="24" y="232" fill="#ecebe5" font-size="13">Vendor C</text><text x="24" y="254">backup account</text>
      <rect x="380" y="108" width="170" height="84" fill="#cdb68a"/><text x="396" y="138" fill="#1b1c19" font-size="13">Your job site</text><text x="396" y="160" fill="#3d3a30">flooring install</text>
    </g>
    <path class="vd-l vd-bad" d="M180 62 C 280 62, 300 120, 380 130"/>
    <g class="vd-x"><rect x="232" y="34" width="150" height="24" fill="#3a2a22"/><text x="246" y="51" font-size="11" fill="#e7a58b">✕ 3-week back-order</text></g>
    <path class="vd-l vd-ok" d="M180 150 C 260 150, 300 150, 380 150"/>
    <g class="vd-done"><rect x="236" y="168" width="104" height="24" fill="#cdb68a"/><text x="246" y="185" font-size="11" fill="#1b1c19">✓ next day</text></g>
  </svg>
  <button class="vd-replay" type="button" id="vdReplay">Replay</button>`;
  const vd = $("#vendorDiagram svg");
  const runVD = () => { vd.classList.remove("vd-run"); void vd.getBoundingClientRect(); vd.classList.add("vd-run"); };
  if (reduced) vd.classList.add("vd-run");
  else new IntersectionObserver((es, o) => es.forEach((e) => { if (e.isIntersecting) { runVD(); o.disconnect(); } }), { threshold: .5 }).observe(vd);
  $("#vdReplay").addEventListener("click", runVD);

  /* ---------- process ---------- */
  const STEPS = [
    { t: "Call or Text", who: "you", when: "Day 0", do: "Send us the address (or addresses) and your plan: flip, rent or refinance", get: "A walk on the calendar, usually within a day or two", txt: "Tell us about the property, or all five you're considering, and how you plan to exit. Already under contract? Send the closing date, and we'll plan around it." },
    { t: "Free Property Walk", who: "us", when: "Within a day or two", do: "Nothing, unless you'd like to join us", get: "Exact numbers before you commit", txt: "We take the guesswork out of it. Whether you're looking at a few houses to buy or planning ahead on one you already own, we walk each one with your exit plan in mind, measure everything, and look for the things that blow budgets: undersized circuits, bad venting, soft subfloors and rotted fascia. We'll also tell you what it takes to reach top-of-market rents or resale value." },
    { t: "Estimate in Your Hand", who: "us", when: "Usually within 3 hours, never more than 12", do: "Review it", get: "A line-by-line, fixed-price bid with exact square footages", txt: "After thorough measurements and a full inspection, our systemized, AI-assisted estimating draws on a large database of past projects. That's how we deliver a detailed estimate this quickly without cutting corners. Five houses means five estimates." },
    { t: "Material Selections", who: "you", when: "One sitting", do: "Make your picks and sign one sheet", get: "One signed document, so nothing gets lost in translation", txt: "We send you a selections sheet with direct links to our vendors' galleries and our preset suggestions for your area and market. Go down the list and choose your paint colors, cabinet hardware, door pulls, lighting, mirrors, tile, fans and more, with photos of real installs on each vendor's site. Sign it, send it back, and we place your material order. No guessing mid-project." },
    { t: "Deposit & Orders", who: "you", when: "As soon as you're ready", do: "Place the initial deposit", get: "Every material ordered before we need it", txt: "Once we receive your initial deposit, all final material orders go out to our vendors. Special-order windows and doors are ordered right away, so they're on hand before we need them." },
    { t: "Scheduling", who: "us", when: "Built around your closing", do: "Send your closing date, if you're buying", get: "Work starts right after you close", txt: "Our crews are in-house, so we can schedule around your closing. With special materials already ordered, we can start the day after you close. No time wasted." },
    { t: "Demo & Haul-Off", who: "us", when: "Day 1", do: "Nothing", get: "Dumpster, haul-off and a clean job site", txt: "Our crews start on day one. Demo and haul-off are included, and the job site is cleaned thoroughly afterward, so it stays safe and easy to walk." },
    { t: "Post-Demo Report", who: "us", when: "Once demo is complete", do: "Watch the video", get: "A full walkthrough video, with notes and photos", txt: "Once demo is complete, we send you a full walkthrough video. Not every wall gets opened, but anything that does, like plumbing or wiring, is noted and photographed, so you can see exactly where the project stands." },
    { t: "Build & Daily Updates", who: "us", when: "Throughout", do: "Visit if you want, or don't", get: "Photos of every bit of progress, plus video walkthroughs", txt: "Progress photos every day we work, walkthrough videos, and FaceTime or in-person visits whenever you need them. Plumbing, electrical and anything else behind a wall is photographed before it's closed up. All work is done by our in-house crews, so there's no waiting on anyone else's schedule." },
    { t: "Handover", who: "you", when: "3–5 weeks for a full rehab", do: "Pick up the keys", get: "A clean, landscaped, ready-to-list house", txt: "Cleaned, landscaped and irrigation set, with the punch list done. Add a professional photo package if you'd like, and it's ready to list or lease the day we hand it back." }
  ];
  const track = $("#track");
  track.insertAdjacentHTML("beforeend", STEPS.map((s, i) => `<button class="step ${s.who}" role="tab" type="button" id="step${i}" aria-selected="false" aria-controls="stepPanel"><span class="dot">${i + 1}</span><b>${s.t}</b><small>${s.when}</small></button>`).join(""));
  function setStep(i) {
    const s = STEPS[i];
    $$(".step", track).forEach((b, k) => { b.setAttribute("aria-selected", k === i); b.tabIndex = k === i ? 0 : -1; });
    const btns = $$(".step", track), a = btns[0].offsetLeft + 27, b = btns[i].offsetLeft + 27;
    $("#trackFill").style.left = a + "px"; $("#trackFill").style.width = (b - a) + "px";
    $("#stepPanel").setAttribute("aria-labelledby", "step" + i);
    $("#stepPanel").innerHTML = `<div><span class="who ${s.who}">${s.who === "you" ? "Your step" : "We handle it"}</span><h3>${s.t}</h3><p>${s.txt}</p></div>
      <div class="step-side"><div><small>When</small><b>${s.when}</b></div><div><small>Your part</small><b>${s.do}</b></div><div><small>You get</small><b>${s.get}</b></div></div>`;
  }
  track.addEventListener("click", (e) => { const b = e.target.closest(".step"); if (b) setStep($$(".step", track).indexOf(b)); });
  track.addEventListener("keydown", (e) => {
    const cur = $$(".step", track).findIndex((b) => b.getAttribute("aria-selected") === "true");
    const n = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (n) { e.preventDefault(); const k = clamp(cur + n, 0, STEPS.length - 1); setStep(k); $$(".step", track)[k].focus(); }
  });
  setStep(0);
  addEventListener("resize", () => { const cur = $$(".step", track).findIndex((b) => b.getAttribute("aria-selected") === "true"); setStep(Math.max(0, cur)); });

  /* ---------- services ---------- */
  const ICON = {
    kitchen: '<rect x="6" y="28" width="40" height="18"/><path d="M6 32h40M26 32v14M30 39h4M18 39h4"/><rect x="8" y="6" width="14" height="14"/><rect x="30" y="6" width="14" height="14"/><path d="M15 16v-2M37 16v-2"/>',
    bath: '<path d="M6 26h40v6a10 10 0 0 1-10 10H16A10 10 0 0 1 6 32z"/><path d="M12 26V10a4 4 0 0 1 8 0"/><path d="M14 42l-2 4M38 42l2 4"/>',
    roof: '<path d="M4 26L26 8l22 18"/><path d="M10 22v22h32V22"/><path d="M14 18l-1-4M18 15l-1-4"/><rect x="34" y="8" width="5" height="10"/>',
    window: '<rect x="10" y="6" width="32" height="40"/><path d="M26 6v40M10 26h32"/><path d="M14 10l6 6"/>',
    paint: '<rect x="6" y="6" width="32" height="12" rx="2"/><path d="M38 12h6v12H24v6"/><rect x="21" y="30" width="6" height="16"/>',
    floor: '<path d="M4 18h44M4 30h44M4 42h44M18 6v12M34 18v12M12 30v12M30 30v12M26 6v0"/><rect x="4" y="6" width="44" height="36"/>',
    hvac: '<rect x="6" y="10" width="40" height="32"/><circle cx="26" cy="26" r="10"/><path d="M26 16v20M16 26h20M19 19l14 14M33 19L19 33"/>',
    exterior: '<path d="M4 44h44"/><path d="M14 44l6-26h12l6 26"/><path d="M26 18v26"/><circle cx="40" cy="14" r="5"/><path d="M8 30q4-8 8 0"/>'
  };
  const BIG = [
    ["kitchen", "Kitchens", "Layouts, cabinets, counters and appliances, chosen to hold up for resale or rentals.", ["Cabinets & quartz", "Tile backsplash", "Appliance packages", "Lighting & electrical"]],
    ["bath", "Bathrooms", "Tile showers, vanities and fixtures: the rooms buyers judge a house by.", ["Tile showers & tubs", "Vanities & mirrors", "Plumbing fixtures", "Exhaust & GFCI"]],
    ["roof", "Roofing", "Full replacements and repairs, timed so the house is dried in before interior work starts.", ["Shingle replacement", "Decking repair", "Flashing & vents", "Gutters"]],
    ["window", "Windows & Doors", "Ordered the day your deposit clears, so they're never the bottleneck.", ["Vinyl & black-frame windows", "Exterior doors", "Interior doors & trim", "Garage doors"]],
    ["paint", "Paint", "Interior and exterior, in the colors you chose on your selections sheet.", ["Interior repaint", "Exterior paint", "Cabinet painting", "Drywall & texture"]],
    ["floor", "Flooring", "LVP, tile and carpet from several vendors, so stock never holds us up.", ["Luxury vinyl plank", "Tile", "Carpet & pad", "Subfloor repair"]],
    ["hvac", "HVAC, Plumbing & Electrical", "Systems that pass inspection and keep tenants comfortable.", ["System replacement", "Re-pipes & water heaters", "Panel upgrades", "Code corrections"]],
    ["exterior", "Exterior & Driveways", "Curb appeal that shows up in the listing photos.", ["Driveways & concrete", "Siding & fascia", "Landscaping & sod", "Irrigation"]]
  ];
  $("#svcGrid").innerHTML = BIG.map(([ic, t, d, items], i) => `<div class="svc rv ${i % 4 ? "d" + (i % 4) : ""}" tabindex="0"><svg viewBox="0 0 52 52" aria-hidden="true">${ICON[ic]}</svg><h3>${t}</h3><p>${d}</p><ul>${items.map((x) => `<li>${x}</li>`).join("")}<li class="solo">Available as a standalone project</li></ul></div>`).join("");
  const ALL = {
    "Interior": ["Full gut rehabs", "Kitchen remodels", "Bathroom remodels", "Cabinets & countertops", "Tile & showers", "Drywall & texture", "Interior paint", "LVP, tile & carpet flooring", "Trim, doors & baseboards", "Lighting & ceiling fans", "Popcorn ceiling removal", "Fireplace updates"],
    "Exterior": ["Roofing", "Windows", "Exterior doors", "Siding & Hardie board", "Fascia, soffit & gutters", "Exterior paint", "Driveways & concrete", "Fencing & gates", "Decks & patios", "Landscaping & sod", "Irrigation", "Pressure washing"],
    "Systems": ["HVAC replacement", "Ductwork", "Plumbing & re-pipes", "Water heaters", "Electrical & panel upgrades", "Code corrections", "GFCI, smoke & CO detectors", "Permits & inspections"],
    "Make-ready & turnover": ["Patch & paint", "Carpet shampoo & replacement", "Deep cleaning", "Fixture & hardware swaps", "Re-keys", "Appliance installs", "Trash-out & haul-off", "Minor repairs"],
    "For investors": ["Pre-purchase property walks", "12-hour detailed estimates", "Design & material selections", "Preset finish packages", "Behind-the-wall photo archive", "Professional listing photos"]
  };
  $("#svcCols").innerHTML = Object.entries(ALL).map(([g, items]) => `<div class="svc-group"><h4>${g}</h4><ul>${items.map((x) => `<li data-t="${x}">${x}</li>`).join("")}</ul></div>`).join("");
  const svcTotal = Object.values(ALL).flat().length;
  const svcCount = $("#svcCount");
  function filterSvc(q) {
    q = q.trim().toLowerCase(); let n = 0;
    $$("#svcCols li").forEach((li) => {
      const t = li.dataset.t, i = t.toLowerCase().indexOf(q);
      if (!q) { li.className = ""; li.textContent = t; return; }
      if (i >= 0) { n++; li.className = ""; li.innerHTML = t.slice(0, i) + "<mark>" + t.slice(i, i + q.length) + "</mark>" + t.slice(i + q.length); }
      else { li.className = "dim-out"; li.textContent = t; }
    });
    svcCount.textContent = q ? (n ? `${n} matching service${n > 1 ? "s" : ""}` : "Not listed? Ask us. If it's part of the house, we likely do it.") : `${svcTotal} services and counting`;
  }
  $("#svcSearch").addEventListener("input", (e) => filterSvc(e.target.value));
  filterSvc("");

  /* ---------- packages ---------- */
  const SCOPES = [
    { k: "single", n: "Single Project", f: "Just the shower, the kitchen or the floors", time: "Days", days: 0, incl: [] },
    { k: "prelisting", n: "Pre-Listing Refresh", f: "Ready to list or lease: sellers, agents and turnovers", time: "3–10 days", days: 10, incl: ["Patch & paint", "Carpet shampoo or replacement", "Deep clean", "Fixture & bulb swaps", "Inspection & minor repairs", "Landscaping clean-up", "Re-key if needed", "Optional listing photos"] },
    { k: "quickflip", n: "Quick Flip", f: "Cosmetic flips, fast and lean", time: "1–2 weeks", days: 14, incl: ["Interior paint", "LVP throughout", "Lighting & fan package", "Hardware & fixtures", "Cabinet paint", "Front door & curb appeal", "Sod & mulch", "Deep clean"] },
    { k: "fullrehab", n: "Full Rehab", f: "Major value-add flips and DSCR rentals", time: "3–5 weeks", days: 35, incl: ["Everything in Quick Flip", "Full kitchen", "Full bathrooms", "Full paint", "HVAC", "Windows & doors", "Roof", "Plumbing & electrical", "And more"] }
  ];
  const FINS = [
    { k: "black", n: "Matte Black", sw: "#1f1f1d", cab: "oak" },
    { k: "nickel", n: "Brushed Nickel", sw: "linear-gradient(135deg,#8f9290,#e1e3e1 50%,#9fa2a0)", cab: "greige" },
    { k: "copper", n: "Brushed Copper", sw: "linear-gradient(135deg,#94552e,#e0a77a 50%,#a8653a)", cab: "navy" },
    { k: "custom", n: "Custom", sw: "repeating-linear-gradient(45deg,#cdb68a 0 6px,#f4f3ef 6px 12px)" }
  ];
  let pkScope = "fullrehab", pkFin = "black";
  $("#scopeOpts").innerHTML = SCOPES.map((s) => `<button type="button" class="scope-opt" data-k="${s.k}" aria-pressed="false"><b>${s.n}</b><span>${s.f}</span><em>${s.time}</em></button>`).join("");
  $("#swatches").innerHTML = FINS.map((f) => `<button type="button" class="swatch" data-k="${f.k}" aria-pressed="false"><i style="background:${f.sw}"></i>${f.n}</button>`).join("");
  // Single-room options: [name, preview room, typical low days, typical high days]
  const SINGLE = [["Shower retile", "bath", 3, 5], ["Bathroom remodel", "bath", 7, 12], ["Vanity & fixtures", "bath", 1, 2], ["Kitchen refresh", "kitchen", 5, 10], ["Backsplash", "kitchen", 1, 2], ["Cabinet paint & hardware", "kitchen", 3, 4], ["Countertops", "kitchen", 2, 4], ["Flooring", "living", 2, 5], ["Interior paint", "living", 2, 5], ["Exterior paint", "exterior", 3, 6], ["Roof", "exterior", 1, 3], ["Windows & doors", "exterior", 1, 3]];
  const picks = new Set(["Shower retile"]);
  $("#singleChips").innerHTML = SINGLE.map(([n]) => `<button type="button" class="chip" data-n="${n}" aria-pressed="false">${n}</button>`).join("");
  $("#singleChips").addEventListener("click", (e) => { const c = e.target.closest(".chip"); if (!c) return; picks.has(c.dataset.n) ? picks.delete(c.dataset.n) : picks.add(c.dataset.n); drawPk(); });
  function drawPk() {
    const s = SCOPES.find((x) => x.k === pkScope), f = FINS.find((x) => x.k === pkFin);
    const single = s.k === "single";
    $$(".scope-opt").forEach((b) => b.setAttribute("aria-pressed", b.dataset.k === pkScope));
    $$(".swatch").forEach((b) => b.setAttribute("aria-pressed", b.dataset.k === pkFin));
    $("#singlePick").hidden = !single;
    $$("#singleChips .chip").forEach((c) => c.setAttribute("aria-pressed", picks.has(c.dataset.n)));
    let incl = s.incl, room = "bath", timeTxt = s.time, days = s.days;
    if (single) {
      const items = SINGLE.filter((x) => picks.has(x[0]));
      if (items.length) {
        const lo = Math.max(...items.map((x) => x[2])), top = Math.max(...items.map((x) => x[3]));
        const hi = Math.min(28, Math.max(lo, Math.round(top + (items.reduce((a, x) => a + x[3], 0) - top) * 0.5)));
        incl = items.map((x) => x[0]); room = items[0][1]; timeTxt = `about ${lo}–${hi} days, confirmed in your estimate`; days = hi;
      } else { incl = ["Pick one or more projects above"]; timeTxt = "pick a project"; days = 0; }
    }
    $("#pkImg").innerHTML = f.k === "custom"
      ? `<div class="custom"><div>Your reference photo<small>Send us a picture of the look you want and we'll source it.</small></div></div>`
      : S[room]("after", f.k, f.cab);
    $("#pkTitle").innerHTML = `${s.n} · <em>${f.n}</em>`;
    $("#pkIncl").innerHTML = incl.map((x) => `<li>${x}</li>`).join("");
    $("#pkTimeLbl").textContent = "Typical timeline: " + timeTxt;
    $("#pkBar").style.width = (days / 35) * 100 + "%";
    $("#pkCta").dataset.pkg = single ? `Single project (${incl.join(", ")}), ${f.n} finish` : `${s.n} scope, ${f.n} finish`;
  }
  $("#scopeOpts").addEventListener("click", (e) => { const b = e.target.closest(".scope-opt"); if (b) { pkScope = b.dataset.k; drawPk(); } });
  $("#swatches").addEventListener("click", (e) => { const b = e.target.closest(".swatch"); if (b) { pkFin = b.dataset.k; drawPk(); } });
  drawPk();

  /* ---------- calculator ---------- */
  // Approximate combined effective property tax rates (%/yr). Rough estimates only.
  const ZIPS = {
    "78610": ["Buda", 2.1], "78640": ["Kyle", 2.2], "78666": ["San Marcos", 2.05], "78664": ["Round Rock", 2.05], "78665": ["Round Rock", 2.05], "78681": ["Round Rock", 2.0],
    "78660": ["Pflugerville", 2.25], "78626": ["Georgetown", 1.95], "78628": ["Georgetown", 1.95], "78633": ["Georgetown", 1.85], "78634": ["Hutto", 2.3], "78641": ["Leander", 2.1],
    "78613": ["Cedar Park", 2.0], "78653": ["Manor", 2.35], "78617": ["Del Valle", 2.2], "76537": ["Jarrell", 2.05], "76571": ["Salado", 1.85], "76513": ["Belton", 2.1],
    "76501": ["Temple", 2.2], "76502": ["Temple", 2.2], "76504": ["Temple", 2.2], "76541": ["Killeen", 2.35], "76542": ["Killeen", 2.35], "76543": ["Killeen", 2.35], "76549": ["Killeen", 2.35],
    "76548": ["Harker Heights", 2.25], "76574": ["Taylor", 2.25], "78644": ["Lockhart", 2.1], "78130": ["New Braunfels", 1.95], "78746": ["Westlake", 1.75], "78645": ["Lago Vista", 2.0]
  };
  function zipInfo(z) {
    if (ZIPS[z]) return { city: ZIPS[z][0], rate: ZIPS[z][1] };
    if (/^787\d\d$/.test(z)) return { city: "Austin", rate: 1.95 };
    if (/^786\d\d$/.test(z)) return { city: "Central Texas", rate: 2.15 };
    if (/^765\d\d$/.test(z)) return { city: "Bell County area", rate: 2.2 };
    if (/^\d{5}$/.test(z)) return { city: "Texas average", rate: 2.1 };
    return null;
  }
  const C = { exit: "flip", fin: "hm", zip: "78640", price: 225000, closingPct: 2, rehab: 62000, arv: 380000, months: 4, ltvP: 90, ltvR: 100, rate: 11.5, points: 2, fees: 1500, taxRate: 2.2, insRate: 0.65, util: 250, agentPct: 6, sellClose: 1.5, rent: 2450, refiLtv: 75, refiRate: 7.125, refiClose: 2.5, opex: 10, rule: 70 };
  const FIELDS = [
    { g: "deal", k: "zip", l: "ZIP code", type: "zip" },
    { g: "deal", k: "price", l: "Purchase price", u: "$", min: 50000, max: 1000000, step: 1000 },
    { g: "deal", k: "rehab", l: "Rehab budget", u: "$", min: 0, max: 300000, step: 1000 },
    { g: "deal", k: "arv", l: "After-repair value (ARV)", u: "$", min: 50000, max: 1500000, step: 1000 },
    { g: "deal", k: "closingPct", l: "Closing costs", u: "%", min: 0, max: 6, step: .25, hint: () => money(C.price * C.closingPct / 100) },
    { g: "deal", k: "months", l: "Hold time", u: "mo", min: 1, max: 18, step: 1 },
    { g: "fin", k: "ltvP", l: "Purchase financed", u: "%", min: 0, max: 100, step: 5, hint: () => money(C.price * C.ltvP / 100) + " loan" },
    { g: "fin", k: "ltvR", l: "Rehab financed", u: "%", min: 0, max: 100, step: 5, hint: () => money(C.rehab * C.ltvR / 100) + " in draws" },
    { g: "fin", k: "rate", l: "Interest rate", u: "%", min: 6, max: 18, step: .25 },
    { g: "fin", k: "points", l: "Points", u: "pts", min: 0, max: 5, step: .25 },
    { g: "fin", k: "fees", l: "Lender fees", u: "$", min: 0, max: 6000, step: 50, full: true },
    { g: "hold", k: "taxRate", l: "Property tax", u: "%", min: 1, max: 3.5, step: .05, auto: true, hint: () => money(C.price * C.taxRate / 100 / 12) + "/mo" },
    { g: "hold", k: "insRate", l: "Insurance (% of ARV / yr)", u: "%", min: .2, max: 1.5, step: .05, auto: true, hint: () => money(C.arv * C.insRate / 100 / 12) + "/mo" },
    { g: "hold", k: "util", l: "Utilities & lawn", u: "$/mo", min: 0, max: 1000, step: 25, full: true },
    { g: "sell", k: "agentPct", l: "Realtor fees", u: "%", min: 0, max: 6, step: 3, ticks: ["0%", "3%", "6%"], hint: () => money(C.arv * C.agentPct / 100) },
    { g: "sell", k: "sellClose", l: "Seller closing costs", u: "%", min: 0, max: 4, step: .25, hint: () => money(C.arv * C.sellClose / 100) },
    { g: "refi", k: "rent", l: "Monthly rent", u: "$", min: 500, max: 6000, step: 25 },
    { g: "refi", k: "refiLtv", l: "Refinance LTV", u: "%", min: 50, max: 80, step: 5, hint: () => money(C.arv * C.refiLtv / 100) + " loan" },
    { g: "refi", k: "refiRate", l: "DSCR loan rate", u: "%", min: 5, max: 10, step: .125 },
    { g: "refi", k: "refiClose", l: "Refi closing costs", u: "%", min: 0, max: 5, step: .25 },
    { g: "refi", k: "opex", l: "Vacancy & repair reserves", u: "%", min: 0, max: 40, step: 1, full: true, hint: () => money(C.rent * C.opex / 100) + "/mo" }
  ];
  const GROUPS = [["deal", "The deal", ""], ["fin", "Hard money", "interest charged on the full loan"], ["hold", "Holding costs", "auto-filled from ZIP & ARV"], ["sell", "The sale", "type any value, or snap to 0, 3 or 6%"], ["refi", "Rent & refinance", "DSCR loan, 30-year fixed"]];
  const fmtIn = (f, v) => (f.u === "$" ? Math.round(v).toLocaleString("en-US") : (+v).toString());
  $("#calcGroups").innerHTML = GROUPS.map(([g, t, note]) => `<div class="cg" data-g="${g}"><h4>${t}<span>${note}</span></h4><div class="cg-body">${FIELDS.filter((f) => f.g === g).map((f) => {
    if (f.type === "zip") return `<div class="fld"><label for="c_zip">${f.l} <i id="zipHint"></i></label><div class="in"><input type="text" id="c_zip" inputmode="numeric" maxlength="5" value="${C.zip}" autocomplete="postal-code"></div><span class="hint" id="zipCity"></span></div>`;
    return `<div class="fld ${f.full ? "full" : ""}"><label for="c_${f.k}">${f.l}${f.auto ? ' <i data-auto="' + f.k + '">auto</i>' : ""}</label><div class="in">${f.u === "$" ? "<span>$</span>" : ""}<input type="text" id="c_${f.k}" inputmode="decimal" value="${fmtIn(f, C[f.k])}">${f.u !== "$" ? `<span>${f.u}</span>` : ""}</div><input type="range" id="r_${f.k}" min="${f.min}" max="${f.max}" step="${f.step}" value="${C[f.k]}" aria-label="${f.l} slider">${f.ticks ? `<span class="ticks">${f.ticks.map((t) => `<span>${t}</span>`).join("")}</span>` : ""}${f.hint ? `<span class="hint" id="h_${f.k}"></span>` : ""}</div>`;
  }).join("")}</div></div>`).join("");
  const manual = {};
  FIELDS.filter((f) => !f.type).forEach((f) => {
    const t = $("#c_" + f.k), r = $("#r_" + f.k);
    t.addEventListener("input", () => {
      const v = parseFloat(t.value.replace(/[^0-9.]/g, ""));
      if (!isNaN(v)) { C[f.k] = v; r.value = v; if (f.auto) markManual(f.k); calc(); }
    });
    t.addEventListener("blur", () => (t.value = fmtIn(f, C[f.k])));
    r.addEventListener("input", () => { C[f.k] = +r.value; t.value = fmtIn(f, C[f.k]); if (f.auto) markManual(f.k); calc(); });
  });
  function markManual(k) { manual[k] = true; const tag = $(`[data-auto="${k}"]`); if (tag) tag.textContent = "edited"; }
  function setField(k, v) { C[k] = v; const f = FIELDS.find((x) => x.k === k); $("#c_" + k).value = fmtIn(f, v); $("#r_" + k).value = v; }
  function applyZip() {
    const z = $("#c_zip").value.replace(/\D/g, "");
    const info = zipInfo(z);
    $("#zipCity").textContent = info ? `${info.city} · est. ${info.rate}% tax` : "Enter a 5-digit ZIP";
    if (info) { C.zip = z; manual.taxRate = false; $('[data-auto="taxRate"]').textContent = "auto"; setField("taxRate", info.rate); }
    calc();
  }
  $("#c_zip").addEventListener("input", applyZip);
  // Each exit strategy opens on its own example deal until the visitor edits a number
  const EXAMPLES = {
    flip: { zip: "78640", price: 225000, rehab: 62000, arv: 380000, insRate: 0.65, opex: 10 },
    rent: { zip: "76542", price: 118000, rehab: 38000, arv: 195000, insRate: 0.55, opex: 10, rent: 1675 }
  };
  let edited = false;
  $("#calcGroups").addEventListener("input", () => (edited = true));
  $$("#exitSeg button").forEach((b) => b.addEventListener("click", () => {
    C.exit = b.dataset.exit;
    $$("#exitSeg button").forEach((x) => x.setAttribute("aria-pressed", x === b));
    if (!edited) {
      const ex = EXAMPLES[C.exit];
      Object.entries(ex).forEach(([k, v]) => (k === "zip" ? ($("#c_zip").value = v) : setField(k, v)));
      applyZip();
      return;
    }
    calc();
  }));
  $$("#finSeg button").forEach((b) => b.addEventListener("click", () => { C.fin = b.dataset.fin; $$("#finSeg button").forEach((x) => x.setAttribute("aria-pressed", x === b)); calc(); }));

  const shown = {};
  let lastRes = [];
  function show(id, val, fmt) { const el = document.getElementById(id); if (!el) return; tween(el, shown[id] ?? val, val, fmt, 450); shown[id] = val; }
  const pct = (v) => (isFinite(v) ? (v * 100).toFixed(1) + "%" : "∞");
  const COLORS = { buy: "#3d4a3a", rehab: "#7c8a73", fin: "#a9a28e", hold: "#c4ccba", sell: "#5a5b53", profit: "#cdb68a", loss: "#b4593b", pi: "#3d4a3a", tax: "#7c8a73", ins: "#a9a28e", opex: "#5a5b53", cf: "#cdb68a" };

  function calc() {
    const hm = C.fin === "hm";
    $('.cg[data-g="fin"]').hidden = !hm;
    $('.cg[data-g="sell"]').hidden = C.exit !== "flip";
    $('.cg[data-g="refi"]').hidden = C.exit !== "rent";
    FIELDS.forEach((f) => { if (f.hint) { const h = $("#h_" + f.k); if (h) h.textContent = f.hint(); } });

    const P = C.price, A = C.arv, R = C.rehab, m = C.months;
    const closing = P * C.closingPct / 100;
    const loanP = hm ? P * C.ltvP / 100 : 0, loanR = hm ? R * C.ltvR / 100 : 0, loan = loanP + loanR;
    const points = loan * C.points / 100, fees = hm ? C.fees : 0;
    const interest = loan * C.rate / 100 / 12 * m;
    const taxes = P * C.taxRate / 100 / 12 * m, ins = A * C.insRate / 100 / 12 * m, util = C.util * m;
    const holding = taxes + ins + util, financing = points + fees + interest;
    const cashAtClose = (P - loanP) + closing + points + fees;
    const cashIn = cashAtClose + (R - loanR) + interest + holding;

    const K = $("#resK"), bar = $("#stackBar"), leg = $("#stackLeg"), rule = $("#ruleRow");
    if (C.exit === "flip") {
      const selling = A * (C.agentPct + C.sellClose) / 100;
      const total = P + closing + R + financing + holding + selling;
      const profit = A - total, roi = profit / cashIn;
      $("#resLbl").textContent = "Net profit";
      show("resMain", profit, (v) => money(v));
      $("#resMain").classList.toggle("neg", profit < 0);
      $("#resSub").textContent = `${pct(profit / A)} of ARV · ${m}-month hold`;
      K.innerHTML = `<div class="hl"><small>Cash to close</small><b id="k1"></b></div><div><small>Total cash in</small><b id="k2"></b></div><div><small>Total project cost</small><b id="k3"></b></div><div class="hl"><small>ROI on cash</small><b id="k4"></b></div><div><small>Annualized ROI</small><b id="k5"></b></div><div><small>Financing cost</small><b id="k6"></b></div>`;
      shown.k1 = shown.k2 = shown.k3 = shown.k6 = undefined;
      show("k1", cashAtClose, (v) => money(v)); show("k2", cashIn, (v) => money(v)); show("k3", total, (v) => money(v));
      $("#k4").textContent = pct(roi); $("#k5").textContent = pct(roi * 12 / m); show("k6", financing, (v) => money(v));
      const parts = [["Purchase + closing", P + closing, COLORS.buy], ["Rehab", R, COLORS.rehab], ["Financing", financing, COLORS.fin], ["Holding", holding, COLORS.hold], ["Selling", selling, COLORS.sell], [profit >= 0 ? "Profit" : "Loss", Math.abs(profit), profit >= 0 ? COLORS.profit : COLORS.loss]];
      const base = profit >= 0 ? A : total + Math.abs(profit);
      $("#stackLbl").textContent = "Where the ARV goes";
      bar.innerHTML = parts.map(([l, v, c]) => `<i style="width:${(v / base * 100).toFixed(2)}%;background:${c}" title="${l}: ${money(v)}"></i>`).join("");
      leg.innerHTML = parts.map(([l, v, c]) => `<div style="--c:${c}"><span>${l}</span><b>${money(v)}</b></div>`).join("");
      const maxOffer = A * C.rule / 100 - R;
      const ok = P <= maxOffer;
      rule.innerHTML = `<span>Max offer at <select id="ruleSel" aria-label="Rule percentage">${[65, 70, 75, 80].map((v) => `<option ${v === C.rule ? "selected" : ""}>${v}</option>`).join("")}</select>% rule: <b>${money(maxOffer)}</b></span><span class="pill ${ok ? "ok" : "bad"}">${ok ? "Under max" : "Over by " + money(P - maxOffer, true)}</span>`;
      $("#ruleSel").addEventListener("change", (e) => { C.rule = +e.target.value; calc(); });
      lastRes = [["Net profit", money(profit)], ["Cash to close", money(cashAtClose)], ["Total cash in", money(cashIn)], ["Total project cost", money(total)], ["ROI on cash", pct(roi)], ["Annualized ROI", pct(roi * 12 / m)], [`Max offer (${C.rule}% rule)`, money(maxOffer)]];
    } else {
      const newLoan = A * C.refiLtv / 100, refiCost = newLoan * C.refiClose / 100;
      const cashOut = newLoan - refiCost - loan;
      const left = cashIn - cashOut;
      const r = C.refiRate / 1200, pi = newLoan * r / (1 - Math.pow(1 + r, -360));
      const taxMo = A * C.taxRate / 100 / 12, insMo = A * C.insRate / 100 / 12, opex = C.rent * C.opex / 100;
      const piti = pi + taxMo + insMo, cf = C.rent - piti - opex, dscr = C.rent / piti;
      const coc = left > 0 ? (cf * 12) / left : Infinity;
      $("#resLbl").textContent = "Monthly cash flow";
      show("resMain", cf, (v) => money(v));
      $("#resMain").classList.toggle("neg", cf < 0);
      $("#resSub").textContent = `After mortgage, taxes, insurance and ${C.opex}% reserves`;
      K.innerHTML = `<div class="hl"><small>Cash to close</small><b id="k1"></b></div><div><small>Total cash in</small><b id="k2"></b></div><div><small>Cash out at refi</small><b id="k3"></b></div><div class="hl"><small>${left > 0 ? "Cash left in deal" : "Cash pulled out"}</small><b id="k4"></b></div><div><small>Equity after refi</small><b id="k5"></b></div><div><small>Cash-on-cash</small><b id="k6"></b></div>`;
      shown.k1 = shown.k2 = shown.k3 = shown.k4 = shown.k5 = undefined;
      show("k1", cashAtClose, (v) => money(v)); show("k2", cashIn, (v) => money(v)); show("k3", Math.max(0, cashOut), (v) => money(v));
      show("k4", Math.abs(left), (v) => money(v)); show("k5", A - newLoan, (v) => money(v)); $("#k6").textContent = left > 0 ? pct(coc) : "∞ (all cash out)";
      const parts = [["Principal & interest", pi, COLORS.pi], ["Property tax", taxMo, COLORS.tax], ["Insurance", insMo, COLORS.ins], ["Reserves", opex, COLORS.opex], [cf >= 0 ? "Cash flow" : "Shortfall", Math.abs(cf), cf >= 0 ? COLORS.cf : COLORS.loss]];
      const base = cf >= 0 ? C.rent : C.rent + Math.abs(cf);
      $("#stackLbl").textContent = "Where the rent goes";
      bar.innerHTML = parts.map(([l, v, c]) => `<i style="width:${(v / base * 100).toFixed(2)}%;background:${c}" title="${l}: ${money(v)}"></i>`).join("");
      leg.innerHTML = parts.map(([l, v, c]) => `<div style="--c:${c}"><span>${l}</span><b>${money(v)}/mo</b></div>`).join("");
      const lvl = dscr >= 1.25 ? ["ok", "Strong"] : dscr >= 1 ? ["ok", "Meets 1.0 minimum"] : ["bad", "Below 1.0"];
      rule.innerHTML = `<span>DSCR (rent ÷ PITI): <b>${dscr.toFixed(2)}</b></span><span class="pill ${lvl[0]}">${lvl[1]}</span>`;
      lastRes = [["Monthly cash flow", money(cf)], ["DSCR", dscr.toFixed(2)], ["Cash to close", money(cashAtClose)], ["Total cash in", money(cashIn)], ["Cash out at refi", money(Math.max(0, cashOut))], [left > 0 ? "Cash left in deal" : "Cash pulled out", money(Math.abs(left))], ["Cash-on-cash", left > 0 ? pct(coc) : "∞"]];
    }
  }
  applyZip();

  function dealSheet() {
    const hm = C.fin === "hm", flip = C.exit === "flip", pc = (v) => `${+v}%`;
    const inputs = [["ZIP", C.zip], ["Purchase price", money(C.price)], ["Rehab budget", money(C.rehab)], ["ARV", money(C.arv)], ["Closing costs", pc(C.closingPct)], ["Hold time", `${C.months} mo`]];
    if (hm) inputs.push(["Purchase financed", pc(C.ltvP)], ["Rehab financed", pc(C.ltvR)], ["Interest rate", pc(C.rate)], ["Points", `${C.points}`], ["Lender fees", money(C.fees)]);
    inputs.push(["Property tax", pc(C.taxRate) + "/yr"], ["Insurance", pc(C.insRate) + " of ARV/yr"], ["Utilities & lawn", money(C.util) + "/mo"]);
    if (flip) inputs.push(["Realtor fees", pc(C.agentPct)], ["Seller closing costs", pc(C.sellClose)]);
    else inputs.push(["Monthly rent", money(C.rent)], ["Refinance LTV", pc(C.refiLtv)], ["DSCR loan rate", pc(C.refiRate)], ["Refi closing costs", pc(C.refiClose)], ["Reserves", pc(C.opex)]);
    return { title: `${flip ? "Flip" : "Rent & refinance"} · ${hm ? "Hard money" : "Cash"}`, inputs, results: lastRes.slice() };
  }

  // Phone: keep the headline result in view while the inputs scroll past
  const mini = $("#calcMini"), res = $("#calcResults");
  let inCalc = false, resVisible = false;
  const syncMini = () => mini.classList.toggle("show", inCalc && !resVisible);
  new IntersectionObserver((es) => { inCalc = es[0].isIntersecting; syncMini(); }, { rootMargin: "-30% 0px -30% 0px" }).observe($("#calcGroups"));
  new IntersectionObserver((es) => { resVisible = es[0].isIntersecting; syncMini(); }).observe(res);
  new MutationObserver(() => { $("#miniLbl").textContent = $("#resLbl").textContent; $("#miniVal").textContent = $("#resMain").textContent; }).observe($("#resMain"), { childList: true, characterData: true, subtree: true });

  /* ---------- testimonials ---------- */
  let qi = 0, qTimer;
  function drawQuote(i) {
    if (!D.testimonials || !D.testimonials.length) return;   // nothing to show yet
    qi = (i + D.testimonials.length) % D.testimonials.length;
    const t = D.testimonials[qi];
    $("#quoteStage").innerHTML = `<div class="quote rv in"><p>${t.quote}</p><footer><span>${t.who} · ${t.where}</span>${t.sample ? '<span class="sample-tag">Sample</span>' : ""}</footer></div>`;
    $("#qCount").textContent = `${qi + 1} / ${D.testimonials.length}`;
  }
  const autoQ = () => { clearInterval(qTimer); if (!reduced) qTimer = setInterval(() => drawQuote(qi + 1), 9000); };
  $("#qPrev").addEventListener("click", () => { drawQuote(qi - 1); autoQ(); });
  $("#qNext").addEventListener("click", () => { drawQuote(qi + 1); autoQ(); });
  drawQuote(0); autoQ();
  $("#videos").innerHTML = D.videos.map((v) => `<figure class="vid" style="margin:0"><span class="play" aria-hidden="true"></span><figcaption><b>${v.title}</b>${v.note}</figcaption></figure>`).join("") +
    `<div class="greviews"><span class="stars" aria-hidden="true">★★★★★</span><span>Google reviews are on the way. Our Business Profile is being verified.</span></div>`;

  /* ---------- contact ---------- */
  ["cPhone", "fPhoneTxt"].forEach((id) => ($("#" + id).textContent = D.company.phone));
  ["cEmail", "fEmailTxt"].forEach((id) => ($("#" + id).textContent = D.company.email));
  $("#lnIg").href = D.company.instagram; $("#lnFb").href = D.company.facebook; $("#lnG").href = D.company.google;
  $("#yr").textContent = new Date().getFullYear();
  const CITIES = [["San Marcos", "Hays"], ["Kyle", "Hays"], ["Buda", "Hays"], ["Austin", "Travis"], ["Westlake", "Travis"], ["Lago Vista", "Travis"], ["Cedar Park", "Williamson"], ["Leander", "Williamson"], ["Pflugerville", "Travis"], ["Round Rock", "Williamson"], ["Georgetown", "Williamson"], ["Jarrell", "Williamson"], ["Salado", "Bell"], ["Belton", "Bell"], ["Temple", "Bell"], ["Harker Heights", "Bell"], ["Killeen", "Bell"]];
  $("#corridor").innerHTML = CITIES.map(([c, co]) => `<li>${c}<em>${co} Co.</em></li>`).join("") + `<li class="more">And surrounding cities</li>`;

  const form = $("#leadForm"), props = $("#props");
  let propN = 0, dealTarget = null;
  const SCOPE_TAGS = ["Full rehab", "Single room / small project", "Kitchen", "Bath", "Shower / tile", "Roof", "HVAC", "Paint", "Flooring", "Make-ready", "Not sure yet"];
  const PROJECT_TYPES = ["Single service (just a shower, just floors…)", "Buying to fix & flip", "Buying to hold (DSCR loan)", "Already own it, renovating to raise rents", "Other"];
  function addProp() {
    propN++;
    const n = props.children.length + 1;
    props.insertAdjacentHTML("beforeend", `<div class="prop" data-n="${propN}">
      <div class="prop-head"><span>Property ${n}</span>${n > 1 ? '<button type="button" data-rm>Remove</button>' : ""}</div>
      <div class="f"><label for="pAddr${propN}">Address</label><input id="pAddr${propN}" type="text" placeholder="Street, city" autocomplete="off"></div>
      <div class="f"><span class="lbl">What's this project?</span><div class="chips radio-chips" data-radio>${PROJECT_TYPES.map((t) => `<button type="button" class="chip" aria-pressed="false">${t}</button>`).join("")}</div></div>
      <div class="form-row">
        <div class="f"><label for="pStatus${propN}">Status</label><select id="pStatus${propN}"><option>Evaluating / making offers</option><option>Under contract</option><option>Already own it</option><option>Listing soon (agent)</option></select></div>
        <div class="f"><label for="pClose${propN}">Closing date <span style="text-transform:none;letter-spacing:0">(if known)</span></label><input id="pClose${propN}" type="date"></div>
      </div>
      <div class="f"><span class="lbl">Scope</span><div class="chips">${SCOPE_TAGS.map((t) => `<button type="button" class="chip" aria-pressed="false">${t}</button>`).join("")}</div></div>
      <div class="f"><label for="pNotes${propN}">Notes</label><textarea id="pNotes${propN}" placeholder="Exit plan, access, lockbox, anything we should know"></textarea></div>
      <div class="f deal"><span class="lbl">Deal numbers <span style="text-transform:none;letter-spacing:0">(optional)</span></span>
        <div class="deal-actions">
          <a href="#calculator" data-build="${propN}">Build one in the calculator</a>
          <label>Upload your own<input type="file" accept=".pdf,.xls,.xlsx,.csv,.numbers,.png,.jpg,.jpeg" data-file="${propN}"></label>
          <small>Helps us tailor the estimate to your plan.</small>
        </div>
        <div class="deal-slot" id="deal${propN}"></div>
      </div>
    </div>`);
  }
  function renumber() { $$(".prop", props).forEach((p, i) => ($(".prop-head span", p).textContent = "Property " + (i + 1))); }
  function attachDeal(id, sheetData) {
    const slot = $("#deal" + id); if (!slot) return;
    const dl = (rows, cls = "") => `<dl class="${cls}">${rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("")}</dl>`;
    slot.innerHTML = `<div class="deal-card"><header><span>Deal sheet · ${sheetData.title}</span><button type="button" data-unattach>Remove</button></header>${dl(sheetData.results, "deal-out")}${dl(sheetData.inputs)}</div>`;
  }
  props.addEventListener("click", (e) => {
    if (e.target.closest("[data-rm]")) { e.target.closest(".prop").remove(); renumber(); }
    if (e.target.closest("[data-unattach]")) e.target.closest(".deal-slot").innerHTML = "";
    const b = e.target.closest("[data-build]"); if (b) dealTarget = b.dataset.build;
  });
  props.addEventListener("change", (e) => {
    const f = e.target.closest("[data-file]"); if (!f || !f.files.length) return;
    $("#deal" + f.dataset.file).innerHTML = `<div class="deal-card"><header><span>Attached file</span><button type="button" data-unattach>Remove</button></header><span class="deal-file">${f.files[0].name.replace(/[<>&]/g, "")}</span></div>`;
  });
  $("#addProp").addEventListener("click", () => { addProp(); $(".prop:last-child input", props).focus(); });
  const hasProj = $("#fHasProject");
  function setProj(on) { hasProj.checked = on; $("#projFields").hidden = !on; if (on && !props.children.length) addProp(); }
  hasProj.addEventListener("change", () => setProj(hasProj.checked));
  form.addEventListener("click", (e) => {
    const c = e.target.closest(".chip"); if (!c) return;
    const group = c.closest("[data-radio]");
    const on = c.getAttribute("aria-pressed") !== "true";
    if (group) $$(".chip", group).forEach((x) => x.setAttribute("aria-pressed", "false"));
    c.setAttribute("aria-pressed", on);
  });
  const returning = $("#fReturning");
  function setReturning(on) {
    returning.checked = on;
    form.classList.toggle("returning", on);
    if (on) setProj(true);
  }
  returning.addEventListener("change", () => setReturning(returning.checked));
  function setIntent(intent) {
    $$("#intentSeg button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.intent === intent));
    $("#returningWrap").hidden = intent !== "property";
    if (intent === "property") setProj(true); else setReturning(false);
  }
  $$("#intentSeg button").forEach((b) => b.addEventListener("click", () => setIntent(b.dataset.intent)));
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href="#contact"][data-intent]');
    if (!a) return;
    if (dlg.open) dlg.close();
    setIntent(a.dataset.intent);
    if (a.dataset.pkg) { const g = $("#fGoals"); if (!g.value.includes(a.dataset.pkg)) g.value = (g.value ? g.value + "\n" : "") + "Interested in: " + a.dataset.pkg + "."; }
    if (a.id === "calcCta") {
      const target = (dealTarget && $("#deal" + dealTarget)) ? dealTarget : $(".prop", props).dataset.n;
      attachDeal(target, dealSheet());
      dealTarget = null;
    }
  });
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const isBack = returning.checked;
    const name = $(isBack ? "#fNameR" : "#fName").value.trim();
    const err = $("#formErr");
    const fail = (msg, el) => { err.hidden = false; err.textContent = msg; el.focus(); };
    if (!name) return fail(isBack ? "Add your name or company so we know who's asking." : "Add your name so we know who to ask for.", $(isBack ? "#fNameR" : "#fName"));
    if (isBack) {
      const contact = $("#fContact").value.trim();
      if (!contact) return fail("Add a phone number or email so we can reach you.", $("#fContact"));
      if (!/^\S+@\S+\.\S+$/.test(contact) && contact.replace(/\D/g, "").length < 10) return fail("That doesn't look like a full phone number or email. Include the area code, or check the email address.", $("#fContact"));
    } else {
      const phone = $("#fPhone").value.trim(), email = $("#fEmail").value.trim();
      if (phone.replace(/\D/g, "").length < 10) return fail(phone ? "That phone number looks incomplete. Include the area code." : "Add a phone number so we can reach you.", $("#fPhone"));
      if (email && !/^\S+@\S+\.\S+$/.test(email)) return fail("That email address looks incomplete. Check it, or leave it blank.", $("#fEmail"));
    }
    err.hidden = true;
    const n = hasProj.checked ? props.children.length : 0;
    const first = isBack ? name : name.split(" ")[0];
    const body = isBack
      ? `<h3>Got it, ${first}. <em>Your request is in.</em></h3><p>Expect a call from us soon${n > 1 ? ` about your ${n} properties` : ""}.</p>`
      : `<h3>Thanks, ${first}. <em>We'll be in touch.</em></h3><p>${n ? `We'll reach out to schedule ${n > 1 ? "walks for your " + n + " properties" : "your walk"}. Each estimate arrives within 12 hours of its walk.` : "We'll reach out within one business day to set up a call."}</p>`;
    $("#formWrap").innerHTML = `<div class="success" tabindex="-1" id="okMsg"><span class="eyebrow">Received</span>${body}
      <p style="font-size:13px">Preview note: this form isn't connected yet. Once JobTread is set up, submissions, deal sheets and attached files will go straight into it.</p></div>`;
    $("#okMsg").focus();
  });

  /* ---------- pages ---------- */
  const PAGES = ["home", "about", "process", "packages", "gallery", "services", "calculator", "testimonials", "contact"];
  const NEXT = { home: ["about", "Who we are"], about: ["process", "Our process"], process: ["packages", "Packages"], packages: ["gallery", "Gallery"], gallery: ["services", "Services"], services: ["calculator", "Deal calculator"], calculator: ["testimonials", "Testimonials"], testimonials: ["contact", "Start a conversation"] };
  const navLinks = $$(".nav-links a");
  let page = null, firstRender = true;
  function showPage(v) {
    if (v === page) return false;
    page = v;
    const els = $$("[data-view]");
    els.forEach((el) => { el.hidden = el.dataset.view !== v; el.classList.remove("view-in"); });
    if (!reduced && !firstRender) { void document.body.offsetWidth; els.forEach((el) => !el.hidden && el.classList.add("view-in")); }
    navLinks.forEach((a) => {
      const id = a.getAttribute("href").slice(1);
      a.classList.toggle("active", id === v);
    });
    const nb = $("#nextBand");
    nb.hidden = !NEXT[v];
    if (NEXT[v]) { nb.href = "#" + NEXT[v][0]; $("#nbTitle").textContent = NEXT[v][1]; }
    if (v === "home") updateHouse();
    if (v === "process") setStep(Math.max(0, $$(".step", track).findIndex((b) => b.getAttribute("aria-selected") === "true")));
    return true;
  }
  function route(id, smooth) {
    id = (id || "").replace(/^#/, "");
    if (!id || id === "top") { showPage("home"); scrollTo({ top: 0, behavior: "instant" }); return; }
    if (PAGES.includes(id)) { if (showPage(id) || !smooth) scrollTo({ top: 0, behavior: "instant" }); else scrollTo({ top: 0, behavior: "smooth" }); return; }
    const el = document.getElementById(id);
    if (!el) return;
    const host = el.closest("[data-view]");
    const changed = host ? showPage(host.dataset.view) : false;
    el.scrollIntoView({ behavior: changed || !smooth ? "instant" : "smooth" });
  }
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || e.defaultPrevented) return;
    const id = a.getAttribute("href").slice(1);
    if (!id || (!PAGES.includes(id) && id !== "top" && !document.getElementById(id))) return;
    e.preventDefault();
    if (dlg.open) dlg.close();
    try { history.pushState(null, "", "#" + id); } catch (_) {}
    route(id, true);
  });
  addEventListener("popstate", () => route(location.hash));
  route(location.hash);
  firstRender = false;

  /* ---------- long-page polish ---------- */
  const bar = document.getElementById("progress");
  if (bar) {
    let raf = 0;
    const setBar = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - innerHeight;
      bar.style.width = (max > 0 ? (scrollY / max) * 100 : 0) + "%";
    };
    addEventListener("scroll", () => { if (!raf) raf = requestAnimationFrame(setBar); }, { passive: true });
    setBar();
  }
  // every section visible: this is a scrolling page, not a routed app
  $$("main > section, main > div").forEach((el) => { el.hidden = false; });
  const navLinksForScroll = $$(".nav-links a, .mobile-menu a");
  navLinksForScroll.forEach((a) => a.addEventListener("click", () => setMenu(false)));

  observeReveals();
})();
