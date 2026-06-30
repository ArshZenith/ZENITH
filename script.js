(() => {
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hasPointer = window.matchMedia("(pointer: fine)").matches;
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));

  let lenis = null;

  const links = {
    year: $("[data-year]"),
    header: $("[data-header]"),
    progress: $("[data-scroll-progress]"),
    loader: $("[data-loader]")
  };

  if (links.year) {
    links.year.textContent = new Date().getFullYear();
  }

  function setHeaderState() {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    if (links.header) {
      links.header.classList.toggle("is-scrolled", scrollTop > 24);
    }

    if (links.progress) {
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const progress = maxScroll > 0 ? scrollTop / maxScroll : 0;
      links.progress.style.transform = `scaleX(${Math.min(1, Math.max(0, progress))})`;
    }
  }

  function initLoader() {
    const loader = links.loader;
    const revealSite = () => {
      document.body.classList.add("is-loaded");
      if (loader) {
        loader.classList.add("is-hidden");
      }
      runIntroAnimations();
    };

    if (prefersReducedMotion) {
      window.setTimeout(revealSite, 120);
      return;
    }

    const minimumStage = new Promise((resolve) => window.setTimeout(resolve, 2450));
    const pageLoaded = new Promise((resolve) => {
      if (document.readyState === "complete") {
        resolve();
      } else {
        window.addEventListener("load", resolve, { once: true });
      }
    });

    Promise.all([minimumStage, pageLoaded]).then(revealSite);
  }

  function initLenis() {
    if (prefersReducedMotion || !window.Lenis) {
      return;
    }

    lenis = new window.Lenis({
      duration: 1.05,
      easing: (t) => 1 - Math.pow(1 - t, 3),
      smoothWheel: true
    });

    function raf(time) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }

    requestAnimationFrame(raf);
  }

  function initSmoothAnchors() {
    $$('a[href^="#"]').forEach((anchor) => {
      anchor.addEventListener("click", (event) => {
        const targetId = anchor.getAttribute("href");
        if (!targetId || targetId === "#") {
          return;
        }

        const target = $(targetId);
        if (!target) {
          return;
        }

        event.preventDefault();
        const offset = targetId === "#hero" ? 0 : -72;

        if (lenis) {
          lenis.scrollTo(target, { offset });
        } else {
          const top = target.getBoundingClientRect().top + window.scrollY + offset;
          window.scrollTo({ top, behavior: prefersReducedMotion ? "auto" : "smooth" });
        }
      });
    });
  }

  function splitText() {
    if (!window.SplitType) {
      return [];
    }

    return $$(".split-text").map((element) => {
      const split = new window.SplitType(element, {
        types: "lines, words",
        tagName: "span"
      });

      split.words.forEach((word) => {
        word.style.display = "inline-block";
      });

      return split;
    });
  }

  function initScrollAnimations() {
    if (!window.gsap || prefersReducedMotion) {
      return;
    }

    const { gsap } = window;
    if (window.ScrollTrigger) {
      gsap.registerPlugin(window.ScrollTrigger);
    }

    splitText();

    gsap.set(".reveal", { y: 30, opacity: 0 });
    gsap.set(".split-text .word", { yPercent: 120, opacity: 0 });

    $$(".reveal").forEach((element) => {
      gsap.to(element, {
        y: 0,
        opacity: 1,
        duration: 0.9,
        ease: "power3.out",
        scrollTrigger: window.ScrollTrigger
          ? {
              trigger: element,
              start: "top 84%",
              once: true
            }
          : undefined
      });
    });

    $$(".split-text").forEach((element) => {
      gsap.to($$(".word", element), {
        yPercent: 0,
        opacity: 1,
        duration: 0.86,
        stagger: 0.035,
        ease: "power3.out",
        scrollTrigger: window.ScrollTrigger
          ? {
              trigger: element,
              start: "top 84%",
              once: true
            }
          : undefined
      });
    });

    const timeline = $("[data-timeline]");
    if (timeline && window.ScrollTrigger) {
      gsap.to(timeline, {
        "--timeline-progress": "100%",
        ease: "none",
        scrollTrigger: {
          trigger: timeline,
          start: "top 78%",
          end: "bottom 56%",
          scrub: true
        }
      });
    }
  }

  function runIntroAnimations() {
    if (!window.gsap || prefersReducedMotion) {
      $$(".reveal").forEach((element) => {
        element.style.opacity = "1";
        element.style.transform = "none";
      });
      return;
    }

    const { gsap } = window;
    const heroWords = $$(".hero .split-text .word");
    const heroReveals = $$(".hero .reveal");

    gsap.timeline()
      .to(heroWords, {
        yPercent: 0,
        opacity: 1,
        duration: 0.95,
        stagger: 0.045,
        ease: "power3.out"
      })
      .to(heroReveals, {
        y: 0,
        opacity: 1,
        duration: 0.85,
        stagger: 0.08,
        ease: "power3.out"
      }, "-=0.55");
  }

  function initMagneticButtons() {
    const buttons = $$(".magnetic");

    buttons.forEach((button) => {
      button.addEventListener("click", (event) => {
        const rect = button.getBoundingClientRect();
        const ripple = document.createElement("span");
        ripple.className = "ripple";
        ripple.style.left = `${event.clientX - rect.left}px`;
        ripple.style.top = `${event.clientY - rect.top}px`;
        button.appendChild(ripple);
        ripple.addEventListener("animationend", () => ripple.remove(), { once: true });
      });

      if (!hasPointer || prefersReducedMotion) {
        return;
      }

      button.addEventListener("pointermove", (event) => {
        const rect = button.getBoundingClientRect();
        const x = event.clientX - rect.left - rect.width / 2;
        const y = event.clientY - rect.top - rect.height / 2;
        button.style.transform = `translate3d(${x * 0.12}px, ${y * 0.2}px, 0)`;
      });

      button.addEventListener("pointerleave", () => {
        button.style.transform = "";
      });
    });
  }

  function initTiltCards() {
    if (!hasPointer || prefersReducedMotion) {
      return;
    }

    $$("[data-tilt]").forEach((card) => {
      card.addEventListener("pointermove", (event) => {
        const rect = card.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - 0.5;
        const y = (event.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = `perspective(900px) rotateX(${y * -5}deg) rotateY(${x * 7}deg) translateY(-3px)`;
      });

      card.addEventListener("pointerleave", () => {
        card.style.transform = "";
      });
    });
  }

  function initFaq() {
    $$(".faq-item").forEach((item, index) => {
      const button = $(".faq-question", item);
      const answer = $(".faq-answer", item);

      if (!button || !answer) {
        return;
      }

      const answerId = `faq-answer-${index + 1}`;
      answer.id = answerId;
      button.setAttribute("aria-controls", answerId);

      button.addEventListener("click", () => {
        const isOpen = button.getAttribute("aria-expanded") === "true";

        $$(".faq-question").forEach((otherButton) => {
          if (otherButton !== button) {
            otherButton.setAttribute("aria-expanded", "false");
            const otherAnswer = document.getElementById(otherButton.getAttribute("aria-controls"));
            if (otherAnswer) {
              otherAnswer.style.maxHeight = null;
            }
          }
        });

        button.setAttribute("aria-expanded", String(!isOpen));
        answer.style.maxHeight = isOpen ? null : `${answer.scrollHeight}px`;
      });
    });
  }

  function initParticleCanvas() {
    const canvas = $("#particle-canvas");
    if (!canvas || prefersReducedMotion) {
      return;
    }

    const context = canvas.getContext("2d", { alpha: true });
    const particles = [];
    const pointer = { x: 0, y: 0, active: false };
    let width = 0;
    let height = 0;
    let dpr = 1;
    let frame = 0;

    function resize() {
      const rect = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);

      const desiredCount = Math.min(96, Math.max(44, Math.floor(width / 16)));
      particles.length = 0;
      for (let i = 0; i < desiredCount; i += 1) {
        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.24,
          vy: (Math.random() - 0.5) * 0.18,
          size: Math.random() * 1.4 + 0.45,
          alpha: Math.random() * 0.48 + 0.18
        });
      }
    }

    function drawConnections() {
      for (let i = 0; i < particles.length; i += 1) {
        for (let j = i + 1; j < particles.length; j += 1) {
          const a = particles[i];
          const b = particles[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const distance = Math.hypot(dx, dy);

          if (distance < 118) {
            const alpha = (1 - distance / 118) * 0.11;
            context.beginPath();
            context.moveTo(a.x, a.y);
            context.lineTo(b.x, b.y);
            context.strokeStyle = `rgba(120, 244, 255, ${alpha})`;
            context.lineWidth = 1;
            context.stroke();
          }
        }
      }
    }

    function draw() {
      frame = requestAnimationFrame(draw);
      context.clearRect(0, 0, width, height);
      context.save();
      context.globalCompositeOperation = "lighter";

      particles.forEach((particle) => {
        if (pointer.active) {
          const dx = pointer.x - particle.x;
          const dy = pointer.y - particle.y;
          const distance = Math.hypot(dx, dy);
          if (distance < 170) {
            particle.vx -= dx * 0.000012;
            particle.vy -= dy * 0.000012;
          }
        }

        particle.x += particle.vx;
        particle.y += particle.vy;
        particle.vx *= 0.995;
        particle.vy *= 0.995;

        if (particle.x < -8) particle.x = width + 8;
        if (particle.x > width + 8) particle.x = -8;
        if (particle.y < -8) particle.y = height + 8;
        if (particle.y > height + 8) particle.y = -8;

        const gradient = context.createRadialGradient(
          particle.x,
          particle.y,
          0,
          particle.x,
          particle.y,
          particle.size * 8
        );
        gradient.addColorStop(0, `rgba(255, 255, 255, ${particle.alpha})`);
        gradient.addColorStop(0.42, `rgba(120, 244, 255, ${particle.alpha * 0.32})`);
        gradient.addColorStop(1, "rgba(120, 244, 255, 0)");

        context.fillStyle = gradient;
        context.beginPath();
        context.arc(particle.x, particle.y, particle.size * 8, 0, Math.PI * 2);
        context.fill();
      });

      drawConnections();
      context.restore();
    }

    canvas.addEventListener("pointermove", (event) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = event.clientX - rect.left;
      pointer.y = event.clientY - rect.top;
      pointer.active = true;
    });

    canvas.addEventListener("pointerleave", () => {
      pointer.active = false;
    });

    window.addEventListener("resize", resize, { passive: true });
    resize();
    draw();

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        cancelAnimationFrame(frame);
      } else {
        draw();
      }
    });
  }

  function initFallbackVisibility() {
    if (window.gsap && !prefersReducedMotion) {
      return;
    }

    $$(".reveal, .split-text .word").forEach((element) => {
      element.style.opacity = "1";
      element.style.transform = "none";
    });
  }

  function boot() {
    initLenis();
    initSmoothAnchors();
    initScrollAnimations();
    initMagneticButtons();
    initTiltCards();
    initFaq();
    initParticleCanvas();
    initFallbackVisibility();
    initLoader();
    setHeaderState();
    window.addEventListener("scroll", setHeaderState, { passive: true });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot, { once: true });
  } else {
    boot();
  }
})();
