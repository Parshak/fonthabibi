/* ============================================================
   Website maker (/make/)
   1 business  2 design  3 words  4 photos  5 put it online
   - everything happens in the visitor's browser; photos are read
     from their device, shrunk on a canvas and kept in memory and
     localStorage only. Nothing is uploaded to FontHabibi.
   - the finished site is built by site-gen.js and downloaded as a
     .zip with a "website" folder to drag into Cloudflare, plus a
     step-by-step guide and a save file to come back later.
   ============================================================ */
import { loadData, esc, flash, cssStack, voiceImportURL } from "./fh-core.js?v=20261224a";
import { LETTERINGS, OWN_LETTER, letteringOf, letterCSS, letterFontURL, drawLogo } from "./lettering.js?v=20261225a";
import { zip } from "./kit-pack.js?v=20261225e";
import { buildSite, PARTS, PART_LABEL, PRESETS, randomLayout, countLayouts, sceneFor, sceneFiles, worldFiles, designFor, ownFiles } from "./site-gen.js?v=20261227a";
import { BIZ } from "./site-content.js?v=20261227a";

/* Payment: put the checkout link here when it is ready (for example a
   Stripe Payment Link). While it is empty, downloading is free and the
   page says so. */
const PAY = { price: "$19", once: "one payment, yours to keep", url: "" };
/* "We do it for you": price and how to reach us. Both empty = the card
   says it is not set up yet. */
const DFY = { price: "", contact: "" };

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const KEY = "fh-maker-v3";
let IDX, VOICES, GROUNDS, KITS, IND = {};
let S = null; // the visitor's website
let designSeed = 1;

/* ---------- saving in the browser ---------- */
function save() {
  if (!S) return;
  try { localStorage.setItem(KEY, JSON.stringify(S)); }
  catch (e) {
    // Photos can be too big for the browser's storage: keep the words.
    try { localStorage.setItem(KEY, JSON.stringify({ ...S, photos: { gallery: [] } })); } catch (e2) { /* storage off */ }
  }
}
function load() { try { return JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) { return null; } }

function toast(msg) {
  const el = $("#toast");
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(toast.t);
  toast.t = setTimeout(() => el.classList.remove("show"), 2600);
}

/* ---------- kits for a business ---------- */
const kitsFor = (biz) => {
  const list = KITS.filter((k) => k.ind.includes(biz));
  // Light looks first: a business never opens on a black page. Dark ones stay in the list, further along.
  const isDark = (k) => { const n = parseInt(String(k.G.tokens.bgHex).replace("#", "").slice(0, 6), 16); return ((n >> 16 & 255) * 0.299 + (n >> 8 & 255) * 0.587 + (n & 255) * 0.114) < 110; };
  const out = list.length ? list : KITS;
  return [...out.filter((k) => !isDark(k)), ...out.filter(isDark)];
};
const kitOf = (s) => { const list = kitsFor(s.biz); return list[((s.kit % list.length) + list.length) % list.length]; };
// The first question on the short contact form, per kind of business.
const ASK = { realestate: "Address of the property you want valued", trades: "What needs fixing or building?", wedding: "Your date and number of guests", travel: "Where and when do you want to go?", finance: "What do you need help with?", education: "Which class, and what year is the student in?", agency: "Tell us about the project", portfolio: "Tell me about the project" };
// The slim notice bar at the very top: real sites use it for the one thing that is new this week.
const NOTE = { restaurant: "Open New Year's Day from 11 am", bakery: "Order holiday cakes by Thursday", grocery: "Free delivery this week on orders over $50", barber: "Walk-ins welcome before 11 am", beauty: "Gift cards for any treatment, ready in a minute", fitness: "First class free this month", medical: "New patients welcome. Same-day appointments most days", finance: "Tax returns due soon. Book a free first call", realestate: "Thinking of selling? Free appraisal this month", trades: "Emergency call-outs, day and night", automotive: "Book your service online in two minutes", tech: "New: the team plan is here", education: "Enrolments open for next term", kids: "Tours every Tuesday and Thursday morning", wedding: "Now booking dates for next season", fashion: "New season is in. Free shipping this week", art: "New show opens Friday night", nightlife: "This Saturday: doors at 8", travel: "Early booking offer for next season", community: "Volunteers needed this Saturday", agency: "Now booking projects for next quarter", publishing: "The new issue is out", gaming: "New update out now", portfolio: "Open for new work from next month" };
// The enquiry bar on the first screen: its boxes, per kind of business.
const ASKBAR = { realestate: "Suburb or postcode | Buy, rent or sell?", travel: "Where to? | When? | How many people?", wedding: "Your date | Number of guests", kids: "Your child's age | Your suburb", tech: "Your work email", publishing: "Your email" };
// Questions real customers of each kind ask (from studying real sites). The owner types their own answers.
const FAQ = {
  barber: "Do I need to book or can I walk in? | Both. Booking saves you the wait, walk-ins are welcome when a chair is free.\nWhere can I park? | There is street parking out the front and a car park around the corner.\nCan I book a haircut and beard together? | Yes, pick both when you book and we keep the time for you.\nDo you cut kids' hair? | Yes, all ages.",
  beauty: "What should I do before my first visit? | Come ten minutes early so we can ask about your skin and what you want.\nCan I buy a gift card? | Yes, for any amount or any treatment.\nWhat if I need to cancel? | Tell us a day ahead and we move your booking at no cost.",
  fitness: "I am new. Where do I start? | Book a free first class. A coach shows you around and sets you up.\nDo I have to sign a contract? | No. Pay by the week and stop when you like.\nWhat should I bring? | Water, a towel and shoes you can move in.",
  finance: "How much does it cost? | We give you a fixed price before we start.\nWhat do I need to bring? | Last year's return, your income statements and receipts. We send a checklist.\nCan we do it all online? | Yes, by phone or video, with documents sent securely.",
  realestate: "What is my home worth? | Ask for a free appraisal and an agent visits within the week.\nHow long does a sale take? | Most homes here sell in four to six weeks.\nWhat does it cost to sell? | We explain our fee and the marketing cost in writing before you sign.",
  trades: "How much will it cost? | You get a fixed quote in writing before any work starts.\nDo you come out after hours? | Yes, for emergencies, any day.\nIs the work guaranteed? | Yes, our work carries a written warranty.\nWhich areas do you cover? | Your suburb and those around it. Call and ask.",
  automotive: "How long will you have my car? | Most services are done the same day.\nWill a service here keep my warranty? | Yes, we follow the maker's logbook.\nDo you give a quote first? | Always, and we call before doing anything extra.",
  tech: "Is there a free trial? | Yes, try everything free. No card needed.\nCan I cancel any time? | Yes, in two clicks.\nIs my data safe? | Your data is yours. You can export or delete it whenever you like.",
  education: "How do I know which class fits? | Book a free trial lesson and we suggest the right level.\nHow big are the classes? | Small groups, so every student gets help.\nWhat if we miss a lesson? | You can make it up in another class that week.",
  kids: "Can we visit first? | Yes, book a tour and bring your child along.\nWhat ages do you take? | Tell us your child's age and we will show you their room.\nWhat do we need to bring? | A hat, a water bottle and a change of clothes.",
  wedding: "Is our date free? | Send us your date and we answer within a day.\nHow many guests fit? | Tell us your number and we suggest a layout.\nCan we visit? | Yes, viewings are by appointment.",
  travel: "What is included? | Each trip page lists what is covered and what is not.\nCan we change our dates? | Yes, up to two weeks before, when there is room.\nHow do we get there? | We send directions and transfer options when you book.",
  community: "How can I help? | Give an hour, give a little, or tell a friend. Every bit counts.\nWho can come? | Everyone is welcome. There is nothing to pay.\nWhere does the money go? | Straight into the work you see here.",
  bakery: "Can I order ahead? | Yes, order by 3 pm for the next morning.\nDo you make cakes to order? | Yes, give us three days.\nWhat about allergies? | Everything is made in one kitchen with wheat, egg, milk and nuts. Ask us about any item.",
  grocery: "Do you deliver? | Yes, to nearby suburbs. Order by noon for the same day.\nCan I order by phone? | Yes, call and we pack it for pick-up.",
};
const sampleWords = (biz) => {
  const b = BIZ[biz] || BIZ.portfolio;
  return {
    name: b.name, kicker: "", tagline: b.tagline, intro: b.intro, cta: b.cta,
    servicesTitle: b.servicesTitle, services: b.s.map((x) => [...x]),
    aboutTitle: b.aboutTitle, about: b.about, facts: b.facts.map((x) => [...x]),
    galleryTitle: "Gallery", contactTitle: "Get in touch",
    formAsk: ASK[biz] || "What do you need?", notice: NOTE[biz] || "", faqTitle: "Good to know", faq: FAQ[biz] || "", askBar: ASKBAR[biz] || "Your name | What do you need?",
    priceRange: b.range || "", extraKind: b.x?.[0] || "", extraTitle: b.x?.[1] || "", extra: b.x?.[2] || "",
    phone: "0400 000 000", email: "hello@example.com", address: "1 Example Street, Your Suburb", hours: b.hours,
    instagram: "", facebook: "", tiktok: "",
  };
};
// The 3D scene for a kind of business: its picture files and where the blank sign sits.
const SCENE = {};
const sceneOf = (biz, base, wbase) => { const tag = sceneFor(biz); return SCENE[tag] ? { meta: SCENE[tag], base: base || `/assets/3d/${tag}`, world: SCENE["w-" + tag] ? { meta: SCENE["w-" + tag], base: wbase || `/assets/3d/w-${tag}` } : null } : null; };
const html = (s, preview, photos, sceneBase, worldBase, assets) => {
  const k = kitOf(s);
  return buildSite({ v: k.V, g: k.G, idx: IDX, layout: s.layout, c: s.c, img: photos || s.photos, preview, scene: sceneOf(s.biz, sceneBase, worldBase), ...(assets ? { assets } : {}) });
};

/* ---------- steps ---------- */
let step = 1;
function go(n) {
  n = Number(n);
  if (n > 1 && !S?.biz) n = 1;
  if (n > 2 && !S?.layout) n = 2;
  step = n;
  $$(".step").forEach((el) => { el.hidden = !el.dataset.step.includes(String(n)); });
  $$(".panel").forEach((el) => { el.hidden = el.dataset.panel !== String(n); });
  $$("#steps button").forEach((b) => {
    const k = Number(b.dataset.go);
    b.toggleAttribute("aria-current", k === n);
    if (k === n) b.setAttribute("aria-current", "step");
    b.classList.toggle("done", k < n);
    b.disabled = (k > 1 && !S?.biz) || (k > 2 && !S?.layout);
  });
  if (n === 2) renderDesigns(false);
  if (n >= 3) { renderEditor(); refresh(true); }
  if (n === 5) renderBuy();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

/* ---------- step 1 ---------- */
function renderBiz() {
  $("#biz-grid").innerHTML = Object.keys(BIZ).map((id) => `<button type="button" class="biz" data-biz="${id}" aria-pressed="${S?.biz === id}"><span class="ic" aria-hidden="true">${BIZ[id].icon}</span>${esc(IND[id] || id)}</button>`).join("");
}
function pickBiz(id, opts = {}) {
  const keep = S && S.biz === id && !opts.kit && !opts.name;
  if (!keep) S = { biz: id, layout: null, kit: 0, c: sampleWords(id), photos: { gallery: [] }, edited: false };
  if (opts.name) S.c.name = opts.name;
  if (opts.kit) { const i = kitsFor(id).findIndex((k) => k.id === opts.kit); if (i >= 0) { S.lockKit = i; S.kit = i; } }
  // Straight to a finished site: one click and it is on screen. Other designs are one press away.
  if (!S.layout) { S.layout = designFor(S.biz); first = true; }
  save();
  renderBiz();
  go(3);
  if (first) { first = false; toast("Here is your website. Change the words on the left, or press Design for another layout."); }
}
let first = false;

/* ---------- step 2 ---------- */
function designList(more) {
  const lock = Number.isInteger(S.lockKit) ? S.lockKit : null;
  if (!more) { designSeed = 1; return [designFor(S.biz), ...PRESETS].map((p, i) => ({ layout: p, kit: lock ?? i })); }
  const out = [];
  for (let i = 0; i < 12; i++) { const seed = designSeed++ * 7919 + i; out.push({ layout: randomLayout(seed), kit: lock ?? 12 + seed }); }
  return out;
}
function renderDesigns(more) {
  const grid = $("#design-grid");
  if (!more) grid.innerHTML = "";
  const list = designList(more);
  const ks = kitsFor(S.biz);
  for (const d of list) {
    const k = ks[d.kit % ks.length];
    const el = document.createElement("button");
    el.type = "button";
    el.className = "design";
    el.dataset.layout = JSON.stringify(d.layout);
    el.dataset.kit = d.kit % ks.length;
    el.innerHTML = `<div class="thumb"><iframe tabindex="-1" aria-hidden="true" loading="lazy"></iframe></div><div class="lab"><b>${esc(d.layout.name)}</b><span>${esc(k.V.name)} on ${esc(k.G.name)}</span></div>`;
    grid.appendChild(el);
    const fr = $("iframe", el);
    // Show the visitor's own words if they already typed some.
    fr.srcdoc = buildSite({ v: k.V, g: k.G, idx: IDX, layout: d.layout, c: S.c, img: S.photos, preview: false, scene: sceneOf(S.biz) });
    fit(el);
  }
  $("#count-line").textContent = `There are ${countLayouts().toLocaleString("en-US")} layouts, and each one works with ${kitsFor(S.biz).length} color and font kits picked for ${IND[S.biz] || "your business"}. Keep pressing "Show me 12 more".`;
}
const ro = new ResizeObserver((entries) => entries.forEach((e) => scaleThumb(e.target)));
function scaleThumb(thumb) { const fr = $("iframe", thumb); if (fr) fr.style.transform = `scale(${thumb.clientWidth / 1280})`; }
function fit(el) { const t = $(".thumb", el); ro.observe(t); scaleThumb(t); }

function pickDesign(btn) {
  S.layout = JSON.parse(btn.dataset.layout);
  S.kit = Number(btn.dataset.kit);
  save();
  go(3);
}

/* ---------- step 3: words ---------- */
const FIELDS = [
  ["name", "Business name", "As you want it at the top of the page."],
  ["tagline", "Big headline", "One short line. What should people feel or know first?"],
  ["intro", "A sentence under it", "What you do, for who, and where.", "area"],
  ["cta", "Main button", "What should visitors do? For example: Book now, Call us, Get a quote."],
  ["askBar", "Boxes in the enquiry bar", "Shown on designs with an enquiry bar on the first screen. Up to three, with | between them. The answers arrive in your email."],
  ["priceRange", "Price range", "For food shops. One general range, like $10 to $20. Prices on single dishes are optional: leave them empty and none show. Empty this to hide it."],
  ["notice", "Notice at the very top", "A short line for news: holiday hours, an offer, a deadline. Empty it to hide the bar."],
];
const CONTACT = [
  ["phone", "Phone", "The main button and Call button dial this."],
  ["email", "Email", ""],
  ["address", "Address", "A Directions button opens this in Maps."],
  ["hours", "Opening hours", "One line each, like: Mon to Fri: 9 am to 5 pm", "area"],
  ["instagram", "Instagram link", "Optional"],
  ["facebook", "Facebook link", "Optional"],
  ["tiktok", "TikTok link", "Optional"],
];
// The part that fits the kind of business, typed one line each with | between the pieces.
const XHELP = {
  menu: ["Full menu", "A line on its own is a heading. Under it, one dish per line: Name | short line | price."],
  timetable: ["Timetable", "One line each: Day | time | what | a note."],
  steps: ["How it works", "One step per line: Title | a sentence."],
  listings: ["Listings", "One per line: Name | details | price | a short label."],
  faq: ["Questions people ask", "One per line: Question | answer."],
  events: ["Dates and events", "One per line: When | what | a sentence."],
  plans: ["Packages and prices", "One per line: Name | price | what is included; split; like; this."],
};
const field = ([k, label, small, kind]) => `<label class="field"><span>${esc(label)}</span>${small ? `<small>${esc(small)}</small>` : ""}${kind === "area" ? `<textarea data-k="${k}" rows="3">${esc(S.c[k] || "")}</textarea>` : `<input data-k="${k}" value="${esc(S.c[k] || "")}" autocomplete="off">`}</label>`;
/* ---------- the name, lettered ---------- */
const curLetter = () => (S.layout && (S.layout.letter || (S.layout.own && OWN_LETTER[S.layout.own]))) || "plain";
function kitFont() {            // the look's own fonts, so the plain lettering and the logo match the preview
  const k = kitOf(S), url = voiceImportURL(k.V, IDX);
  if (url && ![...document.querySelectorAll("link[data-kitfont]")].some((l) => l.dataset.kitfont === url)) { const l = document.createElement("link"); l.rel = "stylesheet"; l.href = url; l.dataset.kitfont = url; document.head.append(l); }
  return { stack: cssStack(IDX.get(k.V.d), k.V.d), weight: k.V.dw || 700, t: k.G.tokens };
}
function letterSetup() {
  if (document.getElementById("lt-css")) return;
  const l = document.createElement("link"); l.rel = "stylesheet"; l.href = letterFontURL(LETTERINGS); document.head.append(l);
  const st = document.createElement("style"); st.id = "lt-css"; st.textContent = LETTERINGS.map((x) => letterCSS(x, `.lt[data-letter="${x.id}"] .wm`)).join("\n"); document.head.append(st);
}
function lettersHTML() {
  letterSetup();
  const f = kitFont(), cur = curLetter(), nm = S.c.name || "Your business";
  const ini = (nm.match(/[\p{L}\p{N}]+/gu) || ["?"]).slice(0, 2).map((w) => w[0].toUpperCase()).join("");
  return `<div class="group letters"><h3>How your name is written</h3><p>Pick a lettering for your name. It goes on the top of your site and on the 3D sign. Some also change the big headline.</p>
    <div class="lt-grid" id="letters" style="--accent:${f.t.accent};--accent-ink:${f.t.accentInk};--ink:${f.t.ink};--bg:${f.t.bgHex};--f-display:${esc(f.stack)};--w-display:${f.weight}">
      ${LETTERINGS.map((x) => `<button type="button" class="lt" data-letter="${x.id}" aria-pressed="${x.id === cur}" title="${esc(x.label)}"><span class="box"><span class="wm" data-i="${esc(ini)}">${esc(nm)}</span></span><small>${esc(x.label)}</small></button>`).join("")}
    </div>
    <div class="lt-save"><button type="button" class="btn-2" id="logo-png">Save my name as a logo (PNG)</button><button type="button" class="btn-2" id="logo-png-bg">Logo on my color</button></div>
  </div>`;
}
async function saveLogo(withBg) {
  const f = kitFont(), t = f.t, s = letteringOf(curLetter());
  const fam = f.stack.split(",")[0].replace(/["']/g, "").trim();
  const cv = await drawLogo(s, S.c.name || "Your business", { ink: t.ink, accent: t.accent, accentInk: t.accentInk, bg: t.bgHex, family: fam, weight: f.weight }, { fill: withBg ? t.bgHex : null });
  cv.toBlob((b) => { const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = `${slugName(S.c.name)}-logo${withBg ? "-color" : ""}.png`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }, "image/png");
}
function renderWords() {
  const c = S.c;
  $("#form-words").innerHTML = `
    ${FIELDS.slice(0, 1).map(field).join("")}
    ${lettersHTML()}
    ${FIELDS.slice(1).filter((f) => f[0] !== "priceRange" || S.biz === "restaurant").map(field).join("")}
    <div class="group"><h3>${esc("Services, menu or prices")}</h3><p>Name, a short line, and a price if you want one. Leave a row empty to hide it.</p>
      <label class="field"><span>Heading</span><input data-k="servicesTitle" value="${esc(c.servicesTitle)}"></label>
      <div id="svc">${c.services.map((s, i) => `<div class="svc-row" data-i="${i}"><input data-s="0" value="${esc(s[0])}" placeholder="Name" aria-label="Service name"><input data-s="1" value="${esc(s[1])}" placeholder="Short line" aria-label="Short description"><input data-s="2" value="${esc(s[2] || "")}" placeholder="Price" aria-label="Price"><button type="button" class="x" data-rm="${i}" aria-label="Remove">×</button></div>`).join("")}</div>
      <button type="button" class="add" id="add-svc">+ Add another</button>
    </div>
    ${c.extraKind ? `<div class="group"><h3>${esc(XHELP[c.extraKind][0])}</h3><p>${esc(XHELP[c.extraKind][1])} Empty it to hide this part.</p>
      <label class="field"><span>Heading</span><input data-k="extraTitle" value="${esc(c.extraTitle)}"></label>
      <label class="field"><span>Lines</span><textarea data-k="extra" rows="8" spellcheck="false">${esc(c.extra)}</textarea></label>
    </div>` : ""}
    <div class="group"><h3>Questions people ask</h3><p>One per line: the question, then |, then your answer. Empty it to hide this part.</p>
      <label class="field"><span>Heading</span><input data-k="faqTitle" value="${esc(c.faqTitle || "")}"></label>
      <label class="field"><span>Questions and answers</span><textarea data-k="faq" rows="5" spellcheck="false">${esc(c.faq || "")}</textarea></label>
    </div>
    <div class="group"><h3>About you</h3><p>A few honest sentences. People like knowing who they are dealing with.</p>
      <label class="field"><span>Heading</span><input data-k="aboutTitle" value="${esc(c.aboutTitle)}"></label>
      <label class="field"><span>Your story</span><textarea data-k="about" rows="4">${esc(c.about)}</textarea></label>
      <label class="field"><span>Three quick facts</span><small>A number and a few words. Leave empty to hide.</small></label>
      ${[0, 1, 2].map((i) => `<div class="facts-row" data-f="${i}"><input data-fi="0" value="${esc(c.facts[i]?.[0] || "")}" placeholder="12" aria-label="Fact number ${i + 1}"><input data-fi="1" value="${esc(c.facts[i]?.[1] || "")}" placeholder="years open" aria-label="Fact words ${i + 1}"></div>`).join("")}
    </div>
    <div class="group"><h3>How to reach you</h3><p>Only what you fill in shows on the website.</p>${CONTACT.map(field).join("")}</div>`;
}
function onWords(e) {
  const t = e.target;
  if (t.dataset.k) S.c[t.dataset.k] = t.value;
  if (t.dataset.k === "name") document.querySelectorAll("#letters .wm").forEach((w) => { w.textContent = t.value || "Your business"; });
  const row = t.closest(".svc-row");
  if (row && t.dataset.s != null) S.c.services[row.dataset.i][t.dataset.s] = t.value;
  const fr = t.closest(".facts-row");
  if (fr && t.dataset.fi != null) { const i = fr.dataset.f; S.c.facts[i] = S.c.facts[i] || ["", ""]; S.c.facts[i][t.dataset.fi] = t.value; }
  S.edited = true;
  save();
  refresh();
}

/* ---------- step 4: photos ---------- */
async function shrink(file, max = 1800) {
  const bmp = await createImageBitmap(file, { imageOrientation: "from-image" }).catch(() => null);
  if (!bmp) throw new Error("That file is not a photo we can read. Try a JPG or PNG.");
  const s = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const cv = document.createElement("canvas");
  cv.width = Math.round(bmp.width * s);
  cv.height = Math.round(bmp.height * s);
  cv.getContext("2d").drawImage(bmp, 0, 0, cv.width, cv.height);
  return cv.toDataURL("image/jpeg", 0.84);
}
function renderPhotos() {
  const p = S.photos;
  const one = (k, title, sub) => `<label class="drop" data-drop="${k}"><span class="pre" style="${p[k]?.src ? `background-image:url('${p[k].src}')` : ""}">${p[k]?.src ? "" : "📷"}</span><span><b>${title}</b><span>${sub}</span></span>${p[k]?.src ? `<button type="button" class="rm" data-rm-photo="${k}">Remove</button>` : ""}<input type="file" accept="image/*" hidden data-file="${k}"></label>`;
  $("#form-photos").innerHTML = `
    ${one("hero", "Main photo", "The big one at the top. Your place, your work or you.")}
    ${one("about", "About photo", "You, your team or your shop.")}
    <label class="drop" data-drop="gallery"><span class="pre">🖼️</span><span><b>More photos</b><span>Up to 12, for the gallery. Pick several at once.</span></span><input type="file" accept="image/*" multiple hidden data-file="gallery"></label>
    <div class="thumbs">${(p.gallery || []).map((g, i) => `<div style="background-image:url('${g.src}')"><button type="button" data-rm-gal="${i}" aria-label="Remove photo ${i + 1}">×</button></div>`).join("")}</div>`;
}
async function addPhotos(k, files) {
  try {
    if (k === "gallery") {
      const room = 12 - (S.photos.gallery || []).length;
      for (const f of [...files].slice(0, room)) S.photos.gallery.push({ src: await shrink(f, 1400) });
      if (files.length > room) toast("The gallery holds 12 photos.");
    } else if (files[0]) S.photos[k] = { src: await shrink(files[0]) };
  } catch (err) { toast(err.message); }
  save();
  renderPhotos();
  refresh();
}

/* ---------- preview ---------- */
let pvTimer;
function refresh(now) {
  clearTimeout(pvTimer);
  pvTimer = setTimeout(() => {
    const fr = $("#pv");
    let y = 0;
    try { y = fr.contentWindow?.scrollY || 0; } catch (e) { /* not ready */ }
    fr.onload = () => { try { fr.contentWindow.scrollTo(0, y); } catch (e) { /* fine */ } };
    fr.srcdoc = html(S, true);
    const k = kitOf(S);
    $("#kit-name").textContent = `${k.V.name} on ${k.G.name}`;
  }, now ? 0 : 280);
}
function renderParts() {
  $("#parts-list").innerHTML = Object.entries(PARTS).map(([part, list]) => `<label>${esc(PART_LABEL[part])}<select data-part="${part}">${list.map(([id, label]) => `<option value="${id}"${S.layout[part] === id ? " selected" : ""}>${esc(label)}</option>`).join("")}</select></label>`).join("") + `<button type="button" class="btn-2 shuffle" id="shuffle">Surprise me</button>`;
}
function renderEditor() { renderWords(); renderPhotos(); renderParts(); renderGolive(); }

/* ---------- step 5 ---------- */
function renderBuy() {
  const free = !PAY.url;
  $("#buy").innerHTML = `
    <div class="price">${PAY.price}</div><p>${PAY.once}. No subscription, no monthly fee.</p>
    <ul><li>Your finished website, ready to put online</li><li>Works on phones, tablets and computers</li><li>Easy steps to make it live for free on Cloudflare</li><li>Change it any time with your save file</li></ul>
    <button type="button" class="btn-1 btn-big" id="download">${free ? "Download my website" : `Pay ${PAY.price} and download`}</button>
    ${free ? `<p class="note">Preview: payment is not switched on yet, so downloading is free while we test.</p>` : ""}`;
}
const GOLIVE = [
  ["Open the download", "Double-click the .zip file. Inside you will find a folder called <b>website</b>, a guide, and your save file."],
  ["Make a free Cloudflare account", `Go to <a href="https://dash.cloudflare.com/sign-up" target="_blank" rel="noopener">dash.cloudflare.com/sign-up</a>. It is free, and you do not need a card.`],
  ["Upload your website", "In Cloudflare, open <b>Workers &amp; Pages</b>, then <b>Create application</b>. Choose <b>Drag and drop your files</b> and press <b>Get started</b>. Type a project name, for example your business name. Drag the <b>website</b> folder into the box and press <b>Deploy site</b>."],
  ["It is live", "Your website is now online at <b>your-project-name.pages.dev</b>. Open it on your phone and send the link to a friend."],
  ["Use your own name <span class=\"opt\">optional</span>", "Want <b>yourbusiness.com</b>? In Cloudflare, open <b>Domain Registration</b> and <b>Register Domains</b>, and buy the name you want (a .com is usually around US$10 a year). Then open your project, go to <b>Custom domains</b>, and add it."],
  ["Change it later", "Come back to FontHabibi, press <b>Make a website</b> and open your save file. Change anything, download again, then in your Cloudflare project press <b>Create new deployment</b> and drag the new <b>website</b> folder in."],
];
const OTHER = [
  ["Netlify Drop (also free)", `Open <a href="https://app.netlify.com/drop" target="_blank" rel="noopener">app.netlify.com/drop</a> and drag the <b>website</b> folder onto the page. Make a free account when it asks, so your site stays online.`],
  ["GitHub Pages (free, a few more steps)", `Make a free GitHub account, create a new repository, press <b>uploading an existing file</b> and drag in everything inside the <b>website</b> folder. Then open <b>Settings</b>, <b>Pages</b>, pick the <b>main</b> branch and save.`],
  ["You already pay for web hosting", `Log in to your hosting (cPanel, Hostinger, GoDaddy and so on), open <b>File Manager</b>, go into <b>public_html</b> and upload everything inside the <b>website</b> folder.`],
];
function renderGolive() {
  $("#golive").innerHTML = GOLIVE.map(([t, d]) => `<li><b>${t}</b>${d}</li>`).join("");
  $("#golive").insertAdjacentHTML("afterend", document.querySelector(".other") ? "" : `
    <details class="other"><summary>Other ways to put it online</summary><dl>${OTHER.map(([t, d]) => `<dt>${t}</dt><dd>${d}</dd>`).join("")}</dl></details>
    <div class="dfy"><b class="t">Rather we do it for you?</b><p>We put your website online, connect your own web address and send you the link. You just send us your save file.</p>
    ${DFY.contact ? `<a class="btn-1" href="${esc(DFY.contact)}" target="_blank" rel="noopener">Ask us to do it${DFY.price ? ` · ${esc(DFY.price)}` : ""}</a>` : `<p class="note">Preview: the price and contact for this are not set yet.</p>`}</div>`);
}

const slugName = (s) => (String(s || "my-website").toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "my-website").slice(0, 40);
function dataURLBytes(d) {
  const b = atob(d.split(",")[1]);
  const out = new Uint8Array(b.length);
  for (let i = 0; i < b.length; i++) out[i] = b.charCodeAt(i);
  return out;
}
function guideHTML(name, folder) {
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Put ${esc(name)} online</title>
<style>body{font:18px/1.6 system-ui,-apple-system,'Segoe UI',sans-serif;color:#231710;background:#FFF9EC;margin:0}main{max-width:760px;margin:0 auto;padding:44px 22px 80px}h1{font-size:36px;line-height:1.15;margin:0 0 10px}p.l{color:#5E5249}ol{list-style:none;counter-reset:g;padding:0;display:grid;gap:12px;margin-top:26px}li{counter-increment:g;position:relative;background:#fff;border:1px solid #E9E1D6;border-radius:16px;padding:16px 18px 16px 64px}li::before{content:counter(g);position:absolute;left:16px;top:16px;width:34px;height:34px;border-radius:50%;background:#FFC72C;display:grid;place-items:center;font-weight:800}li b:first-child{display:block;font-size:19px}a{color:#1D4ED8}.opt{font-size:12px;text-transform:uppercase;letter-spacing:.06em;color:#786C62;margin-left:6px}.box{background:#E3F7EA;border:1px solid #BCE6CC;border-radius:14px;padding:14px 16px;margin-top:22px}</style></head>
<body><main><h1>Put ${esc(name)} online</h1><p class="l">About 10 minutes. Free. No coding.</p>
<div class="box">The folder to upload is called <b>website</b>. Open it to see your site: double-click <b>index.html</b> inside it.</div>
<ol>${GOLIVE.map(([t, d]) => `<li><b>${t}</b>${d}</li>`).join("")}</ol>
<p class="l" style="margin-top:28px">Keep <b>${esc(folder)}.fonthabibi.json</b>. It is your save file: open it on FontHabibi to change your website later.</p>
<p class="l">Made with <a href="https://fonthabibi.pages.dev/make/">FontHabibi</a>.</p></main></body></html>`;
}
async function exportZip() {
  const folder = slugName(S.c.name);
  const files = [];
  const photos = { gallery: [] };
  const put = (path, d) => files.push({ name: `${folder}/website/${path}`, data: dataURLBytes(d) });
  if (S.photos.hero?.src) { put("images/main.jpg", S.photos.hero.src); photos.hero = { src: "images/main.jpg" }; }
  if (S.photos.about?.src) { put("images/about.jpg", S.photos.about.src); photos.about = { src: "images/about.jpg" }; }
  (S.photos.gallery || []).forEach((g, i) => { const p = `images/photo-${i + 1}.jpg`; put(p, g.src); photos.gallery.push({ src: p, alt: `${S.c.name} photo ${i + 1}` }); });
  // The 3D scene travels with the site as seven small pictures.
  let sceneBase = null, worldBase = null;
  if (S.layout.hero === "scene" && (S.layout.scene === "world" || S.layout.own) && sceneOf(S.biz)?.world) {
    const tag = sceneFor(S.biz), fs = worldFiles(tag);
    const got = await Promise.all(fs.map((f) => fetch(`/assets/3d/${f}`).then((r) => { if (!r.ok) throw new Error(f); return r.arrayBuffer(); })));
    fs.forEach((f, i) => files.push({ name: `${folder}/website/images/${f.replace("w-" + tag, "street")}`, data: new Uint8Array(got[i]) }));
    worldBase = "images/street";
  } else if (S.layout.hero === "scene" && sceneOf(S.biz)) {
    const tag = sceneFor(S.biz);
    const got = await Promise.all(sceneFiles(tag).map((f) => fetch(`/assets/3d/${f}`).then((r) => { if (!r.ok) throw new Error(f); return r.arrayBuffer(); })));
    sceneFiles(tag).forEach((f, i) => files.push({ name: `${folder}/website/images/${f.replace(tag, "scene")}`, data: new Uint8Array(got[i]) }));
    sceneBase = "images/scene";
  }
  // A design with its own 3D pictures (the fashion wardrobe) takes them along too.
  let assets = null; const own = S.layout.own ? ownFiles(S.biz) : [];
  if (own.length) {
    const got = await Promise.all(own.map((f) => fetch(`/assets/3d/${f}`).then((r) => { if (!r.ok) throw new Error(f); return r.arrayBuffer(); })));
    own.forEach((f, i) => files.push({ name: `${folder}/website/images/3d/${f}`, data: new Uint8Array(got[i]) }));
    assets = "images/3d/";
  }
  files.unshift({ name: `${folder}/website/index.html`, data: html(S, false, photos, sceneBase, worldBase, assets) });
  files.push({ name: `${folder}/PUT IT ONLINE (start here).html`, data: guideHTML(S.c.name, folder) });
  files.push({ name: `${folder}/${folder}.fonthabibi.json`, data: JSON.stringify({ fonthabibi: 1, ...S }) });
  const bytes = zip(files);
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([bytes], { type: "application/zip" }));
  a.download = `${folder}.zip`;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
}
function saveFile() {
  const folder = slugName(S.c.name);
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([JSON.stringify({ fonthabibi: 1, ...S })], { type: "application/json" }));
  a.download = `${folder}.fonthabibi.json`;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
}
async function openFile(file) {
  try {
    const d = JSON.parse(await file.text());
    if (!d.fonthabibi || !d.biz || !d.c) throw new Error();
    delete d.fonthabibi;
    S = { photos: { gallery: [] }, kit: 0, ...d };
    S.photos.gallery = S.photos.gallery || [];
    save();
    renderBiz();
    go(S.layout ? 3 : 2);
    toast("Your website is open. Carry on where you left off.");
  } catch (e) { toast("That does not look like a FontHabibi save file."); }
}

/* ---------- events ---------- */
function wire() {
  document.addEventListener("click", (e) => {
    const g = e.target.closest("[data-go]");
    if (g && !g.disabled) { go(g.dataset.go); return; }
    const b = e.target.closest("[data-biz]");
    if (b) { pickBiz(b.dataset.biz); return; }
    const d = e.target.closest(".design");
    if (d) { pickDesign(d); return; }
    if (e.target.id === "more-designs") { renderDesigns(true); return; }
    if (e.target.id === "add-svc") { S.c.services.push(["", "", ""]); renderWords(); save(); refresh(); return; }
    const rm = e.target.closest("[data-rm]");
    if (rm) { S.c.services.splice(Number(rm.dataset.rm), 1); renderWords(); save(); refresh(); return; }
    const rp = e.target.closest("[data-rm-photo]");
    if (rp) { e.preventDefault(); delete S.photos[rp.dataset.rmPhoto]; save(); renderPhotos(); refresh(); return; }
    const rg = e.target.closest("[data-rm-gal]");
    if (rg) { S.photos.gallery.splice(Number(rg.dataset.rmGal), 1); save(); renderPhotos(); refresh(); return; }
    const sz = e.target.closest("[data-size]");
    if (sz) { $$("[data-size]").forEach((x) => x.setAttribute("aria-pressed", x === sz)); $("#pv-frame").classList.toggle("phone", sz.dataset.size === "phone"); return; }
    if (e.target.id === "kit-prev" || e.target.id === "kit-next") { S.kit += e.target.id === "kit-next" ? 1 : -1; save(); renderWords(); refresh(true); return; }
    const lt = e.target.closest("[data-letter]");
    if (lt) { S.layout = { ...S.layout, letter: lt.dataset.letter, name: "My design" }; save(); document.querySelectorAll("#letters .lt").forEach((x) => x.setAttribute("aria-pressed", x === lt)); renderParts(); refresh(true); return; }
    if (e.target.id === "logo-png" || e.target.id === "logo-png-bg") { saveLogo(e.target.id === "logo-png-bg").then(() => flash(e.target, "Saved")).catch(() => toast("The logo could not be saved. Try again.")); return; }
    if (e.target.id === "shuffle") { S.layout = randomLayout(Date.now() % 100000); save(); renderParts(); renderWords(); refresh(true); return; }
    if (e.target.id === "download") {
      if (PAY.url) { window.open(PAY.url, "_blank", "noopener"); return; }
      exportZip().then(() => { flash(e.target, "Downloaded"); toast("Downloaded. Open the .zip and follow the steps below."); }).catch(() => toast("The download did not finish. Check your connection and press it again.")); return;
    }
    if (e.target.id === "save-file") { saveFile(); toast("Saved. Keep the file somewhere safe."); return; }
    if (e.target.id === "open-saved") { $("#open-file").click(); }
  });
  document.addEventListener("input", (e) => { if (e.target.closest("#form-words")) onWords(e); });
  document.addEventListener("change", (e) => {
    const sel = e.target.closest("[data-part]");
    if (sel) { S.layout = { ...S.layout, [sel.dataset.part]: sel.value, name: "My design" }; save(); if (sel.dataset.part === "letter") renderWords(); refresh(true); return; }
    const f = e.target.closest("[data-file]");
    if (f) { addPhotos(f.dataset.file, f.files); f.value = ""; return; }
    if (e.target.id === "open-file" && e.target.files[0]) openFile(e.target.files[0]);
  });
  // Drag and drop photos onto the boxes.
  document.addEventListener("dragover", (e) => { const z = e.target.closest("[data-drop]"); if (z) { e.preventDefault(); z.classList.add("over"); } });
  document.addEventListener("dragleave", (e) => { const z = e.target.closest("[data-drop]"); if (z) z.classList.remove("over"); });
  document.addEventListener("drop", (e) => { const z = e.target.closest("[data-drop]"); if (z) { e.preventDefault(); z.classList.remove("over"); addPhotos(z.dataset.drop, e.dataTransfer.files); } });
}

/* ---------- start ---------- */
async function start() {
  const [meta, fonts, voices, grounds, kits] = await Promise.all(["meta", "fonts", "voices", "grounds", "kits"].map(loadData));
  IND = Object.fromEntries(meta.industries.map((i) => [i.id, i.label]));
  IDX = new Map(fonts.fonts.map((f) => [f.n, f]));
  VOICES = new Map(voices.voices.map((v) => [v.id, v]));
  GROUNDS = new Map(grounds.grounds.map((g) => [g.id, g]));
  KITS = kits.kits.map((k) => ({ ...k, V: VOICES.get(k.v), G: GROUNDS.get(k.g) })).filter((k) => k.V && k.G);
  // One small file says where the blank sign sits in every scene.
  await fetch("/assets/3d/scenes.json?v=20261225t").then((r) => r.json()).then((all) => Object.assign(SCENE, all)).catch(() => {});
  S = load();
  if (S && !BIZ[S.biz]) S = null;
  // A site saved before the business parts existed gets its part now.
  if (S && S.c && S.c.askBar === undefined) Object.assign(S.c, { faq: "", faqTitle: "Good to know", askBar: ASKBAR[S.biz] || "Your name | What do you need?", notice: "" });
  if (S && S.c && S.c.extraKind === undefined) { const x = BIZ[S.biz].x || []; Object.assign(S.c, { extraKind: x[0] || "", extraTitle: x[1] || "", extra: x[2] || "" }); }
  if (S) { S.photos = S.photos || { gallery: [] }; S.photos.gallery = S.photos.gallery || []; }
  const q = new URLSearchParams(location.search);
  const want = q.get("for");
  renderBiz();
  wire();
  if (want && BIZ[want] && (!S || S.biz !== want || q.get("kit") || q.get("name"))) {
    pickBiz(want, { kit: q.get("kit") || "", name: (q.get("name") || "").slice(0, 40) });
    history.replaceState(null, "", "/make/");
  }
  else go(S?.layout ? 3 : S?.biz ? 2 : 1);
}
start().catch(() => { $("#biz-grid").innerHTML = `<p class="hint">The maker could not load. Check your connection and reload the page.</p>`; });
