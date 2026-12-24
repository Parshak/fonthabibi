/* ============================================================
   Print files from a kit: business card, flyer, menu or price list.
   The visitor fills in a few boxes, sees the page, and saves a
   print-ready PDF (300 dpi, exact paper size) or a picture.
   Everything is drawn in the browser on a canvas with the kit's
   own fonts; nothing is uploaded.
   ============================================================ */
import { esc, useFont, cssStack, nearestWeight } from "./fh-core.js?v=20261224a";
import { saveBytes } from "./kit-pack.js?v=20261224a";

const DPI = 300, S = DPI / 25.4;                       // pixels per millimetre
const US = /^en-(US|CA)|^es-(US|MX)/i.test(navigator.language || "");
const PAPER = {
  card: US ? [88.9, 50.8, "3.5 x 2 in"] : [85, 55, "85 x 55 mm"],
  flyer: US ? [139.7, 215.9, "5.5 x 8.5 in (half letter)"] : [148, 210, "A5"],
  menu: US ? [215.9, 279.4, "Letter"] : [210, 297, "A4"],
};
const TITLE = { card: "Business card", flyer: "Flyer", menu: "Menu or price list" };

/* ---------- the boxes to fill in ---------- */
function fields(kind, d) {
  const s = d.biz || {};
  if (kind === "card") return [
    ["name", "Name or business", d.name], ["role", "What you do", d.label || "Owner"],
    ["phone", "Phone", ""], ["email", "Email", ""], ["web", "Website or address", ""],
  ];
  if (kind === "flyer") return [
    ["label", "Small line on top", d.name], ["head", "Big headline", s.tagline || "Now open"],
    ["text", "One or two sentences", s.intro || "", "area"],
    ["points", "Three short points, one per line", (s.s || []).slice(0, 3).map((x) => x[0]).join("\n"), "area"],
    ["cta", "What should people do?", s.cta || "Come and see us"], ["contact", "Phone, address or website", ""],
  ];
  return [
    ["name", "Name on top", d.name], ["title", "Small title", s.servicesTitle || "Menu"],
    ["items", "One line each: name | short note | price", (s.s || []).map((x) => x.filter(Boolean).join(" | ")).join("\n"), "area"],
    ["foot", "Bottom line (hours, phone, address)", (s.hours || "").split("\n")[0] || ""],
  ];
}

/* ---------- drawing ---------- */
function pen(ctx, k, idx) {
  const v = k.V, D = idx.get(v.d), B = idx.get(v.b), U = idx.get(v.u), dw = nearestWeight(D, v.dw || 700);
  const fam = { d: cssStack(D, v.d), b: cssStack(B, v.b), u: cssStack(U, v.u) }, wt = { d: dw, b: 400, bb: nearestWeight(B, 600), u: nearestWeight(U, 700) };
  const P = {
    font(f, mm, bold) { ctx.font = `${f === "d" ? wt.d : f === "u" ? wt.u : bold ? wt.bb : wt.b} ${mm * S}px ${fam[f[0]]}`; },
    wrap(text, maxMm) {
      const out = [];
      for (const para of String(text).split("\n")) {
        let line = "";
        for (const w of para.split(/\s+/)) {
          const t = line ? line + " " + w : w;
          if (ctx.measureText(t).width > maxMm * S && line) { out.push(line); line = w; } else line = t;
        }
        out.push(line);
      }
      return out;
    },
    /* Text in a box: shrinks until it fits in maxLines. Returns the y after it. */
    block(text, f, mm, x, y, w, { color, align = "left", lead = 1.18, maxLines = 99, bold, track = 0, upper } = {}) {
      text = upper ? String(text).toUpperCase() : String(text);
      if (!text.trim()) return y;
      let size = mm, lines;
      for (;;) { P.font(f, size, bold); ctx.letterSpacing = track ? `${track * size * S}px` : "0px"; lines = P.wrap(text, w); if (lines.length <= maxLines && lines.every((l) => ctx.measureText(l).width <= w * S + 1) || size < mm * 0.4) break; size *= 0.94; }
      ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = "alphabetic";
      const ax = align === "center" ? x + w / 2 : align === "right" ? x + w : x;
      for (const l of lines) { y += size * lead; ctx.fillText(l, ax * S, y * S); }
      ctx.letterSpacing = "0px";
      return y;
    },
    rect(x, y, w, h, color, r = 0) { ctx.fillStyle = color; ctx.beginPath(); ctx.roundRect(x * S, y * S, w * S, h * S, r * S); ctx.fill(); },
    width(text) { return ctx.measureText(text).width / S; },
  };
  return P;
}

const DRAW = {
  card(ctx, W, H, t, P, f, page) {
    if (page === 1) {
      P.rect(0, 0, W, H, t.accent);
      const y = P.block(f.name, "d", 9, 8, H / 2 - 9, W - 16, { color: t.accentInk, align: "center", maxLines: 2, lead: 1.05 });
      P.block(f.role, "u", 2.5, 8, y + 1.5, W - 16, { color: t.accentInk, align: "center", track: 0.14, upper: true, maxLines: 1 });
      return;
    }
    P.rect(0, 0, W, H, t.surface);
    P.rect(8, 9, 13, 1.5, t.accent, 0.75);
    let y = P.block(f.name, "d", 7, 8, 11.5, W - 16, { color: t.ink, maxLines: 2, lead: 1.08 });
    P.block(f.role, "u", 2.5, 8, y + 1, W - 16, { color: t.accent, track: 0.14, upper: true, maxLines: 1 });
    const lines = [f.phone, f.email, f.web].filter((x) => x && x.trim());
    y = H - 7.5 - lines.length * 4.1;
    for (const l of lines) y = P.block(l, "b", 2.9, 8, y, W - 16, { color: t.ink, maxLines: 1, lead: 1.42 });
  },
  flyer(ctx, W, H, t, P, f) {
    const m = 13, band = 46;
    P.rect(0, 0, W, H, t.bgHex);
    let y = P.block(f.label, "u", 3.4, m, m, W - 2 * m, { color: t.accent, track: 0.14, upper: true, maxLines: 1 });
    P.rect(m, y + 4, 18, 1.6, t.accent, 0.8);
    y = P.block(f.head, "d", 19, m, y + 9, W - 2 * m, { color: t.ink, maxLines: 4, lead: 1.04 });
    y = P.block(f.text, "b", 4.6, m, y + 6, W - 2 * m - 8, { color: t.ink, maxLines: 5, lead: 1.45 });
    y += 7;
    for (const p of String(f.points).split("\n").filter((x) => x.trim()).slice(0, 4)) {
      ctx.fillStyle = t.accent; ctx.beginPath(); ctx.arc((m + 1.6) * S, (y + 4.6) * S, 1.6 * S, 0, 7); ctx.fill();
      y = P.block(p, "b", 5, m + 7, y, W - 2 * m - 7, { color: t.ink, maxLines: 2, bold: true, lead: 1.3 }) + 3;
    }
    P.rect(0, H - band, W, band, t.accent);
    y = P.block(f.cta, "d", 10, m, H - band + 6, W - 2 * m, { color: t.accentInk, maxLines: 2, lead: 1.08 });
    P.block(f.contact, "u", 3.8, m, Math.max(y + 2, H - 16), W - 2 * m, { color: t.accentInk, maxLines: 2, lead: 1.35 });
  },
  menu(ctx, W, H, t, P, f) {
    const m = 20;
    P.rect(0, 0, W, H, t.surface);
    ctx.strokeStyle = t.border; ctx.lineWidth = 0.5 * S; ctx.strokeRect(10 * S, 10 * S, (W - 20) * S, (H - 20) * S);
    let y = P.block(f.title, "u", 3.6, m, 22, W - 2 * m, { color: t.accent, align: "center", track: 0.18, upper: true, maxLines: 1 });
    y = P.block(f.name, "d", 17, m, y + 2, W - 2 * m, { color: t.ink, align: "center", maxLines: 2, lead: 1.08 });
    P.rect(W / 2 - 11, y + 7, 22, 1.4, t.accent, 0.7);
    const items = String(f.items).split("\n").map((l) => l.split("|").map((x) => x.trim())).filter((a) => a[0]).slice(0, 16);
    const top = y + 18, bottom = H - 34, gap = Math.min(22, (bottom - top) / Math.max(items.length, 1)), k = Math.min(1, gap / 15);
    y = top;
    for (const a of items) {
      const price = a.length > 1 && /\d/.test(a[a.length - 1]) ? a[a.length - 1] : "", note = a.slice(1, price ? -1 : undefined).join(", ");
      P.font("u", 4.6 * k); const pw = price ? P.width(price) + 4 : 0;
      const y1 = P.block(a[0], "b", 5.4 * k, m, y, W - 2 * m - pw, { color: t.ink, bold: true, maxLines: 1 });
      if (price) {
        P.font("b", 5.4 * k, true); const nw = Math.min(P.width(a[0]), W - 2 * m - pw);
        ctx.strokeStyle = t.border; ctx.lineWidth = 0.35 * S; ctx.setLineDash([0.4 * S, 1.6 * S]); ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo((m + nw + 3) * S, (y1 - 1) * S); ctx.lineTo((W - m - pw + 1) * S, (y1 - 1) * S); ctx.stroke(); ctx.setLineDash([]);
        P.block(price, "u", 4.6 * k, m, y + (5.4 - 4.6) * k * 1.18, W - 2 * m, { color: t.accent, align: "right", maxLines: 1 });
      }
      P.block(note, "b", 3.7 * k, m, y1 + 0.6, W - 2 * m - pw, { color: t.muted, maxLines: 1 });
      y += gap;
    }
    P.block(f.foot, "u", 3.4, m, H - 27, W - 2 * m, { color: t.ink, align: "center", maxLines: 2, lead: 1.4 });
  },
};

async function ready(k, idx) {
  const v = k.V, D = idx.get(v.d), B = idx.get(v.b), U = idx.get(v.u), dw = nearestWeight(D, v.dw || 700);
  [[D, [dw]], [B, [400, 600]], [U, [400, 700]]].forEach(([f, w]) => useFont(f, w));
  await new Promise((r) => setTimeout(r, 80));
  const want = [[dw, v.d], [400, v.b], [nearestWeight(B, 600), v.b], [nearestWeight(U, 700), v.u]];
  await Promise.all(want.map(([w, n]) => document.fonts.load(`${w} 40px "${n}"`).catch(() => {})));
}
function paint(kind, k, idx, f, page = 0) {
  const [W, H] = PAPER[kind], c = document.createElement("canvas");
  c.width = Math.round(W * S); c.height = Math.round(H * S);
  const ctx = c.getContext("2d");
  DRAW[kind](ctx, W, H, k.G.tokens, pen(ctx, k, idx), f, page);
  return c;
}

/* ---------- a PDF that holds one picture per page, at the exact paper size ---------- */
const jpeg = (c) => new Promise((r) => c.toBlob((b) => b.arrayBuffer().then((a) => r(new Uint8Array(a))), "image/jpeg", 0.93));
async function pdf(pages, W, H) {
  const enc = new TextEncoder(), parts = [], offs = []; let len = 0;
  const push = (x) => { const b = typeof x === "string" ? enc.encode(x) : x; parts.push(b); len += b.length; };
  const obj = (n, body) => { offs[n] = len; push(`${n} 0 obj\n`); body(); push("\nendobj\n"); };
  const w = (W / 25.4 * 72).toFixed(2), h = (H / 25.4 * 72).toFixed(2), n = pages.length;
  push("%PDF-1.4\n%\xE2\xE3\xCF\xD3\n");
  obj(1, () => push("<< /Type /Catalog /Pages 2 0 R >>"));
  obj(2, () => push(`<< /Type /Pages /Count ${n} /Kids [${pages.map((_, i) => `${3 + i * 3} 0 R`).join(" ")}] >>`));
  for (let i = 0; i < n; i++) {
    const img = await jpeg(pages[i]), a = 3 + i * 3, content = `q ${w} 0 0 ${h} 0 0 cm /Im0 Do Q`;
    obj(a, () => push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${w} ${h}] /Resources << /XObject << /Im0 ${a + 1} 0 R >> >> /Contents ${a + 2} 0 R >>`));
    obj(a + 1, () => { push(`<< /Type /XObject /Subtype /Image /Width ${pages[i].width} /Height ${pages[i].height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${img.length} >>\nstream\n`); push(img); push("\nendstream"); });
    obj(a + 2, () => push(`<< /Length ${content.length} >>\nstream\n${content}\nendstream`));
  }
  const total = 3 + n * 3, xref = len;
  push(`xref\n0 ${total}\n0000000000 65535 f \n` + offs.slice(1).map((o) => String(o).padStart(10, "0") + " 00000 n \n").join(""));
  push(`trailer\n<< /Size ${total} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
  const out = new Uint8Array(len); let p = 0; for (const b of parts) { out.set(b, p); p += b.length; }
  return out;
}

/* ---------- the window ---------- */
const KEY = "fh-print-v1";
const saved = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } };

/** Open the fill-in window. d = { name, label, biz } gives the starting words. */
export async function openPrint(kind, k, idx, d) {
  document.getElementById("pk")?.remove();
  const mem = saved(), list = fields(kind, d);
  // A name typed on the page wins; other boxes keep what the visitor wrote last time.
  const val = (id, def) => (id === "name" && d.typed ? d.name : mem[kind]?.[id] ?? def);
  const dlg = document.createElement("dialog"); dlg.id = "pk"; dlg.className = "pk";
  dlg.innerHTML = `<form method="dialog" class="pk-in">
    <div class="pk-form">
      <h2>${TITLE[kind]}</h2>
      <p class="pk-note">Write your own words. The page changes as you type. Size: ${esc(PAPER[kind][2])}.</p>
      ${list.map(([id, label, def, type]) => `<label><span>${esc(label)}</span>${type === "area" ? `<textarea name="${id}" rows="${id === "items" ? 7 : 3}">${esc(val(id, def))}</textarea>` : `<input name="${id}" type="text" value="${esc(val(id, def))}" autocomplete="off">`}</label>`).join("")}
      <div class="pk-acts">
        <button type="button" class="btn solid" data-save="pdf">Save PDF for printing</button>
        <button type="button" class="btn line" data-save="png">Save as picture</button>
        <button type="submit" class="btn line">Close</button>
      </div>
      <p class="pk-note" id="pk-msg" aria-live="polite">${kind === "card" ? "The PDF has two pages: front and back." : ""}</p>
    </div>
    <div class="pk-view ${kind}"><canvas id="pk-canvas" aria-label="Preview"></canvas></div>
  </form>`;
  document.body.appendChild(dlg); dlg.showModal();
  const form = dlg.querySelector("form"), read = () => Object.fromEntries(new FormData(form));
  const view = dlg.querySelector("#pk-canvas");
  const draw = () => {
    const c = paint(kind, k, idx, read());
    view.width = c.width / 3; view.height = c.height / 3;       // a third of print size is plenty on screen
    view.getContext("2d").drawImage(c, 0, 0, view.width, view.height);
    try { localStorage.setItem(KEY, JSON.stringify({ ...saved(), [kind]: read() })); } catch (e) { /* private window */ }
  };
  let tm; form.addEventListener("input", () => { clearTimeout(tm); tm = setTimeout(draw, 120); });
  dlg.addEventListener("click", async (e) => {
    const b = e.target.closest("[data-save]"); if (!b) return;
    const f = read(), base = `${(f.name || f.label || d.name || "My").replace(/[\\/:*?"<>|]+/g, " ").trim()} ${TITLE[kind].toLowerCase()}`;
    const pages = kind === "card" ? [paint(kind, k, idx, f, 0), paint(kind, k, idx, f, 1)] : [paint(kind, k, idx, f)];
    if (b.dataset.save === "pdf") { saveBytes(base + ".pdf", await pdf(pages, PAPER[kind][0], PAPER[kind][1]), "application/pdf"); dlg.querySelector("#pk-msg").textContent = "PDF saved. Print it at home at 100% size, or send the file to any print shop."; }
    else { pages[0].toBlob((bl) => bl.arrayBuffer().then((a) => saveBytes(base + ".png", new Uint8Array(a), "image/png")), "image/png"); dlg.querySelector("#pk-msg").textContent = "Picture saved. Good for WhatsApp, Instagram or Canva."; }
  });
  dlg.addEventListener("close", () => dlg.remove());
  await ready(k, idx); draw();
}
