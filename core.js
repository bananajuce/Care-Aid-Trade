const CARE_KEY = "care_multi_state_v2";
const CARE_WALLETS = {
  TON: "UQDnyDuFLKyxXNZk-cQZUmZiDK9QRfEM8PpwMMfkG0Jab1B8",
  TRON: "TEowJSokuwv43nPYbYD7J7ff5xZdodBPtE"
};
const CARE_RANKS = ["مؤسس L1", "داعم فضي L2", "شريك ذهبي L3", "قائد مدينة L4", "سفير CARE L5"];

const CARE_COUNTRIES = [
  { flag: "🇪🇬", name: "مصر", dial: "+20" },
  { flag: "🇸🇦", name: "السعودية", dial: "+966" },
  { flag: "🇦🇪", name: "الإمارات", dial: "+971" },
  { flag: "🇶🇦", name: "قطر", dial: "+974" },
  { flag: "🇰🇼", name: "الكويت", dial: "+965" },
  { flag: "🇧🇭", name: "البحرين", dial: "+973" },
  { flag: "🇴🇲", name: "عُمان", dial: "+968" },
  { flag: "🇯🇴", name: "الأردن", dial: "+962" },
  { flag: "🇱🇧", name: "لبنان", dial: "+961" },
  { flag: "🇲🇦", name: "المغرب", dial: "+212" },
  { flag: "🇩🇿", name: "الجزائر", dial: "+213" },
  { flag: "🇹🇳", name: "تونس", dial: "+216" },
  { flag: "🇱🇾", name: "ليبيا", dial: "+218" },
  { flag: "🇸🇩", name: "السودان", dial: "+249" },
  { flag: "🇮🇶", name: "العراق", dial: "+964" },
  { flag: "🇾🇪", name: "اليمن", dial: "+967" },
  { flag: "🇹🇷", name: "تركيا", dial: "+90" },
  { flag: "🇺🇸", name: "الولايات المتحدة", dial: "+1" },
  { flag: "🇬🇧", name: "المملكة المتحدة", dial: "+44" },
  { flag: "🇩🇪", name: "ألمانيا", dial: "+49" },
  { flag: "🇫🇷", name: "فرنسا", dial: "+33" },
  { flag: "🇪🇸", name: "إسبانيا", dial: "+34" },
  { flag: "🇮🇹", name: "إيطاليا", dial: "+39" },
  { flag: "🇷🇺", name: "روسيا", dial: "+7" },
  { flag: "🇨🇦", name: "كندا", dial: "+1" },
  { flag: "🇦🇺", name: "أستراليا", dial: "+61" },
  { flag: "🇮🇳", name: "الهند", dial: "+91" },
  { flag: "🇨🇳", name: "الصين", dial: "+86" },
  { flag: "🇯🇵", name: "اليابان", dial: "+81" },
  { flag: "🇧🇷", name: "البرازيل", dial: "+55" }
];

const CARE_JOBS = [
  "مريض", "تلميذ", "طالب", "جراحة", "إيجار منزل",
  "طبيب باطنة", "طبيب قلب", "طبيب أطفال", "طبيب عظام", "طبيب أعصاب", "طبيب عيون", "طبيب أسنان",
  "ممرضة / ممرض", "صيدلي", "أخصائي تحاليل", "أخصائي أشعة", "أخصائي علاج طبيعي", "أخصائي تغذية",
  "محامٍ", "مستشار قانوني", "مهندس معماري", "مهندس مدني", "مهندس كهرباء", "مهندس برمجيات", "مهندس شبكات",
  "محاسب", "مراجع مالي", "محلل بيانات", "محلل رقمي", "مطور بوتات", "مصمم جرافيك", "مخرج ومونتير",
  "مدرس", "أستاذ جامعي", "باحث علمي", "صحفي", "مترجم", "إداري", "مدير مشاريع", "أخصائي تسويق",
  "صنايعي", "كهربائي منازل", "سباك", "نجار", "حداد", "فني تكييف", "فني صيانة هواتف",
  "سائق", "شيف / طباخ", "خباز", "مزارع", "متطوع إنساني", "رائد أعمال"
];

const CARE_DISEASES = [
  "السكري (النوع الأول / الثاني)", "ارتفاع ضغط الدم", "أمراض القلب والشرايين", "الربو وحساسية الصدر",
  "الفشل الكلوي / غسيل كلى", "أمراض الكبد / التهاب كبدي", "الأنيميا وفقر الدم", "أمراض الغدة الدرقية",
  "الروماتويد والمفاصل", "هشاشة العظام", "القولون العصبي / الجهاز الهضمي", "قرحة المعدة",
  "الصداع النصفي / أمراض الأعصاب", "الصرع", "أمراض العيون والشبكية", "أمراض الجلدية والصدفية",
  "الأورام (يُستكمل طبيًا)", "إصابات وحوادث ما بعد الجراحة", "أمراض نفسية / قلق واكتئاب", "أخرى (محددة في الحقل الإضافي)"
];

function careNormalizeGender(val) {
  const v = String(val || "").trim();
  if (v === "ذطر" || v === "ذكر" || v.toLowerCase() === "male") return "ذكر";
  if (v === "أنثى" || v === "انثى" || v.toLowerCase() === "female") return "أنثى";
  return "ذكر";
}

function careLoad() {
  const def = {
    theme: "dark",
    lang: "ar",
    rankIdx: 0,
    usdt: 2500,
    care: 12450,
    pair: "CARE/USDT",
    price: 0.042,
    tf: "1H",
    scenario: "bull",
    member: {
      name: "عضو مؤسس",
      gender: "ذكر",
      country: "مصر",
      dial: "+20",
      city: "القاهرة",
      job: "مطور بوتات",
      disease: "",
      diseaseNote: ""
    },
    ops: [],
    clicks: []
  };
  try {
    const raw = JSON.parse(localStorage.getItem(CARE_KEY) || "{}");
    return { ...def, ...raw, member: { ...def.member, ...(raw.member || {}) } };
  } catch (_) {
    return def;
  }
}

function careSave(s) {
  localStorage.setItem(CARE_KEY, JSON.stringify(s));
}

function careToast(msg) {
  let el = document.getElementById("toast");
  if (!el) {
    el = document.createElement("div");
    el.id = "toast";
    el.className = "toast";
    document.body.appendChild(el);
  }
  el.textContent = msg;
  el.style.display = "block";
  clearTimeout(el._t);
  el._t = setTimeout(() => { el.style.display = "none"; }, 2300);
}

function careApplyMeta() {
  const s = careLoad();
  document.documentElement.setAttribute("data-theme", s.theme || "dark");
  document.documentElement.lang = s.lang || "ar";
  document.documentElement.dir = (s.lang || "ar") === "ar" ? "rtl" : "ltr";
}

function careSetTheme(t) { const s = careLoad(); s.theme = t; careSave(s); careApplyMeta(); }
function careSetLang(l) { const s = careLoad(); s.lang = l; careSave(s); careApplyMeta(); }

function careRecordOp(type, net, amount, note) {
  const s = careLoad();
  s.ops.unshift({ ts: new Date().toLocaleTimeString("ar-EG"), type, net, amount, note });
  s.ops = s.ops.slice(0, 400);
  careSave(s);
}

function careUpgrade() {
  const s = careLoad();
  if (s.rankIdx < CARE_RANKS.length - 1) {
    s.rankIdx++;
    careRecordOp("ترقية", "CARE", CARE_RANKS[s.rankIdx], "ترقية رتبة");
    careSave(s);
    careToast(CARE_RANKS[s.rankIdx]);
  }
}

function careWithdraw(amt) {
  const s = careLoad();
  const n = Number(amt || 0);
  if (n <= 0 || n > s.usdt) return careToast("رصيد USDT غير كافٍ");
  s.usdt -= n;
  careRecordOp("سحب", "TON/TRON", `${n} USDT`, "طلب سحب");
  careSave(s);
  careToast("تم تسجيل السحب");
}

async function careDirectDeposit(net, amt) {
  const s = careLoad();
  const n = Number(amt || 100);
  try { await navigator.clipboard.writeText(CARE_WALLETS[net]); } catch (_) {}
  s.usdt += n;
  careRecordOp("إيداع", net, `${n} USDT`, "نسخ عنوان مخفي");
  careSave(s);
  careToast(`تم نسخ عنوان ${net}`);
}

function careFlashNav(href) {
  let w = document.getElementById("flashWarp");
  if (!w) { w = document.createElement("div"); w.id = "flashWarp"; document.body.appendChild(w); }
  w.classList.add("active");
  setTimeout(() => { location.href = href; }, 340);
}

document.addEventListener("click", (e) => {
  const el = e.target.closest("button,a");
  if (!el) return;
  const s = careLoad();
  s.clicks.unshift({
    ts: new Date().toLocaleTimeString("ar-EG"),
    page: location.pathname.split("/").pop() || "index.html",
    label: (el.innerText || el.tagName).trim().slice(0, 50),
    xy: `${Math.round(e.clientX)},${Math.round(e.clientY)}`
  });
  s.clicks = s.clicks.slice(0, 600);
  careSave(s);
}, true);

careApplyMeta();
if (window.Telegram?.WebApp) { window.Telegram.WebApp.ready(); window.Telegram.WebApp.expand(); }