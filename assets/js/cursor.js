/* ============================================
   NOVIRA — CUSTOM CURSOR
   فقط روی دسکتاپ فعاله
   ============================================ */

const cursor = {

  init() {
    /* چک: دستگاه لمسی یا موس */
    const isTouch = window.matchMedia("(hover: none)").matches ||
                    window.matchMedia("(pointer: coarse)").matches;

    if (isTouch) return;

    /* چک: prefers-reduced-motion */
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion) return;

    this.cursorEl = document.querySelector(".cursor");
    this.followerEl = document.querySelector(".cursor-follower");

    if (!this.cursorEl || !this.followerEl) return;

    this.mouseX = 0;
    this.mouseY = 0;
    this.followerX = 0;
    this.followerY = 0;

    this.bindMouseMove();
    this.bindHover();
    this.animate();
  },

  bindMouseMove() {
    document.addEventListener("mousemove", e => {
      this.mouseX = e.clientX;
      this.mouseY = e.clientY;

      /* کورسور اصلی فوری */
      this.cursorEl.style.transform = `translate(${this.mouseX}px, ${this.mouseY}px) translate(-50%, -50%)`;
    });
  },

  bindHover() {
    const hoverTargets = document.querySelectorAll(
      'a, button, input, textarea, select, .skill-card, .course-card, .service-card, [data-open-project], [data-open-course]'
    );

    hoverTargets.forEach(el => {
      el.addEventListener("mouseenter", () => {
        this.cursorEl.classList.add("is-hover");
        this.followerEl.classList.add("is-hover");
      });

      el.addEventListener("mouseleave", () => {
        this.cursorEl.classList.remove("is-hover");
        this.followerEl.classList.remove("is-hover");
      });
    });
  },

  animate() {
    const loop = () => {
      /* حرکت نرم follower */
      this.followerX += (this.mouseX - this.followerX) * 0.15;
      this.followerY += (this.mouseY - this.followerY) * 0.15;

      this.followerEl.style.transform = `translate(${this.followerX}px, ${this.followerY}px) translate(-50%, -50%)`;

      requestAnimationFrame(loop);
    };

    loop();
  }

};