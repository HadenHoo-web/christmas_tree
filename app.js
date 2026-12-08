(() => {
  const snowCanvas = document.getElementById("snowCanvas");
  const sparkleCanvas = document.getElementById("sparkleCanvas");
  const snowCtx = snowCanvas.getContext("2d");
  const sparkleCtx = sparkleCanvas.getContext("2d");

  const welcomeOverlay = document.getElementById("welcomeOverlay");
  const openGiftBtn = document.getElementById("openGiftBtn");

  // Floating Crystal Star Menu Elements
  const starMenuBtn = document.getElementById("starMenuBtn");
  const starMenuCard = document.getElementById("starMenuCard");
  const menuMusicBtn = document.getElementById("menuMusicBtn");
  const musicStateText = document.getElementById("musicStateText");
  const equalizerBars = document.getElementById("equalizerBars");
  const menuFxBtn = document.getElementById("menuFxBtn");
  const fxModeText = document.getElementById("fxModeText");
  const menuFeedBtn = document.getElementById("menuFeedBtn");
  const menuMemoryBtn = document.getElementById("menuMemoryBtn");
  const menuSlideshowBtn = document.getElementById("menuSlideshowBtn");
  const menuSnapshotBtn = document.getElementById("menuSnapshotBtn");
  const snapshotToast = document.getElementById("snapshotToast");

  // Photo Modal
  const modal = document.getElementById("photoModal");
  const modalImg = document.getElementById("modalImg");
  const modalTitle = document.getElementById("modalTitle");
  const modalDesc = document.getElementById("modalDesc");
  const modalClose = document.getElementById("modalClose");

  // Memory Modal
  const memoryModal = document.getElementById("memoryModal");
  const memoryClose = document.getElementById("memoryClose");
  const memoryForm = document.getElementById("memoryForm");
  const wishInput = document.getElementById("wishInput");
  const photoInput = document.getElementById("photoInput");
  const photoCaptionInput = document.getElementById("photoCaptionInput");
  const wishDisplay = document.getElementById("wishDisplay");

  // Cat Corner & Food Tray
  const foodTray = document.getElementById("foodTray");
  const closeFoodTray = document.getElementById("closeFoodTray");
  const cat1 = document.getElementById("catInteractive1");
  const cat2 = document.getElementById("catInteractive2");
  const catHud = document.getElementById("catHud");
  const catMeterFill = document.getElementById("catMeterFill");
  const catMeterText = document.getElementById("catMeterText");
  const secretGiftBtn = document.getElementById("secretGiftBtn");
  const santaEl = document.getElementById("santaSleigh");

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

  // ---------------- Warm Golden LED Fairy Lights ----------------
  function populateFairyLights() {
    const group = document.getElementById("fairyLights");
    if (!group) return;

    const palette = ["#ffe699", "#ffd166", "#fff4cc", "#ffb3c6"];
    const points = [
      [204, 88], [256, 92], [180, 120], [230, 114], [280, 124],
      [154, 168], [202, 162], [258, 164], [306, 174],
      [130, 224], [182, 228], [230, 218], [280, 228], [330, 232],
      [106, 286], [160, 276], [212, 290], [268, 278], [320, 290], [356, 300],
      [86, 348], [142, 358], [198, 344], [256, 356], [314, 346], [368, 356],
      [66, 418], [122, 412], [180, 428], [236, 418], [294, 430], [350, 414], [392, 434],
      [48, 488], [112, 496], [176, 486], [230, 498], [286, 486], [348, 496], [408, 488],
    ];

    const svgNS = "http://www.w3.org/2000/svg";
    points.forEach(([cx, cy], idx) => {
      const color = palette[idx % palette.length];
      const wrap = document.createElementNS(svgNS, "g");
      wrap.classList.add("fairy-light-wrap");

      const glow = document.createElementNS(svgNS, "circle");
      glow.setAttribute("cx", cx);
      glow.setAttribute("cy", cy);
      glow.setAttribute("r", "7.5");
      glow.setAttribute("fill", color);
      glow.setAttribute("opacity", "0.34");
      glow.classList.add("fairy-light");
      glow.style.animationDelay = `${(idx * 0.16) % 2.2}s`;
      glow.style.transformOrigin = `${cx}px ${cy}px`;

      const core = document.createElementNS(svgNS, "circle");
      core.setAttribute("cx", cx);
      core.setAttribute("cy", cy);
      core.setAttribute("r", "3");
      core.setAttribute("fill", "#fffef5");
      core.classList.add("fairy-light");
      core.style.animationDelay = `${(idx * 0.16) % 2.2}s`;
      core.style.transformOrigin = `${cx}px ${cy}px`;

      wrap.appendChild(glow);
      wrap.appendChild(core);
      group.appendChild(wrap);
    });
  }
  populateFairyLights();

  // ---------------- Parallax Snowfall & Twinkling Stars ----------------
  const FX_MODES = [
    { key: "gentle", label: "Nhẹ nhàng", snowCount: 80, speedMul: 1 },
    { key: "blizzard", label: "Bão tuyết lung linh", snowCount: 165, speedMul: 1.8 },
    { key: "fireworks", label: "Pháo hoa chúc mừng", snowCount: 95, speedMul: 1.15 },
  ];
  let fxModeIndex = 0;

  const bgStars = Array.from({ length: 48 }, () => ({
    x: Math.random(),
    y: Math.random() * 0.65,
    r: 0.7 + Math.random() * 1.4,
    phase: Math.random() * Math.PI * 2,
  }));

  let snowflakes = [];
  function rebuildSnowflakes() {
    const target = FX_MODES[fxModeIndex].snowCount;
    snowflakes = Array.from({ length: target }, () => createSnowflake(true));
  }

  function createSnowflake(randomY = false) {
    const layer = Math.random(); // 0..1 parallax depth
    return {
      x: Math.random() * width,
      y: randomY ? Math.random() * height : -12,
      r: 0.9 + layer * 2.8,
      vy: (0.35 + layer * 1.25) * FX_MODES[fxModeIndex].speedMul,
      vx: (Math.random() - 0.5) * (0.3 + layer * 0.6),
      alpha: 0.28 + layer * 0.62,
      sway: Math.random() * Math.PI * 2,
    };
  }
  rebuildSnowflakes();

  // ---------------- Sparkles & Floating Hearts ----------------
  const particles = [];
  const sparkleColors = ["#fff6b3", "#ffd269", "#ff9ec4", "#ffffff", "#ffe8a3"];

  function spawnParticle(x, y, opts = {}) {
    const angle = opts.angle ?? Math.random() * Math.PI * 2;
    const speed = opts.speed ?? (opts.burst ? 1.2 + Math.random() * 3.8 : 0.2 + Math.random() * 0.6);
    particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: opts.vy ?? (Math.sin(angle) * speed - (opts.burst ? 0.9 : 0.25)),
      size: opts.size ?? (opts.burst ? 2.5 + Math.random() * 4 : 1.5 + Math.random() * 2.5),
      life: 1,
      decay: opts.decay ?? (opts.burst ? 0.014 + Math.random() * 0.014 : 0.011 + Math.random() * 0.01),
      color: opts.color ?? sparkleColors[Math.floor(Math.random() * sparkleColors.length)],
      kind: opts.kind ?? (Math.random() > 0.45 ? "star" : "dot"),
    });
  }

  function triggerSparkleBurst(cx, cy, count = 32) {
    for (let i = 0; i < count; i++) {
      spawnParticle(cx, cy, { burst: true });
    }
  }

  function spawnFloatingHearts(cx, cy, count = 7) {
    for (let i = 0; i < count; i++) {
      spawnParticle(cx + (Math.random() - 0.5) * 34, cy - 10, {
        kind: "heart",
        vx: (Math.random() - 0.5) * 0.9,
        vy: -1.1 - Math.random() * 0.9,
        size: 12 + Math.random() * 5,
        decay: 0.012,
        color: i % 2 === 0 ? "#ff6b9d" : "#ff9ec4",
      });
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

  // ---------------- Flying Santa & Reindeer Sleigh (every 15-20s) ----------------
  let santaActive = false;
  let santaStartMs = 0;
  const SANTA_DURATION_MS = 7500;
  let nextSantaMs = performance.now() + 6500; // first pass ~6.5s after load, then every 17s

  function updateSanta(nowMs) {
    if (!santaEl) return;
    if (!santaActive && nowMs >= nextSantaMs) {
      santaActive = true;
      santaStartMs = nowMs;
      nextSantaMs = nowMs + 17000;
    }

    if (!santaActive) return;
    const u = (nowMs - santaStartMs) / SANTA_DURATION_MS;
    if (u >= 1) {
      santaActive = false;
      santaEl.style.opacity = "0";
      return;
    }

    const x = -250 + u * (width + 520);
    const y = Math.sin(u * Math.PI * 2) * 14;
    const tilt = Math.cos(u * Math.PI * 2) * 3;
    const fade = u < 0.1 ? u / 0.1 : u > 0.9 ? (1 - u) / 0.1 : 1;

    santaEl.style.opacity = fade.toFixed(2);
    santaEl.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${tilt.toFixed(1)}deg)`;

    // Golden stardust trail behind sleigh
    if (Math.random() < 0.75) {
      const rect = santaEl.getBoundingClientRect();
      spawnParticle(rect.left + 28, rect.top + rect.height * 0.6, {
        vx: -0.6 - Math.random() * 0.8,
        vy: (Math.random() - 0.5) * 0.6,
        size: 2 + Math.random() * 2.5,
        decay: 0.022,
        color: "#ffe074",
        kind: "star",
      });
    }
  }

  // ---------------- Main 60fps Animation Loop ----------------
  let frameCount = 0;
  function animate() {
    frameCount++;
    const nowMs = performance.now();

    // Sky stars & parallax snow
    snowCtx.clearRect(0, 0, width, height);
    for (const st of bgStars) {
      const tw = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(nowMs * 0.002 + st.phase));
      snowCtx.fillStyle = `rgba(255, 248, 225, ${tw})`;
      snowCtx.beginPath();
      snowCtx.arc(st.x * width, st.y * height, st.r, 0, Math.PI * 2);
      snowCtx.fill();
    }

    for (const flake of snowflakes) {
      flake.sway += 0.018;
      flake.x += flake.vx + Math.sin(flake.sway) * 0.35;
      flake.y += flake.vy;
      if (flake.y > height + 12) Object.assign(flake, createSnowflake(false));
      if (flake.x > width + 12) flake.x = -12;
      if (flake.x < -12) flake.x = width + 12;

      snowCtx.beginPath();
      snowCtx.arc(flake.x, flake.y, flake.r, 0, Math.PI * 2);
      snowCtx.fillStyle = `rgba(255, 250, 255, ${flake.alpha})`;
      snowCtx.fill();
    }

    // Santa sleigh
    updateSanta(nowMs);

    // Ambient sparkles around the Crystal Star
    if (frameCount % 4 === 0) {
      const starEl = document.getElementById("starTopper");
      if (starEl && starEl.classList.contains("is-visible")) {
        const rect = starEl.getBoundingClientRect();
        spawnParticle(
          rect.left + rect.width * (0.2 + Math.random() * 0.6),
          rect.top + rect.height * (0.2 + Math.random() * 0.6)
        );
      }
    }

    // Fireworks mode periodic celebratory bursts
    if (FX_MODES[fxModeIndex].key === "fireworks" && frameCount % 48 === 0) {
      triggerSparkleBurst(
        width * (0.15 + Math.random() * 0.7),
        height * (0.12 + Math.random() * 0.35),
        28
      );
    }

    // Draw sparkles & floating hearts
    sparkleCtx.clearRect(0, 0, width, height);
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      if (p.kind !== "heart") p.vy += 0.015;
      p.life -= p.decay;

      if (p.life <= 0) {
        particles.splice(i, 1);
        continue;
      }

      sparkleCtx.save();
      sparkleCtx.globalAlpha = Math.max(0, p.life);
      if (p.kind === "heart") {
        sparkleCtx.font = `${p.size}px sans-serif`;
        sparkleCtx.fillText("💖", p.x, p.y);
      } else {
        sparkleCtx.fillStyle = p.color;
        sparkleCtx.shadowColor = p.color;
        sparkleCtx.shadowBlur = 10;
        if (p.kind === "star") {
          drawFourPointStar(sparkleCtx, p.x, p.y, p.size * 1.35);
        } else {
          sparkleCtx.beginPath();
          sparkleCtx.arc(p.x, p.y, p.size * 0.65, 0, Math.PI * 2);
          sparkleCtx.fill();
        }
      }
      sparkleCtx.restore();
    }

    requestAnimationFrame(animate);
  }
  requestAnimationFrame(animate);

  // Tap anywhere for gentle sparkles
  document.addEventListener("pointerdown", (e) => {
    if (e.target.closest(".modal-card") || e.target.closest(".welcome-card") || e.target.closest(".star-menu-wrap") || e.target.closest(".food-tray")) {
      return;
    }
    triggerSparkleBurst(e.clientX, e.clientY, 14);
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

  function bindMedallionClicks(root = document) {
    root.querySelectorAll("[data-modal-img]").forEach((btn) => {
      if (btn.dataset.boundModal) return;
      btn.dataset.boundModal = "1";
      btn.addEventListener("click", () => openModal(btn));
    });
  }
  bindMedallionClicks();

  modalClose.addEventListener("click", closeModal);
  modal.addEventListener("click", (e) => {
    if (e.target === modal) closeModal();
  });

  // ---------------- Gentle Christmas Music Box & Meow Synth ----------------
  let audioCtx = null;
  let isPlaying = false;
  let melodyTimer = null;
  let noteIndex = 0;

  const NOTE_FREQ = {
    C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, Fs4: 369.99, G4: 392.0, A4: 440.0, B4: 493.88,
    C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99,
  };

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
    const overtoneGain = audioCtx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(freq * 2, now);

    overtone.type = "triangle";
    overtone.frequency.setValueAtTime(freq * 4, now);

    overtoneGain.gain.setValueAtTime(0.07, now);
    overtoneGain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.1, now + 0.015);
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

  function playSoftMeow() {
    if (!isPlaying || !audioCtx) return; // Respect sound toggle!
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(740, now + 0.12);
    osc.frequency.exponentialRampToValueAtTime(440, now + 0.38);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.08, now + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);

    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.44);
  }

  function scheduleNextNote() {
    if (!isPlaying) return;
    const [noteName, beats] = CHRISTMAS_SONG[noteIndex % CHRISTMAS_SONG.length];
    const durationMs = beats * 460;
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
    if (audioCtx.state === "suspended") audioCtx.resume();
    if (isPlaying) return;
    isPlaying = true;
    musicStateText.textContent = "Bật";
    equalizerBars.classList.add("is-playing");
    scheduleNextNote();
  }

  function stopMusic() {
    isPlaying = false;
    if (melodyTimer) {
      clearTimeout(melodyTimer);
      melodyTimer = null;
    }
    musicStateText.textContent = "Tắt";
    equalizerBars.classList.remove("is-playing");
  }

  // ---------------- Interactive Cat Corner & "Feed the Cats" ----------------
  let catFullness = 30;
  let selectedCat = cat1;
  let giftSpawned = false;

  const SECRET_BLESSINGS = [
    "Meow~ Hai bé mèo đã no căng bụng và chúc bạn một mùa Giáng Sinh tràn ngập yêu thương, may mắn và luôn được cưng chiều như công chúa nha! 💖🎁",
    "Quà bí mật từ hai bé mèo tai cụp: Chúc bạn năm mới thật nhiều sức khỏe, cười thật tươi mỗi ngày và mọi điều ước dưới cây thông đều thành hiện thực! ✨🐾",
    "Hai bé mèo đã ngủ ngon lành rồi! Chúc bạn luôn bình an, ấm áp và hạnh phúc bên những người thương yêu nhất trong mùa đông này nhé! ❄️🎄",
  ];

  function updateCatMeter(pct) {
    catFullness = Math.min(100, Math.max(0, pct));
    catMeterFill.style.width = `${catFullness}%`;
    catMeterText.textContent = `${catFullness}%`;

    if (catFullness >= 100) {
      [cat1, cat2].forEach((c) => {
        if (c) c.classList.add("is-sleeping");
      });
      if (!giftSpawned && secretGiftBtn) {
        giftSpawned = true;
        secretGiftBtn.hidden = false;
        const rect = secretGiftBtn.getBoundingClientRect();
        triggerSparkleBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, 36);
      }
    }
  }

  function feedCat(catEl, emoji, boost) {
    if (!catEl) return;
    catEl.classList.remove("is-sleeping");
    const dish = catEl.querySelector(".cat-dish");
    if (dish) dish.textContent = emoji;

    catEl.classList.remove("is-eating");
    void catEl.offsetWidth;
    catEl.classList.add("is-eating");

    const rect = catEl.getBoundingClientRect();
    spawnFloatingHearts(rect.left + rect.width / 2, rect.top + 10, 7);
    playSoftMeow();
    updateCatMeter(catFullness + boost);

    window.setTimeout(() => {
      catEl.classList.remove("is-eating");
      if (catFullness >= 100) catEl.classList.add("is-sleeping");
    }, 1800);
  }

  [cat1, cat2].forEach((cat) => {
    if (!cat) return;
    cat.addEventListener("click", () => {
      selectedCat = cat;
      foodTray.hidden = false;
    });
    cat.addEventListener("dragover", (e) => {
      e.preventDefault();
      cat.classList.add("is-drop-target");
    });
    cat.addEventListener("dragleave", () => {
      cat.classList.remove("is-drop-target");
    });
    cat.addEventListener("drop", (e) => {
      e.preventDefault();
      cat.classList.remove("is-drop-target");
      const emoji = e.dataTransfer?.getData("text/food") || "🐟";
      const boost = Number(e.dataTransfer?.getData("text/boost") || 25);
      feedCat(cat, emoji, boost);
    });
  });

  document.querySelectorAll(".food-item").forEach((item) => {
    item.addEventListener("click", () => {
      const target = selectedCat || cat1;
      feedCat(target, item.dataset.food || "🐟", Number(item.dataset.boost || 25));
      selectedCat = target === cat1 ? cat2 : cat1; // alternate cute feeding
    });
    item.addEventListener("dragstart", (e) => {
      e.dataTransfer?.setData("text/food", item.dataset.food || "🐟");
      e.dataTransfer?.setData("text/boost", item.dataset.boost || "25");
    });
  });

  closeFoodTray.addEventListener("click", () => {
    foodTray.hidden = true;
  });

  if (secretGiftBtn) {
    secretGiftBtn.addEventListener("click", () => {
      const msg = SECRET_BLESSINGS[Math.floor(Math.random() * SECRET_BLESSINGS.length)];
      modalImg.src = "assets/girl-cat.jpg";
      modalImg.alt = "Quà bí mật từ các bé mèo";
      modalTitle.textContent = "🎁 Hộp Quà Bí Mật Từ Hai Bé Mèo 🐾";
      modalDesc.textContent = msg;
      modal.hidden = false;
    });
  }

  // ---------------- LocalStorage Wish & Custom Memories ----------------
  const LS_WISH_KEY = "xmas_custom_wish_v1";
  const LS_PHOTOS_KEY = "xmas_custom_photos_v1";

  function appendCustomMedallion(item, idx) {
    const layer = document.getElementById("medallionLayer");
    if (!layer) return;
    const slots = [
      { top: "29%", left: "50%", ml: "-20px" },
      { top: "43%", left: "34%" },
      { top: "43%", right: "34%" },
      { top: "59%", left: "50%", ml: "-20px" },
    ];
    const slot = slots[idx % slots.length];
    const btn = document.createElement("button");
    btn.className = "cat-ornament is-visible";
    btn.type = "button";
    btn.style.top = slot.top;
    if (slot.left) btn.style.left = slot.left;
    if (slot.right) btn.style.right = slot.right;
    if (slot.ml) btn.style.marginLeft = slot.ml;
    btn.dataset.modalImg = item.img;
    btn.dataset.modalTitle = "Kỷ Niệm Mới Thêm ✨";
    btn.dataset.modalDesc = item.caption || "Khoảnh khắc Giáng Sinh thật đẹp 💖";
    btn.innerHTML = `<span class="ornament-hook" aria-hidden="true"></span><span class="ornament-cap" aria-hidden="true"></span><span class="ornament-frame"><img src="${item.img}" alt="Kỷ niệm mới" /></span>`;
    layer.appendChild(btn);
    bindMedallionClicks(layer);
  }

  function loadSavedMemories() {
    try {
      const savedWish = localStorage.getItem(LS_WISH_KEY);
      if (savedWish && wishDisplay) {
        wishDisplay.textContent = savedWish;
        wishInput.value = savedWish;
      }
      const savedPhotos = JSON.parse(localStorage.getItem(LS_PHOTOS_KEY) || "[]");
      savedPhotos.forEach((p, i) => appendCustomMedallion(p, i));
    } catch {
      // Ignore storage restrictions
    }
  }
  loadSavedMemories();

  function compressImageFile(file) {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          const maxDim = 480;
          const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
          const c = document.createElement("canvas");
          c.width = Math.round(img.width * scale);
          c.height = Math.round(img.height * scale);
          c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
          resolve(c.toDataURL("image/jpeg", 0.78));
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  memoryForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const newWish = wishInput.value.trim();
    if (newWish) {
      wishDisplay.textContent = newWish;
      try { localStorage.setItem(LS_WISH_KEY, newWish); } catch {}
    }

    const file = photoInput.files?.[0];
    if (file) {
      const dataUrl = await compressImageFile(file);
      const item = { img: dataUrl, caption: photoCaptionInput.value.trim() || "Kỷ niệm Giáng Sinh ✨" };
      try {
        const existing = JSON.parse(localStorage.getItem(LS_PHOTOS_KEY) || "[]");
        existing.push(item);
        localStorage.setItem(LS_PHOTOS_KEY, JSON.stringify(existing.slice(-4)));
        appendCustomMedallion(item, existing.length - 1);
      } catch {}
    }
    memoryModal.hidden = true;
    triggerSparkleBurst(width / 2, height * 0.45, 36);
  });

  memoryClose.addEventListener("click", () => { memoryModal.hidden = true; });
  memoryModal.addEventListener("click", (e) => { if (e.target === memoryModal) memoryModal.hidden = true; });

  // ---------------- Floating Crystal Star Menu Actions ----------------
  function toggleStarMenu(force) {
    const open = force ?? starMenuCard.hidden;
    starMenuCard.hidden = !open;
    starMenuBtn.setAttribute("aria-expanded", String(open));
  }

  starMenuBtn.addEventListener("click", () => toggleStarMenu());

  menuMusicBtn.addEventListener("click", () => {
    if (isPlaying) stopMusic();
    else startMusic();
  });

  menuFxBtn.addEventListener("click", () => {
    fxModeIndex = (fxModeIndex + 1) % FX_MODES.length;
    fxModeText.textContent = FX_MODES[fxModeIndex].label;
    rebuildSnowflakes();
    if (FX_MODES[fxModeIndex].key === "fireworks") {
      triggerSparkleBurst(width / 2, height * 0.3, 45);
    }
  });

  menuFeedBtn.addEventListener("click", () => {
    foodTray.hidden = !foodTray.hidden;
    toggleStarMenu(false);
  });

  menuMemoryBtn.addEventListener("click", () => {
    memoryModal.hidden = false;
    toggleStarMenu(false);
  });

  // Slideshow Spotlight + Replay
  let slideshowTimers = [];
  function runSlideshowSpotlight() {
    slideshowTimers.forEach((id) => clearTimeout(id));
    slideshowTimers = [];
    const items = Array.from(document.querySelectorAll("#medallionLayer .cat-ornament"));
    items.forEach((el) => el.classList.remove("is-spotlight"));

    items.forEach((el, idx) => {
      slideshowTimers.push(window.setTimeout(() => {
        items.forEach((o) => o.classList.remove("is-spotlight"));
        el.classList.add("is-spotlight");
        burstOnElement(el, 16);
      }, 6800 + idx * 750));
    });

    slideshowTimers.push(window.setTimeout(() => {
      items.forEach((o) => o.classList.remove("is-spotlight"));
    }, 6800 + items.length * 750 + 600));
  }

  menuSlideshowBtn.addEventListener("click", () => {
    toggleStarMenu(false);
    playTreeBuildSequence();
    runSlideshowSpotlight();
  });

  menuSnapshotBtn.addEventListener("click", () => {
    toggleStarMenu(false);
    document.body.classList.add("snapshot-mode");
    snapshotToast.hidden = false;
    window.setTimeout(() => {
      snapshotToast.hidden = true;
    }, 1500);
    window.setTimeout(() => {
      document.body.classList.remove("snapshot-mode");
    }, 1200);
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (!modal.hidden) closeModal();
      if (!memoryModal.hidden) memoryModal.hidden = true;
      if (!starMenuCard.hidden) toggleStarMenu(false);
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
    const tiers = Array.from({ length: 7 }, (_, i) => document.querySelector(`.tree-tier.tier-${7 - i}`));
    const garlands = Array.from(document.querySelectorAll(".tree-garland"));
    const baubles = Array.from(document.querySelectorAll(".tree-bauble, .velvet-bow"));
    const lights = Array.from(document.querySelectorAll(".fairy-light-wrap"));
    const medallions = Array.from(document.querySelectorAll(".cat-ornament"));
    const gifts = Array.from(document.querySelectorAll(".gifts-row .gift"));
    const chibiCats = Array.from(document.querySelectorAll(".chibi-cat"));
    const star = document.getElementById("starTopper");
    const wish = document.querySelector(".wish-card");

    const allAnimated = [
      trunk, ...tiers, ...garlands, ...baubles, ...lights, ...medallions, ...gifts, ...chibiCats, star, wish,
    ].filter(Boolean);

    allAnimated.forEach((el) => el.classList.remove("is-visible"));
    catHud?.classList.remove("is-visible");
    void document.body.offsetHeight;

    scheduleBuild(100, () => {
      if (trunk) { trunk.classList.add("is-visible"); burstOnElement(trunk, 12); }
    });

    tiers.forEach((tier, i) => {
      scheduleBuild(320 + i * 260, () => {
        if (!tier) return;
        tier.classList.add("is-visible");
        burstOnElement(tier, 16);
      });
    });

    garlands.forEach((g, i) => {
      scheduleBuild(2100 + i * 160, () => { g.classList.add("is-visible"); });
    });

    baubles.forEach((b, i) => {
      scheduleBuild(2800 + i * 75, () => { b.classList.add("is-visible"); });
    });

    lights.forEach((l, i) => {
      scheduleBuild(3400 + i * 28, () => { l.classList.add("is-visible"); });
    });

    medallions.forEach((m, i) => {
      scheduleBuild(4200 + i * 110, () => {
        m.classList.add("is-visible");
        burstOnElement(m, 12);
      });
    });

    gifts.forEach((g, i) => {
      scheduleBuild(5500 + i * 140, () => { g.classList.add("is-visible"); });
    });

    chibiCats.forEach((c, i) => {
      scheduleBuild(5800 + i * 180, () => {
        c.classList.add("is-visible");
        burstOnElement(c, 16);
      });
    });

    scheduleBuild(6200, () => {
      if (star) {
        star.classList.add("is-visible");
        burstOnElement(star, 60);
      }
      catHud?.classList.add("is-visible");
      if (wish) wish.classList.add("is-visible");
    });
  }

  // Welcome Gift Overlay
  openGiftBtn.addEventListener("click", () => {
    welcomeOverlay.classList.add("is-hidden");
    window.setTimeout(() => { welcomeOverlay.style.display = "none"; }, 450);
    startMusic();
    playTreeBuildSequence();
  });
})();
