/* ============================================
   NOVIRA — NAVIGATION
   ============================================ */

const navigation = {

  init() {
    this.header = document.getElementById("header");
    this.toggle = document.getElementById("navToggle");
    this.mobileMenu = document.getElementById("mobileMenu");
    this.mobileLinks = document.querySelectorAll(".mobile-menu__link");

    this.bindScroll();
    this.bindMobileMenu();
    this.bindSmoothScroll();
  },

  /* -------- SCROLL: add class به header -------- */
  bindScroll() {
    const onScroll = () => {
      if (window.scrollY > 50) {
        this.header.classList.add("is-scrolled");
      } else {
        this.header.classList.remove("is-scrolled");
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  },

  /* -------- MOBILE MENU -------- */
  bindMobileMenu() {
    if (!this.toggle || !this.mobileMenu) return;

    this.toggle.addEventListener("click", () => {
      this.toggleMenu();
    });

    /* بستن منو وقتی روی لینک کلیک شد */
    this.mobileLinks.forEach(link => {
      link.addEventListener("click", () => {
        this.closeMenu();
      });
    });

    /* بستن با Escape */
    document.addEventListener("keydown", e => {
      if (e.key === "Escape" && this.mobileMenu.classList.contains("is-open")) {
        this.closeMenu();
      }
    });
  },

  toggleMenu() {
    const isOpen = this.mobileMenu.classList.contains("is-open");

    if (isOpen) {
      this.closeMenu();
    } else {
      this.openMenu();
    }
  },

  openMenu() {
    this.toggle.classList.add("is-active");
    this.toggle.setAttribute("aria-expanded", "true");
    this.mobileMenu.classList.add("is-open");
    this.mobileMenu.setAttribute("aria-hidden", "false");
    document.body.classList.add("menu-open");
  },

  closeMenu() {
    this.toggle.classList.remove("is-active");
    this.toggle.setAttribute("aria-expanded", "false");
    this.mobileMenu.classList.remove("is-open");
    this.mobileMenu.setAttribute("aria-hidden", "true");
    document.body.classList.remove("menu-open");
  },

  /* -------- SMOOTH SCROLL -------- */
  bindSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(link => {
      link.addEventListener("click", e => {
        const href = link.getAttribute("href");
        if (href === "#" || href === "#main") return;

        const target = document.querySelector(href);
        if (!target) return;

        e.preventDefault();

        const headerOffset = 80;
        const targetPos = target.getBoundingClientRect().top + window.scrollY - headerOffset;

        window.scrollTo({
          top: targetPos,
          behavior: "smooth"
        });
      });
    });
  }

};