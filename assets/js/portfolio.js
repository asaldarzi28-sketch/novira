/* ============================================
   NOVIRA — PORTFOLIO MODAL (Case Study TAJ)
   ============================================ */

const portfolio = {

  init() {
    this.modal = document.getElementById("modal-taj");
    if (!this.modal) return;

    this.openBtns = document.querySelectorAll('[data-open-project="taj"]');
    this.closeBtns = this.modal.querySelectorAll("[data-close-modal]");

    this.bindEvents();
  },

  bindEvents() {
    this.openBtns.forEach(btn => {
      btn.addEventListener("click", e => {
        e.preventDefault();
        this.open();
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
  },

  open() {
    this.modal.classList.add("is-open");
    this.modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  },

  close() {
    this.modal.classList.remove("is-open");
    this.modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

};