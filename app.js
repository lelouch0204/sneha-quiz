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

  const preRevealEl = document.getElementById("pre-reveal");
  const btnReveal = document.getElementById("btn-reveal");

  const revealEl = document.getElementById("reveal");
  const revealName = document.getElementById("reveal-name");
  const friendFrame = document.getElementById("friend-frame");
  const revealNote = document.getElementById("reveal-note");
  const btnNext = document.getElementById("btn-next");

  const galleryEl = document.getElementById("gallery");
  const btnRestart = document.getElementById("btn-restart");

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
    data.introMessage ||
    "Your friends sent in what reminds them of you. Guess out loud, then reveal.";

  let queue = [];
  let index = 0;
  let revealed = false;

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
    revealed = false;
    const item = queue[index];

    progressLabel.textContent = `${index + 1} / ${queue.length}`;
    if (statusLeft) statusLeft.textContent = `Round ${index + 1} of ${queue.length} — waiting for guess...`;
    btnPrev.disabled = index === 0;

    renderPhoto(clueFrame, item.clueImage, item.caption || "What reminds a friend of you");
    clueCaption.textContent = item.caption || "";

    preRevealEl.hidden = false;
    revealEl.hidden = true;
    revealName.textContent = item.friend;
    renderPhoto(friendFrame, item.friendImage, item.friend);
    revealNote.textContent = item.note || "";
    btnNext.textContent = index === queue.length - 1 ? "Finish" : "Next";
  }

  function doReveal() {
    if (revealed) return;
    revealed = true;
    preRevealEl.hidden = true;
    revealEl.hidden = false;
    if (statusLeft) statusLeft.textContent = `Revealed: ${queue[index].friend}`;
    revealEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  function next() {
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

  btnStart.addEventListener("click", start);
  btnReveal.addEventListener("click", doReveal);
  btnNext.addEventListener("click", next);
  btnPrev.addEventListener("click", prev);
  btnRestart.addEventListener("click", start);

  document.addEventListener("keydown", (event) => {
    if (!screens.quiz.classList.contains("screen--active")) return;

    if (event.key === "ArrowLeft") {
      event.preventDefault();
      prev();
    } else if (
      event.key === "ArrowRight" ||
      event.key === "Enter" ||
      event.key === " "
    ) {
      event.preventDefault();
      if (!revealed) {
        doReveal();
      } else {
        next();
      }
    }
  });
})();
