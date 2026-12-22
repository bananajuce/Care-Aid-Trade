const STATE = {
  data: null,
  countries: [],
  nav: [
    { id: "home", ar: "الرئيسية", en: "Home", es: "Inicio", ru: "Главная" },
    { id: "media", ar: "1. المكتبة المرئية", en: "1. Media", es: "1. Medios", ru: "1. Медиа" },
    { id: "membership", ar: "2. العضوية", en: "2. Membership", es: "2. Membresía", ru: "2. Членство" },
    { id: "finance", ar: "3. المالية", en: "3. Finance", es: "3. Finanzas", ru: "3. Финансы" },
    { id: "about", ar: "4. من نحن", en: "4. About", es: "4. Nosotros", ru: "4. О нас" },
    { id: "communities", ar: "5. المجتمعات", en: "5. Communities", es: "5. Comunidades", ru: "5. Сообщества" },
    { id: "analyzer", ar: "6. المحلل الرقمي", en: "6. Analyzer", es: "6. Analizador", ru: "6. Анализатор" }
  ]
};

const FALLBACK_DATA = {
  project: { name: "CARE", goalMembers: 15000, currentMembers: 4850, airdropPool: 100000000, openingMonth: "أغسطس", videoFile: "ki.mp4", logoFile: "logo.jpg" },
  projectWallets: {
    TON: "UQDnyDuFLKyxXNZk-cQZUmZiDK9QRfEM8PpwMMfkG0Jab1B8",
    TRON: "TEowJSokuwv43nPYbYD7J7ff5xZdodBPtE"
  },
  connectableWallets: ["TONKEEPER", "METAMASK", "TRUSTWALLET", "BINANCE", "OKX", "BYBIT", "TELEGRAM WALLET", "BITGET"],
  professions: ["طبيب", "ممرضة", "صيدلي", "محامٍ", "مدرس", "مساعد", "صنايعي", "مهندس", "محاسب"],
  ads: { top: "إعلان #1", side: "إعلان جانبي", bottom: "إعلان سفلي" }
};

function toast(msg) {
  const el = document.getElementById("toast");
  el.textContent = msg;
  el.classList.remove("hidden");
  clearTimeout(toast._t);
  toast._t = setTimeout(() => el.classList.add("hidden"), 2400);
}

function setTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  localStorage.setItem("care_theme", theme);
}

function setLang(lang) {
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  localStorage.setItem("care_lang", lang);
  renderNav(lang);
}

function renderNav(lang = "ar") {
  const html = STATE.nav.map(n =>
    `<button type="button" class="btn nav-btn" data-tab="${n.id}" onclick="switchTab('${n.id}')">${n[lang] || n.ar}</button>`
  ).join("");
  document.getElementById("topNav").innerHTML = html;
  document.getElementById("bottomNav").innerHTML = html;
}

function switchTab(id) {
  document.querySelectorAll(".tab-panel").forEach(p => p.classList.add("hidden"));
  document.getElementById("tab-" + id).classList.remove("hidden");
  document.querySelectorAll(".nav-btn").forEach(b => b.classList.toggle("active", b.dataset.tab === id));
}

function populateAgesAndJobs() {
  const ageSel = document.getElementById("fAge");
  ageSel.innerHTML = Array.from({ length: 120 }, (_, i) => i + 1)
    .map(a => `<option value="${a}">${a} سنة</option>`).join("");
  ageSel.value = "30";

  const jobSel = document.getElementById("fJob");
  jobSel.innerHTML = (STATE.data.professions || [])
    .map(j => `<option value="${j}">${j}</option>`).join("");
}

function calcAgeFromDob() {
  const dobVal = document.getElementById("fDob").value;
  if (!dobVal) return;
  const dob = new Date(dobVal);
  const now = new Date();
  let age = now.getFullYear() - dob.getFullYear();
  const m = now.getMonth() - dob.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < dob.getDate())) age--;
  if (age >= 1 && age <= 120) document.getElementById("fAge").value = String(age);
}

function populateCountries() {
  const sel = document.getElementById("fCountry");
  sel.innerHTML = STATE.countries.map((c, idx) =>
    `<option value="${idx}">${c.flag} ${c.ar} (${c.dial})</option>`
  ).join("");
  syncCountry();
}

function syncCountry() {
  const c = STATE.countries[Number(document.getElementById("fCountry").value || 0)];
  if (!c) return;
  document.getElementById("phoneFlag").textContent = c.flag;
  document.getElementById("phoneCode").value = c.dial;
}

function openProfileModal() { document.getElementById("profileModal").classList.remove("hidden"); }
function closeProfileModal() { document.getElementById("profileModal").classList.add("hidden"); }

function enterCity(e) {
  e.preventDefault();
  const c = STATE.countries[Number(document.getElementById("fCountry").value || 0)] || { ar: "مصر", dial: "+20" };
  const profile = {
    gender: document.getElementById("fGender").value,
    age: document.getElementById("fAge").value,
    dob: document.getElementById("fDob").value,
    country: c.ar,
    city: document.getElementById("fCity").value,
    district: document.getElementById("fDistrict").value,
    email: document.getElementById("fEmail").value,
    phone: c.dial + document.getElementById("fPhone").value,
    job: document.getElementById("fJob").value
  };
  localStorage.setItem("care_profile", JSON.stringify(profile));
  closeProfileModal();
  document.getElementById("introGate").classList.add("hidden");
  document.getElementById("appShell").classList.remove("hidden");
  applyProfile(profile);
  toast("المدينة الفاضلة ترحب بكم");
}

function applyProfile(p) {
  if (!p) return;
  document.getElementById("memberSummary").textContent = `${p.job} • ${p.city} - ${p.district} • ${p.dob || ""}`;
  document.getElementById("mName").textContent = `${p.gender} (${p.age})`;
  document.getElementById("mLocation").textContent = `${p.country} / ${p.city}`;
}

function renderWalletsAndCommunities() {
  const wGrid = document.getElementById("walletConnectGrid");
  wGrid.innerHTML = (STATE.data.connectableWallets || []).map(w =>
    `<button type="button" class="wallet-pick" onclick="connectWallet('${w}')">${w}</button>`
  ).join("");

  const cGrid = document.getElementById("communitiesGrid");
  cGrid.innerHTML = (STATE.data.professions || []).map((role, i) => `
    <div class="stat-box">
      <strong>مجتمع ${role}</strong>
      <p style="color:var(--muted);font-size:0.86rem;margin:6px 0">تبادل خدمات بعملة CARE الداخلية.</p>
      <button type="button" class="btn" onclick="toast('طلب إلى مجتمع ${role} (${120 + i * 15} CARE)')">طلب (${120 + i * 15} CARE)</button>
    </div>
  `).join("");
}

async function copyProjectWallet(net) {
  const addr = STATE.data?.projectWallets?.[net];
  if (!addr) return;
  try {
    await navigator.clipboard.writeText(addr);
    toast(`تم نسخ عنوان ${net} إلى الحافظة`);
  } catch (_) {
    toast("تعذر النسخ التلقائي");
  }
}

function connectWallet(name) {
  localStorage.setItem("care_wallet", name);
  document.getElementById("walletConnStatus").textContent = `تم اختيار ${name} للربط (جاهز لـ TonConnect / WalletConnect).`;
  toast(`تم اختيار ${name}`);
}

function recordTx(type) {
  const amt = Number(document.getElementById("txAmount").value || 0);
  if (amt <= 0) return toast("أدخل مبلغًا صحيحًا");
  document.getElementById("txStatus").textContent = `تم تسجيل ${type}: ${amt} USDT — شريك مؤسس ضمن أول 15,000`;
  if (type === "إيداع") document.getElementById("mDeposits").textContent = `${amt} USDT`;
}

function runAnalyzer() {
  const coin = (document.getElementById("coinInput").value || "CARE").trim().toUpperCase();
  const seed = [...coin].reduce((a, ch) => a + ch.charCodeAt(0), 0);
  document.getElementById("analyzerResult").innerHTML = `
    <div class="stat-box">
      <strong>${coin}</strong>
      <ul style="margin-top:8px;padding-inline-start:18px">
        <li>إشارة 1: ${seed % 2 === 0 ? "تجميع تدريجي (DCA)" : "انتظار إعادة اختبار"}</li>
        <li>إشارة 2: ${seed % 3 === 0 ? "دخول عند الدعم" : "تأكيد حجم السيولة"}</li>
        <li>إشارة 3: ${seed % 5 === 0 ? "إدارة مخاطر صارمة" : "تجنب الشراء العشوائي"}</li>
      </ul>
    </div>`;
}

async function initApp() {
  setTheme(localStorage.getItem("care_theme") || "dark");
  setLang(localStorage.getItem("care_lang") || "ar");

  try {
    const [dRes, cRes] = await Promise.all([
      fetch("data.json", { cache: "no-store" }),
      fetch("countries.json", { cache: "no-store" })
    ]);
    STATE.data = dRes.ok ? await dRes.json() : FALLBACK_DATA;
    STATE.countries = cRes.ok ? await cRes.json() : [{ code: "EG", dial: "+20", flag: "🇪🇬", ar: "مصر", en: "Egypt" }];
  } catch (_) {
    STATE.data = FALLBACK_DATA;
    STATE.countries = [{ code: "EG", dial: "+20", flag: "🇪🇬", ar: "مصر", en: "Egypt" }];
  }

  document.getElementById("adTop").textContent = STATE.data.ads?.top || "";
  document.getElementById("adSide").textContent = STATE.data.ads?.side || "";
  document.getElementById("adBottom").textContent = STATE.data.ads?.bottom || "";

  populateAgesAndJobs();
  populateCountries();
  renderWalletsAndCommunities();
  switchTab("home");

  if (window.Telegram?.WebApp) {
    window.Telegram.WebApp.ready();
    window.Telegram.WebApp.expand();
  }

  const saved = localStorage.getItem("care_profile");
  if (saved) {
    try { applyProfile(JSON.parse(saved)); } catch (_) {}
  }
}

document.addEventListener("DOMContentLoaded", initApp);
