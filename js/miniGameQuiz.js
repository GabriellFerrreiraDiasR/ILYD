/* =========================================================
   miniGameQuiz.js — MINIGAME 1: "Quanto você conhece a Lulu?"
   Telas: QUIZ e QUIZ_RESULT

   Regras:
   - acerto: corações, DUDA feliz, mascote comemora
   - erro: DUDA faz careta, o copo perde um coração (nunca zera)
   - um erro isolado NÃO ativa nada sombrio. Só um padrão
     (escolher as alternativas "obviousWrong" ou errar várias
     seguidas) soma no intentionalFailureScore, com teto em
     GAME_CONFIG.quizMaxIntentScore.
   ========================================================= */

const Quiz = {
  answered: false,
  mascotTimer: null,
  duda: null,

  total() {
    return Math.max(1, Math.min(GAME_CONFIG.quizQuestionCount, QUIZ_QUESTIONS.length));
  },

  init() {
    this.duda = document.getElementById("quiz-duda");
    document.getElementById("quiz-next").addEventListener("click", () => this.next());
    document.getElementById("btn-quiz-continue").addEventListener("click", () => {
      AudioSys.sfx("transition");
      Navigation.go(GAME_STATES.INTERLUDE_1);
    });

    // teclas 1 a 4 escolhem a alternativa
    document.addEventListener("keydown", e => {
      if (Navigation.current !== GAME_STATES.QUIZ || this.answered) return;
      if (!document.getElementById("modal").hidden) return;
      const n = Number(e.key);
      if (n >= 1 && n <= 4) {
        const btn = document.querySelectorAll("#quiz-options .quiz-opt")[n - 1];
        if (btn) btn.click();
      }
    });

    Navigation.register(GAME_STATES.QUIZ, { enter: () => this.enterQuiz(), exit: () => this.leave() });
    Navigation.register(GAME_STATES.QUIZ_RESULT, { enter: () => this.enterResult(), exit: () => this.leave() });
  },

  leave() {
    clearTimeout(this.mascotTimer);
    Particles.stop();
  },

  /* ---------- tela do quiz ---------- */
  enterQuiz() {
    // já terminou todas as perguntas (ex.: save antigo)? vai direto ao resultado
    if (gameState.quizIndex >= this.total()) {
      setTimeout(() => Navigation.go(GAME_STATES.QUIZ_RESULT), 0);
      return;
    }
    Hud.show();
    syncCorruptionVisuals();

    const root = document.querySelector('[data-screen="QUIZ"]');
    document.getElementById("quiz-title").textContent = TEXTS.quiz.title;
    document.getElementById("quiz-hint").textContent = TEXTS.quiz.keysHint;
    Characters.mount(this.duda, "duda", "idle");
    Screens.mountMascots(root);
    Characters.mount(document.getElementById("quiz-vinyl"), "vinyl");

    Particles.setGlyphs(["♥", "♡", "✦", "✧", "✨", "♪"]);
    Particles.start({ max: 12, interval: 1000 });
    AudioSys.playMusic("minigame");

    this.showQuestion();
  },

  showQuestion() {
    const idx = gameState.quizIndex;
    const q = QUIZ_QUESTIONS[idx];
    this.answered = false;

    document.getElementById("quiz-progress").textContent =
      TEXTS.quiz.progress.replace("{n}", idx + 1).replace("{total}", this.total());
    document.getElementById("quiz-question").textContent = UI.fill(q.question);

    const box = document.getElementById("quiz-options");
    box.innerHTML = "";
    q.options.forEach((text, i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "quiz-opt";
      b.innerHTML = `<span class="quiz-key" aria-hidden="true">${i + 1}</span><span class="quiz-opt-text"></span>`;
      b.querySelector(".quiz-opt-text").textContent = UI.fill(text);
      b.addEventListener("click", () => this.choose(i));
      box.appendChild(b);
    });

    const fb = document.getElementById("quiz-feedback");
    fb.textContent = "";
    fb.className = "quiz-feedback";
    document.getElementById("quiz-next").hidden = true;

    if (this.duda.dataset.expr !== "idle") Characters.mount(this.duda, "duda", "idle");
    box.querySelector(".quiz-opt").focus({ preventScroll: true });
  },

  /* ---------- resposta ---------- */
  choose(i) {
    if (this.answered) return;
    this.answered = true;

    const idx = gameState.quizIndex;
    const q = QUIZ_QUESTIONS[idx];
    const correct = i === q.correctAnswer;
    const buttons = [...document.querySelectorAll("#quiz-options .quiz-opt")];
    buttons.forEach(b => (b.disabled = true));
    buttons[q.correctAnswer].classList.add("right");

    const fb = document.getElementById("quiz-feedback");
    const lines = [];

    if (correct) {
      gameState.quizCorrect++;
      gameState.quizWrongStreak = 0;
      buttons[i].classList.add("picked-right");
      AudioSys.sfx("correct");
      this.setDuda(UI.pick(["happy", "smile"]), true);
      this.cheer("happy");
      Particles.burst(this.duda, ["♥", "♡", "✦", "✨", "♪"], 12);
      Hud.animate("pop");
      lines.push(UI.pick(TEXTS.quiz.correct));
      fb.className = "quiz-feedback good";
    } else {
      gameState.mistakeCount++;
      gameState.quizWrongStreak++;
      buttons[i].classList.add("picked-wrong", "shake");
      AudioSys.sfx("wrong");
      this.setDuda(UI.pick(["silly", "confused"]), true);
      this.cheer("confused");
      Particles.burst(this.duda, ["♡", "✧"], 6);
      Hud.setHearts(gameState.hearts - 1);
      lines.push(UI.pick(TEXTS.quiz.wrong));
      lines.push(TEXTS.quiz.reveal.replace("{answer}", UI.fill(q.options[q.correctAnswer])));
      fb.className = "quiz-feedback bad";
    }

    // --- detecção sutil de falha deliberada (sem terror aqui) ---
    const before = gameState.quizIntentScore;
    if (!correct) {
      let delta = 0;
      if (Array.isArray(q.obviousWrong) && q.obviousWrong.includes(i)) delta += 1;
      if (gameState.quizWrongStreak >= 3) delta += 1;
      delta = Math.min(delta, GAME_CONFIG.quizMaxIntentScore - before);
      if (delta > 0) {
        gameState.quizIntentScore += delta;
        gameState.intentionalFailureScore += delta;
      }
    }
    const after = gameState.quizIntentScore;
    if (before < 2 && after >= 2) lines.push(TEXTS.suspicion[0]);
    else if (before < 3 && after >= 3) lines.push(TEXTS.suspicion[1]);

    fb.innerHTML = "";
    lines.forEach(t => {
      const p = document.createElement("span");
      p.textContent = t;
      fb.appendChild(p);
    });

    gameState.quizIndex = idx + 1;
    saveGame({ silent: true });

    const nextBtn = document.getElementById("quiz-next");
    nextBtn.textContent = gameState.quizIndex >= this.total() ? TEXTS.quiz.finish : TEXTS.quiz.next;
    nextBtn.hidden = false;
    nextBtn.focus({ preventScroll: true });
  },

  next() {
    AudioSys.sfx("click");
    if (gameState.quizIndex >= this.total()) {
      Navigation.go(GAME_STATES.QUIZ_RESULT);
    } else {
      saveGame();                // mostra "Progresso salvo ♡" a cada pergunta
      this.showQuestion();
    }
  },

  setDuda(mood, bounce) {
    Characters.mount(this.duda, "duda", mood);
    if (bounce) {
      this.duda.classList.remove("pop");
      void this.duda.offsetWidth;
      this.duda.classList.add("pop");
    }
  },

  /* mascote comemora (ou fica confuso) e volta ao normal */
  cheer(mood) {
    const el = document.getElementById("quiz-cheer");
    if (!el) return;
    Characters.mount(el, "mascot", mood);
    el.classList.remove("wiggle");
    void el.offsetWidth;
    el.classList.add("wiggle");
    clearTimeout(this.mascotTimer);
    this.mascotTimer = setTimeout(() => Characters.mount(el, "mascot", "idle"), 1500);
  },

  /* ---------- resultado ---------- */
  enterResult() {
    Hud.show();
    syncCorruptionVisuals();
    const total = this.total();
    const correct = gameState.quizCorrect;
    const R = TEXTS.quizResult;

    if (!gameState.miniGamesCompleted.includes(1)) gameState.miniGamesCompleted.push(1);
    gameState.currentMiniGame = 2;

    let mood, msg;
    if (gameState.quizIntentScore >= 3) { mood = "confused"; msg = R.suspicious; }
    else if (correct >= total - 1) { mood = "happy"; msg = R.great; }
    else if (correct >= Math.ceil(total / 2)) { mood = "smile"; msg = R.ok; }
    else { mood = "silly"; msg = R.low; }

    document.getElementById("quiz-result-title").textContent = R.title;
    document.getElementById("quiz-result-score").textContent =
      R.score.replace("{correct}", correct).replace("{total}", total);
    document.getElementById("quiz-result-msg").textContent = msg;
    document.getElementById("btn-quiz-continue").textContent = R.next;

    const duda = document.getElementById("quiz-result-duda");
    Characters.mount(duda, "duda", mood);
    Screens.mountMascots(document.querySelector('[data-screen="QUIZ_RESULT"]'));

    Particles.setGlyphs(["♥", "♡", "✦", "✧", "✨", "♪"]);
    Particles.start({ max: 14, interval: 900 });
    AudioSys.playMusic("minigame");
    if (mood === "happy") setTimeout(() => Particles.burst(duda, ["♥", "♡", "✦", "✨", "♪"], 14), 500);

    document.getElementById("btn-quiz-continue").focus({ preventScroll: true });
  }
};
