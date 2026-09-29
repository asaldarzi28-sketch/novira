/* ============================================
   NOVIRA — FORM VALIDATION + WEB3FORMS
   ============================================ */

const contactForm = {

  init() {
    this.form = document.getElementById("contactForm");
    if (!this.form) return;

    this.submitBtn = this.form.querySelector('button[type="submit"]');
    this.successMsg = this.form.querySelector(".form-success");

    this.bindSubmit();
    this.bindLiveValidation();
  },

  /* -------- SUBMIT -------- */
  bindSubmit() {
    this.form.addEventListener("submit", e => {
      e.preventDefault();

      if (!this.validate()) return;

      this.sendToWeb3Forms();
    });
  },

  /* -------- VALIDATION -------- */
  validate() {
    let valid = true;

    /* پاک کردن خطاهای قبلی */
    this.form.querySelectorAll(".form-error").forEach(el => el.textContent = "");
    this.form.querySelectorAll(".form-group").forEach(el => el.classList.remove("has-error"));

    /* نام */
    const name = this.form.querySelector("#name");
    if (!name.value.trim()) {
      this.setError(name, i18n.t("form.error.required"));
      valid = false;
    }

    /* ایمیل */
    const email = this.form.querySelector("#email");
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email.value.trim()) {
      this.setError(email, i18n.t("form.error.required"));
      valid = false;
    } else if (!emailPattern.test(email.value.trim())) {
      this.setError(email, i18n.t("form.error.email"));
      valid = false;
    }

    /* نوع پروژه */
    const projectType = this.form.querySelector("#projectType");
    if (!projectType.value) {
      this.setError(projectType, i18n.t("form.error.required"));
      valid = false;
    }

    /* توضیحات */
    const details = this.form.querySelector("#details");
    if (!details.value.trim()) {
      this.setError(details, i18n.t("form.error.required"));
      valid = false;
    } else if (details.value.trim().length < 10) {
      this.setError(details, i18n.t("form.error.min"));
      valid = false;
    }

    return valid;
  },

  setError(input, message) {
    const group = input.closest(".form-group");
    if (group) group.classList.add("has-error");

    const errorEl = this.form.querySelector(`[data-error-for="${input.id}"]`);
    if (errorEl) errorEl.textContent = message;
  },

  /* -------- LIVE VALIDATION -------- */
  bindLiveValidation() {
    this.form.querySelectorAll("input, select, textarea").forEach(input => {
      input.addEventListener("input", () => {
        const group = input.closest(".form-group");
        if (group && group.classList.contains("has-error")) {
          group.classList.remove("has-error");
          const errorEl = this.form.querySelector(`[data-error-for="${input.id}"]`);
          if (errorEl) errorEl.textContent = "";
        }
      });
    });
  },

  /* -------- SEND -------- */
  async sendToWeb3Forms() {
    const originalText = this.submitBtn.textContent;
    this.submitBtn.textContent = "...";
    this.submitBtn.disabled = true;

    /* به‌روزرسانی کلید دسترسی */
    const accessKeyInput = this.form.querySelector('input[name="access_key"]');
    if (accessKeyInput) accessKeyInput.value = NOVIRA_CONFIG.web3formsKey;

    const formData = new FormData(this.form);

    try {
      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        body: formData
      });

      const result = await response.json();

      if (result.success) {
        this.showSuccess();
        this.form.reset();
      } else {
        throw new Error(result.message || "Send failed");
      }
    } catch (err) {
      console.error("Form error:", err);
      alert("ارسال ناموفق بود. لطفاً دوباره تلاش کنید یا از راه‌های ارتباطی مستقیم استفاده کنید.");
    } finally {
      this.submitBtn.textContent = originalText;
      this.submitBtn.disabled = false;
    }
  },

  showSuccess() {
    if (this.successMsg) {
      this.successMsg.hidden = false;
      this.successMsg.scrollIntoView({ behavior: "smooth", block: "center" });

      setTimeout(() => {
        this.successMsg.hidden = true;
      }, 6000);
    }
  }

};