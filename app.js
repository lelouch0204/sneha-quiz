(function () {
  const data = window.QUIZ_DATA;
  if (!data || !Array.isArray(data.items) || data.items.length === 0) {
    return;
  }

  const screens = {
    intro: document.getElementById("screen-intro"),
    quiz: document.getElementById("screen-quiz"),
    end: document.getElementById("screen-end"),
  };

  const introTitle = document.getElementById("intro-title");
  const introMessage = document.getElementById("intro-message");
  const windowTitle = document.getElementById("window-title");
  const marqueeText = document.getElementById("marquee-text");
  const statusLeft = document.getElementById("status-left");
  const btnStart = document.getElementById("btn-start");

  const progressLabel = document.getElementById("progress-label");
  const btnPrev = document.getElementById("btn-prev");
  const clueFrame = document.getElementById("clue-frame");
  const clueCaption = document.getElementById("clue-caption");

  const btnReveal = document.getElementById("btn-reveal");
  const btnNextInline = document.getElementById("btn-next-inline");

  const popupOverlay = document.getElementById("popup-overlay");
  const popupWindow = document.getElementById("popup-window");
  const popupTitle = document.getElementById("popup-title");
  const btnPopupClose = document.getElementById("btn-popup-close");
  const btnClose = document.getElementById("btn-close");
  const btnNext = document.getElementById("btn-next");

  const revealName = document.getElementById("reveal-name");
  const friendFrame = document.getElementById("friend-frame");
  const revealNote = document.getElementById("reveal-note");

  const inlineReveal = document.getElementById("inline-reveal");
  const inlineRevealName = document.getElementById("inline-reveal-name");
  const inlineFriendFrame = document.getElementById("inline-friend-frame");
  const inlineRevealNote = document.getElementById("inline-reveal-note");
  const btnNextBottom = document.getElementById("btn-next-bottom");

  const galleryEl = document.getElementById("gallery");
  const btnRestart = document.getElementById("btn-restart");

  const canvas = document.getElementById("streamer-canvas");
  const ctx = canvas.getContext("2d");

  const name = (data.birthdayName || "").trim();
  introTitle.textContent = name ? `Happy birthday, ${name}.` : "Happy birthday.";
  document.title = name ? `For ${name}` : "Who Thought of You?";
  if (windowTitle) {
    windowTitle.textContent = name
      ? `${name.toLowerCase().replace(/\s+/g, "_")}_birthday.exe`
      : "birthday_quiz.exe";
  }
  if (marqueeText) {
    const upper = name ? name.toUpperCase() : "FRIEND";
    marqueeText.textContent = `*** HAPPY BIRTHDAY ${upper} *** GUESS WHO SENT WHAT *** NO PEEKING ***`;
  }
  introMessage.textContent =
    data.introMessage || "Guess what reminded your friends of you!";

  let queue = [];
  let index = 0;
  let hasRevealedCurrent = false;

  function shuffle(list) {
    const arr = list.slice();
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  function showScreen(target) {
    Object.values(screens).forEach((el) => el.classList.remove("screen--active"));
    screens[target].classList.add("screen--active");
    window.scrollTo(0, 0);
  }

  function renderPhoto(container, src, alt) {
    container.innerHTML = "";
    const img = document.createElement("img");
    img.src = src;
    img.alt = alt;

    img.addEventListener("error", () => {
      container.innerHTML = "";
      const placeholder = document.createElement("div");
      placeholder.className = "photo-placeholder";
      placeholder.textContent = `Missing photo: ${src}`;
      container.appendChild(placeholder);
    });

    container.appendChild(img);
  }

  function start() {
    queue = data.shuffle ? shuffle(data.items) : data.items.slice();
    index = 0;
    renderRound();
    showScreen("quiz");
  }

  function renderRound() {
    hasRevealedCurrent = false;
    closePopup();
    const item = queue[index];

    progressLabel.textContent = `${index + 1} / ${queue.length}`;
    if (statusLeft) {
      statusLeft.textContent = `Round ${index + 1} of ${queue.length} — waiting for guess...`;
    }
    btnPrev.disabled = index === 0;

    renderPhoto(clueFrame, item.clueImage, item.caption || "What reminds a friend of you");
    clueCaption.textContent = item.caption || "";

    const isLast = index === queue.length - 1;
    btnNext.textContent = isLast ? "See all >>" : "Next >>";
    btnNextInline.textContent = isLast ? "See all >>" : "Next >>";
    btnNextBottom.textContent = isLast ? "See all >>" : "Next >>";
    btnNextInline.hidden = true;
    inlineReveal.hidden = true;
    btnReveal.textContent = "REVEAL!!";

    // Preload friend image so the popup & inline reveal open instantaneously
    revealName.textContent = item.friend;
    popupTitle.textContent = `reveal_${index + 1}.exe — IT WAS ${item.friend.toUpperCase()}!!`;
    renderPhoto(friendFrame, item.friendImage, item.friend);
    revealNote.textContent = item.note || "";

    inlineRevealName.textContent = item.friend;
    renderPhoto(inlineFriendFrame, item.friendImage, item.friend);
    inlineRevealNote.textContent = item.note || "";
  }

  function openPopup() {
    hasRevealedCurrent = true;
    popupOverlay.hidden = false;
    // Retrigger bounce animation cleanly
    popupWindow.style.animation = "none";
    void popupWindow.offsetWidth;
    popupWindow.style.animation = "";

    btnNextInline.hidden = false;
    btnReveal.textContent = "Show reveal again";
    if (statusLeft) statusLeft.textContent = `Revealed: ${queue[index].friend}`;

    launchStreamers();
  }

  function closePopup() {
    const wasOpen = !popupOverlay.hidden;
    popupOverlay.hidden = true;
    if (wasOpen && hasRevealedCurrent) {
      inlineReveal.hidden = false;
      inlineReveal.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }

  function next() {
    popupOverlay.hidden = true;
    if (index < queue.length - 1) {
      index += 1;
      renderRound();
      window.scrollTo(0, 0);
    } else {
      renderEnd();
      showScreen("end");
    }
  }

  function prev() {
    popupOverlay.hidden = true;
    if (index > 0) {
      index -= 1;
      renderRound();
      window.scrollTo(0, 0);
    }
  }

  function renderEnd() {
    galleryEl.innerHTML = "";
    if (statusLeft) statusLeft.textContent = `Done! Showing all ${queue.length} answers.`;
    queue.forEach((item) => {
      const card = document.createElement("article");
      card.className = "gallery-card";

      const pair = document.createElement("div");
      pair.className = "gallery-pair";

      const clue = document.createElement("div");
      clue.className = "photo-frame";
      renderPhoto(clue, item.clueImage, item.caption || "Clue photo");

      const friend = document.createElement("div");
      friend.className = "photo-frame";
      renderPhoto(friend, item.friendImage, item.friend);

      pair.appendChild(clue);
      pair.appendChild(friend);

      const title = document.createElement("h3");
      title.className = "gallery-name";
      title.textContent = item.friend;

      card.appendChild(pair);
      card.appendChild(title);

      if (item.note || item.caption) {
        const note = document.createElement("p");
        note.className = "gallery-note";
        note.textContent = item.note || item.caption;
        card.appendChild(note);
      }

      galleryEl.appendChild(card);
    });
  }

  // Retro curling streamers + confetti burst
  let particles = [];
  let rafId = null;

  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }

  function launchStreamers() {
    resizeCanvas();
    const colors = [
      "#ff0000",
      "#ffff00",
      "#00ff00",
      "#00ffff",
      "#ff00ff",
      "#0000ff",
      "#ff8800",
    ];
    const cx = window.innerWidth / 2;
    const cy = window.innerHeight * 0.45;

    // Curly streamers shooting out left & right + upward
    for (let i = 0; i < 28; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const spread = 0.25 + Math.random() * 1.1;
      const speed = 7 + Math.random() * 10;
      particles.push({
        kind: "streamer",
        x: cx + side * 60,
        y: cy,
        vx: Math.cos(spread) * speed * side,
        vy: -Math.sin(spread) * speed - 4,
        color: colors[i % colors.length],
        length: 22 + Math.random() * 18,
        width: 5 + Math.random() * 3,
        phase: Math.random() * Math.PI * 2,
        freq: 0.22 + Math.random() * 0.12,
        amp: 6 + Math.random() * 6,
        rotation: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 0.2,
        life: 85 + Math.random() * 45,
        maxLife: 130,
      });
    }

    // Little chunky confetti squares
    for (let i = 0; i < 45; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 4 + Math.random() * 10;
      particles.push({
        kind: "confetti",
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 5,
        color: colors[i % colors.length],
        size: 6 + Math.random() * 5,
        rotation: Math.random() * Math.PI,
        vr: (Math.random() - 0.5) * 0.35,
        life: 70 + Math.random() * 40,
        maxLife: 110,
      });
    }

    if (!rafId) {
      rafId = requestAnimationFrame(tickStreamers);
    }
  }

  function tickStreamers() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles = particles.filter((p) => p.life > 0);

    particles.forEach((p) => {
      p.x += p.vx;
      p.y += p.vy;
      p.vx *= 0.985;
      p.vy += p.kind === "streamer" ? 0.24 : 0.28;
      p.life -= 1;

      const alpha = Math.min(1, p.life / 25);
      ctx.save();
      ctx.globalAlpha = alpha;

      if (p.kind === "streamer") {
        p.phase += p.freq;
        p.rotation += p.vr;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.strokeStyle = p.color;
        ctx.lineWidth = p.width;
        ctx.lineCap = "butt";
        ctx.beginPath();
        const steps = 6;
        for (let s = 0; s <= steps; s++) {
          const t = s / steps;
          const sx = (t - 0.5) * p.length;
          const sy = Math.sin(p.phase + t * Math.PI * 2.2) * p.amp * 0.5;
          if (s === 0) ctx.moveTo(sx, sy);
          else ctx.lineTo(sx, sy);
        }
        ctx.stroke();
      } else {
        p.rotation += p.vr;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.7);
      }

      ctx.restore();
    });

    if (particles.length > 0) {
      rafId = requestAnimationFrame(tickStreamers);
    } else {
      rafId = null;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  }

  window.addEventListener("resize", resizeCanvas);

  // Events
  btnStart.addEventListener("click", start);
  btnReveal.addEventListener("click", openPopup);
  btnPopupClose.addEventListener("click", closePopup);
  btnClose.addEventListener("click", closePopup);
  btnNext.addEventListener("click", next);
  btnNextInline.addEventListener("click", next);
  btnNextBottom.addEventListener("click", next);
  btnPrev.addEventListener("click", prev);
  btnRestart.addEventListener("click", start);

  popupOverlay.addEventListener("click", (event) => {
    if (event.target === popupOverlay) closePopup();
  });

  document.addEventListener("keydown", (event) => {
    if (!screens.quiz.classList.contains("screen--active")) return;

    if (event.key === "Escape" && !popupOverlay.hidden) {
      closePopup();
      return;
    }

    if (event.key === "ArrowLeft") {
      event.preventDefault();
      prev();
    } else if (
      event.key === "ArrowRight" ||
      event.key === "Enter" ||
      event.key === " "
    ) {
      event.preventDefault();
      if (popupOverlay.hidden && !hasRevealedCurrent) {
        openPopup();
      } else if (!popupOverlay.hidden || hasRevealedCurrent) {
        next();
      }
    }
  });
})();
