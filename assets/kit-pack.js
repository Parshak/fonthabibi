/* ============================================================
   Kit pack: one download per kit with everything needed to use it
   in a real project. Built in the visitor's browser; nothing is sent
   anywhere.

   What the .zip holds:
     START HERE.html            what each file is for, font links, steps
     Word and PowerPoint theme.thmx
                                Office theme: the kit's fonts and colors
                                for Word, PowerPoint and Excel
     Word starter.docx          a document already set up with the kit's
                                styles (Title, Headings, text, quote);
                                also opens in Google Docs and Pages
     PowerPoint slides.pptx     six ready 16:9 slides in the kit's look
     CV classic.docx / CV sidebar.docx
                                two CV designs on the kit's Word styles
     kit.css                    CSS variables + base styles
     tailwind-theme.css         the same as a Tailwind v4 @theme block
     design-tokens.json         W3C design tokens (Figma Tokens Studio)
     colors.txt                 plain hex list for Canva, Figma, anything
     prompt for AI.txt          the "Copy for AI" text

   The zip writer stores files without compression (the files are tiny),
   so it needs no library.
   ============================================================ */
import { cssStack, comboCSS, kitPrompt, voiceImportURL, slug } from "./fh-core.js?v=20261224a";

/* ---------- zip (stored, no compression) ---------- */
const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();
function crc32(bytes) {
  let c = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) c = CRC_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
const enc = new TextEncoder();
export function zip(files) {
  const now = new Date();
  const dosTime = (now.getHours() << 11) | (now.getMinutes() << 5) | (now.getSeconds() >> 1);
  const dosDate = ((now.getFullYear() - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate();
  const parts = [];
  const central = [];
  let offset = 0;
  for (const f of files) {
    const name = enc.encode(f.name);
    const data = typeof f.data === "string" ? enc.encode(f.data) : f.data;
    const crc = crc32(data);
    const local = new DataView(new ArrayBuffer(30));
    local.setUint32(0, 0x04034b50, true);
    local.setUint16(4, 20, true);
    local.setUint16(6, 0x0800, true); // UTF-8 names
    local.setUint16(8, 0, true); // stored
    local.setUint16(10, dosTime, true);
    local.setUint16(12, dosDate, true);
    local.setUint32(14, crc, true);
    local.setUint32(18, data.length, true);
    local.setUint32(22, data.length, true);
    local.setUint16(26, name.length, true);
    local.setUint16(28, 0, true);
    parts.push(new Uint8Array(local.buffer), name, data);
    const cen = new DataView(new ArrayBuffer(46));
    cen.setUint32(0, 0x02014b50, true);
    cen.setUint16(4, 20, true);
    cen.setUint16(6, 20, true);
    cen.setUint16(8, 0x0800, true);
    cen.setUint16(10, 0, true);
    cen.setUint16(12, dosTime, true);
    cen.setUint16(14, dosDate, true);
    cen.setUint32(16, crc, true);
    cen.setUint32(20, data.length, true);
    cen.setUint32(24, data.length, true);
    cen.setUint16(28, name.length, true);
    cen.setUint32(42, offset, true);
    central.push(new Uint8Array(cen.buffer), name);
    offset += 30 + name.length + data.length;
  }
  const cenSize = central.reduce((s, p) => s + p.length, 0);
  const end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true);
  end.setUint16(8, files.length, true);
  end.setUint16(10, files.length, true);
  end.setUint32(12, cenSize, true);
  end.setUint32(16, offset, true);
  const all = [...parts, ...central, new Uint8Array(end.buffer)];
  const out = new Uint8Array(all.reduce((s, p) => s + p.length, 0));
  let at = 0;
  for (const p of all) { out.set(p, at); at += p.length; }
  return out;
}

/* ---------- color helpers ---------- */
const hex6 = (h) => String(h).replace("#", "").slice(0, 6).toUpperCase();
function rgb(h) { const n = parseInt(hex6(h), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
function lum(h) {
  const [r, g, b] = rgb(h).map((c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
export function contrast(a, b) { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); }
function toHsl(h) {
  let [r, g, b] = rgb(h).map((c) => c / 255);
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
  let hh = 0, s = 0; const l = (mx + mn) / 2;
  if (mx !== mn) {
    const d = mx - mn;
    s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
    hh = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
    hh /= 6;
  }
  return [hh * 360, s, l];
}
function fromHsl(h, s, l) {
  h = ((h % 360) + 360) % 360 / 360;
  const f = (p, q, t) => { t = (t + 1) % 1; return t < 1 / 6 ? p + (q - p) * 6 * t : t < 1 / 2 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; };
  let r, g, b;
  if (!s) r = g = b = l;
  else { const q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q; r = f(p, q, h + 1 / 3); g = f(p, q, h); b = f(p, q, h - 1 / 3); }
  return [r, g, b].map((c) => Math.round(c * 255).toString(16).padStart(2, "0")).join("").toUpperCase();
}
// Darken (or lighten) a color step by step until it reaches the contrast asked for.
function reach(color, against, ratio) {
  let [h, s, l] = toHsl(color);
  const dir = lum(against) > 0.5 ? -1 : 1;
  let c = hex6(color);
  for (let i = 0; i < 40 && contrast(c, against) < ratio; i++) { l = Math.min(1, Math.max(0, l + dir * 0.025)); c = fromHsl(h, s, l); }
  return c;
}

/* ---------- the kit as document colors ----------
   Documents are printed and read on white, so a dark kit is turned
   into its light version: a white page, the kit's dark background as
   the text color and its accent darkened until it reads on white. */
export function docColors(g) {
  const t = g.tokens;
  if (!t.dark) {
    const page = hex6(t.bgHex);
    return {
      page, text: hex6(t.ink), muted: hex6(t.muted), accent: hex6(t.accent),
      head: contrast(t.accent, page) >= 3 ? hex6(t.accent) : hex6(t.ink),
      surface: hex6(t.surface), border: hex6(t.border), accentInk: hex6(t.accentInk), flipped: false,
    };
  }
  const page = "FFFFFF";
  const text = contrast(t.bgHex, page) >= 7 ? hex6(t.bgHex) : "1F1F1F";
  const accent = reach(t.accent, page, 4.5);
  return {
    page, text, muted: reach(t.muted, page, 4.5), accent, head: accent,
    surface: "F6F6F4", border: "DDDDDA", accentInk: contrast("FFFFFF", accent) >= 4.5 ? "FFFFFF" : text, flipped: true,
  };
}
// Six accents for charts and tables: the kit's accent first, then five
// partners spread around the color wheel at the same strength.
function chartAccents(c) {
  const [h, s, l] = toHsl(c.accent);
  const ss = Math.max(s, 0.35), ll = Math.min(Math.max(l, 0.32), 0.55);
  return [c.accent, ...[150, 40, 210, 280, 90].map((d) => reach(fromHsl(h + d, ss, ll), "FFFFFF", 3))];
}

const x = (s) => String(s).replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" }[ch]));

/* ---------- Office theme (theme1.xml) ---------- */
const FMT_SCHEME = `<a:fmtScheme name="Office"><a:fillStyleLst><a:solidFill><a:schemeClr val="phClr"/></a:solidFill><a:gradFill rotWithShape="1"><a:gsLst><a:gs pos="0"><a:schemeClr val="phClr"><a:lumMod val="110000"/><a:satMod val="105000"/><a:tint val="67000"/></a:schemeClr></a:gs><a:gs pos="50000"><a:schemeClr val="phClr"><a:lumMod val="105000"/><a:satMod val="103000"/><a:tint val="73000"/></a:schemeClr></a:gs><a:gs pos="100000"><a:schemeClr val="phClr"><a:lumMod val="105000"/><a:satMod val="109000"/><a:tint val="81000"/></a:schemeClr></a:gs></a:gsLst><a:lin ang="5400000" scaled="0"/></a:gradFill><a:gradFill rotWithShape="1"><a:gsLst><a:gs pos="0"><a:schemeClr val="phClr"><a:satMod val="103000"/><a:lumMod val="102000"/><a:tint val="94000"/></a:schemeClr></a:gs><a:gs pos="50000"><a:schemeClr val="phClr"><a:satMod val="110000"/><a:lumMod val="100000"/><a:shade val="100000"/></a:schemeClr></a:gs><a:gs pos="100000"><a:schemeClr val="phClr"><a:lumMod val="99000"/><a:satMod val="120000"/><a:shade val="78000"/></a:schemeClr></a:gs></a:gsLst><a:lin ang="5400000" scaled="0"/></a:gradFill></a:fillStyleLst><a:lnStyleLst><a:ln w="6350" cap="flat" cmpd="sng" algn="ctr"><a:solidFill><a:schemeClr val="phClr"/></a:solidFill><a:prstDash val="solid"/><a:miter lim="800000"/></a:ln><a:ln w="12700" cap="flat" cmpd="sng" algn="ctr"><a:solidFill><a:schemeClr val="phClr"/></a:solidFill><a:prstDash val="solid"/><a:miter lim="800000"/></a:ln><a:ln w="19050" cap="flat" cmpd="sng" algn="ctr"><a:solidFill><a:schemeClr val="phClr"/></a:solidFill><a:prstDash val="solid"/><a:miter lim="800000"/></a:ln></a:lnStyleLst><a:effectStyleLst><a:effectStyle><a:effectLst/></a:effectStyle><a:effectStyle><a:effectLst/></a:effectStyle><a:effectStyle><a:effectLst><a:outerShdw blurRad="57150" dist="19050" dir="5400000" algn="ctr" rotWithShape="0"><a:srgbClr val="000000"><a:alpha val="63000"/></a:srgbClr></a:outerShdw></a:effectLst></a:effectStyle></a:effectStyleLst><a:bgFillStyleLst><a:solidFill><a:schemeClr val="phClr"/></a:solidFill><a:solidFill><a:schemeClr val="phClr"><a:tint val="95000"/><a:satMod val="170000"/></a:schemeClr></a:solidFill><a:gradFill rotWithShape="1"><a:gsLst><a:gs pos="0"><a:schemeClr val="phClr"><a:tint val="93000"/><a:satMod val="150000"/><a:shade val="98000"/><a:lumMod val="102000"/></a:schemeClr></a:gs><a:gs pos="50000"><a:schemeClr val="phClr"><a:tint val="98000"/><a:satMod val="130000"/><a:shade val="90000"/><a:lumMod val="103000"/></a:schemeClr></a:gs><a:gs pos="100000"><a:schemeClr val="phClr"><a:shade val="63000"/><a:satMod val="120000"/></a:schemeClr></a:gs></a:gsLst><a:lin ang="5400000" scaled="0"/></a:gradFill></a:bgFillStyleLst></a:fmtScheme>`;

export function themeXML(v, g) {
  const c = docColors(g);
  const ac = chartAccents(c);
  const name = x(`FontHabibi ${v.name} on ${g.name}`);
  const font = (f) => `<a:latin typeface="${x(f)}" panose=""/><a:ea typeface=""/><a:cs typeface=""/>`;
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<a:theme xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" name="${name}"><a:themeElements><a:clrScheme name="${name}"><a:dk1><a:srgbClr val="${c.text}"/></a:dk1><a:lt1><a:srgbClr val="FFFFFF"/></a:lt1><a:dk2><a:srgbClr val="${c.head === c.accent ? c.text : c.head}"/></a:dk2><a:lt2><a:srgbClr val="${c.page}"/></a:lt2>${ac.map((a, i) => `<a:accent${i + 1}><a:srgbClr val="${a}"/></a:accent${i + 1}>`).join("")}<a:hlink><a:srgbClr val="${c.accent}"/></a:hlink><a:folHlink><a:srgbClr val="${c.muted}"/></a:folHlink></a:clrScheme><a:fontScheme name="${name}"><a:majorFont>${font(v.d)}</a:majorFont><a:minorFont>${font(v.b)}</a:minorFont></a:fontScheme>${FMT_SCHEME}</a:themeElements><a:objectDefaults/><a:extraClrSchemeLst/></a:theme>`;
}

// .thmx: the package Office saves from Design > Themes > Save Current Theme.
export function thmx(v, g) {
  return zip([
    { name: "[Content_Types].xml", data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/theme/theme/themeManager.xml" ContentType="application/vnd.openxmlformats-officedocument.themeManager+xml"/><Override PartName="/theme/theme/theme1.xml" ContentType="application/vnd.openxmlformats-officedocument.theme+xml"/></Types>` },
    { name: "_rels/.rels", data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="theme/theme/themeManager.xml"/></Relationships>` },
    { name: "theme/theme/themeManager.xml", data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<a:themeManager xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"/>` },
    { name: "theme/theme/_rels/themeManager.xml.rels", data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/theme" Target="theme1.xml"/></Relationships>` },
    { name: "theme/theme/theme1.xml", data: themeXML(v, g) },
  ]);
}

/* ---------- Word starter (.docx) ---------- */
const W = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"';
const rf = (theme, name) => `<w:rFonts w:ascii="${x(name)}" w:hAnsi="${x(name)}" w:cs="${x(name)}" w:asciiTheme="${theme}" w:hAnsiTheme="${theme}"/>`;

function stylesXML(v, c) {
  const head = (id, name, size, before, after, color, extra = "") => `<w:style w:type="paragraph" w:styleId="${id}"><w:name w:val="${name}"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:uiPriority w:val="9"/><w:qFormat/><w:pPr><w:keepNext/><w:spacing w:before="${before}" w:after="${after}" w:line="259" w:lineRule="auto"/>${id.startsWith("Heading") ? `<w:outlineLvl w:val="${+id.slice(-1) - 1}"/>` : ""}</w:pPr><w:rPr>${rf("majorHAnsi", v.d)}<w:b/><w:color w:val="${color}"/><w:sz w:val="${size}"/><w:szCs w:val="${size}"/>${extra}</w:rPr></w:style>`;
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:styles ${W}><w:docDefaults><w:rPrDefault><w:rPr>${rf("minorHAnsi", v.b)}<w:color w:val="${c.text}"/><w:sz w:val="22"/><w:szCs w:val="22"/><w:lang w:val="en-US"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="160" w:line="300" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults>
<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/></w:style>
${head("Title", "Title", 56, 0, 120, c.head, `<w:spacing w:val="-10"/>`)}
<w:style w:type="paragraph" w:styleId="Subtitle"><w:name w:val="Subtitle"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr><w:spacing w:after="360"/></w:pPr><w:rPr><w:color w:val="${c.muted}"/><w:sz w:val="28"/><w:szCs w:val="28"/></w:rPr></w:style>
${head("Heading1", "heading 1", 36, 360, 120, c.head)}
${head("Heading2", "heading 2", 28, 280, 80, c.text)}
${head("Heading3", "heading 3", 24, 240, 60, c.text)}
<w:style w:type="paragraph" w:styleId="Quote"><w:name w:val="Quote"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr><w:pBdr><w:left w:val="single" w:sz="24" w:space="12" w:color="${c.accent}"/></w:pBdr><w:spacing w:before="200" w:after="200"/><w:ind w:left="360"/></w:pPr><w:rPr>${rf("majorHAnsi", v.d)}<w:i/><w:color w:val="${c.text}"/><w:sz w:val="28"/><w:szCs w:val="28"/></w:rPr></w:style>
<w:style w:type="paragraph" w:styleId="Label"><w:name w:val="Label"/><w:basedOn w:val="Normal"/><w:qFormat/><w:pPr><w:spacing w:after="60"/></w:pPr><w:rPr><w:rFonts w:ascii="${x(v.u)}" w:hAnsi="${x(v.u)}" w:cs="${x(v.u)}"/><w:caps/><w:color w:val="${c.accent}"/><w:spacing w:val="20"/><w:sz w:val="18"/><w:szCs w:val="18"/></w:rPr></w:style>
<w:style w:type="paragraph" w:styleId="ListBullet"><w:name w:val="List Bullet"/><w:basedOn w:val="Normal"/><w:qFormat/><w:pPr><w:numPr><w:numId w:val="1"/></w:numPr><w:spacing w:after="80"/></w:pPr></w:style>
<w:style w:type="character" w:styleId="Hyperlink"><w:name w:val="Hyperlink"/><w:rPr><w:color w:val="${c.accent}"/><w:u w:val="single"/></w:rPr></w:style>
<w:style w:type="table" w:default="1" w:styleId="TableNormal"><w:name w:val="Normal Table"/><w:tblPr><w:tblInd w:w="0" w:type="dxa"/><w:tblCellMar><w:top w:w="0" w:type="dxa"/><w:left w:w="108" w:type="dxa"/><w:bottom w:w="0" w:type="dxa"/><w:right w:w="108" w:type="dxa"/></w:tblCellMar></w:tblPr></w:style>
</w:styles>`;
}
const NUMBERING = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:numbering ${W}><w:abstractNum w:abstractNumId="0"><w:multiLevelType w:val="singleLevel"/><w:lvl w:ilvl="0"><w:start w:val="1"/><w:numFmt w:val="bullet"/><w:lvlText w:val="•"/><w:lvlJc w:val="left"/><w:pPr><w:ind w:left="360" w:hanging="360"/></w:pPr></w:lvl></w:abstractNum><w:num w:numId="1"><w:abstractNumId w:val="0"/></w:num></w:numbering>`;

const p = (style, text) => `<w:p>${style ? `<w:pPr><w:pStyle w:val="${style}"/></w:pPr>` : ""}<w:r><w:t xml:space="preserve">${x(text)}</w:t></w:r></w:p>`;
function swatchTable(c) {
  const rows = [["Headings", c.head], ["Text", c.text], ["Secondary text", c.muted], ["Accent", c.accent], ["Panels", c.surface], ["Lines", c.border]];
  const cell = (inner, fill, w) => `<w:tc><w:tcPr><w:tcW w:w="${w}" w:type="dxa"/>${fill ? `<w:shd w:val="clear" w:color="auto" w:fill="${fill}"/>` : ""}<w:vAlign w:val="center"/></w:tcPr>${inner}</w:tc>`;
  const rowXml = ([label, hex]) => `<w:tr><w:trPr><w:trHeight w:val="440"/></w:trPr>${cell("<w:p/>", hex, 900)}${cell(p("", label), "", 3600)}${cell(`<w:p><w:r><w:rPr><w:rFonts w:ascii="Courier New" w:hAnsi="Courier New"/></w:rPr><w:t>#${hex}</w:t></w:r></w:p>`, "", 2400)}</w:tr>`;
  return `<w:tbl><w:tblPr><w:tblW w:w="6900" w:type="dxa"/><w:tblBorders><w:insideH w:val="single" w:sz="4" w:color="${c.border}"/></w:tblBorders><w:tblLook w:val="0000"/></w:tblPr><w:tblGrid><w:gridCol w:w="900"/><w:gridCol w:w="3600"/><w:gridCol w:w="2400"/></w:tblGrid>${rows.map(rowXml).join("")}</w:tbl>`;
}

export function docx(v, g, site) {
  const c = docColors(g);
  const s = site || {};
  const body = [
    p("Label", s.note || "Your document"),
    p("Title", s.name || "Your title here"),
    p("Subtitle", s.p || "A short line under the title."),
    p("Heading1", s.h || "A heading"),
    p("", "This document is already set up with your FontHabibi kit. Click anywhere and start typing: the text style, the headings and the colors are ready. Use the Styles list on the Home tab to switch between Title, Heading 1, Heading 2, Quote and normal text."),
    p("Heading2", "What is set up"),
    p("ListBullet", `Headings use ${v.d}. Text uses ${v.b}. Small labels use ${v.u}.`),
    p("ListBullet", "Title, Subtitle, Heading 1 to 3, Quote, Label and bullet list styles."),
    p("ListBullet", "The theme colors (Design > Colors) are this kit's, so charts, tables and shapes match."),
    p("Quote", "A quote or a highlight looks like this."),
    p("Heading2", "Your colors"),
    swatchTable(c),
    p("", ""),
    p("Heading3", "Fonts not showing?"),
    p("", `Word shows a stand-in font until the kit's fonts are on your computer. Open START HERE.html in the pack for the three download links, install them, then open this file again.${c.flipped ? " This kit is dark on screen; documents use its light version so they print well." : ""}`),
    p("", "Made with FontHabibi (fonthabibi.pages.dev). Delete this page when you are ready."),
  ].join("");
  return wordPackage(v, g, c, body);
}
function wordPackage(v, g, c, body, margin = 1300) {
  const doc = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document ${W}>${c.page !== "FFFFFF" ? `<w:background w:color="${c.page}"/>` : ""}<w:body>${body}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="${margin}" w:right="${margin}" w:bottom="${margin}" w:left="${margin}" w:header="709" w:footer="709" w:gutter="0"/></w:sectPr></w:body></w:document>`;
  const settings = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:settings ${W}>${c.page !== "FFFFFF" ? "<w:displayBackgroundShape/>" : ""}<w:defaultTabStop w:val="720"/><w:compat><w:compatSetting w:name="compatibilityMode" w:uri="http://schemas.microsoft.com/office/word" w:val="15"/></w:compat></w:settings>`;
  const R = "http://schemas.openxmlformats.org/officeDocument/2006/relationships";
  return zip([
    { name: "[Content_Types].xml", data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/><Override PartName="/word/settings.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.settings+xml"/><Override PartName="/word/numbering.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.numbering+xml"/><Override PartName="/word/theme/theme1.xml" ContentType="application/vnd.openxmlformats-officedocument.theme+xml"/></Types>` },
    { name: "_rels/.rels", data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${R}/officeDocument" Target="word/document.xml"/></Relationships>` },
    { name: "word/_rels/document.xml.rels", data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${R}/styles" Target="styles.xml"/><Relationship Id="rId2" Type="${R}/settings" Target="settings.xml"/><Relationship Id="rId3" Type="${R}/numbering" Target="numbering.xml"/><Relationship Id="rId4" Type="${R}/theme" Target="theme/theme1.xml"/></Relationships>` },
    { name: "word/document.xml", data: doc },
    { name: "word/styles.xml", data: stylesXML(v, c) },
    { name: "word/settings.xml", data: settings },
    { name: "word/numbering.xml", data: NUMBERING },
    { name: "word/theme/theme1.xml", data: themeXML(v, g) },
  ]);
}

/* ---------- code exports ---------- */
export function tailwindTheme(v, g, idx) {
  const t = g.tokens;
  return `/* ${v.name} on ${g.name} (FontHabibi) for Tailwind CSS v4.
   Put this in your main CSS file, under @import "tailwindcss";
   Then use classes like bg-page, text-ink, bg-accent, font-display. */
@import url('${voiceImportURL(v, idx)}');

@theme {
  --font-display: ${cssStack(idx.get(v.d), v.d)};
  --font-body: ${cssStack(idx.get(v.b), v.b)};
  --font-ui: ${cssStack(idx.get(v.u), v.u)};

  --color-page: ${t.bgHex};
  --color-surface: ${t.surface};
  --color-ink: ${t.ink};
  --color-muted: ${t.muted};
  --color-accent: ${t.accent};
  --color-accent-ink: ${t.accentInk};
  --color-line: ${t.border};

  --radius-kit: ${t.radius}px;
}
`;
}
export function designTokens(v, g) {
  const t = g.tokens;
  const col = (value, description) => ({ $type: "color", $value: value, $description: description });
  const fam = (value, description) => ({ $type: "fontFamily", $value: [value], $description: description });
  return JSON.stringify({
    $description: `${v.name} on ${g.name}, from FontHabibi (fonthabibi.pages.dev)`,
    color: {
      page: col(t.bgHex, "Page background"), surface: col(t.surface, "Cards and panels"), ink: col(t.ink, "Main text"),
      muted: col(t.muted, "Secondary text"), accent: col(t.accent, "Buttons and links"), "accent-ink": col(t.accentInk, "Text on accent"),
      border: col(t.border, "Borders and dividers"),
    },
    font: { display: fam(v.d, "Headings"), body: fam(v.b, "Body text"), ui: fam(v.u, "Labels, buttons, numbers") },
    fontWeight: { display: { $type: "fontWeight", $value: v.dw || 700 } },
    radius: { kit: { $type: "dimension", $value: `${t.radius}px` } },
  }, null, 2) + "\n";
}
function colorsTxt(v, g) {
  const t = g.tokens;
  return `${v.name} on ${g.name} (FontHabibi)

Paste these into Canva (Brand Kit > Colors), Figma, Keynote or anything that takes a hex code.

Page background   ${t.bgHex}
Cards and panels  ${t.surface}
Main text         ${t.ink}
Secondary text    ${t.muted}
Accent            ${t.accent}
Text on accent    ${t.accentInk}
Borders           ${t.border}

Fonts (all free on Google Fonts)
Headings  ${v.d}
Text      ${v.b}
Labels    ${v.u}
`;
}

/* ---------- START HERE.html ---------- */
const specimen = (n) => `https://fonts.google.com/specimen/${encodeURIComponent(n).replace(/%20/g, "+")}`;
function startHere(v, g, idx, label, folder, c) {
  const t = g.tokens;
  const fonts = [...new Set([v.d, v.b, v.u])];
  const h = (s) => String(s).replace(/[&<>"]/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch]));
  const sw = [["Page", t.bgHex], ["Panels", t.surface], ["Text", t.ink], ["Secondary", t.muted], ["Accent", t.accent], ["On accent", t.accentInk], ["Lines", t.border]];
  return `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Start here: ${h(v.name)} on ${h(g.name)}</title>
<link href="${h(voiceImportURL(v, idx))}" rel="stylesheet">
<style>
:root{--bg:${t.bgHex};--surface:${t.surface};--ink:${t.ink};--muted:${t.muted};--accent:${t.accent};--accent-ink:${t.accentInk};--border:${t.border};--r:${Math.min(t.radius, 18)}px}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:17px/1.6 ${cssStack(idx.get(v.b), v.b)}}
.wrap{max-width:860px;margin:0 auto;padding:48px 22px 80px}
h1,h2{font-family:${cssStack(idx.get(v.d), v.d)};font-weight:${v.dw || 700};line-height:1.15;margin:0 0 10px}
h1{font-size:clamp(34px,6vw,54px)}h2{font-size:26px;margin-top:44px}
.k{font-family:${cssStack(idx.get(v.u), v.u)};font-size:13px;letter-spacing:.08em;text-transform:uppercase;color:var(--accent)}
.lead{color:var(--muted);font-size:19px;max-width:60ch}
.card{background:var(--surface);border:1px solid var(--border);border-radius:var(--r);padding:18px 20px;margin:12px 0}
.card b{font-family:${cssStack(idx.get(v.u), v.u)}}
.card p{margin:6px 0 0;color:var(--muted)}
ol{padding-left:22px}li{margin:4px 0}
.btn{display:inline-block;background:var(--accent);color:var(--accent-ink);border-radius:var(--r);padding:9px 16px;text-decoration:none;font-family:${cssStack(idx.get(v.u), v.u)};font-weight:700;margin:4px 8px 4px 0}
.sw{display:grid;grid-template-columns:repeat(auto-fill,minmax(110px,1fr));gap:10px}
.sw div{border:1px solid var(--border);border-radius:var(--r);overflow:hidden;background:var(--surface);font-size:13px}
.sw i{display:block;height:56px}.sw span{display:block;padding:6px 9px}
code{font-family:${cssStack(idx.get(v.u), v.u)};font-size:.9em}
a{color:var(--accent)}
</style></head><body><div class="wrap">
<p class="k">FontHabibi kit${label ? " · " + h(label) : ""}</p>
<h1>${h(v.name)} on ${h(g.name)}</h1>
<p class="lead">Everything in this folder uses the same fonts and colors, so your website, documents, slides and posts all match. Start with step 1, then open the file for what you are making.</p>

<h2>1. Install the fonts (once)</h2>
<p>Websites load the fonts by themselves. Word, PowerPoint, Pages, Canva uploads and design apps need them on your computer. They are free for any use, including business.</p>
${fonts.map((f) => `<a class="btn" href="${specimen(f)}" target="_blank" rel="noopener">Get ${h(f)}</a>`).join("")}
<div class="card"><b>How</b><ol><li>Click a button above, then <b>Get font</b> and <b>Download all</b>.</li><li>Open the downloaded .zip.</li><li><b>Mac:</b> double-click each .ttf file and press <b>Install</b>. <b>Windows:</b> right-click the .ttf files and choose <b>Install</b>.</li><li>Close and reopen Word or PowerPoint.</li></ol></div>

<h2>2. Pick what you are making</h2>
<div class="card"><b>A Word document</b><p>Open <code>Word starter.docx</code>. Titles, headings, quotes and lists are already styled. Type over the sample text. It also opens in Google Docs (File &gt; Open &gt; Upload) and Apple Pages.</p></div>
<div class="card"><b>A presentation</b><p>Open <code>PowerPoint slides.pptx</code>: six ready slides (title, section, points, three columns, quote, thank you). Duplicate the ones you need. It also opens in Keynote and Google Slides (File &gt; Import slides).</p></div>
<div class="card"><b>A CV or resume</b><p>Two designs: <code>CV classic.docx</code> (one column, best for job portals) and <code>CV sidebar.docx</code> (contact and skills in a side column). Type over the sample words, then File &gt; Save as PDF before you send it.</p></div>
<div class="card"><b>Slides, or your own existing Word file</b><p>Use <code>Word and PowerPoint theme.thmx</code>. In PowerPoint: <b>Design</b> &gt; the arrow beside the themes &gt; <b>Browse for Themes</b> and pick the file. In Word: <b>Design</b> &gt; <b>Themes</b> &gt; <b>Browse for Themes</b> (on a Mac: <b>Browse Themes</b>). It works in Excel too, for charts.</p></div>
<div class="card"><b>A website with an AI builder</b><p>Open <code>prompt for AI.txt</code>, copy it all and paste it at the top of your prompt in any AI tool.</p></div>
<div class="card"><b>A website you code yourself</b><p><code>kit.css</code> has the CSS variables and base styles. Using Tailwind v4? Use <code>tailwind-theme.css</code> instead.</p></div>
<div class="card"><b>Canva, Figma or social posts</b><p><code>colors.txt</code> has every hex code. In Figma with Tokens Studio, import <code>design-tokens.json</code>.</p></div>

<h2>Your colors</h2>
<div class="sw">${sw.map(([n, hx]) => `<div><i style="background:${hx}"></i><span>${n}<br><code>${hx}</code></span></div>`).join("")}</div>
${c.flipped ? `<p class="lead" style="font-size:16px;margin-top:14px">This kit is dark on screen. The Word file and the Office theme use its light version (white page, the kit's dark color for text) so they print well.</p>` : ""}

<h2>Fonts</h2>
<div class="card"><b>Headings</b><p style="font-family:${cssStack(idx.get(v.d), v.d)};font-weight:${v.dw || 700};font-size:28px;color:var(--ink)">${h(v.d)}</p></div>
<div class="card"><b>Text</b><p style="color:var(--ink)">${h(v.b)}: the quick brown fox jumps over the lazy dog, 0123456789.</p></div>
<div class="card"><b>Labels and numbers</b><p style="font-family:${cssStack(idx.get(v.u), v.u)};color:var(--ink)">${h(v.u)}: BOOK NOW · $42.00 · 7:30 PM</p></div>

<p style="margin-top:48px;color:var(--muted);font-size:14px">Made with <a href="https://fonthabibi.pages.dev">FontHabibi</a>. Folder: ${h(folder)}.</p>
</div></body></html>
`;
}

/* ---------- the whole pack ---------- */
export function buildPack(k, idx, label, site) {
  const v = k.V, g = k.G;
  const folder = `FontHabibi ${slug(v.name)}-on-${slug(g.name)}`;
  const c = docColors(g);
  const files = [
    { name: "START HERE.html", data: startHere(v, g, idx, label, folder, c) },
    { name: "Word starter.docx", data: docx(v, g, site) },
    { name: "Word and PowerPoint theme.thmx", data: thmx(v, g) },
    { name: "PowerPoint slides.pptx", data: pptx(v, g, site) },
    { name: "CV classic.docx", data: cvDocx(v, g, "classic") },
    { name: "CV sidebar.docx", data: cvDocx(v, g, "sidebar") },
    { name: "prompt for AI.txt", data: kitPrompt(v, g, idx, label) },
    { name: "kit.css", data: comboCSS(v, g, label, idx) },
    { name: "tailwind-theme.css", data: tailwindTheme(v, g, idx) },
    { name: "design-tokens.json", data: designTokens(v, g) },
    { name: "colors.txt", data: colorsTxt(v, g) },
  ].map((f) => ({ ...f, name: `${folder}/${f.name}` }));
  return { name: `${folder}.zip`, bytes: zip(files) };
}

export function saveBytes(name, bytes, mime = "application/zip") {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([bytes], { type: mime }));
  a.download = name;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 400);
}

/* ---------- CV designs (.docx) ----------
   Two layouts on the kit's Word styles: Classic (one column) and
   Sidebar (a colored side column for contact and skills). Sample
   words show where everything goes. */
const run = (text, rpr = "") => `<w:r>${rpr ? `<w:rPr>${rpr}</w:rPr>` : ""}<w:t xml:space="preserve">${x(text)}</w:t></w:r>`;
const para = (style, runs, ppr = "") => `<w:p>${style || ppr ? `<w:pPr>${style ? `<w:pStyle w:val="${style}"/>` : ""}${ppr}</w:pPr>` : ""}${runs}</w:p>`;
const CV = {
  name: "Alex Morgan", role: "Marketing coordinator",
  contact: ["alex@example.com", "+1 555 010 0199", "Your city", "linkedin.com/in/alexmorgan"],
  profile: "Organised marketing coordinator with five years of experience running campaigns for small and growing businesses. Good with people, numbers and deadlines.",
  jobs: [
    ["Marketing coordinator", "Harbour & Co", "2022 to now", ["Plan and run monthly email and social campaigns", "Grew newsletter sign-ups by 40% in one year", "Manage a yearly budget of $60,000"]],
    ["Marketing assistant", "Northbeam Studio", "2019 to 2022", ["Wrote and scheduled posts for 12 clients", "Built simple reports that clients actually read"]],
  ],
  edu: [["Bachelor of Business (Marketing)", "City University", "2015 to 2018"]],
  skills: ["Campaign planning", "Email marketing", "Canva and Figma", "Google Analytics", "Copywriting", "Budgeting"],
  langs: ["English (fluent)", "Spanish (good)"],
};
export const CV_SAMPLE = CV;
export function cvDocx(v, g, layout = "classic", data = null) {
  const D = data || CV;
  const c = { ...docColors(g), page: "FFFFFF" }; // CVs are printed and emailed: always a white page
  const muted = `<w:color w:val="${c.muted}"/>`;
  const job = ([title, org, when, pts]) =>
    para("Heading3", run([title, org].filter(Boolean).join(", ")), `<w:spacing w:before="200" w:after="20"/>`) +
    (when ? para("", run(when, `${muted}<w:sz w:val="19"/>`), `<w:spacing w:after="60"/>`) : "") +
    (pts || []).map((t) => para("ListBullet", run(t))).join("");
  const edu = ([what, where, when]) => para("Heading3", run(what), `<w:spacing w:before="160" w:after="20"/>`) + ([where, when].some(Boolean) ? para("", run([where, when].filter(Boolean).join(" · "), muted)) : "");
  // A section with nothing in it is left out, heading and all.
  const sec = (title, inner, first) => (inner.length ? [para("Heading2", run(title), first ? `<w:spacing w:before="0"/>` : ""), ...inner] : []);
  const contact = (D.contact || []).filter(Boolean), skills = (D.skills || []).filter(Boolean), langs = (D.langs || []).filter(Boolean);
  const jobs = (D.jobs || []).map(job), edus = (D.edu || []).map(edu);
  const head = [para("Title", run(D.name || "Your name"), `<w:spacing w:after="40"/>`), ...(D.role ? [para("Label", run(D.role), layout === "classic" ? "" : `<w:spacing w:after="280"/>`)] : [])];
  if (layout === "classic") {
    const body = [
      ...head,
      para("", run(contact.join("   ·   "), muted), `<w:pBdr><w:bottom w:val="single" w:sz="8" w:space="10" w:color="${c.accent}"/></w:pBdr><w:spacing w:after="240"/>`),
      ...sec("Profile", D.profile ? [para("", run(D.profile))] : []),
      ...sec("Experience", jobs),
      ...sec("Education", edus),
      ...sec("Skills", skills.length ? [para("", run(skills.join("  ·  ")))] : []),
      ...sec("Languages", langs.length ? [para("", run(langs.join("  ·  ")))] : []),
    ].join("");
    return wordPackage(v, g, c, body, 1000);
  }
  // Sidebar: one table, two columns, the left one shaded.
  const cell = (w, fill, inner) => `<w:tc><w:tcPr><w:tcW w:w="${w}" w:type="dxa"/>${fill ? `<w:shd w:val="clear" w:color="auto" w:fill="${fill}"/>` : ""}<w:tcMar><w:top w:w="340" w:type="dxa"/><w:left w:w="300" w:type="dxa"/><w:bottom w:w="340" w:type="dxa"/><w:right w:w="300" w:type="dxa"/></w:tcMar></w:tcPr>${inner}</w:tc>`;
  const line = (t) => para("", run(t), `<w:spacing w:after="60"/>`);
  const side = [...sec("Contact", contact.map(line), true), ...sec("Skills", skills.map(line), !contact.length), ...sec("Languages", langs.map(line), !contact.length && !skills.length)].join("") || para("", "");
  const main = [...sec("Profile", D.profile ? [para("", run(D.profile))] : [], true), ...sec("Experience", jobs, !D.profile), ...sec("Education", edus, !D.profile && !jobs.length)].join("") || para("", "");
  const body = [
    ...head,
    `<w:tbl><w:tblPr><w:tblW w:w="9900" w:type="dxa"/><w:tblLayout w:type="fixed"/><w:tblLook w:val="0000"/></w:tblPr><w:tblGrid><w:gridCol w:w="3300"/><w:gridCol w:w="6600"/></w:tblGrid><w:tr>${cell(3300, c.surface === "FFFFFF" ? "F4F2EE" : c.surface, side)}${cell(6600, "", main)}</w:tr></w:tbl>`,
    para("", ""),
  ].join("");
  return wordPackage(v, g, c, body, 1000);
}

/* ---------- PowerPoint deck (.pptx) ----------
   16:9, six ready slides drawn in the kit's own colors (screens can
   show dark kits as they are), with the kit's theme inside so new
   slides, charts and tables match too. */
const EMU = 12700; // per point
const P_NS = 'xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"';
const SW = 12192000, SH = 6858000;
function pptxSlides(v, g, site) {
  const t = g.tokens;
  const C = { bg: hex6(t.bgHex), surface: hex6(t.surface), ink: hex6(t.ink), muted: hex6(t.muted), accent: hex6(t.accent), accentInk: hex6(t.accentInk), line: hex6(t.border) };
  let id = 2;
  const rect = (xx, yy, w, hh, fill, round = false) => `<p:sp><p:nvSpPr><p:cNvPr id="${id++}" name="Shape ${id}"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr><p:spPr><a:xfrm><a:off x="${xx}" y="${yy}"/><a:ext cx="${w}" cy="${hh}"/></a:xfrm><a:prstGeom prst="${round ? "roundRect" : "rect"}"><a:avLst/></a:prstGeom><a:solidFill><a:srgbClr val="${fill}"/></a:solidFill><a:ln><a:noFill/></a:ln></p:spPr></p:sp>`;
  // text(x, y, w, h, paragraphs) where a paragraph is { t, size, color, font: "mj"|"mn"|name, bold, align, bullet, caps, space }
  const text = (xx, yy, w, hh, paras, anchor = "t") => `<p:sp><p:nvSpPr><p:cNvPr id="${id++}" name="Text ${id}"/><p:cNvSpPr txBox="1"/><p:nvPr/></p:nvSpPr><p:spPr><a:xfrm><a:off x="${xx}" y="${yy}"/><a:ext cx="${w}" cy="${hh}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom><a:noFill/></p:spPr><p:txBody><a:bodyPr wrap="square" lIns="0" tIns="0" rIns="0" bIns="0" anchor="${anchor}"><a:normAutofit/></a:bodyPr><a:lstStyle/>${paras.map((q) => {
    const face = q.font === "mj" ? "+mj-lt" : q.font === "ui" ? x(v.u) : "+mn-lt";
    const ppr = `<a:pPr algn="${q.align || "l"}"${q.bullet ? ' marL="342900" indent="-342900"' : ""}><a:lnSpc><a:spcPct val="${q.font === "mj" ? 95000 : 115000}"/></a:lnSpc><a:spcAft><a:spcPts val="${(q.space ?? 8) * 100}"/></a:spcAft>${q.bullet ? `<a:buClr><a:srgbClr val="${C.accent}"/></a:buClr><a:buFont typeface="Arial"/><a:buChar char="•"/>` : "<a:buNone/>"}</a:pPr>`;
    return `<a:p>${ppr}<a:r><a:rPr lang="en-US" sz="${Math.round(q.size * 100)}"${q.bold ? ' b="1"' : ""}${q.caps ? ' cap="all" spc="200"' : ""} dirty="0"><a:solidFill><a:srgbClr val="${q.color}"/></a:solidFill><a:latin typeface="${face}"/></a:rPr><a:t>${x(q.t)}</a:t></a:r></a:p>`;
  }).join("")}</p:txBody></p:sp>`;
  const M = 72 * EMU * 1.0; // 1 inch margin
  const W = SW - 2 * M;
  const s = site || {};
  const mj = (tt, size, color = C.ink, extra = {}) => ({ t: tt, size, color, font: "mj", bold: (v.dw || 700) >= 600, ...extra });
  const mn = (tt, size, color = C.muted, extra = {}) => ({ t: tt, size, color, font: "mn", ...extra });
  const ui = (tt, size, color = C.accent, extra = {}) => ({ t: tt, size, color, font: "ui", bold: true, caps: true, ...extra });
  const slides = [];
  const slide = (bg, shapes) => { slides.push({ bg, shapes }); id = 2; };
  // 1 title
  slide(C.bg, () => rect(0, SH - 18 * EMU * 2, SW, 36 * EMU, C.accent) + text(M, 1700000, W * 0.8, 600000, [ui(s.note || "Presentation", 14)]) + text(M, 2150000, W * 0.85, 2200000, [mj(s.name || "Your presentation title", 60)]) + text(M, 4500000, W * 0.7, 800000, [mn(s.h || "A short line that says what this is about", 22)]));
  // 2 section
  slide(C.accent, () => text(M, 2300000, W, 500000, [ui("Part one", 14, C.accentInk)]) + text(M, 2800000, W * 0.8, 1600000, [mj("What we do", 54, C.accentInk)]));
  // 3 content with bullets
  slide(C.bg, () => text(M, 700000, W, 900000, [mj(s.h || "The main idea, in one line", 36)]) + text(M, 1900000, W * 0.55, 3800000, [
    mn(s.p || "Explain it in a sentence or two.", 20, C.ink, { space: 16 }),
    mn("Keep each point short", 20, C.ink, { bullet: true }), mn("One idea per slide", 20, C.ink, { bullet: true }), mn("Big words, few of them", 20, C.ink, { bullet: true }),
  ]) + rect(M + W * 0.62, 1900000, W * 0.38, 3600000, C.surface, true) + text(M + W * 0.62 + 300000, 2200000, W * 0.38 - 600000, 3000000, [ui("Tip", 12), mn("Drop a photo or chart here. Insert > Pictures.", 16)]));
  // 4 three columns
  slide(C.surface, () => text(M, 700000, W, 900000, [mj("Three things to remember", 36)]) + [0, 1, 2].map((i) => {
    const cw = (W - 2 * 300000) / 3, cx = M + i * (cw + 300000);
    return rect(cx, 2000000, cw, 3400000, C.bg, true) + text(cx + 280000, 2300000, cw - 560000, 2900000, [mj(String(i + 1).padStart(2, "0"), 40, C.accent), mj(["Clear", "Simple", "Yours"][i], 24, C.ink, { space: 6 }), mn("A short line about this point, two lines at most.", 16)]);
  }).join(""));
  // 5 big number / quote
  slide(C.bg, () => text(M, 1600000, W, 2200000, [mj("“Say the one sentence you want people to remember.”", 44, C.ink, { align: "ctr" })], "ctr") + text(M, 4200000, W, 500000, [ui("Name, role", 14, C.accent, { align: "ctr" })]));
  // 6 thank you
  slide(C.ink === C.bg ? C.accent : C.ink, () => text(M, 2200000, W, 1500000, [mj("Thank you", 66, C.bg, { align: "ctr" })], "ctr") + text(M, 3900000, W, 600000, [mn("your@email.com  ·  yourwebsite.com", 20, C.bg, { align: "ctr" })]));
  return slides.map((sl) => `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<p:sld ${P_NS}><p:cSld><p:bg><p:bgPr><a:solidFill><a:srgbClr val="${sl.bg}"/></a:solidFill><a:effectLst/></p:bgPr></p:bg><p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr>${sl.shapes()}</p:spTree></p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sld>`);
}
export function pptx(v, g, site) {
  const slides = pptxSlides(v, g, site);
  const R = "http://schemas.openxmlformats.org/officeDocument/2006/relationships";
  const rel = (rels) => `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${rels.map(([i, type, target]) => `<Relationship Id="${i}" Type="${R}/${type}" Target="${target}"/>`).join("")}</Relationships>`;
  const emptyTree = `<p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr></p:spTree>`;
  const lvl = (face, size) => `<a:lvl1pPr><a:defRPr sz="${size}" kern="1200"><a:solidFill><a:schemeClr val="tx1"/></a:solidFill><a:latin typeface="${face}"/></a:defRPr></a:lvl1pPr>`;
  const files = [
    { name: "[Content_Types].xml", data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/ppt/presentation.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.presentation.main+xml"/><Override PartName="/ppt/slideMasters/slideMaster1.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slideMaster+xml"/><Override PartName="/ppt/slideLayouts/slideLayout1.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slideLayout+xml"/><Override PartName="/ppt/theme/theme1.xml" ContentType="application/vnd.openxmlformats-officedocument.theme+xml"/><Override PartName="/ppt/presProps.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.presProps+xml"/><Override PartName="/ppt/viewProps.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.viewProps+xml"/><Override PartName="/ppt/tableStyles.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.tableStyles+xml"/>${slides.map((_, i) => `<Override PartName="/ppt/slides/slide${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slide+xml"/>`).join("")}</Types>` },
    { name: "_rels/.rels", data: rel([["rId1", "officeDocument", "ppt/presentation.xml"]]) },
    { name: "ppt/presentation.xml", data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<p:presentation ${P_NS} saveSubsetFonts="1"><p:sldMasterIdLst><p:sldMasterId id="2147483648" r:id="rId1"/></p:sldMasterIdLst><p:sldIdLst>${slides.map((_, i) => `<p:sldId id="${256 + i}" r:id="rId${10 + i}"/>`).join("")}</p:sldIdLst><p:sldSz cx="${SW}" cy="${SH}"/><p:notesSz cx="6858000" cy="9144000"/></p:presentation>` },
    { name: "ppt/_rels/presentation.xml.rels", data: rel([["rId1", "slideMaster", "slideMasters/slideMaster1.xml"], ["rId2", "theme", "theme/theme1.xml"], ["rId3", "presProps", "presProps.xml"], ["rId4", "viewProps", "viewProps.xml"], ["rId5", "tableStyles", "tableStyles.xml"], ...slides.map((_, i) => [`rId${10 + i}`, "slide", `slides/slide${i + 1}.xml`])]) },
    { name: "ppt/presProps.xml", data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<p:presentationPr ${P_NS}/>` },
    { name: "ppt/viewProps.xml", data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<p:viewPr ${P_NS}><p:normalViewPr><p:restoredLeft sz="15620"/><p:restoredTop sz="94660"/></p:normalViewPr><p:gridSpacing cx="76200" cy="76200"/></p:viewPr>` },
    { name: "ppt/tableStyles.xml", data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<a:tblStyleLst xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" def="{5C22544A-7EE6-4342-B048-85BDC9FD1C3A}"/>` },
    { name: "ppt/theme/theme1.xml", data: themeXML(v, g) },
    { name: "ppt/slideMasters/slideMaster1.xml", data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<p:sldMaster ${P_NS}><p:cSld><p:bg><p:bgPr><a:solidFill><a:srgbClr val="${hex6(g.tokens.bgHex)}"/></a:solidFill><a:effectLst/></p:bgPr></p:bg>${emptyTree}</p:cSld><p:clrMap bg1="lt1" tx1="dk1" bg2="lt2" tx2="dk2" accent1="accent1" accent2="accent2" accent3="accent3" accent4="accent4" accent5="accent5" accent6="accent6" hlink="hlink" folHlink="folHlink"/><p:sldLayoutIdLst><p:sldLayoutId id="2147483649" r:id="rId1"/></p:sldLayoutIdLst><p:txStyles><p:titleStyle>${lvl("+mj-lt", 4400)}</p:titleStyle><p:bodyStyle>${lvl("+mn-lt", 2000)}</p:bodyStyle><p:otherStyle>${lvl("+mn-lt", 1800)}</p:otherStyle></p:txStyles></p:sldMaster>` },
    { name: "ppt/slideMasters/_rels/slideMaster1.xml.rels", data: rel([["rId1", "slideLayout", "../slideLayouts/slideLayout1.xml"], ["rId2", "theme", "../theme/theme1.xml"]]) },
    { name: "ppt/slideLayouts/slideLayout1.xml", data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<p:sldLayout ${P_NS} type="blank" preserve="1"><p:cSld name="Blank">${emptyTree}</p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sldLayout>` },
    { name: "ppt/slideLayouts/_rels/slideLayout1.xml.rels", data: rel([["rId1", "slideMaster", "../slideMasters/slideMaster1.xml"]]) },
    ...slides.flatMap((xml, i) => [
      { name: `ppt/slides/slide${i + 1}.xml`, data: xml },
      { name: `ppt/slides/_rels/slide${i + 1}.xml.rels`, data: rel([["rId1", "slideLayout", "../slideLayouts/slideLayout1.xml"]]) },
    ]),
  ];
  return zip(files);
}
