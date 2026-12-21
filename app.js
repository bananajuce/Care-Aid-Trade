// ملف الإعدادات والبيانات لمشروع CARE (متوافق مع GitHub Pages)
const CARE_CONFIG = {
  currentSupporters: 3450,
  goalSupporters: 15000,
  navLinks: [
    { label: "بوت تليجرام الرسمي", url: "https://t.me/CareTrade" },
    { label: "قناة المجتمع", url: "https://t.me/EgyptCoiner" },
    { label: "المحادثة والدعم", url: "https://t.me/warriorchat" }
  ],
  // المحافظ مشفرة بصيغة Base64 لمنع ظهورها نصياً على الصفحة وتُنسخ فقط عند النقر
  wallets: [
    { id: "USDT (TRC20)", title: "محفظة USDT (TRC20)", encoded: "VFo1ZGZSeE1BeEdYVTh4TllKUG5BSHo5VnF2Nk5ucjZIVQ==" },
    { id: "BNB (BEP20)", title: "محفظة BNB (BEP20)", encoded: "MHgxMzlkYjFhNWUwZWRmYTUyYjM4ZmJmMWE3ZWE4MTkzYTU1Nzk4Y2E5" },
    { id: "XRP (Ripple)", title: "محفظة XRP (Ripple)", encoded: "ck54cDRoOGFwdlJpczZtSmY5U2g4QzZpUnhmckRXTjdBVg==" },
    { id: "InstaPay", title: "حساب InstaPay (إنستاباي)", encoded: "YWhtZWRhYm9iZWdhZEBpbnN0YXBheQ==" }
  ],
  securityRules: [
    "اعتمد روابط مشروع CARE الرسمية فقط ولا تتعامل مع أي روابط خارجية.",
    "لا تشارك كلمات الاسترداد (Seed Phrase) لمحفظتك مع أي شخص تحت أي ظرف.",
    "جميع المحافظ مخفية وتُنسخ مباشرة عبر الأزرار الرسمية أعلاه لتجنب التلاعب.",
    "يُشترط إرسال إثبات السحب / التحويل على البريد warriorchart@gmail.com لتوثيق المساهمة."
  ],
  gallery: [
    { src: "1.jpg", title: "بناء المدينة الخيرية", desc: "تطوير المستشفيات والمدارس ومرافق التكافل المجتمعي." },
    { src: "2.jpg", title: "الرعاية الطبية والعمليات", desc: "دعم الحالات الحرجة والعمليات الجراحية للمحتاجين." },
    { src: "3.jpg", title: "مجتمع CARE العالمي", desc: "عائلة واحدة تتعاون في الخير والتداول الآمن." }
  ]
};

function showToast(msg) {
  const toast = document.getElementById("toast");
  toast.textContent = msg;
  toast.style.display = "block";
  setTimeout(() => { toast.style.display = "none"; }, 3000);
}

function copySecretWallet(title, id, encodedAddr) {
  const realAddress = atob(encodedAddr);
  const selectEl = document.getElementById("walletSelect");
  if (selectEl) selectEl.value = id;

  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(realAddress)
      .then(() => showToast(`✅ تم نسخ عنوان ${title} المخفي بنجاح!`))
      .catch(() => fallbackCopy(realAddress, title));
  } else {
    fallbackCopy(realAddress, title);
  }
}

function fallbackCopy(text, title) {
  const ta = document.createElement("textarea");
  ta.value = text;
  ta.style.position = "fixed";
  ta.style.opacity = "0";
  document.body.appendChild(ta);
  ta.select();
  document.execCommand("copy");
  document.body.removeChild(ta);
  showToast(`✅ تم نسخ عنوان ${title} المخفي بنجاح!`);
}

document.addEventListener("DOMContentLoaded", () => {
  // 1. روابط الهيدر
  const nav = document.getElementById("navLinks");
  if (nav) {
    CARE_CONFIG.navLinks.forEach(link => {
      const a = document.createElement("a");
      a.className = "btn";
      a.href = link.url;
      a.target = "_blank";
      a.textContent = link.label;
      nav.appendChild(a);
    });
  }

  // 2. شريط التقدم
  const pct = Math.min(100, (CARE_CONFIG.currentSupporters / CARE_CONFIG.goalSupporters) * 100);
  const progressLabel = document.getElementById("progressLabel");
  const progressFill = document.getElementById("progressFill");
  if (progressLabel) progressLabel.textContent = `${CARE_CONFIG.currentSupporters.toLocaleString()} / ${CARE_CONFIG.goalSupporters.toLocaleString()}`;
  if (progressFill) progressFill.style.width = `${pct}%`;

  // 3. أزرار المحافظ المخفية
  const walletsGrid = document.getElementById("walletsGrid");
  if (walletsGrid) {
    CARE_CONFIG.wallets.forEach(w => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "wallet-btn-card";
      btn.innerHTML = `<h4>${w.title}</h4><span>📋 اضغط لنسخ العنوان المخفي</span>`;
      btn.onclick = () => copySecretWallet(w.title, w.id, w.encoded);
      walletsGrid.appendChild(btn);
    });
  }

  // 4. قواعد الأمان
  const secList = document.getElementById("securityList");
  if (secList) {
    CARE_CONFIG.securityRules.forEach(rule => {
      const li = document.createElement("li");
      li.textContent = rule;
      secList.appendChild(li);
    });
  }

  // 5. معرض الصور
  const galleryGrid = document.getElementById("galleryGrid");
  if (galleryGrid) {
    CARE_CONFIG.gallery.forEach(item => {
      const card = document.createElement("div");
      card.className = "gallery-card";
      card.innerHTML = `
        <img src="${item.src}" alt="${item.title}" onerror="this.src='2.jpg'" onclick="openModal('${item.src}')" />
        <div class="info">
          <h4>${item.title}</h4>
          <p>${item.desc}</p>
        </div>
      `;
      galleryGrid.appendChild(card);
    });
  }

  // 6. نموذج إرسال إثبات السحب إلى warriorchart@gmail.com
  const form = document.getElementById("proofForm");
  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const fileInput = document.getElementById("proofAttachment");
      if (!fileInput.files || fileInput.files.length === 0) {
        alert("⚠️ يُشترط إرفاق صورة إثبات السحب / التحويل أولاً.");
        return;
      }

      const user = document.getElementById("senderUser").value.trim();
      const wallet = document.getElementById("walletSelect").value;
      const amount = document.getElementById("txAmount").value.trim();
      const fileName = fileInput.files[0].name;

      const subject = encodeURIComponent(`إثبات سحب / تحويل - مشروع CARE (${user})`);
      const body = encodeURIComponent(
        `مرحباً فريق مشروع CARE،

` +
        `مرفق طيه صورة إثبات السحب / التحويل وفق شروط المشروع:
` +
        `- المرسل / المعرّف: ${user}
` +
        `- المحفظة المستخدمة: ${wallet}
` +
        `- المبلغ / رقم العملية (TXID): ${amount}
` +
        `- اسم ملف الإثبات المرفق: ${fileName}

` +
        `[يرجى إرفاق الملف (${fileName}) داخل رسالة البريد قبل الإرسال]`
      );

      alert("سيتم فتح البريد الإلكتروني الآن موجهاً إلى warriorchart@gmail.com. يرجى التأكد من إرفاق صورة إثبات السحب داخل الرسالة قبل الإرسال.");
      window.location.href = `mailto:warriorchart@gmail.com?subject=${subject}&body=${body}`;
    });
  }
});

function openModal(src) {
  const modal = document.getElementById("imageModal");
  const modalImg = document.getElementById("modalImg");
  if (modal && modalImg) {
    modalImg.src = src;
    modal.classList.add("open");
  }
}
