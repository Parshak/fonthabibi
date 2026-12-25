/* ============================================================
   The 3D home page hero (see /assets/home3d.css).
   One Blender picture, six color masks and four blank surfaces.
   This script picks a kit, tints the masks with its colors, sets
   the visitor's name on the surfaces in the kit's fonts, and lets
   them change the look, download it, or turn it into a website.
   ============================================================ */
import { loadData, esc, useFont, cssStack, nearestWeight, kitPrompt, copyText } from "./fh-core.js?v=20261224a";
import { buildPack, saveBytes, docx, pptx } from "./kit-pack.js?v=20261225f";
import { openCV } from "./cv-kit.js?v=20261225f";
import { BIZ } from "./site-content.js?v=20261225g";
import { openPrint } from "./print-kit.js?v=20261225f";

const $ = (s, el = document) => el.querySelector(s);
const root = $("#h3");
const BASE = [1600, 1280];
const GROUPS = ["accent", "wall", "sign", "trim", "plinth", "accent2"];
let IDX, IND = {}, LOOKS = [], at = 0, typed = "", auto = null, turn = 0;

/* ---------- color ---------- */
const rgb = (h) => { const n = parseInt(h.replace("#", "").slice(0, 6), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
const hex = (r, g, b) => "#" + [r, g, b].map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, "0")).join("");
const mix = (a, b, t) => { const x = rgb(a), y = rgb(b); return hex(...x.map((v, i) => v + (y[i] - v) * t)); };
function hsl(h) {
  const [r, g, b] = rgb(h).map((v) => v / 255), mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn;
  if (!d) return [0, 0, l];
  const s = d / (1 - Math.abs(2 * l - 1));
  const hh = mx === r ? ((g - b) / d + 6) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [hh * 60, s, l];
}
function fromHsl(h, s, l) {
  const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs(((h / 60) % 2) - 1)), m = l - c / 2;
  const [r, g, b] = [[c, x, 0], [x, c, 0], [0, c, x], [0, x, c], [x, 0, c], [c, 0, x]][Math.floor(((h % 360) + 360) % 360 / 60)];
  return hex((r + m) * 255, (g + m) * 255, (b + m) * 255);
}
const lum = (h) => { const [r, g, b] = rgb(h).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };

/* The scene's colors for one kit. The backdrop is a strong, light tint of the
   accent (as on a studio paper sweep); the shop wears the kit itself. */
function palette(t) {
  const [ah, as] = hsl(t.accent), [bh, bs] = hsl(t.bgHex);
  const hue = as > 0.25 ? ah : bh, sat = as > 0.25 ? Math.min(0.92, Math.max(0.62, as)) : Math.max(0.5, bs);
  const backdrop = fromHsl(hue, sat, 0.79);
  const light = lum(t.surface) > lum(t.ink) ? t.surface : t.ink, dark = light === t.surface ? t.ink : t.surface;
  return {
    backdrop, ink: lum(t.ink) < 0.2 ? t.ink : "#231710",
    accent: t.accent, wall: mix(light, t.bgHex, 0.35), sign: mix(light, "#ffffff", 0.6), trim: dark,
    plinth: mix(backdrop, "#ffffff", 0.5), accent2: fromHsl(hue + 165, 0.5, 0.52),
    printInk: dark,
  };
}

/* ---------- placing flat boxes on the picture's surfaces ---------- */
const adj = (m) => [m[4] * m[8] - m[5] * m[7], m[2] * m[7] - m[1] * m[8], m[1] * m[5] - m[2] * m[4], m[5] * m[6] - m[3] * m[8], m[0] * m[8] - m[2] * m[6], m[2] * m[3] - m[0] * m[5], m[3] * m[7] - m[4] * m[6], m[1] * m[6] - m[0] * m[7], m[0] * m[4] - m[1] * m[3]];
const mul = (a, b) => { const c = []; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) c[3 * i + j] = a[3 * i] * b[j] + a[3 * i + 1] * b[3 + j] + a[3 * i + 2] * b[6 + j]; return c; };
const mulv = (m, v) => [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]];
function basis(p) { const m = [p[0][0], p[1][0], p[2][0], p[0][1], p[1][1], p[2][1], 1, 1, 1], v = mulv(adj(m), [p[3][0], p[3][1], 1]); return mul(m, [v[0], 0, 0, 0, v[1], 0, 0, 0, v[2]]); }
function place(el, quad) {
  const w = el.offsetWidth, h = el.offsetHeight;
  const t = mul(basis(quad.map(([x, y]) => [x * BASE[0], y * BASE[1]])), adj(basis([[0, 0], [w, 0], [w, h], [0, h]]))).map((v, i, a) => v / a[8]);
  el.style.transform = `matrix3d(${t[0]},${t[3]},0,${t[6]},${t[1]},${t[4]},0,${t[7]},0,0,1,0,${t[2]},${t[5]},0,${t[8]})`;
}

/* ---------- which looks to show: light kits, one per color family ---------- */
function pickLooks(kits) {
  const seen = new Map();
  for (const k of [...kits].sort((a, b) => (b.pick || 0) - (a.pick || 0) || b.score - a.score)) {
    const t = k.G.tokens; if (t.dark) continue;
    const [h, s] = hsl(t.accent); if (s < 0.4) continue;
    const bucket = Math.floor(h / 30);
    if (!seen.has(bucket)) seen.set(bucket, k);
  }
  const order = [1, 11, 6, 3, 8, 0, 5, 10, 2, 7, 4, 9];
  const looks = order.map((b) => seen.get(b)).filter(Boolean), used = new Set();
  // Each look stands for a different kind of business, so each brings its own building.
  for (const k of looks) { k.biz = k.ind.find((i) => BIZ[i] && !used.has(i)) || Object.keys(BIZ).find((i) => !used.has(i)) || k.ind[0]; used.add(k.biz); }
  return looks;
}

/* ---------- one building per kind of business ---------- */
let SCENES = { }, sceneNow = "shop";
const slow = () => { const c = navigator.connection; return !!c && (c.saveData || /2g|3g/.test(c.effectiveType || "")); };
const sceneTag = (k, i) => { const t = k.biz === "realestate" ? "estate" : k.biz; return i === 0 || slow() || !SCENES[t] ? "shop" : t; };
const sceneURL = (tag, g) => `/assets/3d/${tag}${g ? "-" + g : ""}.webp?v=20261225h`;
const loaded = new Map();
function preload(tag) {
  if (!loaded.has(tag)) loaded.set(tag, Promise.all([null, ...GROUPS].map((g) => new Promise((ok) => { const im = new Image(); im.onload = im.onerror = ok; im.src = sceneURL(tag, g); }))));
  return loaded.get(tag);
}
function setScene(tag) {
  if (tag === sceneNow) return;
  sceneNow = tag;
  $("#h3-stage img").src = sceneURL(tag);
  GROUPS.forEach((g) => { const e = $(`.h3-tint[data-g="${g}"]`); e.style.webkitMaskImage = e.style.maskImage = `url(${sceneURL(tag, g)})`; });
  const S = SCENES[tag].surfaces;
  for (const key of ["sign", "board", "card", "screen"]) { const el = $(".s-" + key); el.hidden = !S[key]; if (S[key]) place(el, S[key].quad); }
}

/* ---------- drawing one look ---------- */
function fit(b, base, max, min) {
  if (!b) return;
  b.style.fontSize = base + "px";
  const w = b.scrollWidth;
  if (w > max) b.style.fontSize = Math.max(min, base * max / w) + "px";
}
function fitAll() {
  fit($(".s-sign b"), 88, 650, 26);
  fit($(".s-card b"), 38, 300, 15);
}
function show(first) {
  const k = LOOKS[at], v = k.V, t = k.G.tokens, P = palette(t);
  const biz = k.biz, b = BIZ[biz] || BIZ.restaurant, name = typed || b.name;
  const D = IDX.get(v.d), B = IDX.get(v.b), U = IDX.get(v.u), dw = nearestWeight(D, v.dw || 700);
  [[D, [dw]], [B, [400, 600]], [U, [400, 700]]].forEach(([f, w]) => useFont(f, w));
  const fd = `font-family:${cssStack(D, v.d)};font-weight:${dw}`, fb = `font-family:${cssStack(B, v.b)}`, fu = `font-family:${cssStack(U, v.u)}`;
  root.style.setProperty("--bd", P.backdrop); root.style.setProperty("--ink", P.ink);
  GROUPS.forEach((g) => $(`.h3-tint[data-g="${g}"]`).style.setProperty("--c", P[g]));
  $("#h3-title").style.cssText = fd;
  $("#h3-kit").innerHTML = `Look ${at + 1} of ${LOOKS.length}: <b>${esc(v.name)}</b> on <b>${esc(k.G.name)}</b>`;
  const mk = $("#make"); mk.style.setProperty("--a", t.accent); mk.style.setProperty("--ai", t.accentInk); mk.style.setProperty("--pg", t.bgHex); mk.style.setProperty("--tx", t.ink); mk.style.setProperty("--fd", cssStack(D, v.d)); mk.style.setProperty("--a2", P.accent2); mk.style.setProperty("--tr", P.trim);
  $("#h3-make").href = `/make/?for=${encodeURIComponent(biz)}&kit=${encodeURIComponent(k.id)}${typed ? "&name=" + encodeURIComponent(typed) : ""}`;
  const n = esc(name), ink = P.printInk;
  const html = {
    sign: `<b style="${fd};color:${ink}">${n}</b>`,
    board: `<small style="${fu};color:${t.accent}">${esc(b.servicesTitle)}</small><b style="${fd};color:${ink}">${n}</b>${b.s.slice(0, 3).map(([a, , p]) => `<div class="ln" style="${fb};color:${ink}"><span>${esc(a)}</span><span style="${fu};color:${t.accent}">${esc(p || "")}</span></div>`).join("")}`,
    card: `<i style="background:${t.accent}"></i><b style="${fd};color:${ink}">${n}</b><span style="${fu};color:${t.accent}">${esc(IND[biz] || "Owner")}</span><small style="${fb};color:${ink}">0400 000 000<br>hello@example.com</small>`,
    screen: `<div class="bar" style="${fd}"><span>${n}</span><i style="background:${t.accent}"></i></div><b style="${fd}">${esc(b.tagline)}</b><p style="${fb}">${esc(b.intro)}</p><em style="background:${t.accent};color:${t.accentInk};${fu}">${esc(b.cta)}</em>`,
  };
  const paint = () => {
    for (const key of Object.keys(html)) {
      const el = $(".s-" + key); el.innerHTML = html[key];
      if (key === "screen") { el.style.background = t.bgHex; el.style.color = t.ink; }
      el.classList.remove("out");
    }
    fitAll();
    const face = `${dw} 88px "${v.d}"`;
    if (document.fonts && document.fonts.load) document.fonts.load(face, name).then(fitAll).catch(() => {});
  };
  const mine = ++turn, tag = sceneTag(k, at), st = $("#h3-stage");
  if (first && tag === sceneNow) paint();
  else if (tag === sceneNow) { document.querySelectorAll(".h3-surf").forEach((e) => e.classList.add("out")); setTimeout(() => { if (mine === turn) paint(); }, 240); }
  else {
    // A new building: fade the old one out, bring the new one in once its pictures are here.
    st.classList.add("swap");
    Promise.all([preload(tag), new Promise((ok) => setTimeout(ok, 260))]).then(() => {
      if (mine !== turn) return;
      setScene(tag); paint();
      requestAnimationFrame(() => requestAnimationFrame(() => st.classList.remove("swap")));
    });
  }
  // Have the next building ready before it is asked for.
  const nx = LOOKS[(at + 1) % LOOKS.length]; if (nx) { const nt = sceneTag(nx, (at + 1) % LOOKS.length); if (nt !== "shop") setTimeout(() => preload(nt), 900); }
}

function resize() {
  const st = $("#h3-stage"); st.style.setProperty("--k", st.clientWidth / BASE[0]);
}
function stopAuto() { if (auto) { clearInterval(auto); auto = null; } }

async function start() {
  if (!root) return;
  const [meta, fonts, voices, grounds, kits, geo] = await Promise.all([...["meta", "fonts", "voices", "grounds", "kits"].map(loadData), fetch("/assets/3d/scenes.json?v=20261225h").then((r) => r.json())]);
  SCENES = geo;
  IND = Object.fromEntries(meta.industries.map((i) => [i.id, i.label]));
  IDX = new Map(fonts.fonts.map((f) => [f.n, f]));
  const V = new Map(voices.voices.map((v) => [v.id, v])), G = new Map(grounds.grounds.map((g) => [g.id, g]));
  LOOKS = pickLooks(kits.kits.map((k) => ({ ...k, V: V.get(k.v), G: G.get(k.g) })).filter((k) => k.V && k.G));
  const st = $("#h3-stage");
  st.insertAdjacentHTML("beforeend", GROUPS.map((g) => `<div class="h3-tint" data-g="${g}" style="-webkit-mask-image:url(/assets/3d/shop-${g}.webp?v=20261225h);mask-image:url(/assets/3d/shop-${g}.webp?v=20261225h)"></div>`).join("")
    + `<div class="h3-world"><div class="h3-surf print s-sign"></div><div class="h3-surf print s-board"></div><div class="h3-surf print s-card"></div><div class="h3-surf s-screen"></div></div>`);
  for (const key of ["sign", "board", "card", "screen"]) place($(".s-" + key), geo.shop.surfaces[key].quad);
  resize(); addEventListener("resize", resize);
  // Fonts arrive after the words are set: fit the sign and card again when they do.
  if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener("loadingdone", fitAll);
  show(true);
  root.classList.add("ready");

  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!still) auto = setInterval(() => { at = (at + 1) % LOOKS.length; show(); }, 5200);
  let tm;
  $("#h3-name").addEventListener("input", (e) => { stopAuto(); typed = e.target.value.trim(); clearTimeout(tm); tm = setTimeout(() => show(true), 90); });
  const step = (d) => { stopAuto(); at = (at + d + LOOKS.length) % LOOKS.length; show(); };
  $("#h3-next").addEventListener("click", () => step(1));
  $("#h3-prev").addEventListener("click", () => step(-1));
  // One click, one file: the look as a Word file, slides, a CV, or everything.
  root.addEventListener("click", (e) => {
    const b = e.target.closest("[data-get]"); if (!b) return;
    stopAuto();
    const k = LOOKS[at], biz = k.biz, s = BIZ[biz] || {}, name = typed || s.name;
    const site = { name, h: s.tagline, p: s.intro, note: IND[biz] || "" };
    const file = (name || "My look").replace(/[\\/:*?"<>|]+/g, " ").trim();
    const DOCX = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
    const got = {
      word: () => [`${file}.docx`, docx(k.V, k.G, site), DOCX, "Word file saved. Open it and start typing: the fonts and colors are already set."],
      slides: () => [`${file} slides.pptx`, pptx(k.V, k.G, site), "application/vnd.openxmlformats-officedocument.presentationml.presentation", "Slides saved. Open them in PowerPoint, Keynote or Google Slides."],
      all: () => { const p = buildPack(k, IDX, IND[biz] || "", site); return [p.name, p.bytes, "application/zip", "Saved. Open START HERE.html inside the .zip."]; },
    }[b.dataset.get]();
    saveBytes(got[0], got[1], got[2]);
    $("#h3-got").textContent = got[3];
  });
  // The look as one message for an AI builder.
  root.addEventListener("click", (e) => {
    if (!e.target.closest("[data-copy]")) return;
    stopAuto();
    const k = LOOKS[at];
    copyText(kitPrompt(k.V, k.G, IDX, IND[k.biz] || ""));
    $("#h3-got").textContent = "Copied. Paste it into ChatGPT, Claude or your AI builder as your first message.";
  });
  // A menu link such as /?make=cv points at one tile.
  const want = new URLSearchParams(location.search).get("make");
  const tileEl = want && $(`[data-tile="${CSS.escape(want)}"]`);
  if (tileEl) { stopAuto(); tileEl.classList.add("on"); tileEl.scrollIntoView({ block: "center" }); }
  // CV: a window to type your details, with the CV beside it.
  root.addEventListener("click", (e) => {
    if (!e.target.closest("[data-cv]")) return;
    stopAuto();
    openCV(LOOKS[at], IDX, { name: typed, typed: !!typed });
  });
  // Print files: a small window to write your own words, then a PDF.
  root.addEventListener("click", (e) => {
    const b = e.target.closest("[data-print]"); if (!b) return;
    stopAuto();
    const k = LOOKS[at], biz = k.biz, s = BIZ[biz] || {};
    openPrint(b.dataset.print, k, IDX, { name: typed || s.name, typed: !!typed, label: IND[biz] || "", biz: s });
  });
  // The "more looks" section below uses the same name.
  $("#h3-name").addEventListener("input", (e) => { const n = $("#nt-name"); if (n) { n.value = e.target.value; n.dispatchEvent(new Event("input")); } });
  // A little tilt that follows the pointer, so the picture feels like an object.
  if (!still && matchMedia("(hover:hover)").matches) {
    root.addEventListener("pointermove", (e) => {
      const r = root.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      st.style.setProperty("--ry", (x * 5).toFixed(2) + "deg"); st.style.setProperty("--rx", (-y * 3).toFixed(2) + "deg");
    });
    root.addEventListener("pointerleave", () => { st.style.setProperty("--ry", "0deg"); st.style.setProperty("--rx", "0deg"); });
  }
}
start().catch((e) => console.error(e));
