/* ════════════════════════════════════════
   PORTFOLIO NICOLL — script.js
   Scroll Reveal · Carrusel · Modal · Nav · Back-to-top
   ════════════════════════════════════════ */

/* ──────────────────────────────────────
   1. SCROLL SUAVE
────────────────────────────────────── */
document.querySelectorAll("a[href^='#']").forEach(link => {
  link.addEventListener("click", function (e) {
    const target = document.querySelector(this.getAttribute("href"));
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  });
});

/* ──────────────────────────────────────
   2. SCROLL REVEAL (IntersectionObserver)
────────────────────────────────────── */
(function initReveal() {
  const els = document.querySelectorAll(".rv");

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const delay = parseFloat(entry.target.dataset.rvDelay || 0);
      setTimeout(() => {
        entry.target.classList.add("visible");
      }, delay * 1000);
      observer.unobserve(entry.target);
    });
  }, {
    threshold: 0.10,
    rootMargin: "0px 0px -50px 0px"
  });

  const parents = new Set([...els].map(el => el.parentElement));
  parents.forEach(parent => {
    const siblings = [...parent.children].filter(c => c.classList.contains("rv"));
    siblings.forEach((el, i) => {
      if (!el.dataset.rvDelay) {
        el.dataset.rvDelay = (i * 0.08).toFixed(2);
      }
    });
  });

  els.forEach(el => observer.observe(el));

  window.addEventListener("load", () => {
    els.forEach(el => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight - 40) {
        const delay = parseFloat(el.dataset.rvDelay || 0);
        setTimeout(() => el.classList.add("visible"), delay * 1000 + 80);
      }
    });
  });
})();

/* ──────────────────────────────────────
   3. BOTÓN VOLVER AL INICIO
────────────────────────────────────── */
(function initBackToTop() {
  const btn = document.getElementById("backToTop");
  if (!btn) return;

  const SHOW_AFTER = 400; // px de scroll para mostrar el botón

  function onScroll() {
    if (window.scrollY > SHOW_AFTER) {
      btn.classList.add("visible");
    } else {
      btn.classList.remove("visible");
    }
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll(); // verificar al cargar
})();

/* ──────────────────────────────────────
   4. CARRUSEL INFINITO
────────────────────────────────────── */
(function initCarousel() {
  const track    = document.getElementById("carouselTrack");
  const btnPrev  = document.getElementById("carouselPrev");
  const btnNext  = document.getElementById("carouselNext");
  const dotsWrap = document.getElementById("carouselDots");

  if (!track) return;

  // Solo cuenta slides reales (no clones)
  const slides      = Array.from(track.querySelectorAll(".carousel-slide:not(.carousel-clone)"));
  const totalSlides = slides.length;

  if (totalSlides === 0) return;

  /* ── Slides visibles según viewport ── */
  function slidesVisible() {
    if (window.innerWidth <= 640)  return 1;
    if (window.innerWidth <= 1024) return 2;
    return 3;
  }

  let current   = 0;
  let autoTimer = null;
  let isMoving  = false;

  /* ── Ancho de un slide (incluye gap) ── */
  function slideWidth() {
    const slide = track.querySelector(".carousel-slide");
    if (!slide) return 0;
    const style = getComputedStyle(track);
    const gap   = parseFloat(style.gap) || 20;
    return slide.offsetWidth + gap;
  }

  /* ── Pausar todos los videos del carrusel ── */
  function pauseAllVideos() {
    track.querySelectorAll("video").forEach(v => {
      if (!v.paused) v.pause();
    });
  }

  /* ── Ir sin transición (para reset de loop) ── */
  function jumpTo(index) {
    track.style.transition = "none";
    track.style.transform  = `translateX(-${index * slideWidth()}px)`;
    track.getBoundingClientRect(); // forzar repaint
    track.style.transition = "";
  }

  /* ── Ir con animación ── */
  function goTo(index, animate = true) {
    if (isMoving && animate) return;
    isMoving = true;

    pauseAllVideos();

    if (!animate) {
      track.style.transition = "none";
      track.style.transform  = `translateX(-${index * slideWidth()}px)`;
      track.getBoundingClientRect();
      track.style.transition = "";
      current = index;
      updateDots();
      isMoving = false;
      return;
    }

    current = index;
    track.style.transform = `translateX(-${current * slideWidth()}px)`;
    updateDots();

    setTimeout(() => { isMoving = false; }, 600);
  }

  /* ── Siguiente ── */
  function next() {
    const nextIndex = current + 1;

    if (nextIndex >= totalSlides) {
      // Anima hacia el clon y luego salta sin animación al inicio
      isMoving = true;
      pauseAllVideos();
      track.style.transform = `translateX(-${nextIndex * slideWidth()}px)`;
      current = 0;
      updateDots();
      setTimeout(() => {
        jumpTo(0);
        isMoving = false;
      }, 560);
    } else {
      goTo(nextIndex);
    }
  }

  /* ── Anterior ── */
  function prev() {
    if (current <= 0) {
      goTo(0);
    } else {
      goTo(current - 1);
    }
  }

  /* ── Dots ── */
  function buildDots() {
    dotsWrap.innerHTML = "";
    for (let i = 0; i < totalSlides; i++) {
      const dot = document.createElement("button");
      dot.className   = "carousel-dot" + (i === 0 ? " active" : "");
      dot.setAttribute("aria-label", `Slide ${i + 1}`);
      dot.addEventListener("click", () => { stopAuto(); goTo(i); startAuto(); });
      dotsWrap.appendChild(dot);
    }
  }

  function updateDots() {
    const dots = dotsWrap.querySelectorAll(".carousel-dot");
    const activeDot = current % totalSlides;
    dots.forEach((d, i) => d.classList.toggle("active", i === activeDot));
  }

  /* ── Autoplay ── */
  function startAuto() {
    stopAuto();
    autoTimer = setInterval(next, 4000);
  }
  function stopAuto() {
    clearInterval(autoTimer);
  }

  /* ── Pausar autoplay cuando el video esté reproduciéndose ── */
  track.querySelectorAll("video").forEach(video => {
    video.addEventListener("play", stopAuto);
    video.addEventListener("pause", startAuto);
    video.addEventListener("ended", startAuto);
  });

  /* ── Eventos de botones ── */
  btnNext.addEventListener("click", () => { stopAuto(); next(); startAuto(); });
  btnPrev.addEventListener("click", () => { stopAuto(); prev(); startAuto(); });

  /* Pausar al hacer hover (excepto si hay video reproduciéndose) */
  const wrapper = track.closest(".carousel-wrapper");
  wrapper.addEventListener("mouseenter", () => {
    const playingVideo = track.querySelector("video:not([paused])");
    if (!playingVideo || playingVideo.paused) stopAuto();
  });
  wrapper.addEventListener("mouseleave", () => {
    const playingVideo = Array.from(track.querySelectorAll("video")).find(v => !v.paused);
    if (!playingVideo) startAuto();
  });

  /* Touch / swipe */
  let touchStartX = 0;
  track.addEventListener("touchstart", e => {
    touchStartX = e.touches[0].clientX;
  }, { passive: true });
  track.addEventListener("touchend", e => {
    const diff = touchStartX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 40) {
      stopAuto();
      diff > 0 ? next() : prev();
      startAuto();
    }
  });

  /* Recalcular al redimensionar */
  let resizeTimer;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => goTo(current, false), 200);
  });

  /* ── Init ── */
  buildDots();
  goTo(0, false);
  startAuto();
})();

/* ──────────────────────────────────────
   5. MODAL DE PROYECTOS
────────────────────────────────────── */
(function initModal() {
  const modal  = document.getElementById("modal");
  const mTitle = document.getElementById("modalTitle");
  const mDesc  = document.getElementById("modalDesc");
  const mCat   = document.getElementById("modalCategory");
  const mTech  = document.getElementById("modalTech");
  const mClose = document.getElementById("modalClose");
  const mBd    = document.getElementById("modalBackdrop");

  if (!modal) return;

  function openModal(item) {
    mTitle.textContent = item.dataset.title    || "Sin título";
    mDesc.textContent  = item.dataset.desc     || "";
    mCat.textContent   = item.dataset.category || "";
    mTech.textContent  = item.dataset.tech     || "";
    modal.classList.add("active");
    document.body.style.overflow = "hidden";
    mClose.focus();
  }

  function closeModal() {
    modal.classList.remove("active");
    document.body.style.overflow = "";
  }

  document.querySelectorAll(".grid-item").forEach(item => {
    item.addEventListener("click", () => openModal(item));
  });

  mClose.addEventListener("click", closeModal);
  mBd.addEventListener("click", closeModal);
  document.addEventListener("keydown", e => {
    if (e.key === "Escape" && modal.classList.contains("active")) closeModal();
  });
})();