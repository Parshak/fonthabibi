/* ============================================================
   Website maker: turns a kit (fonts + colors), a layout and the
   visitor's words and photos into one finished, responsive page.

   A layout is one pick for each part of the page. Every part has
   several real designs, so the parts multiply into many different
   websites:  nav 3 x hero 6 x about 4 x services 5 x gallery 3 x
   contact 4 x finish 3 = 12,960 layouts, before the 555 font and
   color kits. Adding one new design for one part adds thousands.

   The page needs nothing but the HTML file and an images folder:
   no scripts, no forms, no tracking. Calls and emails use tel: and
   mailto: links, directions open Google Maps.
   ============================================================ */
import { cssStack, voiceImportURL } from "./fh-core.js?v=20261224a";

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
  ],
  finish: [
    ["plain", "Clean"],
    ["bands", "Alternating bands"],
    ["lines", "Thin lines between parts"],
  ],
};
export const PART_LABEL = { nav: "Top bar", hero: "Top of the page", about: "About", services: "Services or menu", gallery: "Photos", contact: "Contact", finish: "Finish" };
export const countLayouts = () => Object.values(PARTS).reduce((n, list) => n * list.length, 1);

/* Named starting points, so a beginner picks a whole design at once. */
export const PRESETS = [
  { id: "street", name: "3D Street", nav: "pill", hero: "scene", about: "side", services: "cards", gallery: "grid", contact: "split", finish: "plain" },
  { id: "street2", name: "3D Corner", nav: "bar", hero: "scene", about: "facts", services: "menu", gallery: "mosaic", contact: "banner", finish: "bands" },
  { id: "corner", name: "Corner Shop", nav: "bar", hero: "split", about: "side", services: "cards", gallery: "grid", contact: "split", finish: "plain" },
  { id: "billboard", name: "Billboard", nav: "pill", hero: "cover", about: "statement", services: "rows", gallery: "mosaic", contact: "banner", finish: "plain" },
  { id: "poster", name: "Poster", nav: "center", hero: "type", about: "facts", services: "steps", gallery: "strip", contact: "card", finish: "lines" },
  { id: "gallery", name: "Gallery Wall", nav: "bar", hero: "stack", about: "card", services: "chips", gallery: "mosaic", contact: "map", finish: "bands" },
  { id: "menu", name: "Chalkboard", nav: "center", hero: "panel", about: "side", services: "menu", gallery: "grid", contact: "split", finish: "lines" },
  { id: "journal", name: "Journal", nav: "center", hero: "editorial", about: "statement", services: "rows", gallery: "strip", contact: "card", finish: "lines" },
  { id: "studio", name: "Studio", nav: "pill", hero: "split", about: "facts", services: "cards", gallery: "mosaic", contact: "banner", finish: "bands" },
  { id: "simple", name: "Simple Card", nav: "bar", hero: "type", about: "card", services: "menu", gallery: "grid", contact: "map", finish: "plain" },
  { id: "local", name: "Local Hero", nav: "bar", hero: "cover", about: "facts", services: "chips", gallery: "grid", contact: "split", finish: "bands" },
  { id: "boutique", name: "Boutique", nav: "center", hero: "stack", about: "statement", services: "cards", gallery: "strip", contact: "card", finish: "plain" },
  { id: "bold", name: "Bold Block", nav: "pill", hero: "panel", about: "card", services: "steps", gallery: "mosaic", contact: "banner", finish: "lines" },
  { id: "notice", name: "Noticeboard", nav: "bar", hero: "editorial", about: "side", services: "chips", gallery: "grid", contact: "map", finish: "bands" },
];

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
   prints the business name on the blank sign. Kinds without their own
   scene yet use the shop. */
const SCENE_OF = { bakery: "bakery", barber: "barber", realestate: "estate" };
export const sceneFor = (biz) => SCENE_OF[biz] || "shop";
export const SCENE_GROUPS = ["accent", "wall", "sign", "trim", "plinth", "accent2"];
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
export function buildSite({ v, g, idx, layout, c, img: photos = {}, preview = false, scene = null }) {
  const t = g.tokens;
  const L = layout;
  const D = idx.get(v.d), B = idx.get(v.b), U = idx.get(v.u);
  const dark = lum(t.bgHex) < 0.25;
  const overlayInk = "#FFFFFF";
  const radius = Math.min(t.radius, 28);
  const services = (c.services || []).filter((s) => s && (s[0] || s[1]));
  const facts = (c.facts || []).filter((f) => f && f[0]);
  const gallery = (photos.gallery || []).filter((p) => p && p.src);
  const hours = lines(c.hours);
  const name = c.name || "Your business";
  const has = (k) => Boolean(String(c[k] || "").trim());
  const links = [
    services.length && ["#services", c.servicesTitle || "Services"],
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

  const nav = {
    bar: `<header class="nav nav-bar"><div class="in"><a class="logo" href="#top">${h(name)}</a><nav>${links.map(([a, l]) => `<a href="${a}">${h(l)}</a>`).join("")}</nav>${cta.replace('class="btn"', 'class="btn sm"')}</div></header>`,
    center: `<header class="nav nav-center"><div class="in"><a class="logo" href="#top">${h(name)}</a><nav>${links.map(([a, l]) => `<a href="${a}">${h(l)}</a>`).join("")}</nav></div></header>`,
    pill: `<header class="nav nav-pill"><div class="in"><a class="logo" href="#top">${h(name)}</a><nav>${links.map(([a, l]) => `<a href="${a}">${h(l)}</a>`).join("")}</nav>${cta.replace('class="btn"', 'class="btn sm"')}</div></header>`,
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
      put("sign", `<b>${h(name)}</b>`, 84)}${put("board", `<b class="wrap">${h(c.cta || "Open")}</b>`, 52)}${put("card", `<b>${h(name)}</b><small>${h(c.phone || c.email || "")}</small>`, 36)}${
      S3.screen ? put("screen", `<b>${h(name)}</b>`, 30).replace('class="sf sf-screen"', `class="sf sf-screen" `).replace('style="', `style="background:${t.accent};color:${t.accentInk};`) : ""}</div></div>`;
  }
  const sceneJS = heroKind === "scene" ? `<script>(function(){var s=document.querySelector('.scene');if(!s)return;var w=s.querySelector('.world');function k(){w.style.transform='scale('+s.clientWidth/1600+')'}k();if(window.ResizeObserver)new ResizeObserver(k).observe(s);else addEventListener('resize',k);function fit(){w.querySelectorAll('[data-fit]').forEach(function(e){var b=e.firstElementChild,z=+e.dataset.fit;b.style.fontSize=z+'px';while(z>10&&(b.scrollWidth>e.clientWidth-14||e.scrollHeight>e.clientHeight)){z-=2;b.style.fontSize=z+'px'}})}fit();if(document.fonts){document.fonts.ready.then(fit);document.fonts.addEventListener('loadingdone',fit)}})();</scr` + `ipt>` : "";
  const hero = {
    scene: `<section class="hero hero-scene" id="top"><div class="in"><div class="txt">${kicker}<h1>${h(c.tagline)}</h1><p class="lead">${h(c.intro)}</p><div class="btns">${cta}${cta2}</div></div>${sceneHTML}</div></section>`,
    split: `<section class="hero hero-split" id="top"><div class="in"><div class="txt">${kicker}<h1>${h(c.tagline)}</h1><p class="lead">${h(c.intro)}</p><div class="btns">${cta}${cta2}</div></div>${photos.hero?.src || preview ? heroImg("pic") : `<div class="pic mono" aria-hidden="true">${h(initials(name))}</div>`}</div></section>`,
    cover: noHero ? `<section class="hero hero-cover solid" id="top"><div class="in">${kicker}<h1>${h(c.tagline)}</h1><p class="lead">${h(c.intro)}</p><div class="btns">${cta.replace('class="btn"', 'class="btn inv"')}</div></div></section>` : `<section class="hero hero-cover" id="top">${heroImg("bg")}<div class="shade"></div><div class="in">${kicker}<h1>${h(c.tagline)}</h1><p class="lead">${h(c.intro)}</p><div class="btns">${cta}</div></div></section>`,
    type: `<section class="hero hero-type" id="top"><div class="in">${kicker}<h1>${h(c.tagline)}</h1><p class="lead">${h(c.intro)}</p><div class="btns">${cta}${cta2}</div></div></section>`,
    panel: `<section class="hero hero-panel" id="top"><div class="in"><div class="block">${kicker}<h1>${h(c.tagline)}</h1><p class="lead">${h(c.intro)}</p><div class="btns">${cta.replace('class="btn"', 'class="btn inv"')}</div></div>${noHero ? "" : heroImg("pic")}</div></section>`,
    editorial: `<section class="hero hero-editorial" id="top"><div class="in"><div class="top"><span>${h(c.kicker || name)}</span><span>${h(hours[0] || c.address || "")}</span></div><h1>${h(c.tagline)}</h1><div class="row">${noHero ? "" : heroImg("pic")}<div><p class="lead">${h(c.intro)}</p><div class="btns">${cta}</div></div></div></div></section>`,
    stack: `<section class="hero hero-stack" id="top">${heroImg("pic")}<div class="in">${kicker}<h1>${h(c.tagline)}</h1><p class="lead">${h(c.intro)}</p><div class="btns">${cta}${cta2}</div></div></section>`,
  }[heroKind];

  const factsHTML = facts.length ? `<ul class="facts">${facts.map(([n, l]) => `<li><b>${h(n)}</b><span>${h(l)}</span></li>`).join("")}</ul>` : "";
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

  const gal = gallery.length ? gallery : preview ? [{}, {}, {}, {}] : [];
  const galleryHTML = !gal.length ? "" : `<section class="sec gal gal-${L.gallery}" id="gallery"><div class="in"><h2>${h(c.galleryTitle || "Gallery")}</h2><div class="g">${gal.map((p, i) => img(p.src, p.alt || `${name} photo ${i + 1}`, "pic", preview, i ? "" : "Add photos")).join("")}</div></div></section>`;

  const hoursHTML = hours.length ? `<div class="hours"><h3>${h(c.hoursTitle || "Opening hours")}</h3><ul>${hours.map((l) => { const m = l.split(/:\s(.+)/); return m[1] ? `<li><span>${h(m[0])}</span><span>${h(m[1])}</span></li>` : `<li><span>${h(l)}</span></li>`; }).join("")}</ul></div>` : "";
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
    map: `<section class="sec contact contact-map" id="contact"><div class="in">${cTitle}${has("address") ? `<a class="mapbox" href="${mapURL(c.address)}" target="_blank" rel="noopener"><span class="pin" aria-hidden="true"></span><b>${h(c.address)}</b><span>Open in Maps</span></a>` : ""}<div class="cols"><div class="dets">${details}</div>${hoursHTML}</div>${social ? `<p class="social">${social}</p>` : ""}</div></section>`,
  }[L.contact];

  const year = new Date().getFullYear();
  const footer = `<footer class="foot"><div class="in"><span class="logo">${h(name)}</span><span>© ${year} ${h(name)}</span></div></footer>`;

  const fav = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="${t.accent}"/><text x="32" y="43" font-family="Arial,sans-serif" font-weight="700" font-size="28" text-anchor="middle" fill="${t.accentInk}">${initials(name).replace(/[<&]/g, "")}</text></svg>`)}`;
  const desc = `${c.tagline || ""}. ${c.intro || ""}`.trim();

  return `<!DOCTYPE html>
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
<link href="${h(voiceImportURL(v, idx))}" rel="stylesheet">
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
/* phones */
@media (max-width:820px){
  .nav nav{display:none}
  .nav-center nav{display:flex;gap:16px;font-size:14px;flex-wrap:wrap;justify-content:center}
  .hero-scene .in{grid-template-columns:1fr;gap:8px}
  .hero-scene .scene{order:-1;width:116%;margin:-4% -8% -6%}
  .hero-split .in,.hero-panel .in,.hero-editorial .row,.hero-stack .in,.about-side .in,.about-facts .in,.about-card .in,.contact-split .in,.cols{grid-template-columns:1fr;gap:28px}
  .hero-split .pic,.hero-split .mono{aspect-ratio:4/3;order:-1}
  .hero-panel .block{border-radius:var(--r) var(--r) 0 0}
  .hero-panel .pic{border-radius:0 0 var(--r) var(--r);min-height:260px}
  .hero-stack>.pic{aspect-ratio:4/3}
  .hero-stack .btns{grid-column:auto}
  .svc-rows .row{grid-template-columns:1fr;gap:6px}
  .gal-mosaic .g{grid-template-columns:repeat(2,1fr);grid-auto-rows:150px}
  .hero-editorial .top span:last-child{display:none}
}
</style>
</head>
<body class="f-${L.finish}">
${nav}
<main>
${hero}
${servicesHTML}
${about}
${galleryHTML}
${contact}
</main>
${footer}
${sceneJS}
</body>
</html>
`;
}
