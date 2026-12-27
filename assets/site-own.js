/* Font Habibi · sites designed one business at a time.
   Each builder below is its own page: its own structure, menu, first screen, sections and type scale.
   They share only the visitor's words, the kit's fonts and colors, and a reset.
   buildSite() in site-gen.js hands over X (words, tokens, helpers) and gets back { css, body, js }. */

const ic = (d, w = 1.8) => `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const I = {
  phone: `<path d="M5 4h4l2 5-2.500 1.500a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>`,
  check: `<path d="M4 12l5 5L20 6"/>`,
  bed: `<path d="M3 18v-9m0 6h18m0 3v-5a3 3 0 0 0-3-3h-7v5"/><circle cx="7" cy="11" r="2"/>`,
  bath: `<path d="M3 12h18v3a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4v-3zm3 0V6a2 2 0 0 1 4 0M6 19l-1 2m13-2l1 2"/>`,
  car: `<path d="M4 16v-3l2-5h12l2 5v3zm0 0v2h3v-2m10 0v2h3v-2M7.500 13h.01m8.990 0h.01"/>`,
  hammer: `<path d="M13 5l6 6-2 2-2-2-8.500 8.500a1.500 1.500 0 0 1-2-2L13 9l-2-2z"/><path d="M13 5c-2-1.500-5-1.500-7 0"/>`,
  wrench: `<path d="M15 6a4 4 0 0 0-5 5l-6 6a1.500 1.500 0 0 0 2 2l6-6a4 4 0 0 0 5-5l-2.500 2.500-2-2z"/>`,
  ruler: `<path d="M3 17L17 3l4 4L7 21zm5-5l2 2m1-5l2 2m1-5l2 2"/>`,
  bolt: `<path d="M13 2L5 14h6l-1 8 8-12h-6z"/>`,
  drop: `<path d="M12 3s6 6.500 6 11a6 6 0 0 1-12 0c0-4.500 6-11 6-11z"/>`,
  roller: `<path d="M4 4h12v6H4zm12 3h4v6h-8v3m0 0v5"/>`,
  leaf: `<path d="M5 19C5 10 10 5 20 5c0 10-5 15-14 15zm0 0l8-8"/>`,
  home: `<path d="M3 11l9-7 9 7M5 10v10h14V10m-9 10v-6h4v6"/>`,
  shield: `<path d="M12 3l8 3v6c0 5-3.500 8-8 9-4.500-1-8-4-8-9V6zm-3 9l2 2 4-4"/>`,
  pin: `<path d="M12 21s7-6.500 7-12a7 7 0 0 0-14 0c0 5.500 7 12 7 12z"/><circle cx="12" cy="9" r="2.500"/>`,
  clock: `<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>`,
  arrow: `<path d="M5 12h14m-6-6l6 6-6 6"/>`,
  bag: `<path d="M5 8h14l-1 12H6zm4 0V6a3 3 0 0 1 6 0v2"/>`,
  search: `<circle cx="11" cy="11" r="6"/><path d="M16 16l4 4"/>`,
};
const FORMJS = `<script>(function(){[].forEach.call(document.querySelectorAll('form[data-to]'),function(f){f.addEventListener('submit',function(e){e.preventDefault();var b=[].map.call(f.querySelectorAll('[name]'),function(i){return i.dataset.l+': '+i.value}).join('\\n');location.href='mailto:'+f.dataset.to+'?subject='+encodeURIComponent(f.dataset.sub)+'&body='+encodeURIComponent(b)})})})();</scr` + `ipt>`;

const hoursUL = (X) => `<ul>${X.hours.map((l) => { const m = l.split(/:\s(.+)/); return m[1] ? `<li data-d="${X.h(m[0])}" data-t="${X.h(m[1])}"><span>${X.h(m[0])}</span><span>${X.h(m[1])}</span></li>` : `<li><span>${X.h(l)}</span></li>`; }).join("")}</ul>`;
const faqRows = (X) => X.lines(X.c.faq).map((l) => l.split(/\s*\|\s*/)).filter((r) => r[0] && r[1]);
const year = new Date().getFullYear();

/* ============================================================
   1. RESTAURANT · "Flame". One giant word with a 3D burger over it, the burger pulled apart on scroll,
      build your tray on a 3D tray (no price per dish; one general range for the shop), glass hours card.
      The street-at-dusk design it replaced is kept below as restaurantStreet (not in use).
   ============================================================ */
const FLAME_LAYERS = ["bun0", "leaf0", "fillet", "cheese", "tom", "leaf1", "bun1"];
const FLAME_FOODS = [["burger", /burger|stack|roll|sandwich|wrap/], ["chicken", /chicken|chook|wings?/], ["chips", /chips|fries/], ["corn", /corn/], ["rice", /rice/], ["tabouli", /tabouli|tabbouleh|salad|slaw/], ["sauce", /sauce|dip|toum|mayo|gravy|hummus/], ["drink", /drink|soda|juice|cola|coke|water|lemonade|coffee|tea|shake/]];
export const FLAME_FILES = ["burger", "tray", ...FLAME_LAYERS.map((l) => "l-" + l), ...FLAME_FOODS.map((f) => "f-" + f[0])].map((n) => `flame/${n}.webp`);
const FLAME_LABELS = [[3, "R", "Milk bun", "Baked down the road, toasted on the grill."], [2, "L", "Cos lettuce", "Washed and torn by hand, never bagged."], [1, "R", "Tomato", "Three thick slices. Yes, three."], [0, "L", "Cheese", "Melted over the fillet for the last 20 seconds."], [-1, "R", "Chicken thigh", "Marinated overnight, then straight over the coals."], [-2, "L", "More lettuce", "So the bun never goes soggy."], [-3, "R", "The other half", "Buttered. Obviously."]];

function restaurant(X) {
  const { h, c, name, t } = X;
  const A = X.assets + "flame/";
  // the dishes: the full menu if there is one, else the short list. [name, one line, price (only if the owner typed one)]
  let items = X.xkind === "menu" ? X.xr.filter((r) => r.length > 1 && r[0]) : [];
  if (!items.length) items = X.services;
  items = items.slice(0, 16).map((r) => { const k = (FLAME_FOODS.find((f) => f[1].test((r[0] || "").toLowerCase())) || [""])[0]; return [k, r[0] || "", r[1] || "", r[2] || ""]; });
  const words = name.toUpperCase().split(/[^A-Z0-9]+/).filter((w) => w.length > 2);
  const word = words.find((w) => w.length <= 6) || (words[0] || "GRILL").slice(0, 7);
  const wsize = Math.min(37, 180 / word.length), fsize = Math.min(15.4, 205 / Math.max(6, name.length));
  const range = (c.priceRange || "").trim();
  const callHref = X.has("phone") ? `tel:${X.tel(c.phone)}` : X.has("email") ? `mailto:${h(c.email)}` : "";
  const cta = h(c.cta || "Order pick up");
  const f = X.facts;
  const tag = (x) => h(x.filter(Boolean).join(" "));
  const dk = X.dark;
  const body = `
<link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Anton&family=Archivo:ital,wdth,wght@0,100,400..900;1,125,900&display=swap" rel="stylesheet">
<nav class="f-nav"><b class="logo">${X.NM}</b><a class="hide" href="#apart">The burger</a>${items.length ? `<a class="hide" href="#menu">Menu</a>` : ""}<a class="hide" href="#visit">Find us</a><a class="f-btn" href="${items.length ? "#menu" : "#visit"}">${cta}</a></nav>
<header class="f-hero" id="top">
  <div class="f-word" aria-hidden="true">${h(word)}</div>
  <h1 class="f-sr">${h(name)}. ${h(c.tagline || "")}</h1>
  <div class="f-bur"><img src="${h(A)}burger.webp" alt="A flame grilled chicken burger with lettuce, tomato and cheese" width="1500" height="1300"></div>
  ${f[0] ? `<div class="f-tag l">${tag(f[0])}<i></i></div>` : ""}${f[1] ? `<div class="f-tag r">${tag(f[1])}<i></i></div>` : ""}
  ${c.tagline ? `<p class="f-sub">${h(c.tagline)}</p>` : ""}
  <div class="f-glass f-card">${items[0] ? `<h4 class="f-slant">${h(items[0][1])}</h4>` : ""}<p>${h(c.intro || "")}${range ? ` Most meals ${h(range)}.` : ""}</p><a class="f-btn" href="${items.length ? "#menu" : "#visit"}">${items.length ? "Build your tray" : cta}</a></div>
</header>
<section class="f-apart" id="apart"><div class="f-stick">
  <h2 class="f-slant">Pull it<br><em>apart.</em></h2>
  <p class="f-lead">Keep scrolling. Nothing in here comes out of a freezer, and we can prove it one layer at a time.</p>
  <div class="f-stack" id="fstack">${FLAME_LAYERS.map((l, i) => `<img src="${h(A)}l-${l}.webp" alt="" data-k="${i - 3}">`).join("")}</div>
  ${FLAME_LABELS.map(([k, s, b, p]) => `<div class="f-lab ${s}" data-k="${k}"><b>${b}</b><span>${p}</span></div>`).join("")}
</div></section>
${items.length ? `<section class="f-menu" id="menu">
  <h2 class="f-slant">${(() => { const w = h(c.extraTitle && X.xkind === "menu" ? c.extraTitle : c.servicesTitle || "On the grill").split(" "); const l = w.pop(); return `${w.join(" ")} <em>${l}</em>`; })()}</h2>
  <div class="f-build"><div class="f-foods" id="ffoods">${items.map((r, i) => `<button data-i="${i}" data-n="${h(r[1])}"><i></i>${r[0] ? `<img src="${h(A)}f-${r[0]}.webp" alt="" width="720" height="720" loading="lazy">` : `<em class="f-ini">${h(r[1].trim().charAt(0).toUpperCase())}</em>`}<b>${h(r[1])}</b>${r[2] ? `<span>${h(r[2])}</span>` : ""}${r[3] ? `<span class="f-pr">${h(r[3])}</span>` : ""}</button>`).join("")}</div>
  <div class="f-glass f-tray"><h3 class="f-slant">Your tray</h3><div class="f-well" id="fwell"><img class="t" src="${h(A)}tray.webp" alt="" width="1500" height="900"><b>Tap food to fill your tray</b></div><ul id="ftl"></ul>
  <div class="f-tot">${range ? `<span class="f-range"><b class="f-slant">${h(range)}</b>for most meals</span>` : "<span></span>"}<span><button class="f-btn ghost" id="ftc">Clear</button>${callHref ? ` <a class="f-btn" id="fto" href="${callHref}">${X.has("phone") ? "Call" : "Email"} with this order</a>` : ""}</span></div></div></div>
</section>` : ""}
<section class="f-visit" id="visit">
  <div><h2 class="f-slant">Come <em>hungry.</em></h2>${c.about ? `<p class="f-about">${h(c.about)}</p>` : ""}</div>
  <div class="f-glass"><p class="open" hidden></p>
  ${X.has("address") ? `<h4>Where</h4><p><a href="${X.mapURL(c.address)}" target="_blank" rel="noopener">${h(c.address)}</a></p>` : ""}
  ${X.has("phone") ? `<h4>Call</h4><p><a href="tel:${X.tel(c.phone)}">${h(c.phone)}</a></p>` : ""}
  ${X.hours.length ? `<div class="hours"><h4>${h(c.hoursTitle || "Hours")}</h4>${hoursUL(X)}</div>` : ""}
  ${callHref ? `<a class="f-btn" href="${callHref}">${cta}</a>` : ""}</div>
</section>
<footer class="f-foot"><div class="f-big">${h(name.toUpperCase())}</div><p><span>© ${year} ${h(name)}</span><span>${[c.address, c.phone].filter(Boolean).map(h).join(" · ")}</span></p></footer>`;
  const bg1 = dk ? X.mix(t.bgHex, "#ffffff", 0.1) : X.mix(t.bgHex, "#ffffff", 0.55);
  const css = `
body{--bg1:${bg1};--bg2:var(--bg);--word:var(--accent);--glass:${dk ? "rgba(255,255,255,.09)" : "rgba(255,255,255,.45)"};--edge:${dk ? "rgba(255,255,255,.22)" : "rgba(255,255,255,.8)"};--glow:${X.mix(t.accent, "#000000", 0.3)}38;font-family:Archivo,var(--f-body);font-size:16px;line-height:1.45}
a{text-decoration:none}
.notice{position:relative;z-index:60}
.f-slant{font-family:Archivo,var(--f-ui);font-style:italic;font-weight:900;font-stretch:125%;text-transform:uppercase;letter-spacing:-.02em}
.f-sr{position:absolute;left:-9999px}
.f-nav{position:absolute;top:0;left:0;right:0;display:flex;align-items:center;gap:30px;padding:20px 4vw;font-weight:600;font-size:15px;z-index:50}
.notice ~ .f-nav{top:38px}
.f-nav .logo{font-size:26px;margin-right:auto;font-family:var(--f-display);font-weight:var(--w-display)}
.f-btn{display:inline-block;padding:12px 22px;border-radius:99px;background:var(--accent);color:var(--accent-ink);font-weight:800;font-size:14px;border:0;cursor:pointer}
.f-btn.ghost{background:none;border:1.5px solid var(--ink);color:var(--ink)}
.f-glass{border-radius:22px;padding:20px 22px;background:var(--glass);backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);border:1px solid var(--edge);box-shadow:0 18px 50px var(--glow),inset 0 1px 0 var(--edge)}
.f-glass h4{font-size:15px;margin-bottom:6px}.f-glass p{font-size:14px;line-height:1.45;margin-bottom:12px}
.f-hero{position:relative;height:100svh;min-height:620px;max-height:1100px;overflow:hidden;background:radial-gradient(70vw 70vh at 50% 62%,var(--bg1),var(--bg2))}
.f-word{position:absolute;left:0;right:0;top:50%;transform:translateY(-62%);text-align:center;font-family:Anton,var(--f-display);font-size:${wsize.toFixed(1)}vw;line-height:.9;color:var(--word);letter-spacing:-.01em;white-space:nowrap;animation:f-rise 1s cubic-bezier(.2,.8,.2,1) both}
@keyframes f-rise{from{transform:translateY(-40%);opacity:0}}
.f-bur{position:absolute;left:50%;bottom:-2svh;width:min(60vw,86svh,940px);transform:translateX(-50%);z-index:5;filter:drop-shadow(0 4vh 3.5vh rgba(60,20,0,.38));animation:f-drop 1.1s .25s cubic-bezier(.3,1.4,.5,1) both}
.f-bur img{width:100%;height:auto;animation:f-bob 6s ease-in-out infinite}
@keyframes f-drop{from{transform:translate(-50%,-90vh)}}
@keyframes f-bob{50%{transform:translateY(-1.2vh) rotate(-.6deg)}}
.f-sub{position:absolute;left:4vw;bottom:5svh;z-index:8;font-family:var(--f-display);font-weight:var(--w-display);font-size:clamp(22px,2.8vw,40px);line-height:1.05;width:min(24vw,340px)}
.f-card{position:absolute;right:4vw;bottom:5svh;width:300px;z-index:8}
.f-tag{position:absolute;z-index:8;font-size:14px;font-weight:600;line-height:1.3;width:180px}
.f-tag i{position:absolute;height:1.5px;background:var(--ink);top:10px;width:9vw}
.f-tag i:after{content:"";position:absolute;width:7px;height:7px;border-radius:9px;background:var(--ink);top:-3px}
.f-tag.l{left:calc(50% - min(22.5vw,32svh) - 9vw - 190px);bottom:24svh;text-align:right}.f-tag.l i{left:190px}.f-tag.l i:after{right:0}
.f-tag.r{right:calc(50% - min(22.5vw,32svh) - 9vw - 190px);bottom:37svh}.f-tag.r i{right:190px}.f-tag.r i:after{left:0}
.f-apart{position:relative;height:330vh;background:linear-gradient(var(--bg2),var(--bg1) 30%,var(--bg1) 70%,var(--bg2))}
.f-stick{position:sticky;top:0;height:100svh;overflow:hidden}
.f-apart h2{position:absolute;left:4vw;top:11svh;font-size:clamp(34px,6vw,92px);line-height:.88;z-index:3}
h2 em{color:var(--word);font-style:italic}
.f-lead{position:absolute;left:4vw;bottom:4svh;width:min(250px,20vw);font-size:14px;line-height:1.5;opacity:.8}
.f-stack{position:absolute;left:50%;top:50%;width:min(62vw,88svh);aspect-ratio:1500/1300;transform:translate(-50%,-50%)}
.f-stack img{position:absolute;inset:0;width:100%;will-change:transform;filter:drop-shadow(0 1.6vh 1.4vh rgba(60,20,0,.28))}
.f-lab{position:absolute;z-index:6;width:min(250px,24vw);opacity:0;transition:opacity .35s,transform .35s;transform:translateY(12px)}
.f-lab.on{opacity:1;transform:none}
.f-lab b{display:block;font-size:clamp(15px,1.5vw,21px)}.f-lab span{font-size:14px;line-height:1.4;opacity:.85}
.f-lab.L{left:calc(50% - min(31vw,44svh) - min(250px,24vw) + 2vw);text-align:right}.f-lab.R{left:calc(50% + min(31vw,44svh) - 2vw)}
.f-menu{position:relative;padding:14vh 4vw 12vh;background:var(--bg2)}
.f-menu h2{font-size:clamp(40px,9vw,150px);line-height:.85;text-align:center}
.f-build{display:grid;grid-template-columns:1fr 1.15fr;gap:3vw;padding-top:6vh;align-items:start;max-width:1320px;margin:0 auto}
.f-foods{display:grid;grid-template-columns:repeat(4,1fr);gap:14px}
.f-foods button{position:relative;border:0;background:none;color:inherit;font:inherit;cursor:pointer;text-align:center;padding:0 0 6px}
.f-foods i{display:block;aspect-ratio:1;border-radius:50%;background:radial-gradient(circle at 50% 40%,var(--bg1),transparent 70%),var(--glass);border:1px solid var(--edge);box-shadow:0 10px 26px var(--glow)}
.f-foods img{position:absolute;left:4%;top:-4%;width:92%;height:auto;max-width:none;transition:transform .35s cubic-bezier(.3,1.6,.5,1);filter:drop-shadow(0 10px 8px rgba(60,20,0,.28))}
.f-foods button:hover img,.f-foods button:hover .f-ini{transform:translateY(-8px) scale(1.08)}
.f-ini{position:absolute;left:0;right:0;top:0;aspect-ratio:1;display:grid;place-items:center;font:normal 400 clamp(34px,5vw,64px)/1 Anton,var(--f-display);color:var(--word);transition:transform .35s cubic-bezier(.3,1.6,.5,1)}
.f-foods b{display:block;font-size:14px;margin-top:8px;line-height:1.15}.f-foods span{display:block;font-size:12.5px;opacity:.75;line-height:1.25;margin-top:2px}.f-foods .f-pr{font-weight:800;opacity:1}
.f-tray{position:sticky;top:30px;border-radius:34px;padding:22px}
.f-tray h3{font-size:22px}
.f-well{position:relative;margin:6px -10px 4px;aspect-ratio:1500/900}
.f-well>img.t{position:absolute;inset:0;width:100%;height:100%;filter:drop-shadow(0 22px 18px rgba(40,15,0,.35))}
.f-well>b{position:absolute;left:0;right:0;top:44%;text-align:center;color:#8a7a6a;font-weight:700;font-size:15px;z-index:1;transition:opacity .3s}
.f-well.has>b{opacity:0}
.f-well .f{position:absolute;height:auto;max-width:none;transform:translate(-50%,-100%);filter:drop-shadow(0 6px 5px rgba(0,0,0,.35));animation:f-land .55s cubic-bezier(.3,1.5,.5,1) both}
.f-well span.f{aspect-ratio:1;border-radius:50%;background:#fffaf0;border:3px solid #fff;display:grid;place-items:center;font:400 clamp(16px,2.4vw,30px)/1 Anton,var(--f-display);color:var(--accent);transform:translate(-50%,-75%) scale(.62,.4)}
@keyframes f-land{from{transform:translate(-50%,-260%) rotate(-25deg);opacity:0}}
.f-range{font-size:14px;line-height:1.35}.f-range b{display:block;font-size:22px}
.f-tot{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap}
.f-tray ul{list-style:none;font-size:13.5px;margin:0 0 12px;opacity:.85;min-height:20px}
.f-visit{position:relative;display:grid;grid-template-columns:1.25fr 1fr;gap:4vw;align-items:center;padding:13vh 4vw;background:radial-gradient(60vw 60vh at 25% 50%,var(--bg1),var(--bg2))}
.f-visit h2{font-size:clamp(46px,10.5vw,170px);line-height:.82}.f-visit h2 em{display:block}
.f-about{margin-top:26px;max-width:520px;font-size:17px}
.f-visit .f-glass{padding:30px}.f-visit .f-glass h4{margin-top:4px;font-weight:800}.f-visit .f-glass p{font-size:16px}
.hours ul{list-style:none;margin:0 0 18px;font-size:15px}.hours li{display:flex;justify-content:space-between;gap:18px;padding:3px 0}.hours li.today{font-weight:800}
.open{display:inline-block;padding:5px 12px;border-radius:99px;background:var(--accent);color:var(--accent-ink);font-size:12px!important;font-weight:800}
.f-foot{padding:6vh 4vw 3vh;background:var(--bg2);overflow:hidden}
.f-big{font-family:Anton,var(--f-display);font-size:${fsize.toFixed(1)}vw;line-height:.9;color:var(--word);white-space:nowrap;text-align:center}
.f-foot p{display:flex;justify-content:space-between;gap:20px;font-size:13px;margin-top:3vh;opacity:.75;flex-wrap:wrap}
@media (max-width:760px){
 .f-nav{gap:12px;padding:14px 5vw}.f-nav .hide{display:none}.f-nav .logo{font-size:21px}
 .f-word{font-size:${Math.min(44, 196 / word.length).toFixed(1)}vw;top:30%}
 .f-bur{width:100vw;bottom:calc(5svh + 205px)}
 .f-tag{display:none}
 .f-sub{left:5vw;right:5vw;width:auto;bottom:calc(5svh + 150px);font-size:24px;text-align:center}
 .f-card{left:5vw;right:5vw;width:auto;bottom:3svh;padding:14px 18px}.f-card p{margin-bottom:8px}
 .f-apart h2{top:9svh;left:5vw}.f-lead{display:none}
 .f-stack{width:118vw;transform:translate(-50%,-40%)}
 .f-lab{width:44vw}.f-lab.L{left:4vw;text-align:left}.f-lab.R{left:auto;right:4vw;text-align:right}
 .f-lab span{display:none}.f-lab b{background:var(--glass);border:1px solid var(--edge);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);display:inline-block;padding:6px 12px;border-radius:99px;font-size:14px}
 .f-build{grid-template-columns:1fr}.f-foods{gap:10px}.f-foods b{font-size:12px}.f-foods span:not(.f-pr){display:none}.f-tray{position:static;padding:16px}
 .f-visit{grid-template-columns:1fr}
}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}`;
  const js = `<script>(function(){
var sec=document.getElementById('apart'),stack=document.getElementById('fstack'),imgs=[].slice.call(stack.querySelectorAll('img')),labs=[].slice.call(document.querySelectorAll('.f-lab')),tick=0;
function draw(){tick=0;var r=sec.getBoundingClientRect(),vh=innerHeight,p=Math.min(1,Math.max(0,-r.top/(r.height-vh)));
 var open=Math.min(1,p/.6),e=open*open*(3-2*open),hh=stack.offsetHeight,gap=hh*.098*e,sr=stack.getBoundingClientRect(),st=stack.parentNode.getBoundingClientRect().top;
 imgs.forEach(function(im){im.style.transform='translateY('+(-im.dataset.k*gap)+'px)'});
 labs.forEach(function(l,i){var k=+l.dataset.k;l.style.top=(sr.top-st+hh*(.6-k*.035)-k*gap-14)+'px';l.classList.toggle('on',p>.12+i*.07)})}
function ask(){if(!tick)tick=requestAnimationFrame(draw)}
addEventListener('scroll',ask,{passive:true});addEventListener('resize',ask);draw();
var foods=document.getElementById('ffoods'),well=document.getElementById('fwell');if(!foods)return;
var SL=[[24,50,19],[41.5,50,19],[58.5,50,19],[76,50,19],[19,76,23],[39.5,76,23],[60.5,76,23],[81,76,23]],tray=[],tl=document.getElementById('ftl'),to=document.getElementById('fto'),href=to?to.getAttribute('href'):'';
function upd(){var c={},o=[];tray.forEach(function(n){if(!c[n])o.push(n);c[n]=(c[n]||0)+1});
 tl.textContent='';(o.length?o:['Nothing yet.']).forEach(function(n){var li=document.createElement('li');li.textContent=c[n]?c[n]+' \\u00d7 '+n:n;tl.appendChild(li)});
 well.classList.toggle('has',tray.length>0);
 if(to&&href.indexOf('mailto:')==0)to.href=href+'?subject='+encodeURIComponent('Order for pick up')+'&body='+encodeURIComponent(o.map(function(n){return c[n]+' x '+n}).join('\\n'))}
foods.onclick=function(e){var b=e.target.closest('button');if(!b)return;if(tray.length>=SL.length){well.animate([{transform:'translateX(-6px)'},{transform:'translateX(6px)'},{transform:'none'}],{duration:220});return}
 var p=SL[tray.length],im=b.querySelector('img'),g;tray.push(b.dataset.n);
 if(im){g=document.createElement('img');g.src=im.src;g.alt=''}else{g=document.createElement('span');g.textContent=b.querySelector('.f-ini').textContent}
 g.className='f';g.style.left=p[0]+'%';g.style.top=p[1]+'%';g.style.width=p[2]+'%';g.style.zIndex=p[1]>60?3:2;well.appendChild(g);upd()};
document.getElementById('ftc').onclick=function(){tray=[];[].slice.call(well.querySelectorAll('.f')).forEach(function(n){n.remove()});upd()};upd();
})();</scr` + `ipt>`;
  return { css, body, js };
}

/* ============================================================
   1b. RESTAURANT (old, not in use) · a street at dusk, then a printed menu. Centered, serif, short.
   ============================================================ */
function restaurantStreet(X) {
  const { h, c, name, NM, t } = X;
  const groups = []; let cur = null;
  if (X.xkind === "menu") X.xr.forEach((r) => { if (r.length === 1) { cur = { t: r[0], items: [] }; groups.push(cur); } else { if (!cur) { cur = { t: "", items: [] }; groups.push(cur); } cur.items.push(r); } });
  if (!groups.length && X.services.length) groups.push({ t: "", items: X.services });
  const to = c.email || "";
  const times = ["5:30 pm", "6:00 pm", "6:30 pm", "7:00 pm", "7:30 pm", "8:00 pm", "8:30 pm"];
  const book = to ? `<form class="r-book" id="book" data-to="${h(to)}" data-sub="${h("Table booking: " + name)}">
<label><span>Date</span><input type="date" name="d" data-l="Date" required></label>
<label><span>Time</span><select name="t" data-l="Time">${times.map((x) => `<option>${x}</option>`).join("")}</select></label>
<label><span>Guests</span><select name="g" data-l="Guests">${[2, 1, 3, 4, 5, 6, 7, 8].map((n) => `<option>${n}</option>`).join("")}<option>9 or more</option></select></label>
<label class="w"><span>Name and phone</span><input name="n" data-l="Name and phone" placeholder="Sam, 0400 000 000" required></label>
<button>${h(c.cta || "Book a table")}</button></form>` : X.has("phone") ? `<div class="r-book r-call" id="book"><span>${h(c.cta || "Book a table")}</span><a href="tel:${X.tel(c.phone)}">${h(c.phone)}</a></div>` : "";
  const faq = faqRows(X);
  const body = `
<header class="r-top">
  <nav>${groups.length ? `<a href="#menu">Menu</a>` : ""}<a href="#visit">Hours</a><a href="#visit">Find us</a></nav>
  <a class="logo" href="#top">${NM}</a>
  <div class="r-r">${X.has("phone") ? `<a class="r-tel" href="tel:${X.tel(c.phone)}">${h(c.phone)}</a>` : ""}<a class="r-btn" href="#book">${h(c.cta || "Book a table")}</a></div>
</header>
<section class="r-hero${X.WORLD ? "" : " flat"}" id="top">
  ${X.worldHTML}
  <div class="r-shade"></div>
  <div class="r-txt">
    <p class="open" hidden></p>
    <h1>${h(c.tagline || name)}</h1>
    ${c.intro ? `<p class="r-in">${h(c.intro)}</p>` : ""}
  </div>
  ${book}
</section>
${groups.length ? `<section class="r-menu" id="menu"><div class="r-paper">
  <p class="r-orn" aria-hidden="true">❦</p>
  <h2>${h(c.extraTitle && X.xkind === "menu" ? c.extraTitle : c.servicesTitle || "Menu")}</h2>
  <div class="r-cols">${groups.map((g) => `<div class="r-grp">${g.t ? `<h3>${h(g.t)}</h3>` : ""}<ul>${g.items.map((r) => `<li><div><b>${h(r[0])}</b><i></i>${r[2] ? `<span>${h(r[2])}</span>` : ""}</div>${r[1] ? `<p>${h(r[1])}</p>` : ""}</li>`).join("")}</ul></div>`).join("")}</div>
  <p class="r-note">Tell us about allergies when you book. The menu moves with the season.</p>
</div></section>` : ""}
${c.about ? `<section class="r-about"><p class="r-eyebrow">${h(c.aboutTitle || "About us")}</p><p class="r-say">${h(c.about)}</p>${X.facts.length ? `<p class="r-facts">${X.facts.map(([n, l]) => `<span><b>${h(n)}</b> ${h(l)}</span>`).join("")}</p>` : ""}</section>` : ""}
<section class="r-visit" id="visit">
  ${X.hours.length ? `<div class="hours"><h3>${h(c.hoursTitle || "Kitchen hours")}</h3>${hoursUL(X)}</div>` : ""}
  ${X.has("address") ? `<div><h3>Find us</h3><p class="r-big">${h(c.address)}</p><a href="${X.mapURL(c.address)}" target="_blank" rel="noopener">Open the map</a></div>` : ""}
  ${X.has("phone") || X.has("email") ? `<div><h3>Bookings</h3>${X.has("phone") ? `<p class="r-big"><a href="tel:${X.tel(c.phone)}">${h(c.phone)}</a></p>` : ""}${X.has("email") ? `<a href="mailto:${h(c.email)}">${h(c.email)}</a>` : ""}</div>` : ""}
</section>
${faq.length ? `<section class="r-faq"><h2>${h(c.faqTitle || "Good to know")}</h2><dl>${faq.map(([q, a]) => `<div><dt>${h(q)}</dt><dd>${h(a)}</dd></div>`).join("")}</dl></section>` : ""}
<footer class="r-foot"><span class="logo">${NM}</span><p>${[c.address, c.phone].filter(Boolean).map(h).join(" · ")}</p><p>© ${year} ${h(name)}</p></footer>
<div class="r-dock"><a href="#book">${h(c.cta || "Book a table")}</a>${X.has("phone") ? `<a class="alt" href="tel:${X.tel(c.phone)}">Call</a>` : ""}</div>`;
  const css = `
body{font-size:17px}
h1,h2,h3,.logo{font-family:var(--f-display);font-weight:var(--w-display);line-height:1.1}
.r-top{position:absolute;z-index:5;left:0;right:0;top:0;display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:20px;padding:22px 40px;color:#fff}
.notice + .r-top{top:auto}
.r-top nav{display:flex;gap:28px}
.r-top a{text-decoration:none;font:600 14px var(--f-ui);letter-spacing:.14em;text-transform:uppercase}
.r-top .logo{font-size:30px;letter-spacing:0;text-transform:none;text-align:center}
.r-r{display:flex;justify-content:flex-end;align-items:center;gap:22px}
.r-btn{border:1px solid rgba(255,255,255,.8);padding:12px 20px;border-radius:99px}
.r-btn:hover{background:#fff;color:#221a2e}
.r-hero{position:relative;overflow:hidden;isolation:isolate;min-height:clamp(640px,100svh,1040px);background:#151b4d;color:#fff;display:flex;flex-direction:column;justify-content:flex-end;padding:0 40px 40px}
.r-hero.flat{background:linear-gradient(160deg,${X.mix(t.accent, "#1a1230", 0.55)},#1a1230)}
.r-shade{position:absolute;inset:0;z-index:-1;background:linear-gradient(180deg,rgba(14,10,34,.6) 0,rgba(14,10,34,0) 24%),linear-gradient(0deg,rgba(14,10,34,.88) 0,rgba(14,10,34,.5) 26%,rgba(14,10,34,0) 52%)}
.r-txt{max-width:640px;margin-bottom:26px}
.r-txt h1{font-size:clamp(40px,5.200vw,72px);font-style:italic;font-weight:500;letter-spacing:-.01em;text-shadow:0 2px 24px rgba(10,6,30,.6)}
.r-in{margin-top:14px;font-size:19px;color:rgba(255,255,255,.88);max-width:520px}
.open{display:inline-flex;align-items:center;gap:8px;font:700 13px var(--f-ui);letter-spacing:.06em;margin-bottom:16px;padding:6px 12px;border-radius:99px;background:rgba(255,255,255,.94);color:#221a2e}
.open::before{content:"";width:8px;height:8px;border-radius:50%;background:#9a9a9a}
.open.yes::before{background:#1f9d55}
.r-book{display:grid;grid-template-columns:1fr 1fr .8fr 1.600fr auto;background:var(--surface);color:var(--ink);border-radius:6px;box-shadow:0 20px 50px rgba(10,6,30,.4);overflow:hidden}
.r-book label{display:flex;flex-direction:column;gap:2px;padding:14px 18px;border-right:1px solid var(--line)}
.r-book label span{font:700 11px var(--f-ui);letter-spacing:.14em;text-transform:uppercase;color:var(--muted)}
.r-book input,.r-book select{border:0;background:transparent;font-size:17px;outline:0;min-width:0;width:100%}
.r-book button{border:0;background:var(--accent);color:var(--accent-ink);font:700 15px var(--f-ui);letter-spacing:.08em;text-transform:uppercase;padding:0 30px;cursor:pointer}
.r-call{display:flex;align-items:center;justify-content:space-between;padding:18px 24px;font-size:20px}
.r-call a{font:700 26px var(--f-display);text-decoration:none}
.r-menu{padding:90px 24px;background:${X.mix(t.bgHex, t.ink, 0.05)}}
.r-paper{max-width:980px;margin:0 auto;background:var(--surface);padding:64px 70px 50px;text-align:center;border:1px solid var(--line);outline:1px solid var(--line);outline-offset:-10px;box-shadow:0 30px 60px -30px rgba(0,0,0,.3)}
.r-orn{font-size:30px;color:var(--accent);line-height:1}
.r-paper h2{font-size:clamp(34px,4vw,50px);font-style:italic;font-weight:500;margin:10px 0 44px}
.r-cols{columns:2;column-gap:70px;text-align:left}
.r-grp{break-inside:avoid;margin-bottom:38px}
.r-grp h3{font:700 13px var(--f-ui);letter-spacing:.24em;text-transform:uppercase;color:var(--accent);text-align:center;margin-bottom:18px;display:flex;align-items:center;gap:14px}
.r-grp h3::before,.r-grp h3::after{content:"";flex:1;height:1px;background:var(--line)}
.r-grp ul{list-style:none}
.r-grp li{margin-bottom:16px}
.r-grp li div{display:flex;align-items:baseline;gap:10px}
.r-grp li b{font:600 19px var(--f-display)}
.r-grp li i{flex:1;border-bottom:2px dotted var(--line);transform:translateY(-4px)}
.r-grp li span{font:600 17px var(--f-display)}
.r-grp li p{font-style:italic;color:var(--muted);font-size:15.500px}
.r-note{margin-top:14px;font-size:14px;color:var(--muted);font-style:italic}
.r-about{max-width:820px;margin:0 auto;padding:100px 24px;text-align:center}
.r-eyebrow{font:700 13px var(--f-ui);letter-spacing:.24em;text-transform:uppercase;color:var(--accent);margin-bottom:22px}
.r-say{font:italic 500 clamp(24px,3vw,36px)/1.350 var(--f-display)}
.r-facts{margin-top:34px;display:flex;justify-content:center;flex-wrap:wrap;gap:10px 34px;color:var(--muted)}
.r-facts b{color:var(--ink);font:600 20px var(--f-display)}
.r-visit{max-width:1100px;margin:0 auto 90px;padding:0 24px;display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));border-top:1px solid var(--ink);border-bottom:1px solid var(--ink)}
.r-visit>div{padding:38px 34px;text-align:center}
.r-visit>div+div{border-left:1px solid var(--line)}
.r-visit h3{font:700 13px var(--f-ui);letter-spacing:.24em;text-transform:uppercase;color:var(--accent);margin-bottom:16px}
.r-visit ul{list-style:none}
.r-visit li{display:flex;justify-content:space-between;gap:14px;padding:5px 0;color:var(--muted)}
.r-visit li.today{color:var(--ink);font-weight:700}
.r-big{font:500 24px/1.300 var(--f-display);margin-bottom:10px}
.r-big a{text-decoration:none}
.r-faq{max-width:900px;margin:0 auto 90px;padding:0 24px;text-align:center}
.r-faq h2{font-size:34px;font-style:italic;font-weight:500;margin-bottom:30px}
.r-faq dl{display:grid;grid-template-columns:1fr 1fr;gap:26px 50px;text-align:left}
.r-faq dt{font:600 18px var(--f-display);margin-bottom:4px}
.r-faq dd{color:var(--muted);font-size:16px}
.r-foot{text-align:center;padding:50px 24px 60px;border-top:1px solid var(--line);color:var(--muted);font-size:14px}
.r-foot .logo{display:block;font-size:30px;color:var(--ink);margin-bottom:10px}
.r-dock{display:none}
@media(max-width:820px){
  .r-top{grid-template-columns:1fr auto;padding:16px 18px}
  .r-top nav,.r-tel{display:none}
  .r-top .logo{text-align:left;font-size:23px}
  .r-btn{padding:9px 14px;font-size:12px!important}
  .r-hero{padding:0 16px 20px;min-height:100svh}
  .r-shade{background:linear-gradient(180deg,rgba(14,10,34,.6) 0,rgba(14,10,34,0) 20%),linear-gradient(0deg,rgba(14,10,34,.94) 0,rgba(14,10,34,.72) 44%,rgba(14,10,34,0) 70%)}
  .r-txt h1{font-size:40px}
  .r-in{font-size:16px}
  .r-book{grid-template-columns:1fr 1fr 1fr}
  .r-book label{padding:10px 12px;border-bottom:1px solid var(--line)}
  .r-book label.w,.r-book button{grid-column:1/-1}
  .r-book button{padding:16px}
  .r-book input,.r-book select{font-size:15px}
  .r-menu{padding:40px 12px}
  .r-paper{padding:44px 24px 34px}
  .r-cols{columns:1}
  .r-about{padding:64px 22px}
  .r-visit{margin-bottom:60px}
  .r-visit>div+div{border-left:0;border-top:1px solid var(--line)}
  .r-faq dl{grid-template-columns:1fr}
  .r-foot{padding-bottom:96px}
  .r-dock{display:flex;position:fixed;z-index:9;left:0;right:0;bottom:0;background:var(--surface);border-top:1px solid var(--line);padding:10px;gap:10px}
  .r-dock a{flex:1;text-align:center;padding:14px;border-radius:99px;background:var(--accent);color:var(--accent-ink);font:700 15px var(--f-ui);text-decoration:none}
  .r-dock a.alt{flex:0 0 96px;background:transparent;color:var(--ink);border:1px solid var(--ink)}
}`;
  return { css, body, js: FORMJS };
}

/* ============================================================
   2. REAL ESTATE · a property search. Square, ruled, serif figures, listings first.
   ============================================================ */
/* Listing pictures are Blender renders of four detailed homes (tools/blender/homes.py). */
const HOME_KINDS = ["cottage", "apartment", "modern", "worker"];
export const HOME_FILES = HOME_KINDS.map((k) => `homes/home-${k}.webp`);
const homeIMG = (X, i, unit, alt) => `<img src="${X.h(X.assets)}homes/home-${unit ? "apartment" : HOME_KINDS[i % 4]}.webp" alt="${X.h(alt)}" width="1200" height="800"${i ? ` loading="lazy"` : ""}>`;
function realestate(X) {
  const { h, c, name, NM, t } = X;
  const L = X.xkind === "listings" ? X.xr.map((r, i) => {
    const d = r[1] || "", n = (re) => (d.match(re) || [])[1];
    const bed = n(/(\d+)\s*bed/i), bath = n(/(\d+)\s*bath/i), car = n(/(\d+)\s*car/i);
    const rest = d.replace(/\d+\s*(bed|bath|car)s?[.,]?\s*/gi, "").trim();
    return { addr: r[0], bed, bath, car, rest, price: r[2] || "", tag: r[3] || "", i, unit: /\//.test(r[0]) };
  }) : [];
  const feat = L[0];
  const to = c.email || "";
  const tags = [...new Set(L.map((l) => l.tag).filter(Boolean))];
  const spec = (l) => `<ul class="e-spec">${l.bed ? `<li>${ic(I.bed)}<b>${l.bed}</b><span>bed</span></li>` : ""}${l.bath ? `<li>${ic(I.bath)}<b>${l.bath}</b><span>bath</span></li>` : ""}${l.car ? `<li>${ic(I.car)}<b>${l.car}</b><span>car</span></li>` : ""}</ul>`;
  const pic = (l, hero) => (hero && X.photos.hero?.src ? `<img src="${h(X.photos.hero.src)}" alt="${h(l ? l.addr : name)}">` : !hero && l && X.photos.gallery?.[l.i]?.src ? `<img src="${h(X.photos.gallery[l.i].src)}" alt="${h(l.addr)}">` : homeIMG(X, l ? l.i : 0, l && l.unit, l ? l.addr : name));
  const faq = faqRows(X);
  const body = `
<div class="e-util"><div class="e-in"><span>${h((X.facts[2] || []).join(" ") || "Your local agency")}</span><span>${X.has("phone") ? `<a href="tel:${X.tel(c.phone)}">${h(c.phone)}</a>` : ""}${X.has("email") ? `<a href="mailto:${h(c.email)}">${h(c.email)}</a>` : ""}</span></div></div>
<header class="e-nav"><div class="e-in">
  <a class="logo" href="#top">${NM}</a>
  <nav>${L.length ? `<a href="#homes">Buy</a><a href="#homes">Rent</a><a href="#homes">Sold</a>` : ""}<a href="#sell">Sell</a><a href="#office">Our office</a></nav>
  <a class="e-btn" href="#sell">${h(c.cta || "Get an appraisal")}</a>
</div></header>
<section class="e-hero" id="top"><div class="e-in">
  <div class="e-find">
    <h1>${h(c.tagline || name)}</h1>
    ${c.intro ? `<p>${h(c.intro)}</p>` : ""}
    <form class="e-search" role="search">
      <div class="e-tabs" role="tablist"><button type="button" class="on">Buy</button><button type="button">Rent</button><button type="button">Sold</button></div>
      <div class="e-row"><label>${ic(I.search)}<input type="search" placeholder="Suburb, street or postcode" aria-label="Suburb, street or postcode"></label><select aria-label="Bedrooms"><option value="">Any beds</option><option>1+</option><option>2+</option><option>3+</option><option>4+</option></select><button>Search</button></div>
    </form>
  </div>
  <a class="e-feat" href="#homes">${pic(feat, true)}${feat ? `<span class="e-cap"><small>Featured</small><b>${h(feat.addr)}</b><em>${h(feat.price)}</em></span>` : ""}</a>
</div></section>
${X.facts.length ? `<section class="e-stats"><div class="e-in">${X.facts.map(([n, l]) => `<div><b>${h(n)}</b><span>${h(l)}</span></div>`).join("")}</div></section>` : ""}
${L.length ? `<section class="e-homes" id="homes"><div class="e-in">
  <div class="e-hd"><h2>${h(c.extraTitle || "Homes for sale")}</h2><div class="e-chips"><button class="on" data-f="">All <i>${L.length}</i></button>${tags.map((x) => `<button data-f="${h(x)}">${h(x)}</button>`).join("")}</div></div>
  <div class="e-grid">${L.map((l) => `<article data-tag="${h(l.tag)}" data-bed="${l.bed || 0}" data-q="${h((l.addr + " " + l.rest).toLowerCase())}"><div class="e-pic">${pic(l)}${l.tag ? `<span class="e-tag">${h(l.tag)}</span>` : ""}</div><div class="e-b"><p class="e-price">${h(l.price)}</p><h3>${h(l.addr)}</h3>${spec(l)}${l.rest ? `<p class="e-d">${h(l.rest)}</p>` : ""}<a href="${to ? `mailto:${h(to)}?subject=${encodeURIComponent("Inspection: " + l.addr)}` : "#office"}">Book an inspection</a></div></article>`).join("")}</div>
  <p class="e-none" hidden>No homes match that yet. Tell us what you are after and we will call you first.</p>
</div></section>` : ""}
<section class="e-sell" id="sell"><div class="e-in">
  <div class="e-pitch"><p class="e-eye">Thinking of selling?</p><h2>What is your home worth today?</h2>
    <ol>${(X.services.length ? X.services.slice(0, 4) : [["Tell us the address", "It takes a minute"]]).map((s) => `<li><b>${h(s[0])}</b><span>${h(s[1] || "")}</span></li>`).join("")}</ol></div>
  ${to ? `<form class="e-form" data-to="${h(to)}" data-sub="${h("Appraisal request: " + name)}"><h3>${h(c.cta || "Get an appraisal")}</h3>
    <label>Property address<input name="a" data-l="Address" required placeholder="12 Wattle Lane"></label>
    <div><label>Your name<input name="n" data-l="Name" required></label><label>Phone<input name="p" data-l="Phone" type="tel" required></label></div>
    <label>I want to<select name="w" data-l="I want to"><option>Sell</option><option>Rent it out</option><option>Just know the value</option></select></label>
    <button>Request my appraisal</button><small>Free, no obligation. We reply within one working day.</small></form>` : X.has("phone") ? `<div class="e-form"><h3>${h(c.cta || "Get an appraisal")}</h3><a class="e-callbig" href="tel:${X.tel(c.phone)}">${h(c.phone)}</a></div>` : ""}
</div></section>
<section class="e-office" id="office"><div class="e-in">
  <div class="e-ab"><h2>${h(c.aboutTitle || "About the agency")}</h2><p>${h(c.about || "")}</p>${faq.length ? `<div class="e-faq">${faq.map(([q, a]) => `<details><summary>${h(q)}</summary><p>${h(a)}</p></details>`).join("")}</div>` : ""}</div>
  <aside><h3>Our office</h3>${X.has("address") ? `<p>${ic(I.pin)}<a href="${X.mapURL(c.address)}" target="_blank" rel="noopener">${h(c.address)}</a></p>` : ""}${X.has("phone") ? `<p>${ic(I.phone)}<a href="tel:${X.tel(c.phone)}">${h(c.phone)}</a></p>` : ""}${X.hours.length ? `<div class="hours"><p class="open" hidden></p>${hoursUL(X)}</div>` : ""}</aside>
</div></section>
<footer class="e-foot"><div class="e-in"><div><span class="logo">${NM}</span><p>${h(c.tagline || "")}</p></div><nav><b>Property</b><a href="#homes">Buy</a><a href="#homes">Rent</a><a href="#homes">Sold</a></nav><nav><b>Owners</b><a href="#sell">Sell</a><a href="#sell">Appraisal</a></nav><nav><b>Contact</b>${X.has("phone") ? `<a href="tel:${X.tel(c.phone)}">${h(c.phone)}</a>` : ""}${X.has("email") ? `<a href="mailto:${h(c.email)}">${h(c.email)}</a>` : ""}</nav></div><p class="e-legal">© ${year} ${h(name)}. Prices and details are a guide only.</p></footer>`;
  const css = `
body{font-size:16px}
h1,h2,h3,.logo{font-family:var(--f-display);font-weight:var(--w-display);line-height:1.150}
.e-in{max-width:1240px;margin:0 auto;padding:0 32px}
.e-util{background:var(--ink);color:var(--bg);font:500 13px var(--f-ui)}
.e-util .e-in{display:flex;justify-content:space-between;padding-top:8px;padding-bottom:8px}
.e-util a{text-decoration:none;margin-left:22px}
.e-nav{border-bottom:1px solid var(--line);background:var(--bg);position:sticky;top:0;z-index:8}
.e-nav .e-in{display:flex;align-items:center;gap:40px;height:74px}
.e-nav .logo{font-size:25px;text-decoration:none;margin-right:auto}
.e-nav nav{display:flex;gap:30px}
.e-nav nav a{text-decoration:none;font:600 15px var(--f-ui);padding:26px 0;border-bottom:3px solid transparent}
.e-nav nav a:hover{border-color:var(--accent)}
.e-btn{border:1.500px solid var(--ink);padding:11px 18px;font:700 14px var(--f-ui);text-decoration:none}
.e-btn:hover{background:var(--ink);color:var(--bg)}
.e-hero{background:${X.mix(t.bgHex, t.accent, 0.1)};border-bottom:1px solid var(--line)}
.e-hero .e-in{display:grid;grid-template-columns:5fr 6fr;gap:0;padding:0 0 0 32px;max-width:none;margin-left:max(0px,calc(50% - 620px))}
.e-find{padding:70px 56px 70px 0;align-self:center}
.e-find h1{font-size:clamp(34px,3.800vw,54px);letter-spacing:-.015em}
.e-find>p{margin-top:14px;color:var(--muted);font-size:18px;max-width:440px}
.e-search{margin-top:30px;background:var(--surface);border:1px solid var(--ink);box-shadow:8px 8px 0 ${X.mix(t.bgHex, t.accent, 0.35)}}
.e-tabs{display:flex;border-bottom:1px solid var(--line)}
.e-tabs button{flex:1;border:0;background:transparent;padding:13px;font:700 14px var(--f-ui);cursor:pointer;border-bottom:3px solid transparent;color:var(--muted)}
.e-tabs button.on{color:var(--ink);border-color:var(--accent)}
.e-row{display:flex}
.e-row label{flex:1;display:flex;align-items:center;gap:8px;padding:0 14px;min-width:0}
.e-row label svg{width:18px;height:18px;flex:none;color:var(--muted)}
.e-row input{border:0;outline:0;background:transparent;padding:16px 0;width:100%;min-width:0}
.e-row select{border:0;border-left:1px solid var(--line);background:transparent;padding:0 12px;outline:0}
.e-row button{border:0;background:var(--accent);color:var(--accent-ink);font:700 15px var(--f-ui);padding:0 24px;cursor:pointer}
.e-feat{position:relative;display:block;min-height:480px;overflow:hidden}
.e-feat svg,.e-feat img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.e-cap{position:absolute;left:0;bottom:28px;background:var(--surface);color:var(--ink);padding:16px 26px 16px 22px;border-left:5px solid var(--accent);display:grid;gap:2px}
.e-cap small{font:700 11px var(--f-ui);letter-spacing:.16em;text-transform:uppercase;color:var(--muted)}
.e-cap b{font:var(--w-display) 21px var(--f-display)}
.e-cap em{font-style:normal;font-weight:700}
.e-stats .e-in{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));border-bottom:1px solid var(--line)}
.e-stats .e-in>div{padding:30px 0 30px 28px;border-left:1px solid var(--line);display:grid}
.e-stats .e-in>div:first-child{border-left:0;padding-left:0}
.e-stats b{font:var(--w-display) 40px/1 var(--f-display)}
.e-stats span{color:var(--muted);font:600 13px var(--f-ui);letter-spacing:.1em;text-transform:uppercase;margin-top:6px}
.e-homes{padding:76px 0}
.e-hd{display:flex;align-items:end;justify-content:space-between;gap:20px;flex-wrap:wrap;margin-bottom:30px}
.e-hd h2,.e-ab h2{font-size:clamp(28px,3vw,40px)}
.e-chips{display:flex;gap:8px;flex-wrap:wrap}
.e-chips button{border:1px solid var(--line);background:transparent;padding:8px 14px;font:600 13px var(--f-ui);cursor:pointer}
.e-chips button.on{background:var(--ink);color:var(--bg);border-color:var(--ink)}
.e-chips i{font-style:normal;opacity:.6}
.e-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(270px,1fr));gap:24px}
.e-grid article{border:1px solid var(--line);background:var(--surface);display:flex;flex-direction:column}
.e-grid article[hidden]{display:none}
.e-pic{position:relative;aspect-ratio:3/2;overflow:hidden}
.e-pic svg,.e-pic img{width:100%;height:100%;object-fit:cover}
.e-tag{position:absolute;left:0;top:14px;background:var(--accent);color:var(--accent-ink);font:700 11px var(--f-ui);letter-spacing:.12em;text-transform:uppercase;padding:6px 12px}
.e-b{padding:20px 22px 22px;display:flex;flex-direction:column;gap:8px;flex:1}
.e-price{font:var(--w-display) 26px/1 var(--f-display)}
.e-b h3{font:600 16px var(--f-ui);color:var(--muted)}
.e-spec{list-style:none;display:flex;gap:18px;padding:12px 0;border-top:1px solid var(--line);border-bottom:1px solid var(--line);margin:6px 0}
.e-spec li{display:flex;align-items:center;gap:6px;font-size:14px}
.e-spec svg{width:20px;height:20px;color:var(--muted)}
.e-spec span{color:var(--muted)}
.e-d{font-size:15px;color:var(--muted)}
.e-b>a{margin-top:auto;padding-top:8px;font:700 14px var(--f-ui);text-underline-offset:4px}
.e-none{padding:30px;border:1px dashed var(--line);text-align:center;color:var(--muted)}
.e-sell{background:var(--ink);color:var(--bg);padding:80px 0}
.e-sell .e-in{display:grid;grid-template-columns:1fr 460px;gap:70px;align-items:center}
.e-eye{font:700 12px var(--f-ui);letter-spacing:.2em;text-transform:uppercase;color:${X.mix(t.accent, "#ffffff", 0.35)};margin-bottom:12px}
.e-pitch h2{font-size:clamp(30px,3.600vw,48px);margin-bottom:30px}
.e-pitch ol{list-style:none;counter-reset:n;display:grid;grid-template-columns:1fr 1fr;gap:0 40px}
.e-pitch li{counter-increment:n;display:grid;grid-template-columns:44px 1fr;padding:16px 0;border-top:1px solid rgba(255,255,255,.2)}
.e-pitch li::before{content:"0" counter(n);grid-row:span 2;font:var(--w-display) 20px var(--f-display);opacity:.6}
.e-pitch li b{font:700 17px var(--f-ui)}
.e-pitch li span{grid-column:2;opacity:.72;font-size:15px}
.e-form{background:var(--surface);color:var(--ink);padding:32px;display:grid;gap:14px}
.e-form h3{font-size:24px}
.e-form label{display:grid;gap:5px;font:700 12px var(--f-ui);letter-spacing:.06em;text-transform:uppercase;color:var(--muted)}
.e-form input,.e-form select{border:1px solid var(--line);background:var(--bg);padding:13px;font:16px var(--f-body);color:var(--ink);text-transform:none;letter-spacing:0;width:100%;border-radius:0}
.e-form>div{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.e-form button{border:0;background:var(--accent);color:var(--accent-ink);padding:16px;font:700 16px var(--f-ui);cursor:pointer}
.e-form small{color:var(--muted);font-size:13px}
.e-callbig{font:var(--w-display) 34px var(--f-display);text-decoration:none}
.e-office{padding:80px 0}
.e-office .e-in{display:grid;grid-template-columns:1fr 380px;gap:70px}
.e-ab>p{margin-top:16px;font-size:18px;color:var(--muted);max-width:640px}
.e-faq{margin-top:30px;border-top:1px solid var(--line)}
.e-faq details{border-bottom:1px solid var(--line)}
.e-faq summary{padding:15px 0;font:700 16px var(--f-ui);cursor:pointer}
.e-faq details p{padding:0 0 16px;color:var(--muted)}
.e-office aside{border:1px solid var(--line);padding:28px;align-self:start;background:var(--surface)}
.e-office aside h3{font-size:22px;margin-bottom:14px}
.e-office aside>p{display:flex;gap:10px;align-items:center;padding:8px 0}
.e-office aside svg{width:19px;height:19px;color:var(--accent);flex:none}
.hours{margin-top:12px;border-top:1px solid var(--line);padding-top:12px}
.hours ul{list-style:none}
.hours li{display:flex;justify-content:space-between;padding:5px 0;font-size:15px;color:var(--muted)}
.hours li.today{color:var(--ink);font-weight:700}
.open{font:700 13px var(--f-ui);margin-bottom:6px}
.open.yes{color:#1f8a4c}
.e-foot{border-top:1px solid var(--line);padding:50px 0 30px;font-size:15px}
.e-foot .e-in{display:grid;grid-template-columns:2fr 1fr 1fr 1.300fr;gap:30px}
.e-foot .logo{font-size:24px}
.e-foot p{color:var(--muted);margin-top:6px}
.e-foot nav{display:grid;gap:8px;align-content:start}
.e-foot nav b{font:700 12px var(--f-ui);letter-spacing:.14em;text-transform:uppercase;color:var(--muted)}
.e-foot nav a{text-decoration:none}
.e-legal{max-width:1240px;margin:36px auto 0;padding:18px 32px 0;border-top:1px solid var(--line);font-size:13px}
@media(max-width:900px){
  .e-in{padding:0 18px}
  .e-util span:first-child,.e-nav nav{display:none}
  .e-util a{margin:0 18px 0 0}
  .e-nav .e-in{height:60px;gap:12px}
  .e-nav .logo{font-size:15px;min-width:0}
  .e-btn{padding:8px 10px;font-size:11px;white-space:nowrap}
  .e-hero .e-in{grid-template-columns:1fr;padding:0}
  .e-find{padding:34px 18px 30px}
  .e-find h1{font-size:32px}
  .e-row{flex-wrap:wrap}
  .e-row label{flex:1 0 100%;border-bottom:1px solid var(--line)}
  .e-row select{flex:1;border-left:0;padding:14px}
  .e-row button{padding:14px 26px}
  .e-feat{min-height:250px}
  .e-stats .e-in>div{padding:18px 0 18px 14px}
  .e-stats b{font-size:26px}
  .e-stats span{font-size:11px}
  .e-stats .e-in{grid-template-columns:repeat(3,1fr)}
  .e-homes{padding:46px 0}
  .e-grid{grid-template-columns:1fr;gap:20px}
  .e-sell{padding:50px 0}
  .e-sell .e-in,.e-office .e-in{grid-template-columns:1fr;gap:34px}
  .e-pitch ol{grid-template-columns:1fr}
  .e-form{padding:22px}
  .e-office{padding:50px 0}
  .e-foot .e-in{grid-template-columns:1fr 1fr}
  .e-foot .e-in>div{grid-column:1/-1}
}`;
  const js = `<script>(function(){var g=document.querySelector('.e-grid');if(!g)return;var cards=[].slice.call(g.children),tag='',q='',bed=0,none=document.querySelector('.e-none');function run(){var n=0;cards.forEach(function(a){var ok=(!tag||a.dataset.tag==tag)&&(!q||a.dataset.q.indexOf(q)>-1)&&(+a.dataset.bed>=bed);a.hidden=!ok;if(ok)n++});none.hidden=n>0}[].forEach.call(document.querySelectorAll('.e-chips button'),function(b){b.onclick=function(){tag=b.dataset.f;[].forEach.call(b.parentNode.children,function(x){x.classList.toggle('on',x==b)});run()}});[].forEach.call(document.querySelectorAll('.e-tabs button'),function(b){b.onclick=function(){[].forEach.call(b.parentNode.children,function(x){x.classList.toggle('on',x==b)})}});var f=document.querySelector('.e-search');f.addEventListener('submit',function(e){e.preventDefault();q=f.querySelector('input').value.trim().toLowerCase();bed=parseInt(f.querySelector('select').value)||0;run();document.getElementById('homes').scrollIntoView({behavior:'smooth'})})})();</scr` + `ipt>` + FORMJS;
  return { css, body, js };
}

/* ============================================================
   3. TRADIE · the phone number is the page. Flat color, thick lines, icons, a quote form up top.
   ============================================================ */
function trades(X) {
  const { h, c, name, NM, t } = X;
  const pick = (s) => (/electr|power|light|solar/i.test(s) ? I.bolt : /plumb|leak|drain|water|gas/i.test(s) ? I.drop : /paint|plaster|render/i.test(s) ? I.roller : /deck|pergola|fenc|measure|extension|carpent/i.test(s) ? I.ruler : /garden|lawn|tree|landscap/i.test(s) ? I.leaf : /repair|fix|service|mainten/i.test(s) ? I.wrench : /renov|kitchen|bath|home|house|roof/i.test(s) ? I.home : I.hammer);
  const steps = X.xkind === "steps" ? X.xr : [];
  const to = c.email || "", ph = X.has("phone") ? c.phone : "";
  const faq = faqRows(X);
  const call = ph ? `<a class="t-call" href="tel:${X.tel(ph)}">${ic(I.phone, 2.200)}<span><small>Call now</small><b>${h(ph)}</b></span></a>` : "";
  const body = `
<div class="t-strip"><div class="t-in">${X.facts.map(([n, l]) => `<span>${ic(I.check, 3)}${h(n)} ${h(l)}</span>`).join("")}<span class="open" hidden></span></div></div>
<header class="t-head"><div class="t-in"><a class="logo" href="#top">${NM}</a><nav><a href="#services">${h(c.servicesTitle || "Services")}</a>${steps.length ? `<a href="#how">How it works</a>` : ""}<a href="#about">About</a></nav>${call}</div></header>
<section class="t-hero" id="top"><div class="t-in">
  <div class="t-pitch">
    <p class="t-eye">${h(name)}</p>
    <h1>${h(c.tagline || name)}</h1>
    ${c.intro ? `<p class="t-lead">${h(c.intro)}</p>` : ""}
    ${ph ? `<a class="t-big" href="tel:${X.tel(ph)}">${ic(I.phone, 2.400)}${h(ph)}</a>` : ""}
    ${X.hours.length ? `<p class="t-hrs">${ic(I.clock, 2)}${h(X.hours[0])}</p>` : ""}
  </div>
  ${to ? `<form class="t-quote" id="quote" data-to="${h(to)}" data-sub="${h("Quote request: " + name)}"><h2>${h(c.cta || "Get a free quote")}</h2><p>Three boxes. We call you back today.</p>
    <label>Your name<input name="n" data-l="Name" required></label>
    <label>Phone<input name="p" data-l="Phone" type="tel" required></label>
    <label>${h(c.formAsk || "What needs fixing or building?")}<textarea name="m" data-l="Job" rows="3" required></textarea></label>
    <button>${h(c.cta || "Get a free quote")}${ic(I.arrow, 2.400)}</button></form>` : ""}
</div><div class="t-tape" aria-hidden="true"></div></section>
${X.services.length ? `<section class="t-serv" id="services"><div class="t-in"><h2>${h(c.servicesTitle || "Services")}</h2><div class="t-tiles">${X.services.map((s) => `<a href="#quote"><i>${ic(pick(s[0] + " " + s[1]), 1.700)}</i><b>${h(s[0])}</b><span>${h(s[1] || "")}</span>${s[2] ? `<em>${h(s[2])}</em>` : ""}</a>`).join("")}</div></div></section>` : ""}
${steps.length ? `<section class="t-how" id="how"><div class="t-in"><h2>${h(c.extraTitle || "How a job runs")}</h2><ol>${steps.map((s) => `<li><b>${h(s[0])}</b><span>${h(s[1] || "")}</span></li>`).join("")}</ol></div></section>` : ""}
<section class="t-about" id="about"><div class="t-in">
  <div class="t-seal" aria-hidden="true">${ic(I.shield, 1.500)}<b>${h((X.facts[1] || ["Licensed"])[0])}</b><span>${h((X.facts[1] || ["", "and insured"])[1])}</span></div>
  <div><h2>${h(c.aboutTitle || "About us")}</h2><p>${h(c.about || "")}</p>
  ${faq.length ? `<div class="t-faq">${faq.map(([q, a]) => `<details><summary>${h(q)}</summary><p>${h(a)}</p></details>`).join("")}</div>` : ""}</div>
</div></section>
${ph ? `<section class="t-band"><div class="t-in"><p>Need it sorted?</p><a href="tel:${X.tel(ph)}">${h(ph)}</a></div></section>` : ""}
<footer class="t-foot"><div class="t-in"><div><span class="logo">${NM}</span><p>${h(X.facts.map((f) => f.join(" ")).join(" · "))}</p></div>${X.hours.length ? `<div class="hours"><b>Hours</b>${hoursUL(X)}</div>` : ""}<div><b>Contact</b>${X.has("address") ? `<p><a href="${X.mapURL(c.address)}" target="_blank" rel="noopener">${h(c.address)}</a></p>` : ""}${X.has("email") ? `<p><a href="mailto:${h(c.email)}">${h(c.email)}</a></p>` : ""}<p>© ${year} ${h(name)}</p></div></div></footer>
${ph ? `<div class="t-dock"><a href="tel:${X.tel(ph)}">${ic(I.phone, 2.400)}Call ${h(ph)}</a>${to ? `<a class="alt" href="#quote">Quote</a>` : ""}</div>` : ""}`;
  const A = t.accent, AI = t.accentInk;
  const css = `
body{font-size:17px}
h1,h2,h3,.logo{font-family:var(--f-display);font-weight:800;line-height:1.050;letter-spacing:-.02em}
.t-in{max-width:1180px;margin:0 auto;padding:0 28px}
.t-strip{background:var(--ink);color:var(--bg);font:700 13px var(--f-ui)}
.t-strip .t-in{display:flex;flex-wrap:wrap;gap:6px 26px;padding-top:9px;padding-bottom:9px;align-items:center}
.t-strip span{display:inline-flex;align-items:center;gap:6px}
.t-strip svg{width:14px;height:14px;color:${X.mix(A, "#ffffff", 0.4)}}
.t-strip .open{margin-left:auto}
.t-strip .open.yes::before{content:"";width:9px;height:9px;border-radius:50%;background:#35c46b}
.t-head{background:var(--bg);border-bottom:4px solid var(--ink);position:sticky;top:0;z-index:8}
.t-head .t-in{display:flex;align-items:center;gap:30px;height:84px}
.t-head .logo{font-size:28px;text-decoration:none;margin-right:auto}
.t-head nav{display:flex;gap:26px}
.t-head nav a{font:700 16px var(--f-ui);text-decoration:none}
.t-call{display:flex;align-items:center;gap:12px;background:${A};color:${AI};padding:10px 20px 10px 16px;border-radius:14px;text-decoration:none;border:3px solid var(--ink);box-shadow:4px 4px 0 var(--ink)}
.t-call svg{width:26px;height:26px}
.t-call span{display:grid;line-height:1.100}
.t-call small{font:700 11px var(--f-ui);letter-spacing:.1em;text-transform:uppercase}
.t-call b{font:800 22px var(--f-display)}
.t-hero{background:${A};color:${AI};position:relative}
.t-hero .t-in{display:grid;grid-template-columns:1fr 410px;gap:60px;align-items:center;padding-top:64px;padding-bottom:84px}
.t-eye{display:inline-block;font:800 13px var(--f-ui);letter-spacing:.14em;text-transform:uppercase;border:2px solid currentColor;border-radius:99px;padding:5px 12px;margin-bottom:18px}
.t-hero h1{font-size:clamp(44px,6.200vw,88px)}
.t-lead{margin-top:18px;font-size:21px;line-height:1.400;max-width:540px;font-weight:500}
.t-big{display:inline-flex;align-items:center;gap:14px;margin-top:26px;font:800 clamp(34px,4.600vw,60px)/1 var(--f-display);text-decoration:none;letter-spacing:-.02em;border-bottom:6px solid currentColor;padding-bottom:6px}
.t-big svg{width:.8em;height:.8em}
.t-hrs{display:flex;align-items:center;gap:8px;margin-top:18px;font:700 15px var(--f-ui)}
.t-hrs svg{width:18px;height:18px}
.t-quote{background:var(--surface);color:var(--ink);border:4px solid var(--ink);border-radius:22px;padding:28px;box-shadow:10px 10px 0 var(--ink);display:grid;gap:12px}
.t-quote h2{font-size:30px}
.t-quote>p{color:var(--muted);font-size:15px;margin-top:-6px}
.t-quote label{display:grid;gap:5px;font:700 14px var(--f-ui)}
.t-quote input,.t-quote textarea{border:3px solid var(--ink);border-radius:12px;padding:12px;background:var(--bg);font:17px var(--f-body);width:100%;resize:vertical}
.t-quote button{display:flex;align-items:center;justify-content:center;gap:10px;border:3px solid var(--ink);border-radius:14px;background:${A};color:${AI};font:800 19px var(--f-display);padding:16px;cursor:pointer}
.t-quote button svg{width:22px;height:22px}
.t-tape{position:absolute;left:0;right:0;bottom:0;height:22px;background:repeating-linear-gradient(-45deg,var(--ink) 0 22px,${X.mix(A, "#ffd23a", 0.85)} 22px 44px)}
.t-serv{padding:84px 0}
.t-serv h2,.t-how h2,.t-about h2{font-size:clamp(34px,4.200vw,54px);margin-bottom:34px}
.t-tiles{display:grid;grid-template-columns:repeat(4,1fr);gap:18px}
.t-tiles a{border:4px solid var(--ink);border-radius:22px;padding:24px 22px 26px;text-decoration:none;display:grid;gap:6px;align-content:start;background:var(--surface);transition:transform .15s,box-shadow .15s}
.t-tiles a:hover{transform:translate(-3px,-3px);box-shadow:7px 7px 0 var(--ink)}
.t-tiles i{width:74px;height:74px;border-radius:18px;background:${A};color:${AI};display:grid;place-items:center;margin-bottom:12px;border:3px solid var(--ink)}
.t-tiles svg{width:40px;height:40px}
.t-tiles b{font:800 23px/1.100 var(--f-display)}
.t-tiles span{color:var(--muted);font-size:15.500px;line-height:1.400}
.t-tiles em{font:800 15px var(--f-ui);font-style:normal;margin-top:4px}
.t-how{padding:80px 0;background:${X.mix(t.bgHex, t.ink, 0.07)};border-top:4px solid var(--ink);border-bottom:4px solid var(--ink)}
.t-how ol{list-style:none;counter-reset:s;display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:0}
.t-how li{counter-increment:s;position:relative;padding:70px 26px 0 0;display:grid;gap:6px;align-content:start}
.t-how li::before{content:counter(s);position:absolute;left:0;top:0;width:54px;height:54px;border-radius:50%;background:var(--ink);color:var(--bg);display:grid;place-items:center;font:800 24px var(--f-display);z-index:1}
.t-how li::after{content:"";position:absolute;left:54px;right:0;top:25px;border-top:4px dashed var(--ink)}
.t-how li:last-child::after{display:none}
.t-how li b{font:800 21px var(--f-display)}
.t-how li span{color:var(--muted);font-size:15.500px}
.t-about{padding:84px 0}
.t-about .t-in{display:grid;grid-template-columns:260px 1fr;gap:64px;align-items:start}
.t-seal{aspect-ratio:1;border-radius:50%;border:5px solid var(--ink);outline:3px dashed var(--ink);outline-offset:-16px;background:${A};color:${AI};display:grid;place-items:center;align-content:center;text-align:center;transform:rotate(-8deg)}
.t-seal svg{width:60px;height:60px}
.t-seal b{font:800 28px/1 var(--f-display);margin-top:6px}
.t-seal span{font:700 14px var(--f-ui);text-transform:uppercase;letter-spacing:.1em}
.t-about p{font-size:20px;line-height:1.500;max-width:660px}
.t-faq{margin-top:30px;display:grid;gap:10px;max-width:700px}
.t-faq details{border:3px solid var(--ink);border-radius:14px;padding:0 18px;background:var(--surface)}
.t-faq summary{padding:14px 0;font:800 17px var(--f-ui);cursor:pointer}
.t-faq details p{font-size:16px;padding-bottom:14px;color:var(--muted)}
.t-band{background:var(--ink);color:var(--bg);padding:54px 0;text-align:center}
.t-band p{font:800 22px var(--f-display);opacity:.75}
.t-band a{font:800 clamp(46px,9vw,120px)/1 var(--f-display);letter-spacing:-.03em;text-decoration:none;color:${X.mix(A, "#ffffff", 0.3)}}
.t-foot{padding:46px 0 40px;font-size:15px}
.t-foot .t-in{display:grid;grid-template-columns:1.400fr 1fr 1fr;gap:40px}
.t-foot .logo{font-size:26px}
.t-foot p{color:var(--muted);margin-top:6px}
.t-foot b{font:800 13px var(--f-ui);letter-spacing:.12em;text-transform:uppercase}
.t-foot ul{list-style:none;margin-top:6px}
.t-foot li{display:flex;justify-content:space-between;gap:12px;color:var(--muted);padding:2px 0}
.t-foot li.today{color:var(--ink);font-weight:700}
.t-dock{display:none}
@media(max-width:900px){
  .t-in{padding:0 16px}
  .t-strip span:nth-child(n+3):not(.open){display:none}
  .t-head .t-in{height:64px;gap:10px}
  .t-head nav{display:none}
  .t-head .logo{font-size:21px}
  .t-call{padding:6px 10px;border-radius:10px;border-width:2px;box-shadow:3px 3px 0 var(--ink);gap:6px}
  .t-call small{display:none}
  .t-call b{font-size:14px;white-space:nowrap}
  .t-head .logo .wm{font-size:.78em}
  .t-call svg{width:17px;height:17px}
  .t-hero .t-in{grid-template-columns:1fr;gap:30px;padding-top:34px;padding-bottom:56px}
  .t-hero h1{font-size:44px}
  .t-lead{font-size:18px}
  .t-big{font-size:36px}
  .t-quote{padding:20px;box-shadow:6px 6px 0 var(--ink)}
  .t-serv,.t-how,.t-about{padding:50px 0}
  .t-tiles{grid-template-columns:1fr 1fr;gap:12px}
  .t-tiles a{padding:16px 14px;border-width:3px;border-radius:16px}
  .t-tiles i{width:54px;height:54px;border-radius:14px}
  .t-tiles svg{width:30px;height:30px}
  .t-tiles b{font-size:18px}
  .t-how ol{grid-template-columns:1fr}
  .t-how li{padding:4px 0 26px 72px}
  .t-how li::after{left:25px;right:auto;top:54px;bottom:0;border-top:0;border-left:4px dashed var(--ink)}
  .t-about .t-in{grid-template-columns:1fr;gap:30px}
  .t-seal{width:170px}
  .t-about p{font-size:18px}
  .t-foot .t-in{grid-template-columns:1fr;gap:24px}
  .t-foot{padding-bottom:100px}
  .t-dock{display:flex;gap:8px;position:fixed;z-index:9;left:0;right:0;bottom:0;padding:10px;background:var(--bg);border-top:4px solid var(--ink)}
  .t-dock a{flex:1;display:flex;align-items:center;justify-content:center;gap:8px;background:${A};color:${AI};border:3px solid var(--ink);border-radius:14px;padding:13px;font:800 17px var(--f-display);text-decoration:none}
  .t-dock svg{width:20px;height:20px}
  .t-dock a.alt{flex:0 0 96px;background:var(--surface);color:var(--ink)}
}`;
  return { css, body, js: FORMJS };
}

/* ============================================================
   4. FASHION STORE · a quiet lookbook. White space, thin small type, tall pictures, no boxes.
   ============================================================ */
/* The clothes are Blender renders: one dress form, and every top and skirt as its own see-through picture in white
   cloth from the same camera (tools/blender/dress.py). The page stacks them and tints each to any color. */
const W_TOPS = { tee: "T-shirt", blouse: "Blouse", boat: "Tank top", cami: "Camisole", halter: "Halter top" };
const W_SLEEVED = ["tee", "blouse"];   // these have a second picture for the sleeves, drawn over the skirt
const W_PANTS = ["wide", "slim"];
const W_JACKETS = { "": "No jacket", jacket: "Jacket" };
const W_SKIRTS = { midi: "Midi skirt", mini: "Mini skirt", maxi: "Maxi skirt", pencil: "Pencil skirt", wide: "Wide trousers", slim: "Slim trousers" };
const W_FABS = { silk: "Silk", linen: "Linen", velvet: "Velvet" };
const W_COLS = [["Ivory", "#efe6d6"], ["Sand", "#d9c3a0"], ["Blush", "#e3b4a6"], ["Terracotta", "#b4543c"], ["Wine", "#5a2340"], ["Forest", "#1f5a48"], ["Sage", "#8f9c8a"], ["Sky", "#8fb0d0"], ["Navy", "#2f4a78"], ["Mustard", "#c9a24a"], ["Charcoal", "#3a3f47"]];
const W_LOOKS = [
  ["Evening", { t: "halter", tf: "silk", tc: "#1f5a48", k: "maxi", kf: "silk", kc: "#1f5a48", j: "", jf: "velvet", jc: "#3a3f47" }],
  ["Weekend", { t: "tee", tf: "linen", tc: "#efe6d6", k: "wide", kf: "linen", kc: "#2f4a78", j: "", jf: "linen", jc: "#d9c3a0" }],
  ["Office", { t: "blouse", tf: "silk", tc: "#efe6d6", k: "slim", kf: "linen", kc: "#3a3f47", j: "jacket", jf: "linen", jc: "#3a3f47" }],
  ["Garden party", { t: "cami", tf: "silk", tc: "#e3b4a6", k: "midi", kf: "silk", kc: "#e3b4a6", j: "", jf: "linen", jc: "#efe6d6" }],
  ["Night out", { t: "halter", tf: "velvet", tc: "#5a2340", k: "mini", kf: "velvet", kc: "#5a2340", j: "", jf: "velvet", jc: "#3a3f47" }],
  ["Gallery", { t: "boat", tf: "velvet", tc: "#b4543c", k: "midi", kf: "linen", kc: "#efe6d6", j: "jacket", jf: "velvet", jc: "#5a2340" }],
];
const wBottom = (k, f) => `w-${W_PANTS.includes(k) ? "pants" : "skirt"}-${k}-${f}`;
export const WARDROBE_FILES = ["w-base", ...Object.keys(W_FABS).flatMap((f) => [...Object.keys(W_TOPS).map((t) => `w-top-${t}-${f}`), ...W_SLEEVED.map((t) => `w-slv-${t}-${f}`), ...Object.keys(W_SKIRTS).map((k) => wBottom(k, f)), `w-jacket-${f}`])].map((n) => `wardrobe/${n}.webp`);
const WARDJS = `<script>(function(){var W=document.querySelector('.f-ward');if(!W)return;var B=W.dataset.base,cache={},tmp=document.createElement('canvas'),tx=tmp.getContext('2d');
function im(n){return cache[n]||(cache[n]=new Promise(function(ok){var i=new Image();i.onload=function(){ok(i)};i.onerror=function(){ok(null)};i.src=B+n+'.webp'}))}
function tint(i,c,w,h){tmp.width=w;tmp.height=h;tx.drawImage(i,0,0,w,h);tx.globalCompositeOperation='multiply';tx.fillStyle=c;tx.fillRect(0,0,w,h);tx.globalCompositeOperation='destination-in';tx.drawImage(i,0,0,w,h);tx.globalCompositeOperation='source-over';return tmp}
function paint(cv,S){var my=cv._n=(cv._n||0)+1,x=cv.getContext('2d'),w=cv.width,h=cv.height;var Q=W.dataset.pants.split(','),V=W.dataset.sleeved.split(',');return Promise.all([im('w-base'),im('w-top-'+S.t+'-'+S.tf),im('w-'+(Q.indexOf(S.k)<0?'skirt':'pants')+'-'+S.k+'-'+S.kf),V.indexOf(S.t)<0?null:im('w-slv-'+S.t+'-'+S.tf),S.j?im('w-jacket-'+S.jf):null]).then(function(a){if(my!=cv._n)return;x.clearRect(0,0,w,h);if(a[0])x.drawImage(a[0],0,0,w,h);[[1,S.tc],[2,S.kc],[3,S.tc],[4,S.jc]].forEach(function(q){if(a[q[0]])x.drawImage(tint(a[q[0]],q[1],w,h),0,0)});cv.classList.add('ready')})}
[].forEach.call(document.querySelectorAll('canvas[data-look]'),function(c){var go=function(){paint(c,JSON.parse(c.dataset.look))};if('IntersectionObserver' in window){var o=new IntersectionObserver(function(e){if(e[0].isIntersecting){o.disconnect();go()}},{rootMargin:'300px'});o.observe(c)}else go()});
var cv=W.querySelector('canvas'),S=JSON.parse(W.dataset.start),hist=[],on='both',T={both:['t','k','j'],top:['t'],skirt:['k'],jacket:['j']},N=JSON.parse(W.dataset.names),cap=W.querySelector('.f-cap'),ask=W.querySelector('.f-ask');
function cn(c){for(var i=0;i<N.c.length;i++)if(N.c[i][1]==c)return N.c[i][0].toLowerCase();return''}
function mark(){[].forEach.call(W.querySelectorAll('[data-k]'),function(b){var k=b.dataset.k,v=b.dataset.v,y=k=='t'?S.t==v:k=='k'?S.k==v:k=='j'?(S.j||'')==v:k=='f'||k=='c'?T[on].some(function(q){return(q!='j'||S.j)&&S[q+k]==v}):k=='on'?on==v:k=='look'?JSON.stringify(N.l[v][1])==JSON.stringify(S):false;b.classList.toggle('on',y)});
var txt=N.t[S.t]+' in '+cn(S.tc)+' '+N.f[S.tf].toLowerCase()+', '+N.k[S.k].toLowerCase()+' in '+cn(S.kc)+' '+N.f[S.kf].toLowerCase()+(S.j?', jacket in '+cn(S.jc)+' '+N.f[S.jf].toLowerCase():'');cap.textContent=txt;if(ask&&ask.dataset.to)ask.href='mailto:'+ask.dataset.to+'?subject='+encodeURIComponent('Outfit: '+txt)}
function set(p){hist.push(JSON.stringify(S));if(hist.length>30)hist.shift();for(var k in p)S[k]=p[k];paint(cv,S);mark()}
W.addEventListener('click',function(e){var b=e.target.closest('[data-k],[data-do],[data-tab]');if(!b)return;var k=b.dataset.k,v=b.dataset.v;
if(b.dataset.do=='undo'){if(hist.length){S=JSON.parse(hist.pop());paint(cv,S);mark()}return}
if(b.dataset.do=='mix'){var r=function(o){var a=Object.keys(o);return a[Math.floor(Math.random()*a.length)]},c=function(){return N.c[Math.floor(Math.random()*N.c.length)][1]},f=r(N.f),same=Math.random()<.5,c1=c();set({t:r(N.t),k:r(N.k),tf:f,kf:same?f:r(N.f),tc:c1,kc:same?c1:c(),j:Math.random()<.35?'jacket':'',jf:r(N.f),jc:c()});return}
if(b.dataset.tab){[].forEach.call(W.querySelectorAll('[data-tab]'),function(x){x.classList.toggle('on',x==b)});[].forEach.call(W.querySelectorAll('[data-pane]'),function(x){x.hidden=x.dataset.pane!=b.dataset.tab});return}
if(k=='on'){on=v;mark();return}
if(k=='look'){set(N.l[v][1]);return}
if(k=='t'||k=='k'||k=='j'){var p={};p[k]=v;set(p);return}
if(k=='f'||k=='c'){var p={};T[on].forEach(function(q){p[q+k]=v});set(p)}});
paint(cv,S);mark()})();</scr` + `ipt>`;
function fashion(X) {
  const { h, c, name, NM, t } = X;
  const P = X.xkind === "listings" ? X.xr.map((r, i) => ({ n: r[0], d: r[1] || "", p: r[2] || "", tag: r[3] || "", i })) : [];
  const bgs = [X.mix(t.bgHex, t.accent, 0.1), X.mix(t.bgHex, t.ink, 0.06), X.mix(t.bgHex, "#c9a77a", 0.22), X.mix(t.bgHex, "#8a9a86", 0.22)];
  const cats = X.services;
  const bar = c.notice || X.facts.map((f) => f.join(" ")).join("  ·  ");
  const to = c.email || "";
  const faq = faqRows(X);
  const base = X.assets + "wardrobe/";
  const look = (i) => h(JSON.stringify(W_LOOKS[i % W_LOOKS.length][1]));
  const shot = (i, alt) => `<canvas width="540" height="675" data-look="${look(i)}" role="img" aria-label="${h(alt)}"></canvas>`;
  const names = { t: W_TOPS, k: W_SKIRTS, f: W_FABS, c: W_COLS, l: W_LOOKS };
  const chips = (k, o) => Object.entries(o).map(([v, n]) => `<button data-k="${k}" data-v="${v}">${h(n)}</button>`).join("");
  const body = `
${bar ? `<p class="f-bar">${h(bar)}</p>` : ""}
<header class="f-head">
  <div class="f-side">${X.has("address") ? `<a href="#visit">Visit the store</a>` : ""}</div>
  <a class="logo" href="#top">${NM}</a>
  <div class="f-side r">${to ? `<a href="mailto:${h(to)}">Ask us</a>` : ""}<a href="#shop">${ic(I.bag, 1.400)}Bag (0)</a></div>
  <nav><a href="#top">Dressing room</a>${cats.map((s) => `<a href="#shop">${h(s[0])}</a>`).join("")}<a href="#about">${h(c.aboutTitle || "About")}</a></nav>
</header>
<section class="f-ward" id="top" data-base="${h(base)}" data-start="${look(0)}" data-names="${h(JSON.stringify(names))}" data-pants="${W_PANTS.join(",")}" data-sleeved="${W_SLEEVED.join(",")}">
  <div class="f-stage" style="background:${bgs[0]}"><canvas width="900" height="1125" role="img" aria-label="A dress form wearing the outfit you choose"></canvas>
    <div class="f-acts"><button data-do="mix">Surprise me</button><button data-do="undo">Undo</button></div></div>
  <div class="f-panel">
    <p class="f-eye">The dressing room</p>
    <h1>${h(c.tagline || name)}</h1>
    ${c.intro ? `<p class="f-in">${h(c.intro)}</p>` : ""}
    <div class="f-tabs"><button data-tab="looks" class="on">Looks</button><button data-tab="top">Tops</button><button data-tab="skirt">Bottoms</button><button data-tab="jacket">Jacket</button><button data-tab="fab">Fabric</button><button data-tab="col">Color</button></div>
    <div class="f-pane" data-pane="looks">${W_LOOKS.map(([n, l], i) => `<button data-k="look" data-v="${i}"><i style="background:${l.j ? l.jc : l.tc}"></i><i style="background:${l.kc}"></i>${h(n)}</button>`).join("")}</div>
    <div class="f-pane" data-pane="top" hidden>${chips("t", W_TOPS)}</div>
    <div class="f-pane" data-pane="skirt" hidden>${chips("k", W_SKIRTS)}</div>
    <div class="f-pane" data-pane="jacket" hidden>${chips("j", W_JACKETS)}</div>
    <div class="f-pane" data-pane="fab" hidden><div class="f-on">For ${chips("on", { both: "All", top: "Top", skirt: "Bottom", jacket: "Jacket" })}</div>${chips("f", W_FABS)}</div>
    <div class="f-pane f-cols" data-pane="col" hidden><div class="f-on">For ${chips("on", { both: "All", top: "Top", skirt: "Bottom", jacket: "Jacket" })}</div>${W_COLS.map(([n, v]) => `<button data-k="c" data-v="${v}" title="${h(n)}" aria-label="${h(n)}" style="--c:${v}"></button>`).join("")}</div>
    <p class="f-wear">You are looking at</p><p class="f-cap"></p>
    <a class="f-link f-ask" data-to="${h(to)}" href="${to ? `mailto:${h(to)}` : "#visit"}">${h(c.cta && !/shop/i.test(c.cta) ? c.cta : "Ask about this outfit")}</a>
  </div>
</section>
${P.length ? `<section class="f-shop" id="shop">
  <div class="f-hd"><h2>${h(c.extraTitle || "New this week")}</h2><span>${P.length} pieces</span></div>
  <div class="f-grid">${P.map((p) => `<article><a class="f-pic" href="${to ? `mailto:${h(to)}?subject=${encodeURIComponent(p.n)}` : "#visit"}" style="background:${bgs[p.i % 4]}">${X.photos.gallery?.[p.i]?.src ? `<img src="${h(X.photos.gallery[p.i].src)}" alt="${h(p.n)}">` : shot(p.i + 1, p.n)}${p.tag ? `<em>${h(p.tag)}</em>` : ""}<span class="f-sz"><i>XS</i><i>S</i><i>M</i><i>L</i><i>XL</i></span></a><div class="f-meta"><b>${h(p.n)}</b><span>${h(p.p)}</span></div><p>${h(p.d)}</p></article>`).join("")}</div>
</section>` : ""}
<section class="f-about" id="about"><p class="f-eye">${h(c.aboutTitle || "About the store")}</p><p class="f-say">${h(c.about || "")}</p></section>
${cats.length ? `<section class="f-cats">${cats.map((s, i) => `<a href="#shop"><span style="background:${bgs[(i + 1) % 4]}">${shot(i + 2, s[0])}</span><b>${h(s[0])}</b><small>${h(s[1] || "")}</small></a>`).join("")}</section>` : ""}
<section class="f-visit" id="visit">
  <h2>Visit</h2>
  <dl>${X.has("address") ? `<div><dt>Store</dt><dd><a href="${X.mapURL(c.address)}" target="_blank" rel="noopener">${h(c.address)}</a></dd></div>` : ""}${X.hours.length ? `<div class="hours"><dt>Hours <span class="open" hidden></span></dt><dd>${hoursUL(X)}</dd></div>` : ""}${X.has("phone") || to ? `<div><dt>Contact</dt><dd>${X.has("phone") ? `<a href="tel:${X.tel(c.phone)}">${h(c.phone)}</a><br>` : ""}${to ? `<a href="mailto:${h(to)}">${h(to)}</a>` : ""}</dd></div>` : ""}${faq.map(([q, a]) => `<div><dt>${h(q)}</dt><dd>${h(a)}</dd></div>`).join("")}</dl>
</section>
<footer class="f-foot"><span class="logo">${NM}</span><span>© ${year} ${h(name)}</span></footer>`;
  const css = `
body{font-size:14px;line-height:1.650;letter-spacing:.01em}
h1,h2,.logo{font-family:var(--f-display);font-weight:400;line-height:1.050}
a{text-decoration:none}
button{background:none;border:0;cursor:pointer}
.f-bar{text-align:center;font:500 11px var(--f-ui);letter-spacing:.2em;text-transform:uppercase;padding:9px 14px;background:var(--ink);color:var(--bg)}
.f-head{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;padding:26px 40px 0}
.f-head .logo{font-size:38px;letter-spacing:.02em;text-align:center}
.f-side{display:flex;gap:22px;font:500 11px var(--f-ui);letter-spacing:.16em;text-transform:uppercase}
.f-side.r{justify-content:flex-end}
.f-side a{display:inline-flex;align-items:center;gap:6px}
.f-side svg{width:16px;height:16px}
.f-head nav{grid-column:1/-1;display:flex;justify-content:center;gap:38px;padding:20px 0 16px;margin-top:18px;border-top:1px solid var(--line);border-bottom:1px solid var(--line);font:500 11px var(--f-ui);letter-spacing:.2em;text-transform:uppercase}
.f-head nav a:hover,.f-link:hover{opacity:.55}
.f-ward{display:grid;grid-template-columns:minmax(0,1.150fr) minmax(0,1fr);gap:0 70px;padding:40px 40px 0;align-items:center}
.f-stage{position:relative;display:grid;place-items:center;height:min(820px,calc(100svh - 190px));min-height:520px;overflow:hidden}
.f-stage canvas{position:absolute;left:50%;top:1%;height:104%;width:auto;max-width:none;transform:translateX(-50%)}
canvas{opacity:0;transition:opacity .5s}
canvas.ready{opacity:1}
.f-acts{position:absolute;left:16px;bottom:14px;display:flex;gap:8px}
.f-acts button{font:500 10px var(--f-ui);letter-spacing:.18em;text-transform:uppercase;padding:9px 13px;background:rgba(255,255,255,.86);color:#1c1c1c}
.f-acts button:hover{background:#fff}
.f-eye{font:500 11px var(--f-ui);letter-spacing:.24em;text-transform:uppercase;color:var(--muted);margin-bottom:18px}
.f-panel{max-width:480px}
.f-panel h1{font-size:clamp(38px,4.200vw,62px);letter-spacing:-.01em}
.f-in{margin-top:18px;max-width:340px;color:var(--muted);font-size:15px}
.f-tabs{display:flex;gap:20px;margin-top:40px;border-bottom:1px solid var(--line)}
.f-tabs button{font:500 11px var(--f-ui);letter-spacing:.2em;text-transform:uppercase;padding:0 0 12px;color:var(--muted);border-bottom:1px solid transparent;margin-bottom:-1px}
.f-tabs button.on{color:var(--ink);border-color:var(--ink)}
.f-pane{display:flex;flex-wrap:wrap;gap:8px;padding:20px 0 4px;min-height:104px;align-content:flex-start}
.f-pane[hidden]{display:none}
.f-pane button{font:500 12px var(--f-ui);letter-spacing:.1em;padding:10px 15px;border:1px solid var(--line);display:inline-flex;align-items:center;gap:6px}
.f-pane button.on{border-color:var(--ink);background:var(--ink);color:var(--bg)}
.f-pane button i{width:10px;height:10px;border-radius:50%;border:1px solid rgba(0,0,0,.2)}
.f-on{flex:1 0 100%;display:flex;align-items:center;gap:6px;font:500 10px var(--f-ui);letter-spacing:.18em;text-transform:uppercase;color:var(--muted)}
.f-on button{padding:5px 10px;font-size:10px;letter-spacing:.14em;text-transform:uppercase}
.f-cols button[data-k=c]{width:34px;height:34px;padding:0;border-radius:50%;background:var(--c)!important;border:1px solid rgba(0,0,0,.2);outline:1px solid transparent;outline-offset:3px}
.f-cols button[data-k=c].on{outline-color:var(--ink)}
.f-wear{margin-top:22px;font:500 10px var(--f-ui);letter-spacing:.2em;text-transform:uppercase;color:var(--muted)}
.f-cap{font:400 19px/1.350 var(--f-display);min-height:52px;margin-top:4px}
.f-link{display:inline-block;margin-top:18px;font:500 12px var(--f-ui);letter-spacing:.2em;text-transform:uppercase;border-bottom:1px solid currentColor;padding-bottom:5px}
.f-shop{padding:110px 40px 0}
.f-hd{display:flex;justify-content:space-between;align-items:baseline;margin-bottom:26px}
.f-hd h2,.f-visit h2{font-size:30px}
.f-hd span{font:500 11px var(--f-ui);letter-spacing:.18em;text-transform:uppercase;color:var(--muted)}
.f-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:44px 18px}
.f-pic{position:relative;display:grid;place-items:center;aspect-ratio:3/4;overflow:hidden}
.f-pic canvas{position:absolute;left:50%;top:2%;height:108%;width:auto;max-width:none;transform:translateX(-50%);transition:opacity .5s,transform .6s}
.f-pic img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.f-pic:hover canvas{transform:translateX(-50%) scale(1.050)}
.f-pic em{position:absolute;left:12px;top:12px;font:500 10px var(--f-ui);font-style:normal;letter-spacing:.18em;text-transform:uppercase}
.f-sz{position:absolute;left:0;right:0;bottom:0;display:flex;justify-content:center;gap:4px;padding:10px;background:rgba(255,255,255,.86);color:#1c1c1c;transform:translateY(100%);transition:transform .25s}
.f-pic:hover .f-sz{transform:none}
.f-sz i{font:500 11px var(--f-ui);font-style:normal;letter-spacing:.08em;padding:4px 9px;border:1px solid rgba(0,0,0,.25)}
.f-meta{display:flex;justify-content:space-between;gap:10px;margin-top:12px;font-size:14px}
.f-meta b{font-weight:500}
.f-grid p{color:var(--muted);font-size:13px}
.f-about{max-width:880px;margin:0 auto;padding:150px 40px;text-align:left}
.f-say{font:400 clamp(26px,3.200vw,42px)/1.250 var(--f-display);letter-spacing:-.005em}
.f-cats{display:grid;grid-template-columns:repeat(4,1fr);gap:18px;padding:0 40px}
.f-cats a{display:grid;gap:3px;text-align:center}
.f-cats a span{position:relative;display:block;aspect-ratio:1;border-radius:50%;overflow:hidden;margin-bottom:14px}
.f-cats canvas{position:absolute;left:50%;top:-12%;width:150%;max-width:none;height:auto;transform:translateX(-50%)}
.f-cats b{font:500 12px var(--f-ui);letter-spacing:.2em;text-transform:uppercase}
.f-cats small{color:var(--muted);font-size:13px}
.f-visit{display:grid;grid-template-columns:1fr 2fr;gap:40px;padding:130px 40px 90px}
.f-visit dl>div{display:grid;grid-template-columns:200px 1fr;gap:20px;padding:18px 0;border-top:1px solid var(--line)}
.f-visit dl>div:last-child{border-bottom:1px solid var(--line)}
.f-visit dt{font:500 11px var(--f-ui);letter-spacing:.2em;text-transform:uppercase;color:var(--muted);padding-top:3px}
.f-visit ul{list-style:none}
.f-visit li{display:flex;gap:20px}
.f-visit li span:first-child{min-width:120px}
.f-visit li.today{font-weight:600}
.f-visit dd a{border-bottom:1px solid var(--line)}
.open{display:block;margin-top:6px;letter-spacing:.1em;color:var(--ink)}
.f-foot{display:flex;justify-content:space-between;align-items:baseline;padding:26px 40px 34px;border-top:1px solid var(--line);font:500 11px var(--f-ui);letter-spacing:.16em;text-transform:uppercase;color:var(--muted)}
.f-foot .logo{font-size:22px;color:var(--ink);text-transform:none;letter-spacing:.02em}
@media(max-width:860px){
  .f-head{padding:16px 16px 0;grid-template-columns:auto 1fr}
  .f-head .logo{font-size:26px;text-align:left;grid-column:1;grid-row:1}
  .f-side:not(.r){display:none}
  .f-side.r a:first-child{display:none}
  .f-head nav{justify-content:flex-start;gap:24px;overflow-x:auto;white-space:nowrap;padding:14px 0;margin-top:14px}
  .f-ward{grid-template-columns:minmax(0,1fr);padding:16px 16px 0;gap:22px}
  .f-panel{max-width:none;min-width:0}
  .f-stage{height:58svh;min-height:380px}
  .f-panel h1{font-size:32px}
  .f-in{display:none}
  .f-tabs{margin-top:20px;gap:18px;overflow-x:auto}
  .f-pane{flex-wrap:nowrap;overflow-x:auto;min-height:0;padding:14px 0 6px}
  .f-pane button{flex:none}
  .f-on{flex:none}
  .f-shop{padding:64px 16px 0}
  .f-grid{grid-template-columns:1fr 1fr;gap:30px 12px}
  .f-sz{display:none}
  .f-about{padding:80px 16px}
  .f-cats{grid-template-columns:1fr 1fr;padding:0 16px;gap:26px 14px}
  .f-visit{grid-template-columns:1fr;gap:16px;padding:80px 16px 50px}
  .f-visit dl>div{grid-template-columns:1fr;gap:4px}
  .f-foot{padding:22px 16px}
}`;
  return { css, body, js: WARDJS };
}

/* ============================================================
   5. GYM · loud. Giant capitals, a moving ticker, a timetable with day tabs, the free week everywhere.
   ============================================================ */
function fitness(X) {
  const { h, c, name, NM, t } = X;
  const TT = X.xkind === "timetable" ? X.xr.filter((r) => r.length >= 3) : [];
  const days = [...new Set(TT.map((r) => r[0]))];
  const to = c.email || "", cta = c.cta || "Start a free week";
  const faq = faqRows(X);
  const A = t.accent, AI = t.accentInk;
  const words = String(c.tagline || name).split(/\s+/);
  const tick = [c.notice, ...X.facts.map((f) => f.join(" "))].filter(Boolean);
  const body = `
<header class="g-nav"><a class="logo" href="#top">${NM}</a><nav>${TT.length ? `<a href="#timetable">Timetable</a>` : ""}${X.services.length ? `<a href="#classes">${h(c.servicesTitle || "Classes")}</a>` : ""}<a href="#find">Find us</a></nav><a class="g-btn" href="#join"><span>${h(cta)}</span></a></header>
<section class="g-hero" id="top">
  <h1>${words.map((w, i) => `<span${i % 2 ? ` class="o"` : ""}>${h(w)}</span>`).join(" ")}</h1>
  <div class="g-under"><p>${h(c.intro || "")}</p><a class="g-btn big" href="#join"><span>${h(cta)}</span></a>${X.facts.length ? `<ul>${X.facts.map(([n, l]) => `<li><b>${h(n)}</b>${h(l)}</li>`).join("")}</ul>` : ""}</div>
</section>
${tick.length ? `<div class="g-tw"><div class="g-tick" aria-hidden="true"><div>${[0, 1].map(() => tick.concat(tick).map((x) => `<span>${h(x)}</span><i>✕</i>`).join("")).join("")}</div></div></div>` : ""}
${TT.length ? `<section class="g-tt" id="timetable">
  <div class="g-hd"><h2>${h(c.extraTitle || "Timetable")}</h2><div class="g-days" role="tablist">${days.map((d, i) => `<button data-day="${h(d)}"${i ? "" : ` class="on"`}>${h(d)}</button>`).join("")}</div></div>
  <ul>${TT.map((r) => `<li data-day="${h(r[0])}"${r[0] === days[0] ? "" : " hidden"}><time>${h(r[1])}</time><b>${h(r[2])}</b><span>${h(r[3] || "")}</span><a href="#join">Book</a></li>`).join("")}</ul>
</section>` : ""}
${X.services.length ? `<section class="g-cls" id="classes"><h2>${h(c.servicesTitle || "Classes")}</h2><ol>${X.services.map((s) => `<li><a href="#join"><b>${h(s[0])}</b><span>${h(s[1] || "")}</span>${s[2] ? `<em>${h(s[2])}</em>` : ""}<i>${ic(I.arrow, 2.600)}</i></a></li>`).join("")}</ol></section>` : ""}
<section class="g-join" id="join">
  <div class="g-num" aria-hidden="true">${h((X.facts.find((f) => /free/i.test(f.join(" "))) || X.facts[0] || ["1"])[0])}</div>
  <div class="g-jt"><h2>${h(cta)}</h2><p>${h(c.about || "")}</p></div>
  ${to ? `<form data-to="${h(to)}" data-sub="${h(cta + ": " + name)}"><input name="n" data-l="Name" placeholder="Your name" required aria-label="Your name"><input name="p" data-l="Phone" type="tel" placeholder="Phone" required aria-label="Phone"><select name="g" data-l="Goal" aria-label="Your goal"><option>Get stronger</option><option>Get fitter</option><option>Lose weight</option><option>Just try it</option></select><button class="g-btn big"><span>I'm in</span></button></form>` : X.has("phone") ? `<a class="g-btn big" href="tel:${X.tel(c.phone)}"><span>${h(c.phone)}</span></a>` : ""}
</section>
<section class="g-find" id="find">
  ${X.hours.length ? `<div class="hours"><h3>Open</h3><p class="open" hidden></p>${hoursUL(X)}</div>` : ""}
  ${X.has("address") ? `<div><h3>Where</h3><p>${h(c.address)}</p><a href="${X.mapURL(c.address)}" target="_blank" rel="noopener">Get directions</a></div>` : ""}
  ${X.has("phone") || to ? `<div><h3>Talk</h3>${X.has("phone") ? `<p><a href="tel:${X.tel(c.phone)}">${h(c.phone)}</a></p>` : ""}${to ? `<a href="mailto:${h(to)}">${h(to)}</a>` : ""}</div>` : ""}
  ${faq.length ? `<div class="g-faq"><h3>${h(c.faqTitle || "Good to know")}</h3>${faq.map(([q, a]) => `<details><summary>${h(q)}</summary><p>${h(a)}</p></details>`).join("")}</div>` : ""}
</section>
<footer class="g-foot"><p class="g-huge" aria-hidden="true">${h(name)}</p><p>© ${year} ${h(name)}</p></footer>
<a class="g-dock" href="#join">${h(cta)}</a>`;
  const css = `
body{font-size:17px}
h1,h2,h3,.logo{font-family:var(--f-display);font-weight:900;line-height:.9;text-transform:uppercase;letter-spacing:-.005em}
.g-nav{position:sticky;top:0;z-index:8;display:flex;align-items:center;gap:34px;padding:14px 32px;background:${A};color:${AI}}
.g-nav .logo{font-size:26px;text-decoration:none;margin-right:auto;font-style:italic}
.g-nav nav{display:flex;gap:28px}
.g-nav nav a{font:800 14px var(--f-ui);letter-spacing:.1em;text-transform:uppercase;text-decoration:none}
.g-btn{display:inline-block;background:var(--ink);color:var(--bg);font:800 14px var(--f-ui);letter-spacing:.1em;text-transform:uppercase;text-decoration:none;padding:13px 22px;transform:skewX(-10deg);border:0;cursor:pointer}
.g-btn span{display:inline-block;transform:skewX(10deg)}
.g-btn.big{font-size:17px;padding:19px 32px}
.g-btn:hover{background:var(--bg);color:var(--ink)}
.g-hero{background:${A};color:${AI};padding:26px 32px 54px;overflow:hidden}
.g-hero h1{font-size:clamp(64px,15.500vw,250px);font-style:italic;line-height:.86;margin-left:-.02em}
.g-hero h1 .o{color:transparent;-webkit-text-stroke:.022em ${AI}}
.g-under{display:grid;grid-template-columns:minmax(0,420px) auto 1fr;gap:40px;align-items:center;margin-top:40px}
.g-under p{font-size:20px;font-weight:600;line-height:1.350}
.g-under ul{list-style:none;display:flex;justify-content:flex-end;gap:36px}
.g-under li{display:grid;font:800 12px var(--f-ui);letter-spacing:.12em;text-transform:uppercase}
.g-under li b{font:900 italic 54px/1 var(--f-display)}
.g-tw{overflow:hidden;padding:22px 0;margin:-36px 0 -22px;position:relative;z-index:2}
.g-tick{background:var(--ink);color:var(--bg);overflow:hidden;white-space:nowrap;padding:15px 0;transform:rotate(-1.200deg) scale(1.030)}
.g-tick div{display:inline-block;animation:gt 30s linear infinite}
.g-tick span{font:900 italic 24px var(--f-display);text-transform:uppercase;letter-spacing:-.01em}
.g-tick i{font-style:normal;margin:0 24px;color:${X.mix(A, "#ffffff", 0.25)}}
@keyframes gt{to{transform:translateX(-50%)}}
@media(prefers-reduced-motion:reduce){.g-tick div{animation:none}}
.g-tt,.g-cls{padding:100px 32px 0;max-width:1400px;margin:0 auto}
.g-hd{display:flex;justify-content:space-between;align-items:end;gap:24px;flex-wrap:wrap;margin-bottom:26px}
.g-tt h2,.g-cls h2{font-size:clamp(50px,8vw,120px);font-style:italic}
.g-days{display:flex;gap:6px;flex-wrap:wrap}
.g-days button{border:3px solid var(--ink);background:transparent;font:800 15px var(--f-ui);letter-spacing:.08em;text-transform:uppercase;padding:11px 17px;cursor:pointer;color:var(--ink)}
.g-days button.on{background:var(--ink);color:var(--bg)}
.g-tt ul{list-style:none;border-top:5px solid var(--ink)}
.g-tt li{display:grid;grid-template-columns:230px 1fr 140px auto;align-items:center;gap:20px;padding:20px 0;border-bottom:2px solid var(--ink)}
.g-tt li[hidden]{display:none}
.g-tt time{font:900 italic 46px/1 var(--f-display)}
.g-tt li b{font:900 30px/1 var(--f-display);text-transform:uppercase;letter-spacing:-.02em}
.g-tt li span{font:700 14px var(--f-ui);letter-spacing:.1em;text-transform:uppercase;color:var(--muted)}
.g-tt li a{font:800 13px var(--f-ui);letter-spacing:.1em;text-transform:uppercase;text-decoration:none;background:${A};color:${AI};padding:10px 18px}
.g-cls h2{margin-bottom:24px}
.g-cls ol{list-style:none;counter-reset:k;border-top:5px solid var(--ink)}
.g-cls li{counter-increment:k;border-bottom:2px solid var(--ink)}
.g-cls a{display:grid;grid-template-columns:90px 1.200fr 1fr auto 60px;align-items:center;gap:20px;padding:26px 14px;text-decoration:none;transition:background .15s,color .15s,padding .15s}
.g-cls a::before{content:"0" counter(k);font:800 15px var(--f-ui);letter-spacing:.1em;color:var(--muted)}
.g-cls a:hover{background:${A};color:${AI};padding-left:30px}
.g-cls a:hover::before,.g-cls a:hover span{color:inherit}
.g-cls b{font:900 italic clamp(30px,4.200vw,62px)/.95 var(--f-display);text-transform:uppercase}
.g-cls span{color:var(--muted);font-weight:600}
.g-cls em{font:800 15px var(--f-ui);font-style:normal;text-transform:uppercase;letter-spacing:.06em}
.g-cls i{justify-self:end}
.g-cls i svg{width:38px;height:38px}
.g-join{margin:110px 0 0;background:${A};color:${AI};padding:80px 32px;display:grid;grid-template-columns:auto 1fr 380px;gap:50px;align-items:center;overflow:hidden}
.g-num{font:900 italic clamp(170px,24vw,380px)/.7 var(--f-display);color:transparent;-webkit-text-stroke:5px ${AI};letter-spacing:0;margin:0;padding-right:.14em}
.g-jt h2{font-size:clamp(44px,5.600vw,88px);font-style:italic}
.g-jt p{margin-top:18px;font-size:20px;font-weight:600;line-height:1.400;max-width:480px}
.g-join form{display:grid;gap:10px}
.g-join input,.g-join select{border:3px solid ${AI};background:transparent;color:${AI};padding:16px;font:700 17px var(--f-ui);border-radius:0;width:100%}
.g-join input::placeholder{color:${AI};opacity:.7}
.g-join option{color:#111}
.g-join form .g-btn{margin:6px 8px 0}
.g-find{max-width:1400px;margin:0 auto;padding:90px 32px;display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:0}
.g-find>div{padding:0 30px 10px;border-left:5px solid var(--ink)}
.g-find h3{font-size:44px;font-style:italic;margin-bottom:16px}
.g-find p{font-size:19px;font-weight:600}
.g-find a{font-weight:700}
.g-find ul{list-style:none}
.g-find li{display:flex;justify-content:space-between;gap:12px;padding:3px 0;font-weight:600;color:var(--muted)}
.g-find li.today{color:var(--ink)}
.open{font:800 13px var(--f-ui)!important;letter-spacing:.1em;text-transform:uppercase;margin-bottom:8px}
.open.yes{color:#16803f}
.g-faq details{border-bottom:2px solid var(--ink)}
.g-faq summary{padding:11px 0;font:800 16px var(--f-ui);cursor:pointer}
.g-faq details p{font-size:16px;font-weight:400;padding-bottom:12px}
.g-foot{border-top:5px solid var(--ink);padding:10px 32px 30px;overflow:hidden;font:700 13px var(--f-ui);letter-spacing:.1em;text-transform:uppercase}
.g-huge{font:900 italic clamp(54px,11vw,190px)/.9 var(--f-display);white-space:nowrap;margin:0 0 10px}
.g-dock{display:none}
@media(max-width:900px){
  .g-nav{padding:10px 14px;gap:10px}
  .g-nav nav{display:none}
  .g-nav .logo{font-size:19px}
  .g-nav .g-btn{padding:9px 12px;font-size:11px}
  .g-hero{padding:18px 14px 44px}
  .g-hero h1{font-size:21vw}
  .g-under{grid-template-columns:1fr;gap:22px;margin-top:26px}
  .g-under p{font-size:18px}
  .g-under .g-btn{justify-self:start;margin-left:8px}
  .g-under ul{justify-content:flex-start;gap:22px}
  .g-under li b{font-size:38px}
  .g-under li{font-size:10px}
  .g-tick span{font-size:17px}
  .g-tt,.g-cls{padding:60px 14px 0}
  .g-days button{padding:8px 11px;font-size:13px;border-width:2px}
  .g-tt li{grid-template-columns:auto 1fr auto;gap:4px 14px;padding:14px 0}
  .g-tt time{font-size:30px}
  .g-tt li b{font-size:21px}
  .g-tt li span{grid-column:2;grid-row:2;font-size:11px}
  .g-tt li a{grid-row:1/3;grid-column:3;padding:9px 12px}
  .g-tt time{grid-row:1/3}
  .g-cls a{grid-template-columns:34px 1fr 30px;gap:2px 10px;padding:18px 4px}
  .g-cls a::before{grid-row:1/3;font-size:12px}
  .g-cls span,.g-cls em{grid-column:2;font-size:15px}
  .g-cls i{grid-column:3;grid-row:1/3}
  .g-cls i svg{width:26px;height:26px}
  .g-cls a:hover{padding-left:10px}
  .g-join{grid-template-columns:1fr;gap:24px;padding:50px 14px;margin-top:70px}
  .g-num{font-size:170px;-webkit-text-stroke-width:3px}
  .g-find{padding:60px 14px;gap:34px}
  .g-find>div{padding:0 0 0 18px}
  .g-find h3{font-size:34px}
  .g-foot{padding:10px 14px 96px}
  .g-dock{display:block;position:fixed;z-index:9;left:10px;right:10px;bottom:10px;background:var(--ink);color:var(--bg);text-align:center;padding:16px;font:800 15px var(--f-ui);letter-spacing:.1em;text-transform:uppercase;text-decoration:none;box-shadow:5px 5px 0 ${A}}
}`;
  const js = `<script>(function(){var bs=[].slice.call(document.querySelectorAll('.g-days button')),rows=[].slice.call(document.querySelectorAll('.g-tt li'));if(!bs.length)return;function go(d){bs.forEach(function(b){b.classList.toggle('on',b.dataset.day==d)});rows.forEach(function(r){r.hidden=r.dataset.day!=d})}bs.forEach(function(b){b.onclick=function(){go(b.dataset.day)}});var n=['sun','mon','tue','wed','thu','fri','sat'][new Date().getDay()],t=bs.filter(function(b){return b.dataset.day.toLowerCase().slice(0,3)==n})[0];if(t)go(t.dataset.day)})();</scr` + `ipt>` + FORMJS;
  return { css, body, js };
}

export const OWN_SITES = { restaurant, realestate, trades, fashion, fitness };
