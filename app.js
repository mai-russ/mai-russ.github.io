/* ============================================================
   СПИСОК РАБОТ — здесь меняются названия, порядок и разделы.
   file  — имя файла в папке media (без .mp4)
   v     — true = вертикальное видео (Reels), false = горизонтальное
   ============================================================ */
const CATEGORIES = {
  reels:   "Reels",
  clip:    "Клипы",
  ads:     "Реклама",
  report:  "Репортаж",
};

/* Порядок подобран под сетку в 3 колонки:
   фильм (2 колонки) + ролик, потом ролик + фильм, и так далее.
   wide: true — карточка на всю ширину (как кинокадр).
   focus — какую часть кадра показывать в карточке по высоте: 0 = верх, 50 = центр, 100 = низ. */
const WORKS = [
  { file: "beztormozov",  title: "DLB — BEZTORMOZOV",     cat: "clip",    v: false },
  { file: "img-7053",     title: "VORONA THE WHITE. I",   cat: "reels",   v: true  },
  { file: "img-0273",     title: "VORONA THE WHITE. II",  cat: "reels",   v: true  },
  { file: "rockstar",     title: "Маруся Хмелева — rockstar", cat: "clip", v: false },
  { file: "extreme-pool", title: "ЭКСТРИМ. Бассейн",      cat: "ads",     v: false, wide: true },
  { file: "pt-stk",       title: "PT & STK",              cat: "ads",     v: false },
  { file: "fact",         title: "FACT",                  cat: "ads",     v: true, focus: 15 },
  { file: "pt-brand",     title: "PT — бренд одежды",     cat: "reels",   v: true  },
  { file: "brand-house",  title: "BRAND HOUSE",           cat: "report",  v: false },
  { file: "img-4047",     title: "LO KNIT",               cat: "ads",     v: false, wide: true, focus: 20 },
  { file: "wedding-2",    title: "Свадьба",               cat: "report",  v: false },
  { file: "rushev",       title: "Rushev",                cat: "reels",   v: true  },
  { file: "extreme-ugmk", title: "ЭКСТРИМ × УГМК",        cat: "ads",     v: false, wide: true },
  { file: "img-5162",     title: "VORONA THE WHITE. III", cat: "reels",   v: true  },
  { file: "img-0274",     title: "HIGH FASHION",          cat: "reels",   v: true  },
  { file: "reel-01",      title: "UNITY DANCE. I",        cat: "reels",   v: true, focus: 20 },
  { file: "img-4339",     title: "SAINTWAVE. I",          cat: "reels",   v: true, focus: 15 },
  { file: "img-4337",     title: "SAINTWAVE. II",         cat: "reels",   v: true  },
  { file: "reel-02",      title: "UNITY DANCE. II",       cat: "reels",   v: true  },
];

/* ---------- заставка ---------- */
(function intro() {
  const el = document.getElementById("intro");
  const seen = sessionStorage.getItem("introSeen");
  const done = () => { el.classList.add("is-done"); sessionStorage.setItem("introSeen", "1"); };
  if (seen) { el.style.transition = "none"; done(); return; }
  el.addEventListener("click", done);
  setTimeout(done, 2300);
})();

document.getElementById("year").textContent = new Date().getFullYear();

/* ---------- фон главной: 1080p на компьютере, 720p на телефоне ---------- */
(function heroVideo() {
  const v = document.getElementById("heroVideo");
  const small = matchMedia("(max-width: 900px)").matches || (navigator.connection && navigator.connection.saveData);
  v.src = small ? v.dataset.sd : v.dataset.hd;
  v.play().catch(() => {});
})();

/* ---------- сетка работ ---------- */
const grid = document.getElementById("grid");
const filtersEl = document.getElementById("filters");
let current = "all";

WORKS.forEach((w, i) => {
  const a = document.createElement("a");
  a.className = "card " + (w.wide ? "card--wide" : w.v ? "card--v" : "card--h");
  a.href = "media/" + w.file + ".mp4";
  a.dataset.index = i;
  a.dataset.cat = w.cat;
  const pos = `object-position:50% ${w.focus ?? 50}%`;
  a.innerHTML =
    `<img src="media/${w.file}.jpg" alt="${w.title}" loading="lazy" decoding="async" style="${pos}">` +
    `<video muted loop playsinline preload="none" data-src="media/${w.file}-preview.mp4" style="${pos}"></video>` +
    `<div class="card__cap"><span class="card__name">${w.title}</span><span class="card__tag mono">${CATEGORIES[w.cat]}</span></div>`;
  a.addEventListener("click", (e) => { e.preventDefault(); openPlayer(i); });
  grid.appendChild(a);
});

const cards = [...grid.children];

/* превью играет при наведении (компьютер) или когда карточка на экране (телефон) */
const canHover = matchMedia("(hover:hover)").matches;
function play(card) {
  const v = card.querySelector("video");
  if (!v.src) v.src = v.dataset.src;
  v.play().then(() => card.classList.add("is-playing")).catch(() => {});
}
function stop(card) {
  const v = card.querySelector("video");
  v.pause();
  card.classList.remove("is-playing");
}
if (canHover) {
  cards.forEach((c) => {
    c.addEventListener("mouseenter", () => play(c));
    c.addEventListener("mouseleave", () => stop(c));
  });
} else {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => (e.intersectionRatio > 0.6 ? play(e.target) : stop(e.target)));
  }, { threshold: [0, 0.6] });
  cards.forEach((c) => io.observe(c));
}

/* плавное появление */
const reveal = new IntersectionObserver((entries) => {
  entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("is-in"); reveal.unobserve(e.target); } });
}, { rootMargin: "0px 0px -8% 0px" });
cards.forEach((c) => reveal.observe(c));

/* фильтры */
function renderFilters() {
  const counts = WORKS.reduce((m, w) => ((m[w.cat] = (m[w.cat] || 0) + 1), m), {});
  const items = [["all", "Все", WORKS.length], ...Object.keys(CATEGORIES).filter((k) => counts[k]).map((k) => [k, CATEGORIES[k], counts[k]])];
  filtersEl.innerHTML = items.map(([k, label, n]) =>
    `<button class="pill${k === current ? " is-active" : ""}" data-cat="${k}" role="tab"><i></i>${label}<small>${n}</small></button>`).join("");
}
filtersEl.addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  current = b.dataset.cat;
  renderFilters();
  cards.forEach((c) => {
    const show = current === "all" || c.dataset.cat === current;
    c.classList.toggle("is-hidden", !show);
    if (show) c.classList.add("is-in");
  });
});
renderFilters();

/* ---------- плеер ---------- */
const player = document.getElementById("player");
const pv = document.getElementById("playerVideo");
const meta = document.getElementById("playerMeta");
let openIndex = -1;

function visibleIndexes() {
  return cards.filter((c) => !c.classList.contains("is-hidden")).map((c) => +c.dataset.index);
}
function openPlayer(i) {
  openIndex = i;
  const w = WORKS[i];
  pv.src = "media/" + w.file + ".mp4";
  pv.poster = "media/" + w.file + ".jpg";
  meta.textContent = w.title + "  ·  " + CATEGORIES[w.cat];
  player.hidden = false;
  document.body.classList.add("lock");
  cards.forEach(stop);
  // всегда со звуком; если браузер запретил звук — играем без него и показываем кнопку
  pv.muted = false;
  pv.volume = 1;
  soundBtn.hidden = true;
  pv.play().catch(() => {
    pv.muted = true;
    pv.play().catch(() => {});
    soundBtn.hidden = false;
  });
}
const soundBtn = document.getElementById("playerSound");
soundBtn.addEventListener("click", () => {
  pv.muted = false;
  pv.volume = 1;
  pv.play().catch(() => {});
  soundBtn.hidden = true;
});
pv.addEventListener("volumechange", () => { if (!pv.muted && pv.volume > 0) soundBtn.hidden = true; });
function closePlayer() {
  pv.pause();
  pv.removeAttribute("src");
  pv.load();
  player.hidden = true;
  document.body.classList.remove("lock");
}
function step(d) {
  const list = visibleIndexes();
  const pos = list.indexOf(openIndex);
  openPlayer(list[(pos + d + list.length) % list.length]);
}
document.getElementById("playerClose").addEventListener("click", closePlayer);
document.getElementById("playerPrev").addEventListener("click", () => step(-1));
document.getElementById("playerNext").addEventListener("click", () => step(1));
player.addEventListener("click", (e) => { if (e.target === player || e.target.classList.contains("player__stage")) closePlayer(); });
document.addEventListener("keydown", (e) => {
  if (player.hidden) return;
  if (e.key === "Escape") closePlayer();
  if (e.key === "ArrowRight") step(1);
  if (e.key === "ArrowLeft") step(-1);
});

/* подсветка пункта меню */
const navLinks = [...document.querySelectorAll(".top__nav .pill")];
const spy = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (e.isIntersecting) navLinks.forEach((l) => l.classList.toggle("is-active", l.getAttribute("href") === "#" + e.target.id));
  });
}, { threshold: 0.35 });
["work", "about"].forEach((id) => spy.observe(document.getElementById(id)));
