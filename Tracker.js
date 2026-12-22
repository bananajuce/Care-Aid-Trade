const CARE_STORAGE = {
  clicks: "care_all_clicks_v1",
  people: "care_people_v1",
  ledger: "care_ledger_v1"
};

const DEFAULT_PEOPLE = [
  { id: "M-101", name: "أحمد بجاد", job: "مطور بوتات ومصمم", rank: "مؤسس L3", location: "القاهرة / الوايلي", earnings: 18400 },
  { id: "M-102", name: "د. سارة منصور", job: "طبيب", rank: "داعم L2", location: "الجيزة / الدقي", earnings: 9200 },
  { id: "M-103", name: "م. كريم حسن", job: "صيدلي", rank: "مؤسس L2", location: "الإسكندرية / سموحة", earnings: 7650 },
  { id: "M-104", name: "أ. هدى عادل", job: "مدرس", rank: "عضو L1", location: "المنصورة", earnings: 4100 }
];

function careRead(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
  catch (_) { return fallback; }
}

function careWrite(key, val) {
  localStorage.setItem(key, JSON.stringify(val));
}

function ensurePeopleSeed() {
  if (!localStorage.getItem(CARE_STORAGE.people)) {
    careWrite(CARE_STORAGE.people, DEFAULT_PEOPLE);
  }
}

function logClickEvent(targetEl) {
  const el = targetEl.closest("button, a, [data-track]") || targetEl;
  const label = (el.dataset.track || el.innerText || el.getAttribute("aria-label") || el.tagName)
    .toString().trim().replace(/\s+/g, " ").slice(0, 80);

  const entry = {
    ts: new Date().toISOString(),
    page: location.pathname.split("/").pop() || "index.html",
    tag: el.tagName,
    id: el.id || "",
    label,
    x: Math.round(window._lastPointer?.x || 0),
    y: Math.round(window._lastPointer?.y || 0)
  };

  const list = careRead(CARE_STORAGE.clicks, []);
  list.unshift(entry);
  careWrite(CARE_STORAGE.clicks, list.slice(0, 1000));
}

function addLedgerEntry(type, member, amount, note) {
  const list = careRead(CARE_STORAGE.ledger, []);
  list.unshift({
    ts: new Date().toLocaleString("ar-EG"),
    type, member, amount, note
  });
  careWrite(CARE_STORAGE.ledger, list.slice(0, 500));
}

document.addEventListener("pointerdown", (e) => {
  window._lastPointer = { x: e.clientX, y: e.clientY };
}, { passive: true });

document.addEventListener("click", (e) => {
  logClickEvent(e.target);
}, true);

ensurePeopleSeed();
if (window.Telegram?.WebApp) {
  window.Telegram.WebApp.ready();
  window.Telegram.WebApp.expand();
}