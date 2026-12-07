/**
 * Main Controller — Hydrates Config, GSAP Animations, Memories Gallery,
 * Typewriter Letter, Interactive Birthday Cake, Modals & Fade Music.
 */
(function () {
  const cfg = window.BIRTHDAY_CONFIG || {};
  const hasGSAP = typeof window.gsap !== "undefined";
  const hasScrollTrigger = hasGSAP && typeof window.ScrollTrigger !== "undefined";

  if (hasScrollTrigger) {
    window.gsap.registerPlugin(window.ScrollTrigger);
  }

  // Helper to safely set text
  function setText(id, value) {
    const el = document.getElementById(id);
    if (el && value !== undefined) el.textContent = value;
  }

  // ============================================================
  // 1. HYDRATE PERSONALIZED CONTENT FROM CONFIG
  // ============================================================
  function applyConfig() {
    const fullName = cfg.friendFullName || cfg.friendName || "Suchitra";
    const nickname = cfg.friendNickname || fullName;
    document.title = `Happy Birthday, ${fullName}! ✨`;

    setText("opening-tagline", cfg.openingTagline);
    setText("opening-headline", cfg.openingHeadline);
    setText("opening-btn-text", cfg.openingButtonText);

    setText("hero-name-badge", `Celebrating ${fullName}`);
    const heroHeadingEl = document.getElementById("hero-heading");
    if (heroHeadingEl && cfg.heroHeading) {
      const headingText = cfg.heroHeading;
      if (headingText.includes("🎂")) {
        const parts = headingText.split("🎂");
        heroHeadingEl.textContent = "";
        heroHeadingEl.append(document.createTextNode(parts[0]));
        const emojiSpan = document.createElement("span");
        emojiSpan.className = "emoji-keep";
        emojiSpan.textContent = "🎂";
        heroHeadingEl.append(emojiSpan);
        if (parts[1]) heroHeadingEl.append(document.createTextNode(parts[1]));
      } else {
        heroHeadingEl.textContent = headingText;
      }
    }
    setText("hero-name-display", `Dearest ${fullName}`);
    setText("hero-subheading", cfg.heroSubheading);

    if (cfg.spotlightSection) {
      setText("spotlight-eyebrow", cfg.spotlightSection.eyebrow);
      setText("spotlight-title", cfg.spotlightSection.title);
      setText("spotlight-subtitle", cfg.spotlightSection.subtitle);
      setText("spotlight-caption", cfg.spotlightSection.caption);
      const spotlightImg = document.getElementById("spotlight-photo");
      if (spotlightImg && cfg.spotlightSection.photoPath) {
        spotlightImg.src = cfg.spotlightSection.photoPath;
        spotlightImg.alt = cfg.spotlightSection.photoAlt || `${fullName} portrait`;
      }
    }

    setText("memories-title", cfg.memoriesTitle);
    setText("memories-subtitle", cfg.memoriesSubtitle);

    setText("letter-title", cfg.letterTitle);
    setText("letter-salutation", cfg.letterSalutation || `Dearest ${nickname},`);
    setText("letter-signoff", `${cfg.letterSignoff || "With love"} ✨`);

    setText("cake-title", cfg.cakeTitle);
    setText("cake-instruction", cfg.cakeInstruction);
    setText("surprise-btn-text", cfg.surpriseButtonText);
    setText("extra-surprise-title", cfg.extraSurpriseTitle);
    setText("extra-surprise-body", cfg.extraSurpriseMessage);

    setText("closing-message", cfg.closingMessage);
    setText("closing-signature", cfg.closingSignature);

    const audio = document.getElementById("bg-music");
    if (audio && cfg.music && cfg.music.src) {
      audio.src = cfg.music.src;
    }
  }

  // ============================================================
  // 2. BACKGROUND MUSIC WITH GRACEFUL FADE-IN / FADE-OUT
  // ============================================================
  const audioEl = document.getElementById("bg-music");
  const musicBtn = document.getElementById("music-toggle");
  const musicLabel = document.getElementById("music-status-label");
  let fadeTimer = null;
  let isMusicPlaying = false;

  function clearFade() {
    if (fadeTimer) {
      clearInterval(fadeTimer);
      fadeTimer = null;
    }
  }

  function updateMusicUI(playing) {
    isMusicPlaying = playing;
    if (!musicBtn) return;
    musicBtn.classList.toggle("is-playing", playing);
    musicBtn.setAttribute("aria-pressed", playing ? "true" : "false");
    if (musicLabel) {
      musicLabel.textContent = playing ? "Music On" : "Play Music";
    }
  }

  function fadeInMusic() {
    if (!audioEl || !audioEl.src) return;
    clearFade();
    const targetVol = (cfg.music && cfg.music.maxVolume) || 0.55;
    audioEl.volume = 0;

    const playPromise = audioEl.play();
    if (playPromise && typeof playPromise.then === "function") {
      playPromise
        .then(() => {
          updateMusicUI(true);
          const step = targetVol / 24;
          fadeTimer = setInterval(() => {
            if (audioEl.volume + step >= targetVol) {
              audioEl.volume = targetVol;
              clearFade();
            } else {
              audioEl.volume = Math.min(targetVol, audioEl.volume + step);
            }
          }, 55);
        })
        .catch(() => {
          updateMusicUI(false);
        });
    }
  }

  function fadeOutMusic() {
    if (!audioEl) return;
    clearFade();
    const step = Math.max(0.02, audioEl.volume / 16);
    fadeTimer = setInterval(() => {
      if (audioEl.volume - step <= 0.01) {
        audioEl.volume = 0;
        audioEl.pause();
        clearFade();
        updateMusicUI(false);
      } else {
        audioEl.volume = Math.max(0, audioEl.volume - step);
      }
    }, 45);
  }

  if (musicBtn) {
    musicBtn.addEventListener("click", () => {
      if (isMusicPlaying) {
        fadeOutMusic();
      } else {
        fadeInMusic();
      }
    });
  }

  // ============================================================
  // 3. BEAUTIFUL MEMORIES GALLERY (4 DISTINCT STYLES + LIGHTBOX)
  // ============================================================
  const memoriesGrid = document.getElementById("memories-grid");
  const lightboxModal = document.getElementById("lightbox-modal");
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxCaption = document.getElementById("lightbox-caption");
  let activeLightboxIndex = 0;

  function renderMemories() {
    if (!memoriesGrid || !Array.isArray(cfg.memories)) return;
    memoriesGrid.innerHTML = "";

    cfg.memories.forEach((mem, index) => {
      const card = document.createElement("article");
      card.className = `memory-card memory-style-${mem.style}`;
      card.setAttribute("tabindex", "0");
      card.setAttribute("role", "button");
      card.setAttribute("aria-label", `View memory: ${mem.caption}`);

      const pos = mem.objectPosition || "50% 20%";

      if (mem.style === "arch-veil") {
        card.innerHTML = `
          <div class="memory-frame">
            <img src="${mem.src}" alt="${mem.caption}" style="object-position: ${pos}" loading="lazy" />
            <div class="arch-veil" aria-hidden="true"></div>
          </div>
          <div class="memory-caption-wrap">
            <p class="memory-caption">${mem.caption}</p>
            <span class="memory-sublabel">${mem.sublabel || ""}</span>
          </div>
        `;
      } else if (mem.style === "tilt-glass") {
        card.innerHTML = `
          <div class="memory-frame">
            <img src="${mem.src}" alt="${mem.caption}" style="object-position: ${pos}" loading="lazy" />
            <div class="tilt-glare" aria-hidden="true"></div>
          </div>
          <div class="memory-caption-wrap">
            <p class="memory-caption">${mem.caption}</p>
            <span class="memory-sublabel">${mem.sublabel || ""}</span>
          </div>
        `;
        setupTiltInteraction(card);
      } else if (mem.style === "celestial-halo") {
        card.innerHTML = `
          <div class="memory-frame">
            <div class="halo-ring">
              <img src="${mem.src}" alt="${mem.caption}" style="object-position: ${pos}" loading="lazy" />
            </div>
          </div>
          <div class="memory-caption-wrap">
            <p class="memory-caption">${mem.caption}</p>
            <span class="memory-sublabel">${mem.sublabel || ""}</span>
          </div>
        `;
      } else {
        // polaroid-float
        card.innerHTML = `
          <div class="memory-frame">
            <div class="polaroid-tape" aria-hidden="true"></div>
            <img src="${mem.src}" alt="${mem.caption}" style="object-position: ${pos}" loading="lazy" />
            <p class="polaroid-note">${mem.caption}</p>
          </div>
          <div class="memory-caption-wrap">
            <p class="memory-caption">${mem.sublabel || "Cherished"}</p>
            <span class="memory-sublabel">Polaroid Memory</span>
          </div>
        `;
      }

      const openHandler = () => openLightbox(index);
      card.addEventListener("click", openHandler);
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openHandler();
        }
      });

      memoriesGrid.appendChild(card);
    });
  }

  function setupTiltInteraction(card) {
    const frame = card.querySelector(".memory-frame");
    if (!frame) return;

    card.addEventListener("pointermove", (e) => {
      if (e.pointerType && e.pointerType !== "mouse") return;
      const rect = frame.getBoundingClientRect();
      const rx = (e.clientX - rect.left) / rect.width;
      const ry = (e.clientY - rect.top) / rect.height;
      const tiltY = (rx - 0.5) * 14;
      const tiltX = (0.5 - ry) * 14;
      frame.style.transform = `rotateX(${tiltX.toFixed(2)}deg) rotateY(${tiltY.toFixed(2)}deg) scale(1.02)`;
      frame.style.setProperty("--mx", `${(rx * 100).toFixed(1)}%`);
      frame.style.setProperty("--my", `${(ry * 100).toFixed(1)}%`);
    });

    card.addEventListener("pointerleave", () => {
      frame.style.transform = "rotateX(0deg) rotateY(0deg) scale(1)";
    });
  }

  function openLightbox(index) {
    if (!lightboxModal || !cfg.memories || !cfg.memories[index]) return;
    activeLightboxIndex = index;
    const mem = cfg.memories[index];
    lightboxImg.src = mem.src;
    lightboxImg.alt = mem.caption;
    lightboxCaption.textContent = mem.caption;
    lightboxModal.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeLightbox() {
    if (!lightboxModal) return;
    lightboxModal.hidden = true;
    document.body.style.overflow = "";
  }

  function stepLightbox(dir) {
    if (!cfg.memories || !cfg.memories.length) return;
    const len = cfg.memories.length;
    openLightbox((activeLightboxIndex + dir + len) % len);
  }

  document.getElementById("lightbox-close")?.addEventListener("click", closeLightbox);
  document.getElementById("lightbox-prev")?.addEventListener("click", () => stepLightbox(-1));
  document.getElementById("lightbox-next")?.addEventListener("click", () => stepLightbox(1));
  lightboxModal?.addEventListener("click", (e) => {
    if (e.target === lightboxModal) closeLightbox();
  });

  // Touch swipe navigation on mobile Lightbox
  let touchStartX = 0;
  lightboxModal?.addEventListener(
    "touchstart",
    (e) => {
      if (e.changedTouches && e.changedTouches[0]) {
        touchStartX = e.changedTouches[0].clientX;
      }
    },
    { passive: true }
  );
  lightboxModal?.addEventListener(
    "touchend",
    (e) => {
      if (!e.changedTouches || !e.changedTouches[0] || lightboxModal.hidden) return;
      const dx = e.changedTouches[0].clientX - touchStartX;
      if (Math.abs(dx) > 48) {
        stepLightbox(dx < 0 ? 1 : -1);
      }
    },
    { passive: true }
  );

  // ============================================================
  // 4. FEATURED SPOTLIGHT PORTRAIT PARALLAX
  // ============================================================
  const spotlightFrame = document.getElementById("spotlight-frame");
  if (spotlightFrame) {
    spotlightFrame.addEventListener("pointermove", (e) => {
      if (e.pointerType && e.pointerType !== "mouse") return;
      const rect = spotlightFrame.getBoundingClientRect();
      const rx = (e.clientX - rect.left) / rect.width - 0.5;
      const ry = (e.clientY - rect.top) / rect.height - 0.5;
      spotlightFrame.style.transform = `rotateX(${(-ry * 10).toFixed(2)}deg) rotateY(${(rx * 10).toFixed(2)}deg)`;
    });
    spotlightFrame.addEventListener("pointerleave", () => {
      spotlightFrame.style.transform = "";
    });
  }

  // ============================================================
  // 5. TYPEWRITER PERSONAL MESSAGE
  // ============================================================
  const typewriterEl = document.getElementById("typewriter-text");
  const replayLetterBtn = document.getElementById("replay-letter-btn");
  let typeTimer = null;
  let hasTypedOnce = false;

  function startTypewriter() {
    if (!typewriterEl) return;
    if (typeTimer) clearInterval(typeTimer);
    const fullText = cfg.letterBody || "";
    typewriterEl.textContent = "";
    let idx = 0;

    typeTimer = setInterval(() => {
      idx++;
      typewriterEl.textContent = fullText.slice(0, idx);
      if (idx >= fullText.length) {
        clearInterval(typeTimer);
        typeTimer = null;
      }
    }, 28);
  }

  replayLetterBtn?.addEventListener("click", startTypewriter);

  // ============================================================
  // 6. INTERACTIVE BIRTHDAY CAKE & EXTRA SURPRISE MODAL
  // ============================================================
  const candlesRow = document.getElementById("candles-row");
  const candlesStatus = document.getElementById("candles-status");
  const cakeGlow = document.querySelector(".cake-glow");
  const blowAllBtn = document.getElementById("blow-all-btn");
  const relightBtn = document.getElementById("relight-btn");
  const TOTAL_CANDLES = 5;
  let blownState = Array(TOTAL_CANDLES).fill(false);

  function updateCandleStatus() {
    const remaining = blownState.filter((b) => !b).length;
    if (cakeGlow) {
      cakeGlow.classList.toggle("is-extinguished", remaining === 0);
    }
    if (!candlesStatus) return;

    if (remaining === TOTAL_CANDLES) {
      candlesStatus.textContent = `${TOTAL_CANDLES} candles glowing — make a wish and tap them!`;
    } else if (remaining > 0) {
      candlesStatus.textContent = `${remaining} ${remaining === 1 ? "candle" : "candles"} left to blow out...`;
    } else {
      candlesStatus.textContent = "Wish made! May everything you dream of come true! 🎉❤️";
    }
  }

  function extinguishCandle(index) {
    if (blownState[index]) return;
    blownState[index] = true;
    const candleEl = candlesRow?.children[index];
    if (candleEl) {
      candleEl.classList.add("is-blown");
      candleEl.setAttribute("aria-pressed", "true");
    }
    updateCandleStatus();

    const allBlown = blownState.every(Boolean);
    if (allBlown) {
      window.BirthdayParticles?.celebrateBurst();
    }
  }

  function renderCandles() {
    if (!candlesRow) return;
    candlesRow.innerHTML = "";
    blownState = Array(TOTAL_CANDLES).fill(false);

    for (let i = 0; i < TOTAL_CANDLES; i++) {
      const candle = document.createElement("button");
      candle.type = "button";
      candle.className = "candle";
      candle.setAttribute("aria-label", `Blow out candle ${i + 1}`);
      candle.setAttribute("aria-pressed", "false");
      candle.innerHTML = `
        <span class="candle-flame" aria-hidden="true"></span>
        <span class="candle-smoke" aria-hidden="true"></span>
        <span class="candle-wick" aria-hidden="true"></span>
      `;
      candle.addEventListener("click", () => extinguishCandle(i));
      candlesRow.appendChild(candle);
    }
    updateCandleStatus();
  }

  blowAllBtn?.addEventListener("click", () => {
    blownState.forEach((isBlown, i) => {
      if (!isBlown) {
        setTimeout(() => extinguishCandle(i), i * 110);
      }
    });
  });

  relightBtn?.addEventListener("click", renderCandles);

  // Extra Surprise Modal
  const surpriseModal = document.getElementById("surprise-modal");
  const surpriseRevealBtn = document.getElementById("surprise-reveal-btn");
  const surpriseCloseBtn = document.getElementById("surprise-modal-close");

  function openSurpriseModal() {
    if (!surpriseModal) return;
    surpriseModal.hidden = false;
    document.body.style.overflow = "hidden";
    window.BirthdayParticles?.celebrateBurst();
    if (hasGSAP) {
      window.gsap.fromTo(
        ".surprise-dialog",
        { scale: 0.88, opacity: 0, y: 20 },
        { scale: 1, opacity: 1, y: 0, duration: 0.45, ease: "back.out(1.4)" }
      );
    }
  }

  function closeSurpriseModal() {
    if (!surpriseModal) return;
    surpriseModal.hidden = true;
    document.body.style.overflow = "";
  }

  surpriseRevealBtn?.addEventListener("click", openSurpriseModal);
  surpriseCloseBtn?.addEventListener("click", closeSurpriseModal);
  surpriseModal?.addEventListener("click", (e) => {
    if (e.target === surpriseModal) closeSurpriseModal();
  });

  // Global keyboard shortcuts for modals
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (lightboxModal && !lightboxModal.hidden) closeLightbox();
      if (surpriseModal && !surpriseModal.hidden) closeSurpriseModal();
    } else if (lightboxModal && !lightboxModal.hidden) {
      if (e.key === "ArrowLeft") stepLightbox(-1);
      if (e.key === "ArrowRight") stepLightbox(1);
    }
  });

  // ============================================================
  // 7. OPENING TRANSITION & SCROLL ANIMATIONS
  // ============================================================
  const openingScreen = document.getElementById("opening-screen");
  const experienceMain = document.getElementById("experience-main");
  const openBtn = document.getElementById("open-surprise-btn");
  const replayExpBtn = document.getElementById("replay-experience-btn");

  function setupScrollAnimations() {
    if (!hasScrollTrigger) {
      startTypewriter();
      return;
    }

    // Hero elements stagger
    window.gsap.fromTo(
      ".hero-reveal",
      { y: 28, opacity: 0 },
      { y: 0, opacity: 1, duration: 1, stagger: 0.14, ease: "power3.out" }
    );

    // Spotlight portrait smooth reveal
    window.gsap.fromTo(
      ".spotlight-frame",
      { y: 36, opacity: 0, scale: 0.94 },
      {
        y: 0,
        opacity: 1,
        scale: 1,
        duration: 1.05,
        ease: "power3.out",
        scrollTrigger: {
          trigger: "#spotlight-section",
          start: "top 75%",
          once: true,
        },
      }
    );

    // Arch veil slide-up reveal
    const archVeil = document.querySelector(".arch-veil");
    if (archVeil) {
      window.gsap.to(archVeil, {
        scaleY: 0,
        duration: 1.15,
        ease: "power3.inOut",
        scrollTrigger: {
          trigger: ".memory-style-arch-veil",
          start: "top 78%",
          once: true,
        },
      });
    }

    // Memory cards fade-in
    window.gsap.utils.toArray(".memory-card").forEach((card, i) => {
      window.gsap.fromTo(
        card,
        { y: 36, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.85,
          delay: (i % 2) * 0.12,
          ease: "power3.out",
          scrollTrigger: {
            trigger: card,
            start: "top 85%",
            once: true,
          },
        }
      );
    });

    // Typewriter letter trigger
    window.ScrollTrigger.create({
      trigger: "#letter-section",
      start: "top 75%",
      once: true,
      onEnter: () => {
        if (!hasTypedOnce) {
          hasTypedOnce = true;
          startTypewriter();
        }
      },
    });

    // Closing section glow entrance
    window.gsap.fromTo(
      ".closing-content > *",
      { y: 24, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.9,
        stagger: 0.15,
        ease: "power2.out",
        scrollTrigger: {
          trigger: "#closing-section",
          start: "top 78%",
          once: true,
        },
      }
    );
  }

  function enterCelebration() {
    if (!openingScreen || !experienceMain) return;

    // User has interacted: gracefully fade in music + burst sparkles/confetti
    fadeInMusic();
    window.BirthdayParticles?.celebrateBurst();

    experienceMain.classList.remove("is-locked");
    experienceMain.setAttribute("aria-hidden", "false");

    if (hasGSAP) {
      const tl = window.gsap.timeline({
        onComplete: () => {
          openingScreen.style.display = "none";
          if (hasScrollTrigger) window.ScrollTrigger.refresh();
        },
      });
      tl.to(".opening-content", {
        y: -26,
        opacity: 0,
        scale: 0.96,
        duration: 0.55,
        ease: "power2.in",
      }).to(
        openingScreen,
        {
          opacity: 0,
          duration: 0.75,
          ease: "power2.inOut",
        },
        "-=0.2"
      );
    } else {
      openingScreen.style.display = "none";
    }

    setupScrollAnimations();
  }

  openBtn?.addEventListener("click", enterCelebration);

  replayExpBtn?.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    window.BirthdayParticles?.launchHearts(18);
  });

  // ============================================================
  // 8. INITIALIZE ON LOAD
  // ============================================================
  function populateFallbackIcons() {
    const paths = {
      sparkles: '<path d="M12 3l1.8 4.2L18 9l-4.2 1.8L12 15l-1.8-4.2L6 9l4.2-1.8L12 3z"/><path d="M19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15z"/>',
      "rotate-ccw": '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>',
      eye: '<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
      "refresh-cw": '<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>',
      wind: '<path d="M17.7 7.7a2.5 2.5 0 1 1 1.8 4.3H2"/><path d="M9.6 4.6A2 2 0 1 1 11 8H2"/><path d="M12.6 19.4A2 2 0 1 0 14 16H2"/>',
      flame: '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>',
      "arrow-up": '<path d="m5 12 7-7 7 7"/><path d="M12 19V5"/>',
      x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
      "chevron-left": '<path d="m15 18-6-6 6-6"/>',
      "chevron-right": '<path d="m9 18 6-6-6-6"/>',
    };
    document.querySelectorAll("[data-lucide]").forEach((el) => {
      const name = el.getAttribute("data-lucide");
      const inner = paths[name];
      if (!inner) return;
      el.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${inner}</svg>`;
    });
  }

  applyConfig();
  renderMemories();
  renderCandles();

  if (window.lucide && typeof window.lucide.createIcons === "function") {
    window.lucide.createIcons();
  } else {
    populateFallbackIcons();
  }

  // Opening screen entrance animation
  if (hasGSAP) {
    window.gsap.fromTo(
      ".opening-content > *",
      { y: 22, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.9, stagger: 0.14, ease: "power3.out" }
    );
  }
})();
