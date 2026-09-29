/* ============================================
   NOVIRA — GSAP ANIMATIONS
   ============================================ */

const gsapAnimations = {

  init: function () {
    if (typeof gsap === "undefined") {
      console.warn("GSAP not loaded");
      return;
    }

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      console.info("Reduced motion — GSAP disabled");
      return;
    }

    if (typeof ScrollTrigger !== "undefined") {
      gsap.registerPlugin(ScrollTrigger);
    }

    this.heroEntrance();

    if (typeof ScrollTrigger !== "undefined") {
      this.sectionReveals();
    }

    this.portfolioHover();
    this.serviceCards();
  },

  heroEntrance: function () {
    const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

    tl.from(".hero__eyebrow", {
      y: 20,
      opacity: 0,
      duration: 0.6
    });

    tl.from(".hero__title span", {
      y: 40,
      opacity: 0,
      duration: 0.8,
      stagger: 0.15
    }, "-=0.3");

    tl.from(".hero__desc", {
      y: 20,
      opacity: 0,
      duration: 0.7
    }, "-=0.4");

    tl.from(".hero__cta .btn", {
      y: 20,
      opacity: 0,
      duration: 0.6,
      stagger: 0.1
    }, "-=0.4");

    tl.from(".hero__portrait", {
      scale: 0.85,
      opacity: 0,
      duration: 1,
      ease: "power2.out"
    }, "-=1");
  },

  sectionReveals: function () {
    const reveal = function (selector, trigger, stagger) {
      const els = document.querySelectorAll(selector);
      if (!els.length) return;

      gsap.from(els, {
        scrollTrigger: {
          trigger: trigger,
          start: "top 80%",
          once: true
        },
        y: 40,
        opacity: 0,
        duration: 0.8,
        stagger: stagger || 0.1,
        ease: "power2.out",
        clearProps: "all"
      });
    };

    reveal(".intro__title, .intro__text", ".intro", 0.15);
    reveal(".project-card", ".portfolio", 0);
    reveal(".service-card", ".services", 0.15);
    reveal(".about__visual", ".about", 0);
    reveal(".about__content > *", ".about", 0.1);
    reveal(".skill-card", ".skills", 0.05);
    reveal(".course-card", ".academy", 0.12);
    reveal(".contact-form", ".contact", 0);
    reveal(".contact-info", ".contact", 0);

    document.querySelectorAll(".section-header").forEach(function (header) {
      gsap.from(header.children, {
        scrollTrigger: {
          trigger: header,
          start: "top 85%",
          once: true
        },
        y: 30,
        opacity: 0,
        duration: 0.6,
        stagger: 0.1,
        clearProps: "all"
      });
    });
  },

  portfolioHover: function () {
    const card = document.querySelector(".project-card");
    if (!card) return;

    const img = card.querySelector(".project-card__media img");
    if (!img) return;

    card.addEventListener("mouseenter", function () {
      gsap.to(img, { scale: 1.06, duration: 0.6, ease: "power2.out" });
    });

    card.addEventListener("mouseleave", function () {
      gsap.to(img, { scale: 1, duration: 0.6, ease: "power2.out" });
    });
  },

  serviceCards: function () {
    const cards = document.querySelectorAll(".service-card");

    cards.forEach(function (card) {
      card.addEventListener("mousemove", function (e) {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;

        gsap.to(card, {
          rotationY: x * 8,
          rotationX: -y * 8,
          transformPerspective: 800,
          duration: 0.4,
          ease: "power2.out"
        });
      });

      card.addEventListener("mouseleave", function () {
        gsap.to(card, {
          rotationY: 0,
          rotationX: 0,
          duration: 0.6,
          ease: "power2.out"
        });
      });
    });
  }

};