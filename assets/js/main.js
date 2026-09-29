/* ============================================
   NOVIRA — MAIN
   راه‌اندازی همه ماژول‌ها
   ============================================ */

document.addEventListener("DOMContentLoaded", () => {

  console.log("%cNOVIRA", "color:#821B04;font-size:20px;font-weight:bold;");
  console.log("Website loaded ✅");

  /* ---------- I18N ---------- */
  if (typeof i18n !== "undefined") {
    i18n.init();
  }

  /* ---------- NAVIGATION ---------- */
  if (typeof navigation !== "undefined") {
    navigation.init();
  }

  /* ---------- CURSOR ---------- */
  if (typeof cursor !== "undefined") {
    cursor.init();
  }

  /* ---------- FORM ---------- */
  if (typeof contactForm !== "undefined") {
    contactForm.init();
  }

  /* ---------- PORTFOLIO MODAL (فاز ۵) ---------- */
  if (typeof portfolio !== "undefined") {
    portfolio.init();
  }

  /* ---------- ACADEMY MODAL (فاز ۵) ---------- */
  if (typeof academy !== "undefined") {
    academy.init();
  }

  /* ---------- THREE.JS (فاز ۵) ---------- */
  if (typeof threeScene !== "undefined") {
    threeScene.init();
  }

  /* ---------- GSAP (فاز ۶) ---------- */
  if (typeof gsapAnimations !== "undefined") {
    gsapAnimations.init();
  }

});