/* ============================================================
   CV maker. The visitor types their details in a few boxes, sees
   the CV in the look they picked, and saves it as a Word file or
   prints it (the browser's print window can save a PDF with real
   text in it, which job sites can read). Nothing is uploaded: the
   details stay in this browser.
   ============================================================ */
import { esc, useFont, cssStack, nearestWeight } from "./fh-core.js?v=20261224a";
import { saveBytes, cvDocx, docColors, CV_SAMPLE } from "./kit-pack.js?v=20261225e";

const KEY = "fh-cv-v1";
const saved = () => { try { return JSON.parse(localStorage.getItem(KEY)) || null; } catch (e) { return null; } };
const lines = (s) => String(s || "").split(/\n+/).map((t) => t.replace(/^[\s•*-]+/, "").trim()).filter(Boolean);
const list = (s) => String(s || "").split(/[,\n]+/).map((t) => t.trim()).filter(Boolean);

// What the boxes start with: example words, so nobody faces an empty page.
function sample(name) {
  const s = CV_SAMPLE;
  return {
    layout: "classic", name: name || s.name, role: s.role, email: s.contact[0], phone: s.contact[1], city: s.contact[2], link: s.contact[3], profile: s.profile,
    jobs: s.jobs.map(([title, org, when, pts]) => ({ title, org, when, did: pts.join("\n") })),
    edu: s.edu.map(([what, where, when]) => ({ what, where, when })),
    skills: s.skills.join(", "), langs: s.langs.join(", "),
  };
}
// Boxes -> the shape the Word writer and the preview both use.
function shape(f) {
  return {
    name: f.name.trim(), role: f.role.trim(), contact: [f.email, f.phone, f.city, f.link].map((t) => t.trim()).filter(Boolean), profile: f.profile.trim(),
    jobs: f.jobs.filter((j) => j.title.trim() || j.org.trim()).map((j) => [j.title.trim(), j.org.trim(), j.when.trim(), lines(j.did)]),
    edu: f.edu.filter((e) => e.what.trim() || e.where.trim()).map((e) => [e.what.trim() || e.where.trim(), e.what.trim() ? e.where.trim() : "", e.when.trim()]),
    skills: list(f.skills), langs: list(f.langs),
  };
}

// The CV as a web page, for the preview and for printing.
function page(k, idx, f) {
  const v = k.V, c = docColors(k.G), d = shape(f), D = idx.get(v.d), B = idx.get(v.b), U = idx.get(v.u);
  const dw = nearestWeight(D, v.dw || 700), fam = (n) => encodeURIComponent(n).replace(/%20/g, "+");
  const fonts = [[v.d, [dw]], [v.b, [400, 700]], [v.u, [400, 700]]].map(([n, w]) => `family=${fam(n)}:wght@${[...new Set(w.map((x) => nearestWeight(idx.get(n), x)))].sort((a, b) => a - b).join(";")}`).join("&");
  const sec = (t, inner) => (inner ? `<h2>${t}</h2>${inner}` : "");
  const jobs = d.jobs.map(([t, o, w, p]) => `<h3>${esc([t, o].filter(Boolean).join(", "))}</h3>${w ? `<p class="when">${esc(w)}</p>` : ""}${p.length ? `<ul>${p.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}`).join("");
  const edus = d.edu.map(([a, b, w]) => `<h3>${esc(a)}</h3>${b || w ? `<p class="when">${esc([b, w].filter(Boolean).join(" · "))}</p>` : ""}`).join("");
  const top = `<h1>${esc(d.name || "Your name")}</h1>${d.role ? `<p class="role">${esc(d.role)}</p>` : ""}`;
  const dots = (a) => (a.length ? `<p>${a.map(esc).join("  ·  ")}</p>` : "");
  const stack = (a) => a.map((x) => `<p class="tight">${esc(x)}</p>`).join("");
  const body = f.layout === "sidebar"
    ? `${top}<div class="two"><aside>${sec("Contact", stack(d.contact))}${sec("Skills", stack(d.skills))}${sec("Languages", stack(d.langs))}</aside><div>${sec("Profile", d.profile && `<p>${esc(d.profile)}</p>`)}${sec("Experience", jobs)}${sec("Education", edus)}</div></div>`
    : `${top}<p class="contact">${d.contact.map(esc).join("   ·   ")}</p>${sec("Profile", d.profile && `<p>${esc(d.profile)}</p>`)}${sec("Experience", jobs)}${sec("Education", edus)}${sec("Skills", dots(d.skills))}${sec("Languages", dots(d.langs))}`;
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${esc(d.name || "CV")} CV</title>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?${fonts}&display=swap">
<style>
@page{size:auto;margin:16mm 17mm}
*{box-sizing:border-box;margin:0}
html{background:#fff}
body{font:400 10.5pt/1.5 ${cssStack(B, v.b)};color:#${c.text};padding:17mm;-webkit-print-color-adjust:exact;print-color-adjust:exact}
@media print{body{padding:0}}
@media screen and (max-width:600px){body{zoom:.46;padding:12mm}}
h1{font:${dw} 27pt/1.05 ${cssStack(D, v.d)};color:#${c.head};letter-spacing:-.01em}
.role{font:700 9pt/1.4 ${cssStack(U, v.u)};text-transform:uppercase;letter-spacing:.1em;color:#${c.accent};margin-top:5pt}
.contact{color:#${c.muted};border-bottom:1.5pt solid #${c.accent};padding:7pt 0 9pt;margin-bottom:4pt}
h2{font:${dw} 13.5pt/1.2 ${cssStack(D, v.d)};margin:15pt 0 4pt;break-after:avoid}
h3{font:700 11pt/1.3 ${cssStack(B, v.b)};margin-top:9pt;break-after:avoid}
.when{color:#${c.muted};font-size:9.5pt}
ul{padding-left:15pt;margin-top:3pt}li{margin-top:1.5pt}li::marker{color:#${c.accent}}
.tight{margin-bottom:3pt;overflow-wrap:anywhere}
.two{display:grid;grid-template-columns:36% 1fr;margin-top:13pt}
.two aside{font-size:9.5pt}
.two aside{background:#${c.surface === "FFFFFF" ? "F4F2EE" : c.surface};padding:14pt}
.two>div{padding:14pt 0 14pt 16pt}
.two h2:first-child{margin-top:0}
</style></head><body>${body}</body></html>`;
}

const box = (name, label, value, type) => `<label><span>${label}</span>${type === "area" ? `<textarea name="${name}" rows="${type === "area" && name.endsWith("did") ? 3 : 4}">${esc(value)}</textarea>` : `<input name="${name}" type="text" value="${esc(value)}" autocomplete="off">`}</label>`;

export function openCV(k, idx, d) {
  document.getElementById("pk")?.remove();
  let f = saved() || sample(d.typed ? d.name : "");
  if (d.typed) f.name = d.name;
  const dlg = document.createElement("dialog"); dlg.id = "pk"; dlg.className = "pk cv";
  const draw = () => {
    const jobs = f.jobs.map((j, i) => `<fieldset><legend>Job ${i + 1}</legend><div class="pk-2">${box(`j${i}title`, "Job title", j.title)}${box(`j${i}org`, "Company", j.org)}</div>${box(`j${i}when`, "When", j.when)}${box(`j${i}did`, "What you did, one line each", j.did, "area")}${f.jobs.length > 1 ? `<button type="button" class="pk-x" data-del="jobs" data-i="${i}">Remove this job</button>` : ""}</fieldset>`).join("");
    const edus = f.edu.map((e, i) => `<fieldset><legend>Study ${i + 1}</legend>${box(`e${i}what`, "Course or certificate", e.what)}<div class="pk-2">${box(`e${i}where`, "School", e.where)}${box(`e${i}when`, "When", e.when)}</div>${f.edu.length > 1 ? `<button type="button" class="pk-x" data-del="edu" data-i="${i}">Remove this one</button>` : ""}</fieldset>`).join("");
    dlg.innerHTML = `<form method="dialog" class="pk-in">
    <div class="pk-form">
      <h2>Your CV</h2>
      <p class="pk-note">Type over the example words. The page changes as you type. Leave a box empty and it is left out.</p>
      <div class="pk-seg" role="group" aria-label="Layout"><button type="button" data-layout="classic" aria-pressed="${f.layout === "classic"}">One column</button><button type="button" data-layout="sidebar" aria-pressed="${f.layout === "sidebar"}">Side column</button></div>
      ${box("name", "Your name", f.name)}${box("role", "Your job or the job you want", f.role)}
      <div class="pk-2">${box("email", "Email", f.email)}${box("phone", "Phone", f.phone)}</div>
      <div class="pk-2">${box("city", "City", f.city)}${box("link", "Link (optional)", f.link)}</div>
      ${box("profile", "About you, two or three sentences", f.profile, "area")}
      ${jobs}<button type="button" class="btn line small" data-add="jobs">Add another job</button>
      ${edus}<button type="button" class="btn line small" data-add="edu">Add another study</button>
      ${box("skills", "Skills, with commas between", f.skills)}${box("langs", "Languages, with commas between", f.langs)}
      <div class="pk-acts">
        <button type="button" class="btn solid" data-save="docx">Save for Word</button>
        <button type="button" class="btn line" data-save="pdf">Print or save as PDF</button>
        <button type="submit" class="btn line">Close</button>
      </div>
      <p class="pk-note" id="pk-msg" aria-live="polite">Your details stay on this device. Nothing is sent to us.</p>
      <p class="pk-note"><button type="button" class="pk-x" data-clear>Start again with the example</button></p>
    </div>
    <div class="pk-view cvv"><iframe id="pk-cv" title="Your CV"></iframe></div>
  </form>`;
    show();
  };
  const read = () => {
    const q = Object.fromEntries(new FormData(dlg.querySelector("form")));
    const g = (n) => q[n] ?? "";
    f = { layout: f.layout, name: g("name"), role: g("role"), email: g("email"), phone: g("phone"), city: g("city"), link: g("link"), profile: g("profile"),
      jobs: f.jobs.map((_, i) => ({ title: g(`j${i}title`), org: g(`j${i}org`), when: g(`j${i}when`), did: g(`j${i}did`) })),
      edu: f.edu.map((_, i) => ({ what: g(`e${i}what`), where: g(`e${i}where`), when: g(`e${i}when`) })), skills: g("skills"), langs: g("langs") };
    try { localStorage.setItem(KEY, JSON.stringify(f)); } catch (e) { /* private window */ }
  };
  const show = () => { const fr = dlg.querySelector("#pk-cv"); if (fr) fr.srcdoc = page(k, idx, f); };
  let tm;
  dlg.addEventListener("input", () => { read(); clearTimeout(tm); tm = setTimeout(show, 250); });
  dlg.addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b || b.type === "submit") return;
    read();
    const keepScroll = (fn) => { const y = dlg.querySelector(".pk-form").scrollTop; fn(); draw(); dlg.querySelector(".pk-form").scrollTop = y; };
    if (b.dataset.layout) keepScroll(() => { f.layout = b.dataset.layout; });
    else if (b.dataset.add === "jobs") keepScroll(() => f.jobs.push({ title: "", org: "", when: "", did: "" }));
    else if (b.dataset.add === "edu") keepScroll(() => f.edu.push({ what: "", where: "", when: "" }));
    else if (b.dataset.del) keepScroll(() => f[b.dataset.del].splice(Number(b.dataset.i), 1));
    else if ("clear" in b.dataset) { f = sample(d.typed ? d.name : ""); draw(); dlg.querySelector(".pk-form").scrollTop = 0; }
    else if (b.dataset.save === "docx") {
      const base = (f.name || "My").replace(/[\\/:*?"<>|]+/g, " ").trim();
      saveBytes(`${base} CV.docx`, cvDocx(k.V, k.G, f.layout, shape(f)), "application/vnd.openxmlformats-officedocument.wordprocessingml.document");
      dlg.querySelector("#pk-msg").textContent = "Saved. It opens in Word, Pages or Google Docs, and you can keep editing it there.";
    } else if (b.dataset.save === "pdf") {
      const w = dlg.querySelector("#pk-cv").contentWindow; w.focus(); w.print();
      dlg.querySelector("#pk-msg").textContent = "In the print window, choose Save as PDF. Turn off headers and footers for a clean page.";
    }
    try { localStorage.setItem(KEY, JSON.stringify(f)); } catch (err) { /* private window */ }
  });
  dlg.addEventListener("close", () => dlg.remove());
  document.body.appendChild(dlg); draw(); dlg.showModal();
  const v = k.V; [[idx.get(v.d), [v.dw || 700]], [idx.get(v.b), [400, 700]]].forEach(([fo, w]) => useFont(fo, w));
}
