(() => {
  const snowCanvas = document.getElementById("snowCanvas");
  const sparkleCanvas = document.getElementById("sparkleCanvas");
  const snowCtx = snowCanvas.getContext("2d");
  const sparkleCtx = sparkleCanvas.getContext("2d");

  const musicBtn = document.getElementById("musicBtn");
  const burstBtn = document.getElementById("burstBtn");
  const replayBtn = document.getElementById("replayBtn");
  const welcomeOverlay = document.getElementById("welcomeOverlay");
  const openGiftBtn = document.getElementById("openGiftBtn");

  const modal = document.getElementById("photoModal");
  const modalImg = document.getElementById("modalImg");
  const modalTitle = document.getElementById("modalTitle");
  const modalDesc = document.getElementById("modalDesc");
  const modalClose = document.getElementById("modalClose");

  let width = 0;
  let height = 0;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);

  function resizeCanvases() {
    width = window.innerWidth;
    height = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);

    for (const canvas of [snowCanvas, sparkleCanvas]) {
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
    }
    snowCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    sparkleCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  resizeCanvases();
  window.addEventListener("resize", resizeCanvases);

  // ---------------- Fairy Lights on SVG Tree ----------------
  function populateFairyLights() {
    const group = document.getElementById("fairyLights");
    if (!group) return;

    const palette = ["#ffe074", "#ff8fb8", "#7ef9d7", "#ffd166", "#ff6b8b", "#a0e7ff"];
    const points = [
      [188, 92], [232, 95], [160, 134], [210, 126], [260, 138],
      [138, 178], [186, 172], [238, 176], [282, 188],
      [115, 224], [165, 228], [214, 218], [264, 226], [306, 232],
      [96, 276], [148, 266], [198, 280], [250, 268], [298, 282], [332, 294],
      [80, 326], [130, 336], [184, 324], [238, 334], [292, 324], [340, 332],
      [64, 382], [116, 376], [168, 392], [224, 382], [278, 394], [334, 378], [362, 404],
      [88, 422], [150, 426], [210, 420], [270, 428], [332, 420],
    ];

    const svgNS = "http://www.w3.org/2000/svg";
    points.forEach(([cx, cy], idx) => {
      const color = palette[idx % palette.length];
      const wrap = document.createElementNS(svgNS, "g");
      wrap.classList.add("fairy-light-wrap");

      const glow = document.createElementNS(svgNS, "circle");
      glow.setAttribute("cx", cx);
      glow.setAttribute("cy", cy);
      glow.setAttribute("r", "7");
      glow.setAttribute("fill", color);
      glow.setAttribute("opacity", "0.28");
      glow.classList.add("fairy-light");
      glow.style.animationDelay = `${(idx * 0.17) % 2.4}s`;
      glow.style.transformOrigin = `${cx}px ${cy}px`;

      const core = document.createElementNS(svgNS, "circle");
      core.setAttribute("cx", cx);
      core.setAttribute("cy", cy);
      core.setAttribute("r", "3.2");
      core.setAttribute("fill", "#fffef5");
      core.classList.add("fairy-light");
      core.style.animationDelay = `${(idx * 0.17) % 2.4}s`;
      core.style.transformOrigin = `${cx}px ${cy}px`;

      wrap.appendChild(glow);
      wrap.appendChild(core);
      group.appendChild(wrap);
    });
  }
  populateFairyLights();

  // ---------------- Snowfall Particle System ----------------
  const snowflakes = Array.from({ length: 85 }, () => createSnowflake(true));

  function createSnowflake(randomY = false) {
    return {
      x: Math.random() * width,
      y: randomY ? Math.random() * height : -10,
      r: 1.2 + Math.random() * 2.8,
      vy: 0.45 + Math.random() * 1.15,
      vx: (Math.random() - 0.5) * 0.45,
      alpha: 0.35 + Math.random() * 0.55,
      sway: Math.random() * Math.PI * 2,
    };
  }

  // ---------------- Sparkle Particle System ----------------
  const sparkles = [];
  const sparkleColors = ["#fff6b3", "#ffd269", "#ff9ec4", "#ffffff", "#9ef7e4"];

  function spawnSparkle(x, y, burst = false) {
    const angle = Math.random() * Math.PI * 2;
    const speed = burst ? 1.2 + Math.random() * 3.6 : 0.2 + Math.random() * 0.7;
    sparkles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - (burst ? 0.9 : 0.3),
      size: burst ? 2.5 + Math.random() * 4.5 : 1.5 + Math.random() * 2.8,
      life: 1,
      decay: burst ? 0.014 + Math.random() * 0.015 : 0.01 + Math.random() * 0.012,
      color: sparkleColors[Math.floor(Math.random() * sparkleColors.length)],
      isStar: Math.random() > 0.45,
    });
  }

  function triggerSparkleBurst(cx, cy, count = 34) {
    for (let i = 0; i < count; i++) {
      spawnSparkle(cx, cy, true);
    }
  }

  function drawFourPointStar(ctx, x, y, size) {
    ctx.beginPath();
    ctx.moveTo(x, y - size);
    ctx.quadraticCurveTo(x, y, x + size, y);
    ctx.quadraticCurveTo(x, y, x, y + size);
    ctx.quadraticCurveTo(x, y, x - size, y);
    ctx.quadraticCurveTo(x, y, x, y - size);
    ctx.closePath();
    ctx.fill();
  }

  let frameCount = 0;
  function animate() {
    frameCount++;

    // Snow
    snowCtx.clearRect(0, 0, width, height);
    for (const flake of snowflakes) {
      flake.sway += 0.018;
      flake.x += flake.vx + Math.sin(flake.sway) * 0.32;
      flake.y += flake.vy;

      if (flake.y > height + 10) {
        Object.assign(flake, createSnowflake(false));
      }
      if (flake.x > width + 10) flake.x = -10;
      if (flake.x < -10) flake.x = width + 10;

      snowCtx.beginPath();
      snowCtx.arc(flake.x, flake.y, flake.r, 0, Math.PI * 2);
      snowCtx.fillStyle = `rgba(255, 250, 255, ${flake.alpha})`;
      snowCtx.fill();
    }

    // Ambient sparkles around the star topper once visible
    if (frameCount % 4 === 0) {
      const starEl = document.getElementById("starTopper");
      if (starEl && starEl.classList.contains("is-visible")) {
        const rect = starEl.getBoundingClientRect();
        spawnSparkle(
          rect.left + rect.width * (0.2 + Math.random() * 0.6),
          rect.top + rect.height * (0.2 + Math.random() * 0.6),
          false
        );
      }
    }

    sparkleCtx.clearRect(0, 0, width, height);
    for (let i = sparkles.length - 1; i >= 0; i--) {
      const s = sparkles[i];
      s.x += s.vx;
      s.y += s.vy;
      s.vy += 0.018;
      s.life -= s.decay;

      if (s.life <= 0) {
        sparkles.splice(i, 1);
        continue;
      }

      sparkleCtx.save();
      sparkleCtx.globalAlpha = Math.max(0, s.life);
      sparkleCtx.fillStyle = s.color;
      sparkleCtx.shadowColor = s.color;
      sparkleCtx.shadowBlur = 10;

      if (s.isStar) {
        drawFourPointStar(sparkleCtx, s.x, s.y, s.size * 1.35);
      } else {
        sparkleCtx.beginPath();
        sparkleCtx.arc(s.x, s.y, s.size * 0.65, 0, Math.PI * 2);
        sparkleCtx.fill();
      }
      sparkleCtx.restore();
    }

    // 2 Striped Tabby Cats orbiting around the tree
    const runningCats = [
      { el: document.getElementById("runningCat1"), offset: 0 },
      { el: document.getElementById("runningCat2"), offset: Math.PI },
    ];
    const tSec = performance.now() * 0.001;
    const orbitRx = Math.min(185, width * 0.42);
    const orbitRy = 22;

    for (const item of runningCats) {
      if (!item.el) continue;
      const angle = tSec * 1.15 + item.offset;
      const x = Math.cos(angle) * orbitRx;
      const y = Math.sin(angle) * orbitRy;
      const facing = Math.sin(angle) >= 0 ? -1 : 1; // face left on front arc, right on back arc
      const depthScale = 0.78 + 0.24 * ((Math.sin(angle) + 1) * 0.5);

      item.el.style.zIndex = Math.sin(angle) >= 0 ? "12" : "1";
      item.el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scaleX(${facing}) scale(${depthScale.toFixed(3)})`;
    }

    requestAnimationFrame(animate);
  }
  requestAnimationFrame(animate);

  // Interactive tap/click sparkles anywhere
  document.addEventListener("pointerdown", (e) => {
    if (e.target.closest(".modal-card") || e.target.closest(".welcome-card")) return;
    triggerSparkleBurst(e.clientX, e.clientY, 16);
  });

  burstBtn.addEventListener("click", () => {
    const starEl = document.getElementById("starTopper");
    if (starEl) {
      const rect = starEl.getBoundingClientRect();
      triggerSparkleBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, 46);
    } else {
      triggerSparkleBurst(width / 2, height * 0.3, 46);
    }
  });

  // ---------------- Photo Spotlight Modal ----------------
  function openModal(trigger) {
    modalImg.src = trigger.dataset.modalImg || "";
    modalImg.alt = trigger.dataset.modalTitle || "";
    modalTitle.textContent = trigger.dataset.modalTitle || "";
    modalDesc.textContent = trigger.dataset.modalDesc || "";
    modal.hidden = false;
  }

  function closeModal() {
    modal.hidden = true;
  }

  document.querySelectorAll("[data-modal-img]").forEach((btn) => {
    btn.addEventListener("click", () => openModal(btn));
  });

  modalClose.addEventListener("click", closeModal);
  modal.addEventListener("click", (e) => {
    if (e.target === modal) closeModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !modal.hidden) closeModal();
  });

  // ---------------- Gentle Christmas Music Box (Web Audio API) ----------------
  let audioCtx = null;
  let isPlaying = false;
  let melodyTimer = null;
  let noteIndex = 0;

  const NOTE_FREQ = {
    C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.0, A4: 440.0, B4: 493.88,
    C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99,
  };

  // "We Wish You a Merry Christmas" gentle music box notes: [note, beats]
  NOTE_FREQ["Fs4"] = 369.99;

  const CHRISTMAS_SONG = [
    ["D4", 1], ["G4", 1], ["G4", 0.5], ["A4", 0.5], ["G4", 0.5], ["Fs4", 0.5],
    ["E4", 1], ["E4", 1], ["E4", 1],
    ["A4", 1], ["A4", 0.5], ["B4", 0.5], ["A4", 0.5], ["G4", 0.5],
    ["Fs4", 1], ["D4", 1], ["D4", 1],
    ["B4", 1], ["B4", 0.5], ["C5", 0.5], ["B4", 0.5], ["A4", 0.5],
    ["G4", 1], ["E4", 1], ["D4", 0.5], ["D4", 0.5],
    ["E4", 1], ["A4", 1], ["Fs4", 1],
    ["G4", 2.2],
  ];

  function playMusicBoxNote(freq, durationSec) {
    if (!audioCtx || !freq) return;
    const now = audioCtx.currentTime;

    const osc = audioCtx.createOscillator();
    const overtone = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(freq * 2, now); // music-box octave

    overtone.type = "triangle";
    overtone.frequency.setValueAtTime(freq * 4, now);

    const overtoneGain = audioCtx.createGain();
    overtoneGain.gain.setValueAtTime(0.08, now);
    overtoneGain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.11, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + Math.max(0.55, durationSec * 1.4));

    osc.connect(gain);
    overtone.connect(overtoneGain);
    overtoneGain.connect(gain);
    gain.connect(audioCtx.destination);

    osc.start(now);
    overtone.start(now);
    osc.stop(now + Math.max(0.6, durationSec * 1.45));
    overtone.stop(now + 0.4);
  }

  function scheduleNextNote() {
    if (!isPlaying) return;
    const [noteName, beats] = CHRISTMAS_SONG[noteIndex % CHRISTMAS_SONG.length];
    const beatMs = 460;
    const durationMs = beats * beatMs;

    playMusicBoxNote(NOTE_FREQ[noteName], durationMs / 1000);
    noteIndex = (noteIndex + 1) % CHRISTMAS_SONG.length;

    melodyTimer = window.setTimeout(scheduleNextNote, durationMs);
  }

  function startMusic() {
    if (!audioCtx) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return;
      audioCtx = new AudioContextClass();
    }
    if (audioCtx.state === "suspended") {
      audioCtx.resume();
    }
    if (isPlaying) return;
    isPlaying = true;
    musicBtn.setAttribute("aria-pressed", "true");
    musicBtn.querySelector(".pill-label").textContent = "Nhạc: Bật";
    scheduleNextNote();
  }

  function stopMusic() {
    isPlaying = false;
    if (melodyTimer) {
      clearTimeout(melodyTimer);
      melodyTimer = null;
    }
    musicBtn.setAttribute("aria-pressed", "false");
    musicBtn.querySelector(".pill-label").textContent = "Nhạc: Tắt";
  }

  musicBtn.addEventListener("click", () => {
    if (isPlaying) {
      stopMusic();
    } else {
      startMusic();
    }
  });

  // ---------------- Staged Tree-Building Choreography ----------------
  let buildTimers = [];

  function clearBuildTimers() {
    buildTimers.forEach((id) => clearTimeout(id));
    buildTimers = [];
  }

  function scheduleBuild(delayMs, fn) {
    buildTimers.push(window.setTimeout(fn, delayMs));
  }

  function burstOnElement(el, count = 18) {
    if (!el) return;
    const rect = el.getBoundingClientRect();
    triggerSparkleBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, count);
  }

  function playTreeBuildSequence() {
    clearBuildTimers();

    const trunk = document.querySelector(".tree-trunk");
    const tiers = [
      document.querySelector(".tree-tier.tier-4"),
      document.querySelector(".tree-tier.tier-3"),
      document.querySelector(".tree-tier.tier-2"),
      document.querySelector(".tree-tier.tier-1"),
    ];
    const garlands = Array.from(document.querySelectorAll(".tree-garland"));
    const baubles = Array.from(document.querySelectorAll(".tree-bauble"));
    const lights = Array.from(document.querySelectorAll(".fairy-light-wrap"));
    const cats = Array.from(document.querySelectorAll(".cat-ornament"));
    const runningCats = Array.from(document.querySelectorAll(".running-cat"));
    const gifts = Array.from(document.querySelectorAll(".gifts-row .gift"));
    const star = document.getElementById("starTopper");
    const wish = document.querySelector(".wish-card");

    const allAnimated = [
      trunk,
      ...tiers,
      ...garlands,
      ...baubles,
      ...lights,
      ...cats,
      ...runningCats,
      ...gifts,
      star,
      wish,
    ].filter(Boolean);

    allAnimated.forEach((el) => el.classList.remove("is-visible"));

    // Force reflow so replaying restarts CSS transitions cleanly
    void document.body.offsetHeight;

    // 1. Trunk & Tiers grow from bottom to top (0.15s -> 2.15s)
    scheduleBuild(150, () => {
      if (trunk) {
        trunk.classList.add("is-visible");
        burstOnElement(trunk, 14);
      }
    });

    tiers.forEach((tier, i) => {
      scheduleBuild(450 + i * 480, () => {
        if (!tier) return;
        tier.classList.add("is-visible");
        burstOnElement(tier, 20);
      });
    });

    // 2. Garlands sweep in (2.3s -> 3.1s)
    garlands.forEach((garland, i) => {
      scheduleBuild(2350 + i * 220, () => {
        garland.classList.add("is-visible");
        burstOnElement(garland, 14);
      });
    });

    // 3. Baubles pop in (3.2s -> 4.0s)
    baubles.forEach((bauble, i) => {
      scheduleBuild(3200 + i * 100, () => {
        bauble.classList.add("is-visible");
        burstOnElement(bauble, 8);
      });
    });

    // 4. Fairy lights twinkle on sequentially (3.9s -> 5.0s)
    lights.forEach((light, i) => {
      scheduleBuild(3900 + i * 32, () => {
        light.classList.add("is-visible");
      });
    });

    // 5. Cute Cat Ornaments hang & swing in (4.8s -> 6.0s)
    cats.forEach((cat, i) => {
      scheduleBuild(4800 + i * 190, () => {
        cat.classList.add("is-visible");
        burstOnElement(cat, 18);
      });
    });

    // 6. Gift boxes bounce in under the tree (6.0s -> 6.4s)
    gifts.forEach((gift, i) => {
      scheduleBuild(6000 + i * 160, () => {
        gift.classList.add("is-visible");
        burstOnElement(gift, 12);
      });
    });

    // 7. Brightest Star (Girl's Photo) bursts at the crown (6.6s)
    scheduleBuild(6600, () => {
      if (star) {
        star.classList.add("is-visible");
        burstOnElement(star, 60);
      }
    });

    // 8. 2 Striped Tabby Cats start running around the tree & wish card reveals (7.0s)
    scheduleBuild(7000, () => {
      runningCats.forEach((rc) => rc.classList.add("is-visible"));
      if (wish) wish.classList.add("is-visible");
    });
  }

  replayBtn.addEventListener("click", () => {
    playTreeBuildSequence();
  });

  // Welcome Gift Overlay
  openGiftBtn.addEventListener("click", () => {
    welcomeOverlay.classList.add("is-hidden");
    window.setTimeout(() => {
      welcomeOverlay.style.display = "none";
    }, 450);

    startMusic();
    playTreeBuildSequence();
  });
})();
