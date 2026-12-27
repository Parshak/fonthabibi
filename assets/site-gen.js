/* ============================================================
   Website maker: turns a kit (fonts + colors), a layout and the
   visitor's words and photos into one finished, responsive page.

   A layout is one pick for each part of the page. Every part has
   several real designs, so the parts multiply into many different
   websites:  nav 3 x hero 7 x about 4 x services 5 x gallery 3 x
   contact 4 x art style 5 x finish 3 = 75,600 layouts, before the 555 font and
   color kits. Adding one new design for one part adds thousands.

   The page needs nothing but the HTML file and an images folder:
   no scripts, no forms, no tracking. Calls and emails use tel: and
   mailto: links, directions open Google Maps.
   ============================================================ */
import { LETTERINGS, OWN_LETTER, letteringOf, letterCSS, letterFontURL } from "./lettering.js?v=20261225a";
import { cssStack, voiceImportURL } from "./fh-core.js?v=20261224a";
import { OWN_SITES, WARDROBE_FILES, HOME_FILES, FLAME_FILES } from "./site-own.js?v=20261227a";
export const ownFiles = (biz) => (biz === "fashion" ? WARDROBE_FILES : biz === "realestate" ? HOME_FILES : biz === "restaurant" ? FLAME_FILES : []);

export const PARTS = {
  nav: [
    ["bar", "Logo left, links right"],
    ["center", "Logo in the middle"],
    ["pill", "Floating rounded bar"],
  ],
  hero: [
    ["scene", "3D scene with your name on the sign"],
    ["split", "Words and a photo side by side"],
    ["cover", "Big photo across the top"],
    ["type", "Big words, no photo"],
    ["panel", "Color block with a photo"],
    ["editorial", "Magazine style"],
    ["stack", "Photo first, words below"],
  ],
  scene: [
    ["right", "3D scene on the right"],
    ["left", "3D scene on the left"],
    ["center", "3D scene in the middle, words above"],
    ["world", "Full screen 3D street, words on the picture"],
  ],
  lead: [
    ["none", "Headline and buttons only"],
    ["phone", "Phone number as big as the headline"],
    ["hours", "Hours and address under the headline"],
    ["badges", "Your three numbers as badges"],
    ["ask", "A short enquiry bar: two or three boxes and a button"],
  ],
  dock: [
    ["none", "No bar on phones"],
    ["cta", "Main button fixed at the bottom on phones"],
  ],
  top: [
    ["none", "No notice bar"],
    ["call", "Notice bar with your phone number"],
  ],
  strip: [
    ["none", "Nothing under the top"],
    ["hours", "Open now, phone and address"],
    ["actions", "Three big buttons"],
    ["stats", "Your three numbers"],
    ["ticker", "Moving band of what you offer"],
    ["badges", "Row of short proofs"],
  ],
  about: [
    ["side", "Photo and story"],
    ["statement", "One big sentence"],
    ["facts", "Story with three numbers"],
    ["card", "Story in a card"],
  ],
  services: [
    ["cards", "Cards in a grid"],
    ["menu", "Price list"],
    ["steps", "Numbered list"],
    ["rows", "Wide rows"],
    ["chips", "Simple tiles"],
  ],
  gallery: [
    ["grid", "Even grid"],
    ["mosaic", "Mixed sizes"],
    ["strip", "Scrolling strip"],
  ],
  contact: [
    ["split", "Hours and details side by side"],
    ["banner", "Big color banner"],
    ["card", "One centered card"],
    ["map", "Directions first"],
    ["form", "A short form that opens an email to you"],
  ],
  style: [
    ["clean", "Clean and simple"],
    ["hand", "Hand-drawn, like a sketchbook"],
    ["vintage", "Old print shop"],
    ["pop", "Bold poster with hard shadows"],
    ["soft", "Soft and modern"],
  ],
  letter: LETTERINGS.map((l) => [l.id, l.label]),
  finish: [
    ["plain", "Clean"],
    ["bands", "Alternating bands"],
    ["lines", "Thin lines between parts"],
  ],
};
export const PART_LABEL = { nav: "Top bar", hero: "Top of the page", scene: "3D scene", lead: "Under the headline", dock: "On phones", top: "Notice bar", strip: "Band under the top", about: "About", services: "Services or menu", gallery: "Photos", contact: "Contact", style: "Art style", letter: "Name lettering", finish: "Finish" };
export const countLayouts = () => Object.values(PARTS).reduce((n, list) => n * list.length, 1);

/* Named starting points, so a beginner picks a whole design at once. */
export const PRESETS = [
  { id: "world", name: "3D World", nav: "bar", hero: "scene", scene: "world", about: "side", services: "cards", gallery: "grid", contact: "split", finish: "plain", style: "clean" },
  { id: "street", name: "3D Street", nav: "pill", hero: "scene", about: "side", services: "cards", gallery: "grid", contact: "split", finish: "plain", style: "clean" },
  { id: "street2", name: "3D Corner", nav: "bar", hero: "scene", about: "facts", services: "menu", gallery: "mosaic", contact: "banner", finish: "bands", style: "pop" },
  { id: "street3", name: "3D Sketchbook", nav: "center", hero: "scene", about: "card", services: "chips", gallery: "grid", contact: "card", finish: "plain", style: "hand" },
  { id: "street4", name: "3D Print Shop", nav: "center", hero: "scene", about: "statement", services: "menu", gallery: "strip", contact: "split", finish: "lines", style: "vintage" },
  { id: "street5", name: "3D Soft", nav: "pill", hero: "scene", about: "side", services: "cards", gallery: "mosaic", contact: "card", finish: "plain", style: "soft" },
  { id: "corner", name: "Corner Shop", nav: "bar", hero: "split", about: "side", services: "cards", gallery: "grid", contact: "split", finish: "plain", style: "hand" },
  { id: "billboard", name: "Billboard", nav: "pill", hero: "cover", about: "statement", services: "rows", gallery: "mosaic", contact: "banner", finish: "plain", style: "pop" },
  { id: "poster", name: "Poster", nav: "center", hero: "type", about: "facts", services: "steps", gallery: "strip", contact: "card", finish: "lines", style: "vintage" },
  { id: "gallery", name: "Gallery Wall", nav: "bar", hero: "stack", about: "card", services: "chips", gallery: "mosaic", contact: "map", finish: "bands", style: "soft" },
  { id: "menu", name: "Chalkboard", nav: "center", hero: "panel", about: "side", services: "menu", gallery: "grid", contact: "split", finish: "lines", style: "hand" },
  { id: "journal", name: "Journal", nav: "center", hero: "editorial", about: "statement", services: "rows", gallery: "strip", contact: "card", finish: "lines", style: "vintage" },
  { id: "studio", name: "Studio", nav: "pill", hero: "split", about: "facts", services: "cards", gallery: "mosaic", contact: "banner", finish: "bands", style: "soft" },
  { id: "simple", name: "Simple Card", nav: "bar", hero: "type", about: "card", services: "menu", gallery: "grid", contact: "map", finish: "plain", style: "clean" },
  { id: "local", name: "Local Hero", nav: "bar", hero: "cover", about: "facts", services: "chips", gallery: "grid", contact: "split", finish: "bands", style: "pop" },
  { id: "boutique", name: "Boutique", nav: "center", hero: "stack", about: "statement", services: "cards", gallery: "strip", contact: "card", finish: "plain", style: "vintage" },
  { id: "bold", name: "Bold Block", nav: "pill", hero: "panel", about: "card", services: "steps", gallery: "mosaic", contact: "banner", finish: "lines", style: "pop" },
  { id: "notice", name: "Noticeboard", nav: "bar", hero: "editorial", about: "side", services: "chips", gallery: "grid", contact: "map", finish: "bands", style: "hand" },
];

/* A design made for each kind of business: the order of the parts, the bar and band
   at the top, where the 3D scene sits and the art style all follow what that kind of
   site needs first (a menu for a restaurant, homes for an agent, classes for a gym). */
const OWN = {
  //            nav       scene     top     strip      services about        gallery   contact   finish   style      order
  restaurant: ["center", "center", "none", "hours",   "rows",  "statement", "mosaic", "split",  "lines", "vintage", "extra about gallery services contact"],
  bakery:     ["pill",   "right",  "none", "ticker",  "chips", "side",      "grid",   "card",   "plain", "hand",    "services extra about gallery contact"],
  grocery:    ["bar",    "left",   "call", "actions", "cards", "facts",     "grid",   "map",    "bands", "pop",     "extra services about gallery contact"],
  barber:     ["bar",    "right",  "none", "hours",   "menu",  "card",      "strip",  "split",  "lines", "pop",     "services extra gallery about contact"],
  beauty:     ["center", "center", "none", "none",    "cards", "statement", "mosaic", "card",   "plain", "soft",    "services extra gallery about contact"],
  fitness:    ["pill",   "left",   "none", "stats",   "steps", "side",      "mosaic", "banner", "bands", "pop",     "extra services about gallery contact"],
  medical:    ["bar",    "right",  "call", "actions", "chips", "card",      "grid",   "map",    "plain", "soft",    "services extra about gallery contact"],
  finance:    ["bar",    "left",   "none", "stats",   "rows",  "statement", "grid",   "split",  "lines", "clean",   "services extra about gallery contact"],
  realestate: ["bar",    "right",  "none", "actions", "cards", "facts",     "grid",   "banner", "plain", "clean",   "extra about services gallery contact"],
  trades:     ["bar",    "right",  "call", "actions", "cards", "side",      "grid",   "banner", "bands", "pop",     "services extra gallery about contact"],
  automotive: ["pill",   "left",   "call", "hours",   "rows",  "facts",     "grid",   "split",  "bands", "clean",   "extra services about gallery contact"],
  tech:       ["pill",   "center", "none", "stats",   "cards", "statement", "grid",   "card",   "plain", "soft",    "services extra about gallery contact"],
  education:  ["center", "right",  "none", "stats",   "steps", "side",      "grid",   "split",  "lines", "hand",    "extra services about gallery contact"],
  kids:       ["pill",   "center", "none", "ticker",  "chips", "card",      "mosaic", "card",   "plain", "hand",    "extra services gallery about contact"],
  wedding:    ["center", "center", "none", "none",    "rows",  "statement", "strip",  "card",   "lines", "vintage", "about extra gallery services contact"],
  fashion:    ["center", "left",   "none", "ticker",  "chips", "statement", "strip",  "card",   "plain", "clean",   "extra gallery about services contact"],
  art:        ["bar",    "right",  "none", "none",    "rows",  "side",      "mosaic", "map",    "lines", "vintage", "gallery extra about services contact"],
  nightlife:  ["pill",   "center", "none", "hours",   "menu",  "statement", "strip",  "banner", "bands", "pop",     "extra gallery services about contact"],
  travel:     ["pill",   "left",   "none", "actions", "cards", "facts",     "strip",  "banner", "plain", "soft",    "extra gallery about services contact"],
  community:  ["center", "right",  "none", "hours",   "chips", "card",      "grid",   "map",    "bands", "hand",    "extra services about gallery contact"],
  agency:     ["bar",    "left",   "none", "ticker",  "rows",  "statement", "mosaic", "banner", "lines", "pop",     "services extra gallery about contact"],
  publishing: ["center", "center", "none", "none",    "rows",  "statement", "grid",   "card",   "lines", "vintage", "extra about services gallery contact"],
  gaming:     ["pill",   "right",  "none", "stats",   "cards", "facts",     "mosaic", "banner", "bands", "pop",     "extra services gallery about contact"],
  portfolio:  ["bar",    "left",   "none", "none",    "rows",  "side",      "mosaic", "card",   "plain", "soft",    "gallery services extra about contact"],
};
// What the first screen is built around, from studying real sites of each kind:
// a restaurant shows hours and address, a trade shows the phone number, a gym its numbers.
const OWN2 = {
  restaurant: { lead: "hours" }, bakery: { lead: "hours" }, grocery: { lead: "hours", dock: "cta" },
  barber: { lead: "badges", dock: "cta", strip: "badges" }, beauty: { lead: "none", dock: "cta" }, fitness: { lead: "badges", dock: "cta" },
  medical: { lead: "phone", dock: "cta" }, finance: { lead: "none", contact: "form" }, realestate: { lead: "ask", contact: "form", dock: "cta" },
  trades: { lead: "phone", dock: "cta", contact: "form", strip: "badges" }, automotive: { lead: "phone", dock: "cta" }, tech: { lead: "ask" },
  education: { lead: "badges", contact: "form" }, kids: { lead: "ask" }, wedding: { lead: "ask", contact: "form" }, fashion: { lead: "none" },
  art: { lead: "hours" }, nightlife: { lead: "hours", dock: "cta" }, travel: { lead: "ask", contact: "form" }, community: { lead: "hours" },
  agency: { lead: "none", contact: "form" }, publishing: { lead: "ask" }, gaming: { lead: "badges" }, portfolio: { lead: "none", contact: "form" },
};
export function designFor(biz) {
  const d = OWN[biz]; if (!d) return PRESETS[0];
  const [nav, scene, top, strip, services, about, gallery, contact, finish, style, order] = d;
  return { id: "own-" + biz, name: "Made for this business", own: biz, nav, hero: "scene", scene, top, strip, services, about, gallery, contact, finish, style, lead: "none", dock: "none", letter: OWN_LETTER[biz] || "plain", order: order.split(" "), ...OWN2[biz] };
}

// Small seeded random, so "Show me another" is repeatable from its number.
export function rng(seed) {
  let s = (seed >>> 0) || 1;
  return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) % 100000) / 100000; };
}
export function randomLayout(seed) {
  const r = rng(seed);
  const out = { id: `mix-${seed}`, name: `Mix ${seed}` };
  for (const [part, list] of Object.entries(PARTS)) out[part] = list[Math.floor(r() * list.length)][0];
  return out;
}

/* ---------- 3D scenes ----------
   One Blender scene per kind of business, rendered once with its main
   colors in white. The page tints it with the kit through masks and
   prints the business name on the blank sign. Every kind of business
   has its own building; anything else uses the shop. */
const SCENES = "restaurant bakery grocery barber beauty fitness medical finance trades automotive tech education kids wedding fashion art nightlife travel community agency publishing gaming portfolio".split(" ");
export const sceneFor = (biz) => (biz === "realestate" ? "estate" : SCENES.includes(biz) ? biz : "shop");
export const SCENE_GROUPS = ["accent", "wall", "sign", "trim", "plinth", "accent2"];
export const worldFiles = (tag) => [`w-${tag}.webp`, `w-${tag}-accent.webp`];
export const sceneFiles = (tag) => [`${tag}.webp`, ...SCENE_GROUPS.map((g) => `${tag}-${g}.webp`)];
const rgb3 = (c) => { const n = parseInt(String(c).replace("#", "").slice(0, 6), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
const hex3 = (r, g, b) => "#" + [r, g, b].map((x) => Math.round(Math.max(0, Math.min(255, x))).toString(16).padStart(2, "0")).join("");
const mix = (a, b, t) => { const x = rgb3(a), y = rgb3(b); return hex3(...x.map((q, i) => q + (y[i] - q) * t)); };
function hueOf(c) {
  const [r, g, b] = rgb3(c).map((q) => q / 255), mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
  return !d ? 30 : 60 * (mx === r ? ((g - b) / d + 6) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4);
}
function fromHsl(hh, s, l) {
  const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs(((hh / 60) % 2) - 1)), m = l - c / 2;
  const [r, g, b] = [[c, x, 0], [x, c, 0], [0, c, x], [0, x, c], [x, 0, c], [c, 0, x]][Math.floor((((hh % 360) + 360) % 360) / 60)];
  return hex3((r + m) * 255, (g + m) * 255, (b + m) * 255);
}
// Where a flat box must go to sit on a surface of the picture (a homography, as CSS matrix3d).
const adj = (m) => [m[4] * m[8] - m[5] * m[7], m[2] * m[7] - m[1] * m[8], m[1] * m[5] - m[2] * m[4], m[5] * m[6] - m[3] * m[8], m[0] * m[8] - m[2] * m[6], m[2] * m[3] - m[0] * m[5], m[3] * m[7] - m[4] * m[6], m[1] * m[6] - m[0] * m[7], m[0] * m[4] - m[1] * m[3]];
const mul = (a, b) => { const c = []; for (let i = 0; i < 3; i++) for (let k = 0; k < 3; k++) c[3 * i + k] = a[3 * i] * b[k] + a[3 * i + 1] * b[3 + k] + a[3 * i + 2] * b[6 + k]; return c; };
const mulv = (m, q) => [m[0] * q[0] + m[1] * q[1] + m[2] * q[2], m[3] * q[0] + m[4] * q[1] + m[5] * q[2], m[6] * q[0] + m[7] * q[1] + m[8] * q[2]];
function basis(p) { const m = [p[0][0], p[1][0], p[2][0], p[0][1], p[1][1], p[2][1], 1, 1, 1], q = mulv(adj(m), [p[3][0], p[3][1], 1]); return mul(m, [q[0], 0, 0, 0, q[1], 0, 0, 0, q[2]]); }
function matrix3d(quad, w, hh) {
  const t = mul(basis(quad.map(([x, y]) => [x * 1600, y * 1280])), adj(basis([[0, 0], [w, 0], [w, hh], [0, hh]]))).map((q, i, a) => q / a[8]);
  return `matrix3d(${[t[0], t[3], 0, t[6], t[1], t[4], 0, t[7], 0, 0, 1, 0, t[2], t[5], 0, t[8]].map((q) => +q.toFixed(6)).join(",")})`;
}

/* ---------- helpers ---------- */
const h = (s) => String(s ?? "").replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
const lines = (s) => String(s || "").split(/\n+/).map((x) => x.trim()).filter(Boolean);
const tel = (s) => String(s).replace(/[^\d+]/g, "");
const hex = (s) => String(s).replace("#", "").slice(0, 6);
function lum(c) {
  const n = parseInt(hex(c), 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
const mapURL = (a) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(a)}`;
const initials = (name) => String(name || "?").split(/\s+/).filter((w) => /[A-Za-z0-9]/.test(w[0] || "")).slice(0, 2).map((w) => w[0].toUpperCase()).join("") || "?";

function img(src, alt, cls, preview, hint) {
  if (src) return `<img class="${cls}" src="${h(src)}" alt="${h(alt)}" loading="lazy">`;
  // No photo yet: a soft pattern in the kit's colors, never a broken image.
  return `<div class="${cls} ph" role="img" aria-label="${h(alt)}">${preview ? `<span>${h(hint || "Add a photo")}</span>` : ""}</div>`;
}

/* ---------- the page ---------- */
export function buildSite({ v, g, idx, layout, c, img: photos = {}, preview = false, scene = null, assets = "/assets/3d/" }) {
  const t = g.tokens;
  const L = layout;
  const D = idx.get(v.d), B = idx.get(v.b), U = idx.get(v.u);
  const dark = lum(t.bgHex) < 0.25;
  const overlayInk = "#FFFFFF";
  const radius = Math.min(t.radius, 28);
  const STYLE = PARTS.style.some(([id]) => id === L.style) ? L.style : "clean";
  // Every boxed thing on the page, so an art style can redraw them all at once.
  const BOX = ["form.ask", ".card", ".det", ".chip", ".plan", ".day", ".paper", ".x-faq details", ".mapbox", ".hours"];
  const box = (pre, rest = "") => BOX.map((b) => `${pre} ${b}${rest}`).join(",");
  const wave = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='40' height='12'%3E%3Cpath d='M0 6 Q5 0 10 6 T20 6 T30 6 T40 6' fill='none' stroke='black' stroke-width='3' stroke-linecap='round'/%3E%3C/svg%3E")`;
  const styleCSS = {
    clean: "",
    hand: `
body.s-hand{background:var(--bg) radial-gradient(circle at 1px 1px,var(--ph) 1.4px,transparent 0) 0 0/22px 22px}
${box(".s-hand")},.s-hand .pic,.s-hand .hero-split .mono{border:2.5px solid var(--ink);border-radius:255px 18px 225px 18px/18px 225px 18px 255px}
.s-hand .hours{padding:20px 22px;background:var(--surface)}
.s-hand .btn{border:2.5px solid var(--ink);border-radius:255px 15px 225px 15px/15px 225px 15px 255px;box-shadow:3px 4px 0 var(--ink)}
.s-hand .btn:hover{transform:translate(1px,2px);box-shadow:1px 2px 0 var(--ink)}
.s-hand h2::after{content:"";display:block;width:132px;height:12px;margin-top:8px;background:var(--accent);-webkit-mask:${wave} 0 0/40px 12px repeat-x;mask:${wave} 0 0/40px 12px repeat-x}
.s-hand .about-statement h2::after,.s-hand .hero-type h1::after{margin-left:auto;margin-right:auto}
.s-hand .kicker,.s-hand .eyebrow{font:700 28px/1 'Caveat',cursive;letter-spacing:0;text-transform:none;display:inline-block;transform:rotate(-2deg)}
.s-hand .svc .card:nth-child(odd),.s-hand .chip:nth-child(odd),.s-hand .x-list .card:nth-child(odd),.s-hand .gal .pic:nth-child(odd){transform:rotate(-.7deg)}
.s-hand .svc .card:nth-child(even),.s-hand .chip:nth-child(even),.s-hand .x-list .card:nth-child(even),.s-hand .gal .pic:nth-child(even){transform:rotate(.6deg)}
.s-hand .price,.s-hand .facts span,.s-hand .x-time .slot span{font-family:'Caveat',cursive;font-size:1.35em;line-height:1}
.s-hand .strip-actions a{border:2.5px solid var(--ink);border-radius:255px 18px 225px 18px/18px 225px 18px 255px}
.s-hand .x-steps li::before{border-top:2.5px dashed var(--ink)}
.s-hand .x-steps .n,.s-hand .x-events .date{border:2.5px solid var(--ink);border-radius:50% 46% 52% 48%/48% 52% 46% 50%}
.s-hand .nav-pill .in{border:2.5px solid var(--ink);border-radius:255px 25px 225px 25px/25px 225px 25px 255px;box-shadow:3px 4px 0 var(--ink)}`,
    vintage: `
body.s-vintage{--r:3px;--r-sm:2px;background:var(--bg) repeating-linear-gradient(0deg,transparent 0 3px,var(--ph) 3px 4px)}
${box(".s-vintage")}{border:1px solid var(--ink);box-shadow:inset 0 0 0 4px var(--surface),inset 0 0 0 5px var(--ink)}
.s-vintage .hours{padding:22px 24px;background:var(--surface)}
.s-vintage .pic{border:1px solid var(--ink);padding:6px;background:var(--surface)}
.s-vintage .btn{border-radius:0;font-size:13px;letter-spacing:.16em;text-transform:uppercase;outline:1px solid var(--accent);outline-offset:3px}
.s-vintage .btn.ghost{border-color:var(--ink);outline-color:var(--ink)}
.s-vintage h2{padding-bottom:14px;border-bottom:4px double var(--ink)}
.s-vintage .contact-banner .band h2,.s-vintage .card h2{border-bottom:0;padding-bottom:0}
.s-vintage .kicker::before,.s-vintage .eyebrow::before{content:"✦  "}
.s-vintage .kicker::after,.s-vintage .eyebrow::after{content:"  ✦"}
.s-vintage .sec{position:relative}
.s-vintage .sec+.sec::before{content:"❦";position:absolute;left:50%;top:0;transform:translate(-50%,-50%);font-size:30px;line-height:1;color:var(--accent);background:var(--bg);padding:0 18px}
.s-vintage .sec+.sec{border-top:1px solid var(--ink)}
.s-vintage h1{letter-spacing:0}
.s-vintage .strip{border-top:4px double var(--ink);border-bottom:4px double var(--ink)}
.s-vintage .strip-actions{border:0}
.s-vintage .strip-actions a{border:1px solid var(--ink);box-shadow:inset 0 0 0 4px var(--surface),inset 0 0 0 5px var(--ink)}
.s-vintage .x-steps .n,.s-vintage .x-events .date{border-radius:2px;outline:1px solid var(--accent);outline-offset:3px}
.s-vintage .nav{border-bottom:4px double var(--ink)}
.s-vintage .nav-pill .in{border-radius:2px;border:1px solid var(--ink);box-shadow:none}
.s-vintage .nav-pill{border-bottom:0}`,
    pop: `
body.s-pop{--r:14px;--r-sm:10px}
${box(".s-pop")},.s-pop .pic,.s-pop .hero-split .mono{border:3px solid var(--ink);box-shadow:6px 6px 0 var(--ink)}
.s-pop .hours{padding:20px 22px;background:var(--surface);border-radius:var(--r)}
.s-pop .pic{box-shadow:8px 8px 0 var(--accent)}
.s-pop .btn{border:3px solid var(--ink);box-shadow:4px 4px 0 var(--ink)}
.s-pop .btn:hover{transform:translate(2px,2px);box-shadow:2px 2px 0 var(--ink)}
.s-pop h2{display:table;background:var(--accent);color:var(--accent-ink);padding:8px 18px;border:3px solid var(--ink);box-shadow:5px 5px 0 var(--ink);transform:rotate(-1.2deg)}
.s-pop .about-statement .eyebrow,.s-pop .kicker,.s-pop .eyebrow{display:inline-block;background:var(--ink);color:var(--bg);padding:5px 12px}
.s-pop .contact-banner .band{border:3px solid var(--ink);box-shadow:8px 8px 0 var(--ink)}
.s-pop .contact-banner .band h2,.s-pop .card>h2{background:none;border:0;box-shadow:none;padding:0;transform:none;color:inherit}
.s-pop .nav-pill .in{border:3px solid var(--ink);box-shadow:5px 5px 0 var(--ink)}
.s-pop .nav-bar,.s-pop .nav-center{border-bottom:3px solid var(--ink)}
.s-pop .x-steps .n,.s-pop .x-events .date{border:3px solid var(--ink);box-shadow:3px 3px 0 var(--ink)}
.s-pop .x-plans .plan.top{border:3px solid var(--ink);box-shadow:8px 8px 0 var(--accent)}
.s-pop .gal .g{gap:22px}
.s-pop .strip-actions a{border:3px solid var(--ink);box-shadow:5px 5px 0 var(--ink)}
.s-pop .strip-ticker,.s-pop .strip-stats,.s-pop .topbar{border-top:3px solid var(--ink);border-bottom:3px solid var(--ink)}`,
    soft: `
body.s-soft{--r:28px;--r-sm:18px;background:radial-gradient(60vw 46vw at 96% -6%,color-mix(in srgb,var(--accent) 20%,transparent),transparent 62%),radial-gradient(52vw 40vw at -8% 38%,color-mix(in srgb,var(--accent) 12%,transparent),transparent 60%),var(--bg);background-attachment:fixed}
${box(".s-soft")}{border-color:transparent;box-shadow:0 24px 60px -28px color-mix(in srgb,var(--ink) 38%,transparent),0 2px 6px color-mix(in srgb,var(--ink) 6%,transparent)}
.s-soft .hours{padding:24px 26px;background:var(--surface);border-radius:var(--r)}
.s-soft .btn{border-radius:999px;box-shadow:0 14px 28px -12px var(--accent)}
.s-soft .btn.ghost{box-shadow:none;background:var(--surface)}
.s-soft .pic{box-shadow:0 30px 70px -34px color-mix(in srgb,var(--ink) 50%,transparent)}
.s-soft .hero-scene{background:transparent}
.s-soft .kicker,.s-soft .eyebrow{display:inline-block;background:color-mix(in srgb,var(--accent) 14%,var(--surface));padding:7px 14px;border-radius:99px;letter-spacing:.06em}
.s-soft.f-bands .sec:nth-of-type(even){background:color-mix(in srgb,var(--surface) 60%,transparent)}
.s-soft .x-time .slot{border-left:0;box-shadow:inset 0 0 0 1px var(--line)}`,
  }[STYLE];
  const services = (c.services || []).filter((s) => s && (s[0] || s[1]));
  const facts = (c.facts || []).filter((f) => f && f[0]);
  const gallery = (photos.gallery || []).filter((p) => p && p.src);
  const hours = lines(c.hours);
  const name = c.name || "Your business";
  const LET = letteringOf(L.letter || (L.own && OWN_LETTER[L.own]) || "plain");
  const NM = LET.id === "plain" ? h(name) : `<span class="wm" data-i="${h(initials(name))}">${h(name)}</span>`;
  const has = (k) => Boolean(String(c[k] || "").trim());
  const links = [
    services.length && ["#services", c.servicesTitle || "Services"],
    lines(c.extra).length && c.extraKind && ["#extra", c.extraTitle || "More"],
    ["#about", c.aboutTitle || "About"],
    (gallery.length || preview) && ["#gallery", "Gallery"],
    ["#contact", "Contact"],
  ].filter(Boolean);
  const ctaHref = has("phone") ? `tel:${tel(c.phone)}` : has("email") ? `mailto:${h(c.email)}` : "#contact";
  const cta = `<a class="btn" href="${ctaHref}">${h(c.cta || "Get in touch")}</a>`;
  const cta2 = services.length ? `<a class="btn ghost" href="#services">${h(c.servicesTitle || "See services")}</a>` : "";
  const heroImg = (cls) => img(photos.hero?.src, `${name}`, cls, preview, "Your main photo");
  // On the finished site a missing photo never leaves an empty box: each
  // design has a version without it.
  const noHero = !photos.hero?.src && (!preview || L.hero !== "split");
  const noAbout = !photos.about?.src && !preview;
  const heroKind = L.hero === "scene" ? (scene ? "scene" : "split") : noHero && L.hero === "stack" ? "type" : L.hero;

  const pick = (part, fb) => (PARTS[part].some(([id]) => id === L[part]) ? L[part] : fb);
  const scenePos = pick("scene", "right"), TOP = has("phone") ? pick("top", "none") : "none", STRIP = pick("strip", "none");
  const LEAD = pick("lead", "none"), DOCK = pick("dock", "none");
  const WORLD = heroKind === "scene" && (scenePos === "world" || L.own) && scene.world ? scene.world : null;
  const WENV = WORLD ? (["day", "yard", "suburb"].includes(WORLD.meta.env) ? "day" : "eve") : "";
  const leadHTML = {
    none: "",
    phone: has("phone") ? `<a class="bigcall" href="tel:${tel(c.phone)}"><small>Call now</small>${h(c.phone)}</a>` : "",
    hours: hours.length || has("address") ? `<div class="herohours">${hours.length ? `<span class="open" hidden></span>` : ""}${hours.slice(0, 3).map((l) => `<span>${h(l)}</span>`).join("")}${has("address") ? `<a href="${mapURL(c.address)}" target="_blank" rel="noopener">${h(c.address)}</a>` : ""}</div>` : "",
    badges: (c.facts || []).filter((f) => f && f[0]).length ? `<ul class="badges">${(c.facts || []).filter((f) => f && f[0]).map(([n, l]) => `<li><b>${h(n)}</b><span>${h(l)}</span></li>`).join("")}</ul>` : "",
    ask: has("email") && lines(String(c.askBar || "").replace(/\|/g, "\n")).length ? `<form class="askbar" data-to="${h(c.email)}" data-sub="${h(name)}">${lines(String(c.askBar).replace(/\|/g, "\n")).slice(0, 3).map((l, i) => `<label><span>${h(l)}</span><input name="a${i}" aria-label="${h(l)}" placeholder="${h(l)}"></label>`).join("")}<button class="btn" type="submit">${h(c.cta || "Send")}</button></form>` : "",
  }[LEAD];
  const askJS = LEAD === "ask" && leadHTML ? `<script>(function(){var f=document.querySelector('form.askbar');if(!f)return;f.addEventListener('submit',function(e){e.preventDefault();var b=[];f.querySelectorAll('label').forEach(function(l){b.push(l.querySelector('span').textContent+': '+l.querySelector('input').value)});location.href='mailto:'+f.dataset.to+'?subject='+encodeURIComponent('Website enquiry: '+f.dataset.sub)+'&body='+encodeURIComponent(b.join('\\n'))})})();</scr` + `ipt>` : "";
  const dockHTML = DOCK === "cta" ? `<div class="dock">${has("phone") ? `<a class="btn ghost" href="tel:${tel(c.phone)}">Call</a>` : ""}<a class="btn" href="${ctaHref}">${h(c.cta || "Get in touch")}</a></div>` : "";
  const topHTML = TOP === "call" ? `<div class="topbar"><div class="in"><span>${h(hours[0] || c.tagline || "")}</span><a href="tel:${tel(c.phone)}">Call ${h(c.phone)}</a></div></div>` : "";
  const noticeHTML = has("notice") ? `<div class="notice"><div class="in">${h(c.notice)}</div></div>` : "";
  const nav = {
    bar: `<header class="nav nav-bar"><div class="in"><a class="logo" href="#top">${NM}</a><nav>${links.map(([a, l]) => `<a href="${a}">${h(l)}</a>`).join("")}</nav>${cta.replace('class="btn"', 'class="btn sm"')}</div></header>`,
    center: `<header class="nav nav-center"><div class="in"><a class="logo" href="#top">${NM}</a><nav>${links.map(([a, l]) => `<a href="${a}">${h(l)}</a>`).join("")}</nav></div></header>`,
    pill: `<header class="nav nav-pill"><div class="in"><a class="logo" href="#top">${NM}</a><nav>${links.map(([a, l]) => `<a href="${a}">${h(l)}</a>`).join("")}</nav>${cta.replace('class="btn"', 'class="btn sm"')}</div></header>`,
  }[L.nav];

  const kicker = has("kicker") ? `<p class="kicker">${h(c.kicker)}</p>` : "";
  // The 3D scene: picture, six tints, and the visitor's words on the blank surfaces.
  let sceneHTML = "";
  if (heroKind === "scene") {
    const P = {
      accent: t.accent, wall: dark ? mix(t.ink, t.bgHex, 0.12) : mix("#ffffff", t.bgHex, 0.3), sign: dark ? mix(t.ink, "#ffffff", 0.5) : "#fffdf8",
      trim: dark ? mix(t.bgHex, "#000000", 0.3) : t.ink, plinth: dark ? mix(t.surface, t.ink, 0.2) : mix(t.accent, "#ffffff", 0.84), accent2: fromHsl(hueOf(t.accent) + 165, 0.5, 0.52),
    };
    const pen = dark ? t.bgHex : t.ink, S3 = scene.meta.surfaces;
    const put = (id, inner, fit) => {
      const q = S3[id]; if (!q) return "";
      const hh = q.aspect >= 1 ? 120 : Math.round(200 / q.aspect), w = q.aspect >= 1 ? Math.round(120 * q.aspect) : 200;
      return `<div class="sf sf-${id}" data-fit="${fit}" style="width:${w}px;height:${hh}px;transform:${matrix3d(q.quad, w, hh)}">${inner}</div>`;
    };
    sceneHTML = `<div class="scene" role="img" aria-label="${h(name)}, as a small 3D model"><img src="${h(scene.base)}.webp" alt="" width="1600" height="1280">${SCENE_GROUPS.map((k) => `<i style="background:${P[k]};-webkit-mask-image:url(${h(scene.base)}-${k}.webp);mask-image:url(${h(scene.base)}-${k}.webp)"></i>`).join("")}<div class="world" style="color:${pen}">${
      put("sign", `<b>${NM}</b>`, 84)}${put("board", `<b class="wrap">${h(c.cta || "Open")}</b>`, 52)}${put("card", `<b>${NM}</b><small>${h(c.phone || c.email || "")}</small>`, 36)}${
      S3.screen ? put("screen", `<b>${NM}</b>`, 30).replace('class="sf sf-screen"', `class="sf sf-screen" `).replace('style="', `style="background:${t.accent};color:${t.accentInk};`) : ""}</div></div>`;
  }
  // The full screen street: one wide picture that always covers the first screen, the accent
  // parts tinted, the name set on the lit sign, and the words on top of the picture.
  let worldHTML = "";
  if (WORLD) {
    const q = WORLD.meta.surfaces.sign, WW = WORLD.meta.w || 2400, WH = WORLD.meta.h || 1350;
    const sw = q ? Math.round(120 * q.aspect) : 0, m3 = q ? matrix3d(q.quad.map(([x, y]) => [x * WW / 1600, y * WH / 1280]), sw, 120) : "";
    const fx = q ? (q.quad[0][0] + q.quad[1][0]) / 2 : 0.6;
    // The billboard beside the business: the owner's main photo if there is one, their button words if not.
    const pq = WORLD.meta.surfaces.poster; let posterHTML = "";
    if (pq) {
      const pw = Math.round(200 * pq.aspect), pm = matrix3d(pq.quad.map(([x, y]) => [x * WW / 1600, y * WH / 1280]), pw, 200);
      posterHTML = `<div class="sf poster" style="width:${pw}px;height:200px;transform:${pm};${photos.hero?.src ? "" : `background:${t.accent};color:#fff`}">${photos.hero?.src ? `<img src="${h(photos.hero.src)}" alt="${h(photos.hero.alt || name)}">` : `<b>${h(c.cta || name)}</b><small>${h(c.phone || c.email || "")}</small>`}</div>`;
    }
    worldHTML = `<div class="wscene" data-w="${WW}" data-h="${WH}" data-fx="${fx.toFixed(3)}" data-pr="${pq ? Math.max(pq.quad[1][0], pq.quad[2][0]).toFixed(3) : 0}" style="width:${WW}px;height:${WH}px" role="img" aria-label="${h(name)}, a 3D picture of the place"><img src="${h(WORLD.base)}.webp" alt="" width="${WW}" height="${WH}"><i style="background:${t.accent};-webkit-mask-image:url(${h(WORLD.base)}-accent.webp);mask-image:url(${h(WORLD.base)}-accent.webp)"></i>${q ? `<div class="sf" data-fit="84" style="width:${sw}px;height:120px;transform:${m3};color:#2a2030"><b>${NM}</b></div>` : ""}${posterHTML}</div><div class="shade"></div>`;
  }
  const worldJS = WORLD ? `<script>(function(){var s=document.querySelector('.wscene');if(!s)return;var p=s.parentNode,W=+s.dataset.w,H=+s.dataset.h,fx=+s.dataset.fx,pr=+s.dataset.pr;function k(){var cw=p.clientWidth,ch=p.clientHeight,z=Math.max(cw/W,ch/H)*(cw<700?1.06:1),x=Math.min(0,Math.max(cw-W*z,cw*(cw<700?.5:.56)-fx*W*z)),y=(ch-H*z)*(cw<700?1:.45);if(pr&&cw>=700)x=Math.max(cw-W*z,Math.min(x,cw-18-pr*W*z));s.style.transform='translate('+x+'px,'+y+'px) scale('+z+')'}k();if(window.ResizeObserver)new ResizeObserver(k).observe(p);else addEventListener('resize',k);function fit(){var e=s.querySelector('.sf:not(.poster)');if(!e)return;var b=e.firstElementChild,z=84;b.style.fontSize=z+'px';while(z>10&&(b.scrollWidth>e.clientWidth-14||b.scrollHeight>e.clientHeight-4)){z-=2;b.style.fontSize=z+'px'}}fit();if(document.fonts){document.fonts.ready.then(fit);document.fonts.addEventListener('loadingdone',fit)}})();</scr` + `ipt>` : "";
  const sceneJS = WORLD ? worldJS : heroKind === "scene" ? `<script>(function(){var s=document.querySelector('.scene');if(!s)return;var w=s.querySelector('.world');function k(){w.style.transform='scale('+s.clientWidth/1600+')'}k();if(window.ResizeObserver)new ResizeObserver(k).observe(s);else addEventListener('resize',k);function fit(){w.querySelectorAll('[data-fit]').forEach(function(e){var b=e.firstElementChild,z=+e.dataset.fit;b.style.fontSize=z+'px';while(z>10&&((b.className=='wrap'?b.scrollWidth>b.clientWidth:b.scrollWidth>e.clientWidth-14)||e.scrollHeight>e.clientHeight)){z-=2;b.style.fontSize=z+'px'}})}fit();if(document.fonts){document.fonts.ready.then(fit);document.fonts.addEventListener('loadingdone',fit)}})();</scr` + `ipt>` : "";
  const hero = {
    scene: WORLD ? `<section class="hero hero-world w-${WENV}" id="top">${worldHTML}<div class="in"><div class="txt">${kicker}<h1>${h(c.tagline)}</h1><p class="lead">${h(c.intro)}</p>${leadHTML}<div class="btns">${cta}${cta2}</div></div></div></section>` : `<section class="hero hero-scene pos-${scenePos === "world" ? "right" : scenePos}" id="top"><div class="in"><div class="txt">${kicker}<h1>${h(c.tagline)}</h1><p class="lead">${h(c.intro)}</p>${leadHTML}<div class="btns">${cta}${cta2}</div></div>${sceneHTML}</div></section>`,
    split: `<section class="hero hero-split" id="top"><div class="in"><div class="txt">${kicker}<h1>${h(c.tagline)}</h1><p class="lead">${h(c.intro)}</p><div class="btns">${cta}${cta2}</div></div>${photos.hero?.src || preview ? heroImg("pic") : `<div class="pic mono" aria-hidden="true">${h(initials(name))}</div>`}</div></section>`,
    cover: noHero ? `<section class="hero hero-cover solid" id="top"><div class="in">${kicker}<h1>${h(c.tagline)}</h1><p class="lead">${h(c.intro)}</p><div class="btns">${cta.replace('class="btn"', 'class="btn inv"')}</div></div></section>` : `<section class="hero hero-cover" id="top">${heroImg("bg")}<div class="shade"></div><div class="in">${kicker}<h1>${h(c.tagline)}</h1><p class="lead">${h(c.intro)}</p><div class="btns">${cta}</div></div></section>`,
    type: `<section class="hero hero-type" id="top"><div class="in">${kicker}<h1>${h(c.tagline)}</h1><p class="lead">${h(c.intro)}</p><div class="btns">${cta}${cta2}</div></div></section>`,
    panel: `<section class="hero hero-panel" id="top"><div class="in"><div class="block">${kicker}<h1>${h(c.tagline)}</h1><p class="lead">${h(c.intro)}</p><div class="btns">${cta.replace('class="btn"', 'class="btn inv"')}</div></div>${noHero ? "" : heroImg("pic")}</div></section>`,
    editorial: `<section class="hero hero-editorial" id="top"><div class="in"><div class="top"><span>${h(c.kicker || name)}</span><span>${h(hours[0] || c.address || "")}</span></div><h1>${h(c.tagline)}</h1><div class="row">${noHero ? "" : heroImg("pic")}<div><p class="lead">${h(c.intro)}</p><div class="btns">${cta}</div></div></div></div></section>`,
    stack: `<section class="hero hero-stack" id="top">${heroImg("pic")}<div class="in">${kicker}<h1>${h(c.tagline)}</h1><p class="lead">${h(c.intro)}</p><div class="btns">${cta}${cta2}</div></div></section>`,
  }[heroKind];

  const stripHTML = {
    none: "",
    hours: hours.length || has("phone") || has("address") ? `<div class="strip strip-hours"><div class="in">${hours.length ? `<span class="open" hidden></span><span class="tod">${h(hours[0])}</span>` : ""}${has("phone") ? `<a href="tel:${tel(c.phone)}">${h(c.phone)}</a>` : ""}${has("address") ? `<a href="${mapURL(c.address)}" target="_blank" rel="noopener">${h(c.address)}</a>` : ""}</div></div>` : "",
    actions: `<div class="strip strip-actions"><div class="in">${[has("phone") && [`tel:${tel(c.phone)}`, "Call", c.phone], has("address") && [mapURL(c.address), "Find us", c.address], has("email") && [`mailto:${c.email}`, "Email", c.email], [ctaHref, "Start here", c.cta || "Get in touch"]].filter(Boolean).slice(0, 3).map(([u, a, b2]) => `<a href="${h(u)}"${/^https/.test(u) ? ' target="_blank" rel="noopener"' : ""}><small>${h(a)}</small><b>${h(b2)}</b></a>`).join("")}</div></div>`,
    stats: facts.length ? `<div class="strip strip-stats"><div class="in">${facts.map(([n, l]) => `<div><b>${h(n)}</b><span>${h(l)}</span></div>`).join("")}</div></div>` : "",
    badges: facts.length || services.length ? `<div class="strip strip-badges"><div class="in">${[...facts.map(([n, l]) => `${n} ${l}`), ...services.slice(0, 3).map(([n]) => n)].map((q) => `<span>${h(q)}</span>`).join("")}</div></div>` : "",
    ticker: services.length ? `<div class="strip strip-ticker" aria-hidden="true"><div class="run">${[0, 1].map(() => services.concat(services).map(([n]) => `<span>${h(n)}</span>`).join("")).join("")}</div></div>` : "",
  }[STRIP];
  const factsHTML = facts.length && STRIP !== "stats" ? `<ul class="facts">${facts.map(([n, l]) => `<li><b>${h(n)}</b><span>${h(l)}</span></li>`).join("")}</ul>` : "";
  const aboutTitle = `<h2>${h(c.aboutTitle || "About us")}</h2>`;
  const about = {
    side: `<section class="sec about about-side${noAbout ? " solo" : ""}" id="about"><div class="in">${noAbout ? "" : img(photos.about?.src, `About ${name}`, "pic", preview, "A photo of you or your place")}<div>${aboutTitle}<p>${h(c.about)}</p>${factsHTML}</div></div></section>`,
    statement: `<section class="sec about about-statement" id="about"><div class="in"><p class="eyebrow">${h(c.aboutTitle || "About us")}</p><p class="big">${h(c.about)}</p>${factsHTML}</div></section>`,
    facts: `<section class="sec about about-facts" id="about"><div class="in"><div>${aboutTitle}<p>${h(c.about)}</p></div>${factsHTML || ""}</div></section>`,
    card: `<section class="sec about about-card" id="about"><div class="in"><div class="card">${aboutTitle}<p>${h(c.about)}</p>${factsHTML}</div>${photos.about?.src ? img(photos.about.src, `About ${name}`, "pic", preview) : ""}</div></section>`,
  }[L.about];

  const price = (p) => (p ? `<span class="price">${h(p)}</span>` : "");
  const sTitle = `<h2>${h(c.servicesTitle || "Services")}</h2>`;
  const servicesHTML = !services.length ? "" : {
    cards: `<section class="sec svc svc-cards" id="services"><div class="in">${sTitle}<div class="grid">${services.map(([n, d, p]) => `<article class="card"><h3>${h(n)}</h3><p>${h(d)}</p>${price(p)}</article>`).join("")}</div></div></section>`,
    menu: `<section class="sec svc svc-menu" id="services"><div class="in">${sTitle}<ul>${services.map(([n, d, p]) => `<li><div class="ln"><h3>${h(n)}</h3><i></i>${price(p)}</div><p>${h(d)}</p></li>`).join("")}</ul></div></section>`,
    steps: `<section class="sec svc svc-steps" id="services"><div class="in">${sTitle}<ol>${services.map(([n, d, p], i) => `<li><span class="num">${String(i + 1).padStart(2, "0")}</span><div><h3>${h(n)}</h3><p>${h(d)}</p>${price(p)}</div></li>`).join("")}</ol></div></section>`,
    rows: `<section class="sec svc svc-rows" id="services"><div class="in">${sTitle}${services.map(([n, d, p]) => `<div class="row"><h3>${h(n)}</h3><p>${h(d)}</p>${price(p)}</div>`).join("")}</div></section>`,
    chips: `<section class="sec svc svc-chips" id="services"><div class="in">${sTitle}<div class="grid">${services.map(([n, d, p]) => `<div class="chip"><h3>${h(n)}</h3><p>${h(d)}${p ? ` · <b>${h(p)}</b>` : ""}</p></div>`).join("")}</div></div></section>`,
  }[L.services];

  // The part that belongs to this kind of business: a full menu, a class timetable, homes for sale and so on.
  const xr = lines(c.extra).map((l) => l.split(/\s*\|\s*/));
  const xT = `<h2>${h(c.extraTitle || "More")}</h2>`;
  const xkind = xr.length ? c.extraKind : "";
  let extraHTML = "";
  const xtags = [...new Set(xr.map((r) => r[3]).filter(Boolean))];
  if (xkind === "menu") {
    const cats = []; xr.forEach((r) => { if (r.length === 1) cats.push([r[0], []]); else { if (!cats.length) cats.push(["", []]); cats[cats.length - 1][1].push(r); } });
    extraHTML = `<section class="sec x x-menu" id="extra"><div class="in">${xT}<div class="paper">${cats.map(([n, it]) => `<div class="cat">${n ? `<h3>${h(n)}</h3>` : ""}<ul>${it.map(([a, d, p]) => `<li><div class="ln"><b>${h(a)}</b><i></i>${price(p)}</div>${d ? `<p>${h(d)}</p>` : ""}</li>`).join("")}</ul></div>`).join("")}</div></div></section>`;
  } else if (xkind === "timetable") {
    const ds = []; xr.forEach((r) => { let d = ds.find((q) => q[0] === r[0]); if (!d) ds.push(d = [r[0], []]); d[1].push(r); });
    extraHTML = `<section class="sec x x-time" id="extra"><div class="in">${xT}<div class="week" style="--n:${ds.length}">${ds.map(([d, it]) => `<div class="day" data-day="${h(d.slice(0, 3).toLowerCase())}"><h3>${h(d)}</h3>${it.map(([, tm, n, note]) => `<div class="slot"><small>${h(tm || "")}</small><b>${h(n || "")}</b>${note ? `<span>${h(note)}</span>` : ""}</div>`).join("")}</div>`).join("")}</div></div></section>`;
  } else if (xkind === "steps") {
    extraHTML = `<section class="sec x x-steps" id="extra"><div class="in">${xT}<ol>${xr.map(([a, d], i) => `<li><span class="n">${i + 1}</span><h3>${h(a)}</h3><p>${h(d || "")}</p></li>`).join("")}</ol></div></section>`;
  } else if (xkind === "listings") {
    extraHTML = `<section class="sec x x-list" id="extra"><div class="in">${xT}${xtags.length > 1 ? `<div class="tabs" role="group" aria-label="Show"><button type="button" class="on" data-tag="">All</button>${xtags.map((q) => `<button type="button" data-tag="${h(q)}">${h(q)}</button>`).join("")}</div>` : ""}<div class="grid">${xr.map(([a, d, p, tag], i) => { const m = String(d || "").match(/^((?:\d[^.,]*(?:,\s*)?)+)\.\s*(.*)$/), ph = gallery[i]?.src; return `<article class="card" data-tag="${h(tag || "")}"><div class="top t${i % 3}${ph ? " ph" : ""}">${ph ? `<img src="${h(ph)}" alt="${h(a)}" loading="lazy">` : `<b>${h(initials(a))}</b>`}${tag ? `<span>${h(tag)}</span>` : ""}</div><div class="bd">${price(p)}<h3>${h(a)}</h3>${m ? `<ul class="spec">${m[1].split(/,\s*/).filter(Boolean).map((q) => `<li>${h(q)}</li>`).join("")}</ul>` : ""}<p>${h(m ? m[2] : d || "")}</p></div></article>`; }).join("")}</div></div></section>`;
  } else if (xkind === "faq") {
    extraHTML = `<section class="sec x x-faq" id="extra"><div class="in">${xT}<div class="qs">${xr.map(([q, a], i) => `<details${i ? "" : " open"}><summary>${h(q)}</summary><p>${h(a || "")}</p></details>`).join("")}</div></div></section>`;
  } else if (xkind === "events") {
    extraHTML = `<section class="sec x x-events" id="extra"><div class="in">${xT}<ul>${xr.map(([d, a, n]) => { const m = String(d).match(/^(\S+)\s*(.*)$/) || []; return `<li><div class="date"><b>${h(m[1] || d)}</b><small>${h(m[2] || "")}</small></div><div><h3>${h(a || "")}</h3><p>${h(n || "")}</p></div></li>`; }).join("")}</ul></div></section>`;
  } else if (xkind === "plans") {
    extraHTML = `<section class="sec x x-plans" id="extra"><div class="in">${xT}<div class="grid">${xr.map(([a, p, f], i) => `<article class="plan${xr.length > 2 && i === 1 ? " top" : ""}"><h3>${h(a)}</h3><div class="p">${h(p || "")}</div><ul>${String(f || "").split(/\s*;\s*/).filter(Boolean).map((q) => `<li>${h(q)}</li>`).join("")}</ul><a class="btn${xr.length > 2 && i === 1 ? "" : " ghost"}" href="${ctaHref}">${h(c.cta || "Get in touch")}</a></article>`).join("")}</div></div></section>`;
  }
  const listJS = xkind === "listings" && xtags.length > 1 ? `<script>(function(){var s=document.querySelector('.x-list');if(!s)return;s.addEventListener('click',function(e){var b=e.target.closest('[data-tag]');if(!b||b.tagName!='BUTTON')return;s.querySelectorAll('.tabs button').forEach(function(x){x.classList.toggle('on',x==b)});s.querySelectorAll('.card').forEach(function(c){c.hidden=!!b.dataset.tag&&c.dataset.tag!=b.dataset.tag})})})();</scr` + `ipt>` : "";
  const extraJS = xkind === "timetable" ? `<script>(function(){var d=['sun','mon','tue','wed','thu','fri','sat'][new Date().getDay()],e=document.querySelector('.week .day[data-day="'+d+'"]');if(e)e.classList.add('today')})();</scr` + `ipt>` : "";

  const gal = gallery.length ? gallery : preview ? [{}, {}, {}, {}] : [];
  const galleryHTML = !gal.length ? "" : `<section class="sec gal gal-${L.gallery}" id="gallery"><div class="in"><h2>${h(c.galleryTitle || "Gallery")}</h2><div class="g">${gal.map((p, i) => img(p.src, p.alt || `${name} photo ${i + 1}`, "pic", preview, i ? "" : "Add photos")).join("")}</div></div></section>`;

  const clock = `<svg class="clock" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46" class="cf"/>${[...Array(12)].map((_, i) => `<line x1="50" y1="${i % 3 ? 10 : 8}" x2="50" y2="${i % 3 ? 14 : 17}" transform="rotate(${i * 30} 50 50)" class="ct"/>`).join("")}<line x1="50" y1="52" x2="50" y2="27" class="ch" data-hand="h"/><line x1="50" y1="54" x2="50" y2="15" class="cm" data-hand="m"/><circle cx="50" cy="50" r="3.2" class="cd"/></svg>`;
  const hoursHTML = hours.length ? `<div class="hours"><div class="hd"><div><h3>${h(c.hoursTitle || "Opening hours")}</h3><p class="open" hidden></p></div>${clock}</div><ul>${hours.map((l) => { const m = l.split(/:\s(.+)/); return m[1] ? `<li data-d="${h(m[0])}" data-t="${h(m[1])}"><span>${h(m[0])}</span><span>${h(m[1])}</span></li>` : `<li><span>${h(l)}</span></li>`; }).join("")}</ul></div>` : "";
  // Works out "Open now" from the hours as typed, in the visitor's own time. Silent if the lines are not times.
  const hoursJS = hours.length ? `<script>(function(){var D=['sun','mon','tue','wed','thu','fri','sat'],el=document.querySelector('.hours');if(!el)return;function days(s){s=s.toLowerCase();if(/every ?day|daily/.test(s))return[0,1,2,3,4,5,6];var o=[],m=s.match(/(sun|mon|tue|wed|thu|fri|sat)[a-z]*\\s*(?:to|-|\\u2013)\\s*(sun|mon|tue|wed|thu|fri|sat)/);if(m){var a=D.indexOf(m[1]),b=D.indexOf(m[2]);for(var i=a;;i=(i+1)%7){o.push(i);if(i==b)break}return o}D.forEach(function(d,i){if(s.indexOf(d)>-1)o.push(i)});return o}function tm(s){var m=s.match(/(\\d{1,2})(?::(\\d\\d))?\\s*(am|pm)?/i);if(!m)return null;var h=m[3]?+m[1]%12+(/pm/i.test(m[3])?12:0):+m[1];return h*60+(+m[2]||0)}function span(s){var p=s.split(/\\s+to\\s+|\\s*[-\\u2013]\\s*/i);if(p.length<2)return null;var a=tm(p[0]),b=tm(p[1]);if(a==null||b==null)return null;if(b<=a)b+=1440;return[a,b,p[1]]}var rows=[].map.call(el.querySelectorAll('li[data-d]'),function(li){return{li:li,d:days(li.dataset.d),s:span(li.dataset.t)}}),known=rows.some(function(r){return r.s&&r.d.length});function tick(){var n=new Date(),d=n.getDay(),m=n.getHours()*60+n.getMinutes(),open=null;rows.forEach(function(r){r.li.classList.toggle('today',r.d.indexOf(d)>-1);if(!r.s)return;if(r.d.indexOf(d)>-1&&m>=r.s[0]&&m<r.s[1])open=r;if(r.d.indexOf((d+6)%7)>-1&&m+1440<r.s[1])open=r});if(known)[].forEach.call(document.querySelectorAll('.open'),function(b){b.hidden=false;b.className='open '+(open?'yes':'no');b.textContent=open?'Open now, until '+open.s[2]:'Closed right now'});var td=document.querySelector('.strip .tod'),tr=rows.filter(function(r){return r.d.indexOf(d)>-1})[0];if(td&&tr)td.textContent='Today: '+tr.li.dataset.t;var hh=el.querySelector('[data-hand=h]'),mm=el.querySelector('[data-hand=m]');if(hh){hh.setAttribute('transform','rotate('+((n.getHours()%12)*30+n.getMinutes()/2)+' 50 50)');mm.setAttribute('transform','rotate('+n.getMinutes()*6+' 50 50)')}}tick();setInterval(tick,20000)})();</scr` + `ipt>` : "";

  const details = [
    has("phone") && `<a class="det" href="tel:${tel(c.phone)}"><small>Call</small>${h(c.phone)}</a>`,
    has("email") && `<a class="det" href="mailto:${h(c.email)}"><small>Email</small>${h(c.email)}</a>`,
    has("address") && `<a class="det" href="${mapURL(c.address)}" target="_blank" rel="noopener"><small>Find us</small>${h(c.address)}</a>`,
  ].filter(Boolean).join("");
  const social = [["instagram", "Instagram"], ["facebook", "Facebook"], ["tiktok", "TikTok"], ["website", "Website"]]
    .filter(([k]) => has(k)).map(([k, l]) => `<a href="${h(/^https?:/.test(c[k]) ? c[k] : "https://" + c[k])}" target="_blank" rel="noopener">${l}</a>`).join("");
  const cTitle = `<h2>${h(c.contactTitle || "Get in touch")}</h2>`;
  const contact = {
    split: `<section class="sec contact contact-split" id="contact"><div class="in"><div>${cTitle}<div class="dets">${details}</div>${social ? `<p class="social">${social}</p>` : ""}</div>${hoursHTML}</div></section>`,
    banner: `<section class="sec contact contact-banner" id="contact"><div class="in"><div class="band">${cTitle}<div class="btns">${cta.replace('class="btn"', 'class="btn inv"')}</div></div><div class="cols"><div class="dets">${details}</div>${hoursHTML}</div>${social ? `<p class="social">${social}</p>` : ""}</div></section>`,
    card: `<section class="sec contact contact-card" id="contact"><div class="in"><div class="card">${cTitle}<div class="dets">${details}</div>${hoursHTML}${social ? `<p class="social">${social}</p>` : ""}</div></div></section>`,
    form: `<section class="sec contact contact-form" id="contact"><div class="in"><div>${cTitle}<div class="dets">${details}</div>${hoursHTML}${social ? `<p class="social">${social}</p>` : ""}</div>${has("email") ? `<form class="ask" data-to="${h(c.email)}" data-sub="${h(name)}"><h3>${h(c.cta || "Send a message")}</h3><label>${h(c.formAsk || "What do you need?")}<textarea name="m" rows="3" required></textarea></label><label>Your name<input name="n" required autocomplete="name"></label><label>Your phone<input name="p" inputmode="tel" autocomplete="tel"></label><button class="btn" type="submit">Send</button><small>This opens your own email app with the message ready. Nothing is stored on this website.</small></form>` : ""}</div></section>`,
    map: `<section class="sec contact contact-map" id="contact"><div class="in">${cTitle}${has("address") ? `<a class="mapbox" href="${mapURL(c.address)}" target="_blank" rel="noopener"><span class="pin" aria-hidden="true"></span><b>${h(c.address)}</b><span>Open in Maps</span></a>` : ""}<div class="cols"><div class="dets">${details}</div>${hoursHTML}</div>${social ? `<p class="social">${social}</p>` : ""}</div></section>`,
  }[L.contact];

  const formJS = L.contact === "form" && has("email") ? `<script>(function(){var f=document.querySelector('form.ask');if(!f)return;f.addEventListener('submit',function(e){e.preventDefault();var v=f.elements;location.href='mailto:'+f.dataset.to+'?subject='+encodeURIComponent('Website enquiry: '+f.dataset.sub)+'&body='+encodeURIComponent(v.m.value+'\\n\\n'+v.n.value+'\\n'+v.p.value)})})();</scr` + `ipt>` : "";
  // Questions people really ask, just before the contact part. Typed as "Question | Answer", one per line.
  const qa = xkind === "faq" ? [] : lines(c.faq).map((l) => l.split("|").map((x) => x.trim())).filter((r) => r[0]);
  const faqHTML = qa.length ? `<section class="sec x x-faq" id="faq"><div class="in"><h2>${h(c.faqTitle || "Good to know")}</h2><div class="qs">${qa.map(([q, a], i) => `<details${i ? "" : " open"}><summary>${h(q)}</summary><p>${h(a || "")}</p></details>`).join("")}</div></div></section>` : "";
  const SEC = { services: servicesHTML, extra: extraHTML, about, gallery: galleryHTML, contact: faqHTML + contact };
  const ORDER = Array.isArray(L.order) && L.order.length ? [...L.order.filter((k) => k in SEC), ...Object.keys(SEC).filter((k) => !L.order.includes(k))] : Object.keys(SEC);
  const year = new Date().getFullYear();
  const footer = `<footer class="foot"><div class="in"><span class="logo">${NM}</span><span>© ${year} ${h(name)}</span></div></footer>`;

  const fav = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="${t.accent}"/><text x="32" y="43" font-family="Arial,sans-serif" font-weight="700" font-size="28" text-anchor="middle" fill="${t.accentInk}">${initials(name).replace(/[<&]/g, "")}</text></svg>`)}`;
  const desc = `${c.tagline || ""}. ${c.intro || ""}`.trim();

  const page = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${h(name)}${c.tagline ? " · " + h(c.tagline) : ""}</title>
<meta name="description" content="${h(desc)}">
<meta property="og:title" content="${h(name)}">
<meta property="og:description" content="${h(desc)}">
${photos.hero?.src && !preview ? `<meta property="og:image" content="${h(photos.hero.src)}">` : ""}
<link rel="icon" href="${fav}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="${h(voiceImportURL(v, idx))}" rel="stylesheet">${STYLE === "hand" ? `\n<link href="https://fonts.googleapis.com/css2?family=Caveat:wght@700&display=swap" rel="stylesheet">` : ""}${LET.font ? `\n<link href="${h(letterFontURL(LET))}" rel="stylesheet">` : ""}
<style>
:root{
  --bg:${t.bgHex};--surface:${t.surface};--ink:${t.ink};--muted:${t.muted};--accent:${t.accent};--accent-ink:${t.accentInk};--line:${t.border};
  --r:${radius}px;--r-sm:${Math.min(radius, 12)}px;
  --f-display:${cssStack(D, v.d)};--f-body:${cssStack(B, v.b)};--f-ui:${cssStack(U, v.u)};--w-display:${v.dw || 700};
  --ph:${dark ? "rgba(255,255,255,.06)" : "rgba(0,0,0,.045)"};
}
*{box-sizing:border-box;margin:0;padding:0}
html{scroll-behavior:smooth}
body{background:var(--bg);color:var(--ink);font:17px/1.6 var(--f-body);-webkit-font-smoothing:antialiased}
img{display:block;max-width:100%}
a{color:inherit}
h1,h2,h3,.logo{font-family:var(--f-display);font-weight:var(--w-display);line-height:1.1;letter-spacing:-.01em}
h1{font-size:clamp(38px,6.4vw,76px)}
h2{font-size:clamp(28px,3.6vw,44px);margin-bottom:22px}
h3{font-size:20px;line-height:1.25}
.in{max-width:1140px;margin:0 auto;padding:0 24px}
.sec{padding:clamp(56px,8vw,104px) 0}
.lead{font-size:clamp(18px,1.7vw,21px);color:var(--muted);max-width:54ch;margin-top:18px}
.kicker,.eyebrow{font-family:var(--f-ui);font-size:13px;letter-spacing:.12em;text-transform:uppercase;color:var(--accent);margin-bottom:14px;font-weight:700}
.btns{display:flex;flex-wrap:wrap;gap:12px;margin-top:30px}
.btn{display:inline-flex;align-items:center;justify-content:center;background:var(--accent);color:var(--accent-ink);font:700 16px/1 var(--f-ui);padding:16px 24px;border-radius:var(--r-sm);text-decoration:none;border:2px solid var(--accent);transition:transform .15s}
.btn:hover{transform:translateY(-2px)}
.btn.sm{padding:11px 16px;font-size:14px}
.btn.ghost{background:transparent;color:var(--ink);border-color:var(--line)}
.btn.inv{background:var(--accent-ink);color:var(--accent);border-color:var(--accent-ink)}
.pic{width:100%;border-radius:var(--r);object-fit:cover;background:var(--surface)}
.ph{background:var(--surface) radial-gradient(circle at 1px 1px,var(--ph) 1.5px,transparent 0) 0 0/16px 16px;border:1px dashed var(--line);display:flex;align-items:center;justify-content:center;min-height:220px}
.ph span{font:600 14px var(--f-ui);color:var(--muted);background:var(--bg);padding:8px 12px;border-radius:99px;border:1px solid var(--line)}
.price{font-family:var(--f-ui);font-weight:700;color:var(--accent)}
/* nav */
.nav{position:sticky;top:0;z-index:5;background:color-mix(in srgb,var(--bg) 90%,transparent);backdrop-filter:blur(10px)}
.nav .in{display:flex;align-items:center;gap:24px;min-height:72px}
.nav .logo{font-size:22px;text-decoration:none;margin-right:auto}
.nav nav{display:flex;gap:22px;font:600 15px var(--f-ui)}
.nav nav a{text-decoration:none;color:var(--muted)}
.nav nav a:hover{color:var(--ink)}
.nav-bar{border-bottom:1px solid var(--line)}
.nav-center .in{flex-direction:column;gap:6px;padding-top:18px;padding-bottom:14px}
.nav-center .logo{margin:0;font-size:28px}
.nav-center{border-bottom:1px solid var(--line)}
.nav-pill{background:transparent;backdrop-filter:none;padding-top:14px}
.nav-pill .in{background:var(--surface);border:1px solid var(--line);border-radius:999px;min-height:62px;padding:0 10px 0 24px;max-width:1092px;box-shadow:0 8px 30px rgba(0,0,0,.08)}
/* hero */
.hero{padding:clamp(48px,8vw,110px) 0}
.hero-scene{background:color-mix(in srgb,var(--accent) ${dark ? 14 : 18}%,var(--bg));padding:clamp(28px,4vw,56px) 0;overflow:hidden}
.hero-scene .in{display:grid;grid-template-columns:.82fr 1.18fr;gap:24px;align-items:center}
.scene{position:relative;aspect-ratio:1600/1280;width:108%;margin:-2% -6% -4% -2%;isolation:isolate}
.scene img{position:absolute;inset:0;width:100%;height:100%;max-width:none}
.scene i{position:absolute;inset:0;mix-blend-mode:multiply;-webkit-mask-size:100% 100%;mask-size:100% 100%;-webkit-mask-repeat:no-repeat;mask-repeat:no-repeat}
.scene .world{position:absolute;left:0;top:0;width:1600px;height:1280px;transform-origin:0 0}
.hero-world{position:relative;overflow:hidden;padding:0;min-height:clamp(600px,100svh,1000px);background:#151b4d;color:#fff;isolation:isolate}
.wscene{position:absolute;left:0;top:0;transform-origin:0 0;z-index:-2}
.wscene img{position:absolute;inset:0;width:100%;height:100%;max-width:none}
.wscene i{position:absolute;inset:0;mix-blend-mode:multiply;-webkit-mask-size:100% 100%;mask-size:100% 100%;-webkit-mask-repeat:no-repeat;mask-repeat:no-repeat}
.wscene .sf{position:absolute;left:0;top:0;transform-origin:0 0;display:flex;align-items:center;justify-content:center;text-align:center;overflow:hidden;mix-blend-mode:multiply}
.wscene .sf b{display:block;max-width:100%;font:var(--w-display) 84px/1 var(--f-display);white-space:nowrap;letter-spacing:-.01em;padding:0 8px}
.wscene .poster{flex-direction:column;gap:10px;padding:14px}
.wscene .poster b{font-size:50px;white-space:normal;line-height:1.02}
.wscene .poster small{font:700 19px var(--f-ui);letter-spacing:.04em;opacity:.92}
.wscene .poster img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.hero-world .shade{position:absolute;inset:0;z-index:-1;background:linear-gradient(180deg,rgba(9,11,44,.62) 0,rgba(9,11,44,.28) 30%,rgba(9,11,44,0) 52%),linear-gradient(90deg,rgba(9,11,44,.5),rgba(9,11,44,0) 58%)}
.hero-world.w-day{background:#5f9be0}
.hero-world.w-day .shade{background:linear-gradient(180deg,rgba(16,52,110,.6) 0,rgba(16,52,110,.3) 30%,rgba(16,52,110,0) 52%),linear-gradient(90deg,rgba(16,52,110,.5),rgba(16,52,110,0) 58%)}
.hero-world.w-day h1,.hero-world.w-day .lead{text-shadow:0 2px 20px rgba(10,40,90,.6)}
.hero-world.w-day .kicker{color:#fff}
.hero-world .in{padding-top:clamp(120px,17vh,190px);padding-bottom:40px}
.hero-world .txt{max-width:600px}
.hero-world h1{color:#fff;text-shadow:0 2px 24px rgba(9,11,44,.55)}
.hero-world .lead{color:rgba(255,255,255,.9);text-shadow:0 1px 12px rgba(9,11,44,.6)}
.hero-world .kicker{color:#ffd9a0}
.hero-world .btn.ghost{color:#fff!important;border-color:rgba(255,255,255,.65)!important;background:rgba(9,11,44,.25)!important}
.hero-world .bigcall,.hero-world .herohours,.hero-world .herohours a{color:#fff}
.hero-world .open{color:var(--ink)}
.hero-world .bigcall small{color:rgba(255,255,255,.8)}
.has-world .nav{position:absolute;top:auto;left:0;right:0;background:transparent;backdrop-filter:none;border:0}
.has-world .nav:not(.nav-pill) .logo,.has-world .nav:not(.nav-pill) nav a{color:#fff}
.has-world .nav:not(.nav-pill) nav a{opacity:.88}
.has-world .nav-center .in{flex-direction:row}
.has-world .nav-center .logo{margin-right:auto;font-size:24px}
.scene .sf{position:absolute;left:0;top:0;transform-origin:0 0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;overflow:hidden;mix-blend-mode:multiply}
.scene .sf b{display:block;max-width:100%;font:var(--w-display) 84px/1 var(--f-display);white-space:nowrap;letter-spacing:-.01em;padding:0 8px}
.scene .sf b.wrap{white-space:normal;line-height:1.05;padding:0 14px}
.scene .sf small{font:600 15px/1.2 var(--f-ui);margin-top:8px;opacity:.75}
.scene .sf-screen{mix-blend-mode:normal}
.hero-split .in{display:grid;grid-template-columns:1.05fr .95fr;gap:56px;align-items:center}
.hero-split .pic{aspect-ratio:4/5;height:auto}
.hero-split .mono{aspect-ratio:4/5;display:flex;align-items:center;justify-content:center;background:var(--accent);color:var(--accent-ink);font:var(--w-display) clamp(80px,12vw,160px)/1 var(--f-display);border-radius:var(--r)}
.hero-cover{position:relative;min-height:min(86vh,760px);display:flex;align-items:flex-end;padding:0;color:${overlayInk};overflow:hidden}
.hero-cover .bg{position:absolute;inset:0;width:100%;height:100%;border-radius:0;border:0}
.hero-cover .shade{position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,.05) 20%,rgba(0,0,0,.7))}
.hero-cover .in{position:relative;padding-bottom:clamp(40px,7vw,90px);width:100%}
.hero-cover .lead{color:rgba(255,255,255,.88)}
.hero-cover .kicker{color:#fff;opacity:.9}
.hero-cover.solid{min-height:0;background:var(--accent);color:var(--accent-ink);padding:clamp(64px,10vw,140px) 0}
.hero-cover.solid .lead,.hero-cover.solid .kicker{color:var(--accent-ink);opacity:.9}
.hero-panel .in:has(> .block:only-child){grid-template-columns:1fr}
.hero-panel .block:only-child{border-radius:var(--r)}
.hero-editorial .row:has(> div:only-child){grid-template-columns:1fr;max-width:640px}
.about-side.solo .in{grid-template-columns:1fr;max-width:760px}
.hero-type{text-align:center}
.hero-type h1{font-size:clamp(48px,9vw,120px);max-width:14ch;margin:0 auto}
.hero-type .lead{margin:22px auto 0}
.hero-type .btns{justify-content:center}
.hero-type h1::after{content:"";display:block;width:84px;height:6px;border-radius:6px;background:var(--accent);margin:28px auto 0}
.hero-panel .in{display:grid;grid-template-columns:1.1fr .9fr;align-items:stretch}
.hero-panel .block{background:var(--accent);color:var(--accent-ink);border-radius:var(--r) 0 0 var(--r);padding:clamp(32px,5vw,64px)}
.hero-panel .block .lead,.hero-panel .block .kicker{color:var(--accent-ink);opacity:.9}
.hero-panel .pic{border-radius:0 var(--r) var(--r) 0;height:100%;min-height:380px}
.hero-editorial .top{display:flex;justify-content:space-between;gap:20px;font:700 13px var(--f-ui);letter-spacing:.1em;text-transform:uppercase;border-top:3px solid var(--ink);border-bottom:1px solid var(--line);padding:12px 0;margin-bottom:34px;color:var(--muted)}
.hero-editorial h1{font-size:clamp(46px,8.4vw,112px);max-width:16ch}
.hero-editorial .row{display:grid;grid-template-columns:1fr 1fr;gap:40px;margin-top:40px;align-items:end}
.hero-editorial .pic{aspect-ratio:3/2}
.hero-editorial .lead{margin-top:0}
.hero-stack{padding-top:24px}
.hero-stack>.pic{width:calc(100% - 48px);max-width:1140px;margin:0 auto 48px;aspect-ratio:21/9}
.hero-stack .in{display:grid;grid-template-columns:1fr 1fr;gap:20px 56px;align-items:end}
.hero-stack .in .lead{margin-top:0}
.hero-stack .kicker{grid-column:1/-1;margin:0}
.hero-stack .btns{grid-column:2}
.notice{background:var(--ink);color:var(--bg);font:600 13.5px/1.35 var(--f-ui);text-align:center}
.notice .in{padding-top:8px;padding-bottom:8px}
.topbar{background:var(--accent);color:var(--accent-ink);font:700 14px var(--f-ui)}
.topbar .in{display:flex;justify-content:space-between;gap:16px;padding-top:9px;padding-bottom:9px}
.topbar a{text-decoration:none;white-space:nowrap}
.hero-scene.pos-left .scene{order:-1;margin:-2% -2% -4% -6%}
.hero-scene.pos-left .in{grid-template-columns:1.18fr .82fr}
.hero-scene.pos-center .in{grid-template-columns:1fr;text-align:center;gap:0}
.hero-scene.pos-center h1{max-width:18ch;margin:0 auto}
.hero-scene.pos-center .lead{margin-left:auto;margin-right:auto}
.hero-scene.pos-center .btns{justify-content:center}
.hero-scene.pos-center .scene{width:min(780px,100%);margin:8px auto -5%}
.strip{border-top:1px solid var(--line);border-bottom:1px solid var(--line);background:var(--surface)}
.strip .in{display:flex;flex-wrap:wrap;align-items:center;gap:10px 28px;padding-top:16px;padding-bottom:16px;font:600 15px var(--f-ui)}
.strip-hours .open{margin:0}
.strip-hours a{text-decoration:none;border-bottom:2px solid var(--accent)}
.strip-hours .tod{color:var(--muted)}
.strip-actions{background:transparent;border:0;margin-top:-34px;position:relative;z-index:2}
.strip-actions .in{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:14px;padding-top:0;padding-bottom:0}
.strip-actions a{display:grid;gap:2px;text-decoration:none;background:var(--surface);border:1px solid var(--line);border-radius:var(--r);padding:18px 22px;box-shadow:0 14px 34px -18px rgba(0,0,0,.35)}
.strip-actions a:first-child{background:var(--accent);color:var(--accent-ink);border-color:var(--accent)}
.strip-actions small{font:700 12px var(--f-ui);letter-spacing:.1em;text-transform:uppercase;opacity:.75}
.strip-actions b{font:var(--w-display) 20px/1.2 var(--f-display);overflow-wrap:anywhere}
.strip-stats{background:var(--ink);color:var(--bg);border:0}
.strip-stats .in{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:18px;padding-top:26px;padding-bottom:26px}
.strip-stats b{display:block;font:var(--w-display) clamp(34px,4.4vw,54px)/1 var(--f-display);color:var(--accent)}
.strip-stats .in span{font:600 14px var(--f-ui);opacity:.8}
.strip-ticker{background:var(--accent);color:var(--accent-ink);border:0;overflow:hidden;white-space:nowrap}
.strip-ticker .run{display:inline-flex;animation:tick 38s linear infinite;padding:14px 0}
.strip-ticker span{font:var(--w-display) 22px/1 var(--f-display);padding:0 22px;display:inline-flex;align-items:center;gap:44px}
.strip-ticker span::after{content:"";width:9px;height:9px;border-radius:50%;background:currentColor;opacity:.6}
@keyframes tick{to{transform:translateX(-50%)}}
@media (prefers-reduced-motion:reduce){.strip-ticker .run{animation:none}}
.x-list .top.ph{background:var(--surface)}
.x-list .top img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.x-list .bd .price{font-size:22px}
.x-list .spec{list-style:none;display:flex;flex-wrap:wrap;gap:6px}
.x-list .spec li{font:700 12px var(--f-ui);padding:4px 9px;border-radius:99px;background:color-mix(in srgb,var(--accent) 12%,var(--bg));border:1px solid var(--line)}
.bigcall{display:inline-grid;margin-top:22px;text-decoration:none;font:var(--w-display) clamp(38px,5.6vw,68px)/1 var(--f-display);color:var(--accent)}
.bigcall small{font:700 13px var(--f-ui);letter-spacing:.14em;text-transform:uppercase;color:var(--muted);margin-bottom:6px}
.askbar{display:flex;gap:8px;margin-top:24px;padding:8px;background:var(--surface);border:1px solid var(--line);border-radius:calc(var(--r-sm) + 8px);box-shadow:0 10px 30px rgba(0,0,0,.12);max-width:640px}
.askbar label{flex:1;min-width:0}
.askbar label span{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}
.askbar input{width:100%;height:100%;min-height:50px;border:0;background:var(--ph);border-radius:var(--r-sm);padding:0 14px;font:500 15.5px var(--f-body);color:var(--ink)}
.askbar input::placeholder{color:var(--muted);opacity:1}
.askbar .btn{white-space:nowrap}
.hero .askbar + .btns .btn:first-child{display:none}
.herohours{display:grid;gap:4px;margin-top:22px;font:600 15px/1.5 var(--f-ui);justify-items:start}
.pos-center .herohours{justify-items:center}
.herohours .open{margin:0 0 6px}
.herohours a{border-bottom:2px solid var(--accent);text-decoration:none}
.badges{list-style:none;display:flex;flex-wrap:wrap;gap:12px;margin-top:24px}
.pos-center .badges{justify-content:center}
.badges li{width:104px;height:104px;border-radius:50%;border:2px solid var(--ink);display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:8px;background:var(--surface)}
.badges b{font:var(--w-display) 24px/1 var(--f-display);color:var(--accent)}
.badges span{font:700 10.5px/1.15 var(--f-ui);letter-spacing:.04em;text-transform:uppercase;margin-top:4px}
.strip-badges .in{justify-content:center;gap:10px}
.strip-badges span{font:700 13px var(--f-ui);letter-spacing:.06em;text-transform:uppercase;padding:8px 14px;border-radius:99px;border:1.5px solid var(--ink)}
.dock{display:none}
.x-list .tabs{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:20px}
.x-list .tabs button{font:700 14px var(--f-ui);padding:10px 16px;border-radius:99px;border:1.5px solid var(--line);background:var(--surface);color:var(--ink);cursor:pointer}
.x-list .tabs button.on{background:var(--ink);color:var(--bg);border-color:var(--ink)}
.x-list .card[hidden]{display:none}
.contact-form .in{display:grid;grid-template-columns:1fr 1fr;gap:56px;align-items:start}
.contact-form .hours{margin-top:26px}
form.ask{background:var(--surface);border:1px solid var(--line);border-radius:var(--r);padding:clamp(22px,3vw,34px);display:grid;gap:14px}
form.ask label{display:grid;gap:6px;font:700 13px var(--f-ui)}
form.ask input,form.ask textarea{font:16px/1.4 var(--f-body);padding:12px 14px;border:1.5px solid var(--line);border-radius:var(--r-sm);background:var(--bg);color:var(--ink);width:100%}
form.ask small{color:var(--muted);font-size:13px}
/* about */
.about-side .in{display:grid;grid-template-columns:.9fr 1.1fr;gap:56px;align-items:center}
.about-side .pic{aspect-ratio:1}
.about p{color:var(--muted);font-size:18px;max-width:60ch}
.about-statement{text-align:center}
.about-statement .big{font:var(--w-display) clamp(26px,3.4vw,42px)/1.3 var(--f-display);color:var(--ink);max-width:28ch;margin:0 auto}
.about-statement .facts{justify-content:center}
.about-facts .in{display:grid;grid-template-columns:1fr 1fr;gap:56px;align-items:center}
.about-facts .facts{flex-direction:column;margin:0}
.about-facts .facts li{flex-direction:row;align-items:baseline;gap:16px;border-bottom:1px solid var(--line);padding:16px 0}
.about-facts .facts b{font-size:clamp(40px,5vw,60px);min-width:3.5ch}
.about-card .in{display:grid;grid-template-columns:1.3fr .7fr;gap:28px;align-items:stretch}
.about-card .in:has(> .card:only-child){grid-template-columns:1fr}
.about-card .card{background:var(--surface);border:1px solid var(--line);border-radius:var(--r);padding:clamp(28px,4vw,48px)}
.about-card .pic{height:100%;min-height:260px}
.facts{list-style:none;display:flex;flex-wrap:wrap;gap:28px;margin-top:28px}
.facts li{display:flex;flex-direction:column}
.facts b{font:var(--w-display) 38px/1 var(--f-display);color:var(--accent)}
.facts span{font:600 14px var(--f-ui);color:var(--muted);margin-top:6px}
/* services */
.svc-cards .grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:18px}
.svc-cards .card{background:var(--surface);border:1px solid var(--line);border-radius:var(--r);padding:26px;display:flex;flex-direction:column;gap:8px}
.svc-cards .card p{color:var(--muted);flex:1}
.svc-menu ul{list-style:none;max-width:760px}
.svc-menu li{padding:18px 0;border-bottom:1px solid var(--line)}
.svc-menu .ln{display:flex;align-items:baseline;gap:12px}
.svc-menu .ln i{flex:1;border-bottom:2px dotted var(--line);transform:translateY(-5px)}
.svc-menu p{color:var(--muted);margin-top:4px}
.svc-steps ol{list-style:none;display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:34px}
.svc-steps li{display:flex;gap:18px}
.svc-steps .num{font:var(--w-display) 44px/1 var(--f-display);color:var(--accent)}
.svc-steps p{color:var(--muted);margin:6px 0}
.svc-rows .row{display:grid;grid-template-columns:1fr 1.4fr auto;gap:24px;align-items:baseline;padding:26px 0;border-top:1px solid var(--line)}
.svc-rows .row h3{font-size:clamp(22px,2.4vw,30px)}
.svc-rows .row p{color:var(--muted)}
.svc-chips .grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px}
.svc-chips .chip{border:2px solid var(--ink);border-radius:var(--r);padding:18px 20px;background:var(--bg)}
.svc-chips .chip:nth-child(3n+1){background:var(--accent);color:var(--accent-ink);border-color:var(--accent)}
.svc-chips .chip:nth-child(3n+1) p{color:var(--accent-ink);opacity:.9}
.svc-chips .chip p{color:var(--muted);font-size:15px;margin-top:4px}
/* gallery */
.gal .g{display:grid;gap:12px}
.gal .pic{min-height:0;height:100%}
.gal-grid .g{grid-template-columns:repeat(auto-fill,minmax(240px,1fr))}
.gal-grid .pic{aspect-ratio:1}
.gal-mosaic .g{grid-template-columns:repeat(4,1fr);grid-auto-rows:180px}
.gal-mosaic .pic:nth-child(5n+1){grid-column:span 2;grid-row:span 2}
.gal-mosaic .pic:nth-child(5n+4){grid-row:span 2}
.gal-strip .g{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;padding-bottom:10px}
.gal-strip .pic{width:auto;flex:0 0 min(78%,420px);aspect-ratio:4/5;scroll-snap-align:start;height:auto}
/* contact */
.dets{display:grid;gap:12px;margin-top:6px}
.det{display:flex;flex-direction:column;text-decoration:none;font-size:19px;padding:14px 18px;border:1px solid var(--line);border-radius:var(--r-sm);background:var(--surface)}
.det small{font:700 12px var(--f-ui);letter-spacing:.1em;text-transform:uppercase;color:var(--accent);margin-bottom:2px}
.hours h3{margin-bottom:12px}
.hours ul{list-style:none}
.hours li{display:flex;justify-content:space-between;gap:16px;padding:10px 0;border-bottom:1px solid var(--line);color:var(--muted)}
.hours li span:first-child{color:var(--ink);font-weight:600}
.hours .hd{display:flex;align-items:center;justify-content:space-between;gap:16px;margin-bottom:10px}
.hours .hd h3{margin:0}
.clock{width:84px;height:84px;flex:none}
.clock .cf{fill:var(--surface);stroke:var(--ink);stroke-width:3}
.clock .ct{stroke:var(--muted);stroke-width:2;stroke-linecap:round}
.clock .ch{stroke:var(--ink);stroke-width:5;stroke-linecap:round}
.clock .cm{stroke:var(--accent);stroke-width:3.4;stroke-linecap:round}
.clock .cd{fill:var(--ink)}
.open{display:inline-flex;align-items:center;gap:8px;font:700 14px var(--f-ui);margin-top:8px;padding:6px 12px;border-radius:99px;border:1px solid var(--line);background:var(--surface)}
.open::before{content:"";width:9px;height:9px;border-radius:50%;background:#9a9a9a}
.open.yes::before{background:#1f9d55;box-shadow:0 0 0 4px rgba(31,157,85,.18)}
.hours li.today{color:var(--ink)}
.hours li.today span:first-child::after{content:"Today";font:700 11px var(--f-ui);letter-spacing:.08em;text-transform:uppercase;color:var(--accent-ink);background:var(--accent);padding:2px 7px;border-radius:99px;margin-left:8px}
/* the part for this kind of business */
.x-menu .paper{background:var(--surface);border:1px solid var(--line);border-radius:var(--r);padding:clamp(24px,4vw,52px);columns:2;column-gap:56px;position:relative}
.x-menu .paper::before{content:"";position:absolute;inset:10px;border:1px solid var(--line);border-radius:calc(var(--r) - 6px);pointer-events:none}
.x-menu .cat{break-inside:avoid;margin-bottom:30px}
.x-menu .cat h3{font-size:15px;font-family:var(--f-ui);letter-spacing:.14em;text-transform:uppercase;color:var(--accent);margin-bottom:10px}
.x-menu ul{list-style:none}
.x-menu li{padding:9px 0}
.x-menu .ln{display:flex;align-items:baseline;gap:10px}
.x-menu .ln b{font:var(--w-display) 20px/1.2 var(--f-display)}
.x-menu .ln i{flex:1;border-bottom:2px dotted var(--line);transform:translateY(-4px)}
.x-menu p{color:var(--muted);font-size:15px}
.x-time .week{display:grid;grid-template-columns:repeat(var(--n),minmax(0,1fr));gap:10px}
.x-time .day{background:var(--surface);border:1px solid var(--line);border-radius:var(--r-sm);padding:14px 12px;display:flex;flex-direction:column;gap:8px}
.x-time .day h3{font:700 13px var(--f-ui);letter-spacing:.12em;text-transform:uppercase;color:var(--muted);padding-bottom:8px;border-bottom:1px solid var(--line)}
.x-time .day.today{border-color:var(--accent);box-shadow:0 0 0 2px var(--accent)}
.x-time .day.today h3{color:var(--accent)}
.x-time .slot{background:var(--bg);border-radius:8px;padding:10px;border-left:4px solid var(--accent);display:grid;gap:2px}
.x-time .slot small{font:700 12px var(--f-ui);color:var(--accent)}
.x-time .slot b{font:700 15px/1.2 var(--f-ui)}
.x-time .slot span{font-size:13px;color:var(--muted)}
.x-steps ol{list-style:none;display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:0;counter-reset:s}
.x-steps li{position:relative;padding:0 24px 0 0}
.x-steps li::before{content:"";position:absolute;left:54px;right:0;top:25px;border-top:2px dashed var(--line)}
.x-steps li:last-child::before{display:none}
.x-steps .n{position:relative;display:flex;align-items:center;justify-content:center;width:52px;height:52px;border-radius:50%;background:var(--accent);color:var(--accent-ink);font:var(--w-display) 24px/1 var(--f-display);margin-bottom:16px}
.x-steps p{color:var(--muted);margin-top:6px}
.x-list .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:18px}
.x-list .card{background:var(--surface);border:1px solid var(--line);border-radius:var(--r);overflow:hidden;display:flex;flex-direction:column}
.x-list .top{height:150px;background:var(--accent);color:var(--accent-ink);position:relative;display:flex;align-items:center;justify-content:center}
.x-list .top.t1{background:color-mix(in srgb,var(--accent) 22%,var(--surface));color:var(--accent)}
.x-list .top.t2{background:var(--ink);color:var(--bg)}
.x-list .top b{font:var(--w-display) 64px/1 var(--f-display);opacity:.9}
.x-list .top span{position:absolute;left:12px;top:12px;font:700 12px var(--f-ui);letter-spacing:.06em;text-transform:uppercase;background:var(--bg);color:var(--ink);padding:5px 10px;border-radius:99px}
.x-list .bd{padding:20px;display:grid;gap:6px}
.x-list .bd p{color:var(--muted)}
.x-faq .qs{max-width:780px;display:grid;gap:10px}
.x-faq details{background:var(--surface);border:1px solid var(--line);border-radius:var(--r-sm);padding:0 20px}
.x-faq summary{cursor:pointer;list-style:none;font:var(--w-display) 20px/1.3 var(--f-display);padding:18px 30px 18px 0;position:relative}
.x-faq summary::-webkit-details-marker{display:none}
.x-faq summary::after{content:"+";position:absolute;right:0;top:14px;font:400 28px/1 var(--f-ui);color:var(--accent)}
.x-faq details[open] summary::after{content:"−"}
.x-faq details p{color:var(--muted);padding-bottom:18px;max-width:62ch}
.x-events ul{list-style:none;max-width:860px}
.x-events li{display:grid;grid-template-columns:96px 1fr;gap:22px;align-items:center;padding:18px 0;border-bottom:1px solid var(--line)}
.x-events .date{background:var(--accent);color:var(--accent-ink);border-radius:var(--r-sm);padding:12px 6px;text-align:center;display:grid;gap:2px}
.x-events .date b{font:var(--w-display) 24px/1 var(--f-display)}
.x-events .date small{font:700 12px var(--f-ui);letter-spacing:.06em;text-transform:uppercase}
.x-events p{color:var(--muted)}
.x-plans .grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:18px;align-items:stretch}
.x-plans .plan{background:var(--surface);border:1px solid var(--line);border-radius:var(--r);padding:28px;display:flex;flex-direction:column;gap:12px}
.x-plans .plan.top{border:2px solid var(--accent);transform:translateY(-8px);box-shadow:0 18px 40px rgba(0,0,0,.08)}
.x-plans .p{font:var(--w-display) 40px/1 var(--f-display);color:var(--accent)}
.x-plans ul{list-style:none;flex:1;display:grid;gap:8px;align-content:start;color:var(--muted)}
.x-plans li{padding-left:24px;position:relative}
.x-plans li::before{content:"";position:absolute;left:2px;top:.45em;width:12px;height:7px;border-left:2.5px solid var(--accent);border-bottom:2.5px solid var(--accent);transform:rotate(-45deg)}
.x-plans .btn{margin-top:8px}
.social{display:flex;flex-wrap:wrap;gap:16px;margin-top:20px;font:600 15px var(--f-ui)}
.contact-split .in{display:grid;grid-template-columns:1fr 1fr;gap:56px}
.contact-banner .band{background:var(--accent);color:var(--accent-ink);border-radius:var(--r);padding:clamp(32px,5vw,60px);display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:20px;margin-bottom:36px}
.contact-banner .band h2{margin:0}
.contact-banner .band .btns{margin:0}
.cols{display:grid;grid-template-columns:1fr 1fr;gap:40px}
.contact-card{text-align:left}
.contact-card .card{max-width:640px;margin:0 auto;background:var(--surface);border:1px solid var(--line);border-radius:var(--r);padding:clamp(28px,4vw,48px);display:grid;gap:26px}
.contact-card .card h2{margin:0}
.mapbox{display:grid;gap:6px;text-decoration:none;padding:34px;border-radius:var(--r);margin-bottom:28px;background:var(--surface) linear-gradient(135deg,transparent 48%,var(--line) 49%,var(--line) 51%,transparent 52%) 0 0/48px 48px;border:1px solid var(--line);position:relative}
.mapbox b{font:var(--w-display) clamp(22px,2.6vw,30px)/1.2 var(--f-display);background:var(--bg);justify-self:start;padding:4px 10px;border-radius:8px}
.mapbox span:last-child{font:700 14px var(--f-ui);color:var(--accent);background:var(--bg);justify-self:start;padding:4px 10px;border-radius:8px}
.pin{width:26px;height:26px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);background:var(--accent);margin-bottom:6px}
/* finish */
.f-bands .sec:nth-of-type(even){background:var(--surface)}
.f-lines .sec+.sec{border-top:1px solid var(--line)}
.f-lines .sec{padding:clamp(48px,7vw,88px) 0}
.foot{border-top:1px solid var(--line);padding:30px 0;color:var(--muted);font:500 14px var(--f-ui)}
.foot .in{display:flex;justify-content:space-between;gap:16px;flex-wrap:wrap}
.foot .logo{color:var(--ink);font-size:18px}
/* art style */${styleCSS}
/* name lettering */${letterCSS(LET)}${LET.head ? `\nh1{font-family:'${LET.font}',var(--f-display);font-weight:${LET.w || 400};letter-spacing:0}` : ""}
.foot .logo .wm{font-size:1em}
/* phones */
@media (max-width:820px){
  .nav .logo .wm{font-size:${(Math.min(LET.size || 1, 1.15) * .8).toFixed(2)}em}${LET.deco === "stars" ? `\n  .nav .logo .wm::before,.nav .logo .wm::after{display:none}` : ""}
  .hero-world{min-height:100svh}
  .hero-world .in{display:flex;flex-direction:column;min-height:100svh;padding-top:124px;padding-bottom:26px}
  .has-world .nav-center .in{flex-direction:column;align-items:flex-start;gap:6px}
  .has-world .nav-center nav{flex-wrap:nowrap;justify-content:flex-start;overflow-x:auto;max-width:100%;white-space:nowrap;scrollbar-width:none}
  .askbar{flex-direction:column}
  .hero-world .herohours{margin-top:14px}
  .hero-world .herohours span:not(.open),.hero-world .herohours a{display:none}
  .hero-world .txt{flex:1;display:flex;flex-direction:column}
  .hero-world h1{font-size:clamp(34px,9.6vw,48px)}
  .hero-world .lead{font-size:17px;margin-top:12px}
  .hero-world .btns{margin-top:auto}
  .hero-world.w-day .shade{background:linear-gradient(180deg,rgba(16,52,110,.78) 0,rgba(16,52,110,.55) 36%,rgba(16,52,110,.1) 58%,rgba(16,52,110,0) 74%,rgba(16,52,110,.5) 100%)}
  .hero-world .shade{background:linear-gradient(180deg,rgba(9,11,44,.78) 0,rgba(9,11,44,.6) 36%,rgba(9,11,44,.12) 58%,rgba(9,11,44,0) 74%,rgba(9,11,44,.6) 100%)}
  .nav nav{display:none}
  .nav-center nav{display:flex;gap:16px;font-size:14px;flex-wrap:wrap;justify-content:center}
  .hero-scene .in{grid-template-columns:1fr;gap:8px}
  .hero-scene .scene{order:-1;width:116%;margin:-4% -8% -6%}
  .hero-scene.pos-left .in,.hero-scene.pos-center .in{grid-template-columns:1fr;text-align:left}
  .hero-scene.pos-left .scene,.hero-scene.pos-center .scene{order:-1;width:116%;margin:-4% -8% -6%}
  .hero-scene.pos-center .btns{justify-content:flex-start}
  .hero-scene.pos-center h1,.hero-scene.pos-center .lead{margin-left:0}
  .strip-actions{margin-top:14px}
  .contact-form .in{grid-template-columns:1fr;gap:28px}
  .badges li{width:92px;height:92px}
  .dock{display:flex;gap:10px;position:fixed;left:0;right:0;bottom:0;z-index:9;padding:10px 12px calc(10px + env(safe-area-inset-bottom));background:color-mix(in srgb,var(--bg) 92%,transparent);backdrop-filter:blur(10px);border-top:1px solid var(--line)}
  .dock .btn{flex:1;padding:14px 10px}
  .dock .btn.ghost{flex:0 0 30%}
  body:has(.dock) .foot{padding-bottom:96px}
  .topbar span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .hero-split .in,.hero-panel .in,.hero-editorial .row,.hero-stack .in,.about-side .in,.about-facts .in,.about-card .in,.contact-split .in,.cols{grid-template-columns:1fr;gap:28px}
  .hero-split .pic,.hero-split .mono{aspect-ratio:4/3;order:-1}
  .hero-panel .block{border-radius:var(--r) var(--r) 0 0}
  .hero-panel .pic{border-radius:0 0 var(--r) var(--r);min-height:260px}
  .hero-stack>.pic{aspect-ratio:4/3}
  .hero-stack .btns{grid-column:auto}
  .svc-rows .row{grid-template-columns:1fr;gap:6px}
  .gal-mosaic .g{grid-template-columns:repeat(2,1fr);grid-auto-rows:150px}
  .hero-editorial .top span:last-child{display:none}
  .x-menu .paper{columns:1}
  .x-time .week{grid-template-columns:1fr 1fr}
  .x-steps li::before{display:none}
  .x-steps ol{gap:26px}
  .x-events li{grid-template-columns:78px 1fr;gap:14px}
  .x-plans .plan.top{transform:none}
}
</style>
</head>
<body class="f-${L.finish} s-${STYLE}${WORLD ? " has-world" : ""}">
${noticeHTML}${topHTML}${nav}
<main>
${hero}
${stripHTML}
${ORDER.map((k) => SEC[k] || "").join("\n")}
</main>
${footer}
${dockHTML}
${sceneJS}${hoursJS}${extraJS}${listJS}${formJS}${askJS}
</body>
</html>
`;
  // A business with its own designed site (site-own.js) keeps this head and the kit, and nothing else of the shared page.
  const ownSite = L.own && OWN_SITES[L.own];
  if (!ownSite) return page;
  const o = ownSite({ h, lines, tel, mapURL, mix, c, t, name, NM, hours, services, facts, xr, xkind, photos, has, WORLD, worldHTML, preview, dark, assets });
  const root = (page.match(/:root\{[\s\S]*?\n\}/) || [""])[0];
  return `${page.slice(0, page.indexOf("<style>"))}<style>
${root}
*{box-sizing:border-box;margin:0;padding:0}
html{scroll-behavior:smooth}
body{background:var(--bg);color:var(--ink);font:17px/1.6 var(--f-body);-webkit-font-smoothing:antialiased;overflow-x:hidden}
img,svg{display:block;max-width:100%}
a{color:inherit}
button,input,select,textarea{font:inherit;color:inherit}
.notice{background:var(--accent);color:var(--accent-ink);text-align:center;font:600 14px var(--f-ui);padding:9px 16px}
.wscene{position:absolute;left:0;top:0;transform-origin:0 0;z-index:-2}
.wscene img{position:absolute;inset:0;width:100%;height:100%;max-width:none}
.wscene i{position:absolute;inset:0;mix-blend-mode:multiply;-webkit-mask-size:100% 100%;mask-size:100% 100%;-webkit-mask-repeat:no-repeat;mask-repeat:no-repeat}
.wscene .sf{position:absolute;left:0;top:0;transform-origin:0 0;display:flex;align-items:center;justify-content:center;text-align:center;overflow:hidden;mix-blend-mode:multiply}
.wscene .sf b{display:block;max-width:100%;font:var(--w-display) 84px/1 var(--f-display);white-space:nowrap;letter-spacing:-.01em;padding:0 8px}
.wscene .poster{flex-direction:column;gap:10px;padding:14px}
.wscene .poster b{font-size:50px;white-space:normal;line-height:1.02}
.wscene .poster small{font:700 19px var(--f-ui);letter-spacing:.04em;opacity:.92}
.wscene .poster img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
${letterCSS(LET)}
${o.css}
</style>
</head>
<body class="own own-${L.own}">
${L.own === "fashion" ? "" : noticeHTML}${o.body}
${WORLD ? worldJS : ""}${hoursJS}${o.js}
</body>
</html>
`;
}
