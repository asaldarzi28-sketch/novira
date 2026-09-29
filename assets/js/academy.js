/* ============================================
   NOVIRA — ACADEMY MODAL (ثبت‌نام دوره‌ها)
   ============================================ */

const academy = {

  courses: {
    "html-css": {
      titleKey: "academy.htmlcss.title",
      descKey: "academy.htmlcss.desc",
      priceKey: "academy.htmlcss.price",
      oldPriceKey: "academy.price.old4",
      paymentLink: NOVIRA_CONFIG.paymentLinks["html-css"],
      features: {
        fa: [
          "آموزش پروژه‌محور از صفر",
          "ساخت وب‌سایت واقعی در طول دوره",
          "پشتیبانی ۲۴ ساعته",
          "مناسب برای شروع طراحی وب"
        ],
        en: [
          "Project-based learning from scratch",
          "Build a real website during the course",
          "24-hour support",
          "Perfect for starting web design"
        ]
      }
    },
    "wordpress": {
      titleKey: "academy.wp.title",
      descKey: "academy.wp.desc",
      priceKey: "academy.wp.price",
      oldPriceKey: "academy.price.old18",
      paymentLink: NOVIRA_CONFIG.paymentLinks["wordpress"],
      features: {
        fa: [
          "طراحی سایت حرفه‌ای بدون کدنویسی",
          "آشنایی با قالب و افزونه‌ها",
          "راه‌اندازی فروشگاه اینترنتی",
          "پشتیبانی ۲۴ ساعته"
        ],
        en: [
          "Professional website design without coding",
          "Themes and plugins",
          "Set up an e-commerce store",
          "24-hour support"
        ]
      }
    },
    "icdl": {
      titleKey: "academy.icdl.title",
      descKey: "academy.icdl.desc",
      priceKey: "academy.icdl.price",
      oldPriceKey: "academy.price.old14",
      paymentLink: NOVIRA_CONFIG.paymentLinks["icdl"],
      features: {
        fa: [
          "مهارت‌های هفت‌گانه کامپیوتر",
          "Word, Excel, PowerPoint",
          "مبانی اینترنت و ایمیل",
          "مناسب برای ورود به بازار کار"
        ],
        en: [
          "Seven essential computer skills",
          "Word, Excel, PowerPoint",
          "Internet and email basics",
          "Ready for the job market"
        ]
      }
    }
  },

  init() {
    this.modal = document.getElementById("modal-course");
    if (!this.modal) return;

    this.contentEl = document.getElementById("courseModalContent");
    this.openBtns = document.querySelectorAll("[data-open-course]");
    this.closeBtns = this.modal.querySelectorAll("[data-close-modal]");

    this.currentCourse = null;

    this.bindEvents();
  },

  bindEvents() {
    this.openBtns.forEach(btn => {
      btn.addEventListener("click", e => {
        e.preventDefault();
        const courseId = btn.dataset.openCourse;
        this.open(courseId);
      });
    });

    this.closeBtns.forEach(btn => {
      btn.addEventListener("click", () => this.close());
    });

    document.addEventListener("keydown", e => {
      if (e.key === "Escape" && this.modal.classList.contains("is-open")) {
        this.close();
      }
    });

    this.modal.addEventListener("click", e => {
      if (e.target.classList.contains("modal__backdrop")) {
        this.close();
      }
    });

    document.querySelectorAll("[data-lang]").forEach(btn => {
      btn.addEventListener("click", () => {
        if (this.modal.classList.contains("is-open") && this.currentCourse) {
          setTimeout(() => this.renderContent(this.currentCourse), 50);
        }
      });
    });
  },

  open(courseId) {
    const course = this.courses[courseId];
    if (!course) return;

    this.currentCourse = courseId;
    this.renderContent(courseId);

    this.modal.classList.add("is-open");
    this.modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  },

  close() {
    this.modal.classList.remove("is-open");
    this.modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  },

  renderContent(courseId) {
    const course = this.courses[courseId];
    if (!course || !this.contentEl) return;

    const lang = i18n.currentLang;
    const t = key => NOVIRA_TRANSLATIONS[lang][key] || key;

    const hasPayment = course.paymentLink && !course.paymentLink.includes("YOUR_LINK");

    const featuresHTML = course.features[lang]
      .map(f => `<li>${f}</li>`)
      .join("");

    const paymentHTML = hasPayment
  ? `<a href="${course.paymentLink}" target="_blank" rel="noopener" class="btn btn--primary" style="margin-top:1.5rem;display:inline-flex;">
       ${lang === "fa" ? "پرداخت و ثبت‌نام نهایی" : "Pay & Complete Enrollment"}
     </a>`
  : `<div style="margin-top:1.5rem;padding:1rem;background:rgba(231,54,255,0.1);border:1px solid rgba(231,54,255,0.3);border-radius:12px;">
       <p style="margin:0;color:#B6CCF3;font-size:0.9rem;">
         ${lang === "fa"
           ? "لینک پرداخت به‌زودی فعال می‌شه. برای ثبت‌نام با پشتیبانی در تماس باشید."
           : "Payment link will be activated soon. Contact support to enroll."}
       </p>
     </div>`;
     
    this.contentEl.innerHTML = `
      <p class="modal__eyebrow">NOVIRA Academy</p>
      <h2 class="modal__title">${t(course.titleKey)}</h2>
      <p class="modal__subtitle">${t(course.descKey)}</p>

      <div style="display:flex;align-items:baseline;gap:1rem;margin:1.5rem 0;flex-wrap:wrap;">
        <span style="font-size:0.9rem;color:#B8BCC8;text-decoration:line-through;opacity:0.6;">
          ${t(course.oldPriceKey)}
        </span>
        <span style="font-family:'Space Grotesk',sans-serif;font-size:1.75rem;font-weight:700;color:#A52408;">
          ${t(course.priceKey)}
        </span>
      </div>

      <h3 style="margin-top:1.5rem;margin-bottom:0.75rem;">
        ${lang === "fa" ? "این دوره شامل:" : "This course includes:"}
      </h3>
      <ul style="list-style:disc;padding-inline-start:1.5rem;color:#B8BCC8;">
        ${featuresHTML}
      </ul>

      <div style="display:flex;gap:0.75rem;margin-top:1.5rem;flex-wrap:wrap;">
        <a href="${NOVIRA_CONFIG.contact.telegram}" target="_blank" rel="noopener" class="btn btn--ghost">
          ${lang === "fa" ? "مشاوره با پشتیبان" : "Contact Support"}
        </a>
      </div>

      ${paymentHTML}
    `;
  }

};