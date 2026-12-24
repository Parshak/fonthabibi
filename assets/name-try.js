/* ============================================================
   Home page: "See your name in it".
   The visitor types their name or business; it appears at once on
   five everyday things (shop sign, business card, menu or price list,
   invitation, website), each in a different kit. Every look can be
   downloaded as a kit pack or turned into a website.
   ============================================================ */
import { loadData, esc, useFont, cssStack, nearestWeight } from "./fh-core.js?v=20261224a";
import { buildPack, saveBytes } from "./kit-pack.js?v=20261224a";
import { BIZ } from "./site-content.js?v=20261224a";

const $ = (s, el = document) => el.querySelector(s);
const root = $("#name-try");
let IDX, KITS, IND = {};
let shift = 0;

const THINGS = [
  ["sign", "Shop sign"],
  ["card", "Business card"],
  ["menu", "Menu or price list"],
  ["invite", "Invitation"],
  ["web", "Website"],
];

function kitsFor(biz) {
  const list = biz ? KITS.filter((k) => k.ind.includes(biz)) : KITS.filter((k) => k.pick);
  return list.length ? list : KITS;
}

function thing(kind, k, name, biz) {
  const v = k.V, t = k.G.tokens;
  const D = IDX.get(v.d), B = IDX.get(v.b), U = IDX.get(v.u);
  const dw = nearestWeight(D, v.dw || 700);
  [[D, [dw]], [B, [400, 600]], [U, [400, 700]]].forEach(([f, w]) => useFont(f, w));
  const fd = `font-family:${cssStack(D, v.d)};font-weight:${dw}`;
  const fb = `font-family:${cssStack(B, v.b)}`;
  const fu = `font-family:${cssStack(U, v.u)}`;
  const b = BIZ[biz] || BIZ.restaurant;
  const n = esc(name);
  const art = {
    sign: `<div class="nt-sign" style="background:${t.bgHex}"><div class="awn" style="--a:${t.accent};--b:${t.surface}"></div><div class="board" style="background:${t.surface};border-color:${t.border}"><span style="${fd};color:${t.ink}">${n}</span><small style="${fu};color:${t.accent}">${esc(b.tagline)}</small></div><div class="door" style="background:${t.ink}"></div></div>`,
    card: `<div class="nt-card" style="background:${t.bgHex}"><div class="bc" style="background:${t.surface};border-color:${t.border};color:${t.ink}"><i style="background:${t.accent}"></i><b style="${fd}">${n}</b><span style="${fu};color:${t.accent}">${esc(IND[biz] || "Owner")}</span><small style="${fb};color:${t.muted}">0400 000 000<br>hello@example.com</small></div></div>`,
    menu: `<div class="nt-menu" style="background:${t.surface};color:${t.ink};border-color:${t.border}"><b style="${fd}">${n}</b><small style="${fu};color:${t.accent}">${esc(b.servicesTitle)}</small>${b.s.slice(0, 3).map(([a, , p]) => `<div class="ln" style="${fb}"><span>${esc(a)}</span><i style="border-color:${t.border}"></i><span style="${fu};color:${t.accent}">${esc(p || "·")}</span></div>`).join("")}</div>`,
    invite: `<div class="nt-inv" style="background:${t.bgHex};color:${t.ink}"><div class="frame" style="border-color:${t.accent}"><small style="${fu};color:${t.accent}">You are invited</small><b style="${fd}">${n}</b><span style="${fb};color:${t.muted}">Saturday 14 March · 6 pm</span><em style="background:${t.accent};color:${t.accentInk};${fu}">RSVP</em></div></div>`,
    web: `<div class="nt-web" style="background:${t.bgHex};color:${t.ink}"><div class="bar" style="border-color:${t.border}"><span style="${fd}">${n}</span><i style="background:${t.accent}"></i></div><b style="${fd}">${esc(b.tagline)}</b><span style="${fb};color:${t.muted}">${esc(b.intro)}</span><em style="background:${t.accent};color:${t.accentInk};${fu}">${esc(b.cta)}</em></div>`,
  }[kind];
  return art;
}

function render() {
  const name = ($("#nt-name").value || "").trim() || "Your Name";
  const biz = $("#nt-biz").value;
  const ks = kitsFor(biz);
  $("#nt-row").innerHTML = THINGS.map(([kind, label], i) => {
    const k = ks[(i + shift) % ks.length];
    const make = `/make/?for=${encodeURIComponent(biz || "portfolio")}&kit=${encodeURIComponent(k.id)}&name=${encodeURIComponent(name)}`;
    return `<figure class="nt-item">
      <div class="nt-art">${thing(kind, k, name, biz || "restaurant")}</div>
      <figcaption><b>${esc(label)}</b><span>${esc(k.V.name)} on ${esc(k.G.name)}</span>
        <span class="nt-acts"><button type="button" class="nt-dl" data-kit="${esc(k.id)}">Download this look</button><a href="${make}">Make a website</a></span>
      </figcaption></figure>`;
  }).join("");
}

async function start() {
  if (!root) return;
  const [meta, fonts, voices, grounds, kits] = await Promise.all(["meta", "fonts", "voices", "grounds", "kits"].map(loadData));
  IND = Object.fromEntries(meta.industries.map((i) => [i.id, i.label]));
  IDX = new Map(fonts.fonts.map((f) => [f.n, f]));
  const V = new Map(voices.voices.map((v) => [v.id, v]));
  const G = new Map(grounds.grounds.map((g) => [g.id, g]));
  KITS = kits.kits.map((k) => ({ ...k, V: V.get(k.v), G: G.get(k.g) })).filter((k) => k.V && k.G);
  $("#nt-biz").innerHTML = `<option value="">Anything</option>` + meta.industries.map((i) => `<option value="${i.id}">${esc(i.label)}</option>`).join("");
  let tm;
  $("#nt-name").addEventListener("input", () => { clearTimeout(tm); tm = setTimeout(render, 120); });
  $("#nt-biz").addEventListener("change", () => { shift = 0; render(); });
  $("#nt-more").addEventListener("click", () => { shift += 5; render(); });
  root.addEventListener("click", (e) => {
    const b = e.target.closest(".nt-dl");
    if (!b) return;
    const k = KITS.find((x) => x.id === b.dataset.kit);
    const biz = $("#nt-biz").value || k.ind[0];
    const s = BIZ[biz] || {};
    const pack = buildPack(k, IDX, IND[biz] || "", { name: ($("#nt-name").value || "").trim() || s.name, h: s.tagline, p: s.intro, note: IND[biz] || "" });
    saveBytes(pack.name, pack.bytes);
    b.textContent = "Downloaded";
  });
  render();
}
start().catch(() => { if (root) root.hidden = true; });
