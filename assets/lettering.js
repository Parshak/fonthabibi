/* Designed lettering for a business name.
   One description per lettering drives both the website (CSS) and the logo
   picture (canvas), so the two always match. Sizes are in em of the name. */

export const LETTERINGS = [
  { id: "plain", label: "The look's own font" },
  { id: "script", label: "Hand lettered, with a flourish", font: "Pacifico", deco: "swash", size: 1.05 },
  { id: "elegant", label: "Fine script, like an invitation", font: "Great Vibes", size: 1.45 },
  { id: "brush", label: "Brush marker", font: "Permanent Marker", rot: -2, deco: "hi", head: true },
  { id: "sign", label: "Sign painter, with a hard shadow", font: "Lobster", sh: [[.045, .05, 0, "accent"]], size: 1.15, head: true },
  { id: "badge", label: "Old badge, with rules and stars", font: "Abril Fatface", up: true, ls: .08, deco: "stars", size: .88 },
  { id: "western", label: "Old west poster", font: "Rye", sh: [[.03, .035, 0, "accent"]], head: true },
  { id: "deco", label: "Art deco", font: "Limelight", up: true, ls: .1, deco: "rules", size: .88, head: true },
  { id: "neon", label: "Neon sign", font: "Tilt Neon", col: "accent", sh: [[0, 0, .1, "accent"], [0, 0, .38, "accent"]], size: 1.1 },
  { id: "stamp", label: "Rubber stamp", font: "Special Elite", up: true, ls: .06, col: "accent", rot: -3, deco: "box", size: .85 },
  { id: "chalk", label: "Chalkboard", font: "Fredericka the Great", size: 1.1 },
  { id: "retro", label: "Seventies stripes", font: "Shrikhand", sh: [[.03, .03, 0, "bg"], [.06, .06, 0, "accent"], [.09, .09, 0, "bg"], [.12, .12, 0, "ink"]], size: 1.05, head: true },
  { id: "pixel", label: "Arcade pixels", font: "Press Start 2P", sh: [[.08, .08, 0, "accent"]], size: .6 },
  { id: "comic", label: "Comic pop", font: "Bangers", ls: .04, col: "accent", stroke: [.07, "ink"], sh: [[.05, .06, 0, "ink"]], size: 1.2, head: true },
  { id: "stencil", label: "Stencil on a crate", font: "Stardos Stencil", w: 700, up: true, ls: .08, deco: "box", size: .9 },
  { id: "type", label: "Typewriter", font: "Special Elite", deco: "under", size: .95, head: true },
  { id: "marker", label: "Street marker", font: "Rock Salt", rot: -3, size: .78 },
  { id: "modern", label: "Modern wide caps", font: "Unbounded", w: 800, up: true, ls: .02, size: .72, head: true },
  { id: "bubble", label: "Round and friendly", font: "Chewy", sh: [[.04, .05, 0, "accent"]], size: 1.15, head: true },
  { id: "mono", label: "Monogram and name", up: true, ls: .14, deco: "mono", size: .72 },
];
export const letteringOf = (id) => LETTERINGS.find((l) => l.id === id) || LETTERINGS[0];

/* The lettering each kind of business starts with. */
export const OWN_LETTER = {
  restaurant: "sign", bakery: "script", grocery: "bubble", barber: "badge", beauty: "elegant", fitness: "stencil",
  medical: "plain", finance: "plain", realestate: "mono", trades: "stencil", automotive: "western", tech: "modern",
  education: "chalk", kids: "bubble", wedding: "elegant", fashion: "deco", art: "brush", nightlife: "neon",
  travel: "script", community: "type", agency: "retro", publishing: "type", gaming: "pixel", portfolio: "marker",
};

export const initials = (name) => (String(name || "").match(/[\p{L}\p{N}]+/gu) || ["?"]).filter((w) => !/^(and|the|of|&)$/i.test(w)).slice(0, 2).map((w) => w[0].toUpperCase()).join("") || "?";

export function letterFontURL(list) {
  const fams = [...new Set((Array.isArray(list) ? list : [list]).filter((s) => s && s.font).map((s) => `family=${s.font.replace(/ /g, "+")}${s.w && s.w !== 400 ? `:wght@${s.w}` : ""}`))];
  return fams.length ? `https://fonts.googleapis.com/css2?${fams.join("&")}&display=swap` : "";
}

const CSSCOL = { accent: "var(--accent)", ink: "var(--ink)", bg: "var(--bg)" };
const SWASH = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 12' preserveAspectRatio='none'%3E%3Cpath d='M1 8 C 26 1 66 1 99 5 C 70 4 40 6 16 11 Z'/%3E%3C/svg%3E")`;

/* CSS for one lettering. `sel` is the element that holds the name. */
export function letterCSS(s, sel = ".wm") {
  if (!s || s.id === "plain") return "";
  let o = `${sel}{display:inline-block;line-height:1.15;white-space:nowrap;font-size:${s.size || 1}em;letter-spacing:${s.ls || 0}em;`;
  if (s.font) o += `font-family:'${s.font}',var(--f-display,serif);font-weight:${s.w || 400};`;
  if (s.up) o += "text-transform:uppercase;";
  if (s.col) o += `color:${CSSCOL[s.col]};`;
  if (s.sh) o += `text-shadow:${s.sh.map(([x, y, b, c]) => `${x}em ${y}em ${b}em ${CSSCOL[c]}`).join(",")};`;
  if (s.stroke) o += `-webkit-text-stroke:${s.stroke[0]}em ${CSSCOL[s.stroke[1]]};paint-order:stroke fill;`;
  if (s.rot) o += `transform:rotate(${s.rot}deg);`;
  if (s.deco === "hi") o += "padding:0 .18em;background:linear-gradient(transparent 52%,color-mix(in srgb,var(--accent) 50%,transparent) 52% 90%,transparent 90%);";
  if (s.deco === "stars") o += "border-block:.05em solid currentColor;padding:.1em 0 .04em;";
  if (s.deco === "rules") o += "border-block:.035em solid currentColor;padding:.12em .25em .06em;box-shadow:0 .09em 0 -.055em currentColor,0 -.09em 0 -.055em currentColor;";
  if (s.deco === "box") o += "border:.09em solid currentColor;padding:.2em .45em .08em;border-radius:.1em;";
  if (s.deco === "under") o += "border-bottom:.09em solid var(--accent);padding-bottom:.02em;";
  o += "}";
  if (s.deco === "swash") o += `${sel}::after{content:"";display:block;height:.2em;margin:-.1em 0 0 6%;width:94%;background:var(--accent);-webkit-mask:${SWASH} 0 0/100% 100% no-repeat;mask:${SWASH} 0 0/100% 100% no-repeat}`;
  if (s.deco === "stars") o += `${sel}::before,${sel}::after{content:"★";font:400 .5em/1 system-ui,sans-serif;color:var(--accent);vertical-align:.32em;margin:0 .6em;letter-spacing:0}`;
  if (s.deco === "mono") o += `${sel}::before{content:attr(data-i);display:inline-grid;place-items:center;width:2.2em;height:2.2em;border-radius:50%;background:var(--accent);color:var(--accent-ink,#fff);margin-right:.7em;letter-spacing:0;font-size:.95em;vertical-align:middle;text-shadow:none}`;
  return o;
}

/* The same lettering as a picture, for a logo file.
   t: { ink, accent, accentInk, bg, family, weight }. Returns a canvas. */
export async function drawLogo(s, name, t, { w = 1600, h = 640, fill = null } = {}) {
  const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
  const x = cv.getContext("2d");
  if (fill) { x.fillStyle = fill; x.fillRect(0, 0, w, h); }
  const COL = { accent: t.accent, ink: t.ink, bg: fill || t.bg || "#ffffff" };
  const fam = s.font || t.family || "Georgia", wt = s.font ? (s.w || 400) : (t.weight || 700);
  const text = s.up ? String(name).toUpperCase() : String(name);
  const fontOf = (px) => `${wt} ${px}px "${fam}", serif`;
  try { await document.fonts.load(fontOf(100), text); } catch (e) { /* draw with what we have */ }
  const ini = initials(name), mono = s.deco === "mono", stars = s.deco === "stars";
  let px = 250 * (s.size || 1), tw = 0, extra = 0;
  const measure = () => {
    x.font = fontOf(px); x.letterSpacing = `${(s.ls || 0) * px}px`;
    tw = x.measureText(text).width - (s.ls || 0) * px;
    extra = mono ? px * .95 * 2.2 + px * .7 : stars ? px * 3.4 * .5 : s.deco === "box" ? px * 1.1 : px * .5;
  };
  measure();
  while (px > 24 && tw + extra > w * .88) { px *= .94; measure(); }
  const m = x.measureText(text), asc = m.actualBoundingBoxAscent || px * .75, desc = m.actualBoundingBoxDescent || px * .2;
  x.save(); x.translate(w / 2, h / 2); if (s.rot) x.rotate(s.rot * Math.PI / 180);
  const left = -(tw + extra) / 2 + (mono ? extra : stars ? px * .85 : extra / 2), base = (asc - desc) / 2;
  x.textBaseline = "alphabetic"; x.lineJoin = "round"; x.lineCap = "round";
  const top = base - asc, bot = base + desc;
  if (s.deco === "hi") { x.globalAlpha = .5; x.fillStyle = t.accent; x.fillRect(left - px * .18, top + (bot - top) * .5, tw + px * .36, (bot - top) * .42); x.globalAlpha = 1; }
  for (const [dx, dy, blur, c] of [...(s.sh || [])].reverse()) {
    x.fillStyle = COL[c];
    if (blur) { x.save(); x.shadowColor = COL[c]; x.shadowBlur = blur * px; x.fillText(text, left, base); x.restore(); }
    else x.fillText(text, left + dx * px, base + dy * px);
  }
  const main = s.col ? COL[s.col] : t.ink;
  if (s.stroke) { x.strokeStyle = COL[s.stroke[1]]; x.lineWidth = s.stroke[0] * px; x.strokeText(text, left, base); }
  x.fillStyle = main; x.fillText(text, left, base);
  x.strokeStyle = main; x.fillStyle = main;
  if (s.deco === "swash") {
    const y = bot + px * .06, a = left + tw * .06, b = left + tw;
    x.fillStyle = t.accent; x.beginPath(); x.moveTo(a, y + px * .08);
    x.bezierCurveTo(a + tw * .25, y - px * .06, a + tw * .65, y - px * .06, b, y + px * .02);
    x.bezierCurveTo(a + tw * .7, y, a + tw * .4, y + px * .03, a + tw * .15, y + px * .14); x.closePath(); x.fill();
  }
  if (s.deco === "under") { x.fillStyle = t.accent; x.fillRect(left, bot + px * .04, tw, px * .09); }
  if (s.deco === "rules" || stars) {
    const a = stars ? -(tw + extra) / 2 : left - px * .25, ww = stars ? tw + extra : tw + px * .5, lw = px * (stars ? .05 : .035);
    x.fillRect(a, top - px * .16, ww, lw); x.fillRect(a, bot + px * .12, ww, lw);
    if (!stars) { x.fillRect(a, top - px * .24, ww, lw * .5); x.fillRect(a, bot + px * .2, ww, lw * .5); }
  }
  if (stars) {
    x.fillStyle = t.accent; x.font = `400 ${px * .5}px system-ui, sans-serif`; x.letterSpacing = "0px"; x.textAlign = "center";
    x.fillText("★", left - px * .45, base - px * .12); x.fillText("★", left + tw + px * .45, base - px * .12); x.textAlign = "left";
  }
  if (s.deco === "box") {
    x.lineWidth = px * .09; const p = px * .45;
    x.beginPath(); if (x.roundRect) x.roundRect(left - p, top - px * .22, tw + p * 2, bot - top + px * .4, px * .1); else x.rect(left - p, top - px * .22, tw + p * 2, bot - top + px * .4); x.stroke();
  }
  if (mono) {
    const r = px * .95 * 1.1, cx = -(tw + extra) / 2 + r, cy = (top + bot) / 2;
    x.fillStyle = t.accent; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill();
    x.fillStyle = t.accentInk || "#fff"; x.font = fontOf(px * .95); x.letterSpacing = "0px"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(ini, cx, cy + px * .04);
  }
  x.restore();
  return cv;
}
