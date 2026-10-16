/* =========================================================
   miniGameCatsMice.js — MINIGAME 2: "Gatos e Ratos"
   Estado: CATS_MICE (instruções -> contagem -> jogo -> resultado)

   Regras: clique só nos ratinhos (+1). Gato clicado = erro.
   A dificuldade sobe ao longo dos 15 s (veja GAME_CONFIG.catMouse).

   Avaliação (ao final):
   - bom        : DUDA fica feliz, o copo recupera corações
   - ruim       : DUDA reage de forma engraçada
   - extremo    : intentionalFailureScore sobe; se JÁ havia histórico
                  de falhas, a corrupção também sobe
   ========================================================= */

const CatsMice = {
  KEYS: ["KeyQ", "KeyW", "KeyE", "KeyR", "KeyA", "KeyS", "KeyD", "KeyF", "KeyZ", "KeyX", "KeyC", "KeyV"],

  phase: "idle",          // idle | countdown | playing | done
  raf: null,
  timers: [],
  last: 0,
  elapsed: 0,
  spawnIn: 0,
  slots: [],
  stats: null,
  recentKinds: [],
  historyBefore: 0,
  lastSeconds: -1,
  duda: null,
  moodTimer: null,
  hitStreak: 0,

  get cfg() { return GAME_CONFIG.catMouse; },
  get duration() { return GAME_CONFIG.catMouseDuration; },

  /* ---------- montagem (uma vez) ---------- */
  init() {
    this.duda = document.getElementById("cm-duda");
    this.buildGrid();

    document.getElementById("cm-start").addEventListener("click", () => this.begin());
    document.getElementById("cm-continue").addEventListener("click", () => {
      AudioSys.sfx("transition");
      Navigation.go(GAME_STATES.INTERLUDE_2);
    });

    // teclado: Q W E R / A S D F / Z X C V = as 12 tocas
    document.addEventListener("keydown", e => {
      if (Navigation.current !== GAME_STATES.CATS_MICE || this.phase !== "playing" || e.repeat) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const i = this.KEYS.indexOf(e.code);
      if (i < 0) return;
      const item = this.slots[i].item;
      if (item) this.click(item);
    });

    Navigation.register(GAME_STATES.CATS_MICE, { enter: () => this.enter(), exit: () => this.leave() });
  },

  buildGrid() {
    const grid = document.getElementById("cm-grid");
    grid.innerHTML = "";
    this.slots = this.KEYS.map((code, i) => {
      const el = document.createElement("div");
      el.className = "cm-slot";
      el.innerHTML = `<span class="cm-hole"></span><span class="cm-key" aria-hidden="true">${code.slice(3)}</span>`;
      grid.appendChild(el);
      return { el, item: null, index: i };
    });
  },

  /* ---------- entrar / sair ---------- */
  enter() {
    Hud.show();
    syncCorruptionVisuals();
    const T = TEXTS.cm;
    document.getElementById("cm-title").textContent = T.title;
    document.getElementById("cm-rules-title").textContent = T.rulesTitle;
    document.getElementById("cm-rules").innerHTML = "";
    T.rules.forEach(r => {
      const li = document.createElement("li");
      li.textContent = r;
      document.getElementById("cm-rules").appendChild(li);
    });
    document.getElementById("cm-start").textContent = T.start;
    document.getElementById("cm-label-mice").textContent = T.mice;
    document.getElementById("cm-label-cats").textContent = T.cats;

    Characters.mount(document.getElementById("cm-demo-mouse"), "mouse");
    Characters.mount(document.getElementById("cm-demo-cat"), "cat");
    Characters.mount(this.duda, "duda", "idle");
    Screens.mountMascots(document.querySelector('[data-screen="CATS_MICE"]'));
    Particles.setGlyphs(["♥", "♡", "✦", "✧", "✨"]);
    Particles.start({ max: 8, interval: 1400 });
    AudioSys.playMusic("minigame");

    this.resetRound();
    this.show("intro");
    document.getElementById("cm-start").focus({ preventScroll: true });
  },

  leave() {
    this.stopLoops();
    this.clearItems(true);
    clearTimeout(this.moodTimer);
    Particles.stop();
    this.phase = "idle";
  },

  stopLoops() {
    if (this.raf) cancelAnimationFrame(this.raf);
    this.raf = null;
    this.timers.forEach(clearTimeout);
    this.timers = [];
  },

  later(fn, ms) {
    const id = setTimeout(fn, ms);
    this.timers.push(id);
    return id;
  },

  show(part) {
    ["intro", "play", "result"].forEach(p => {
      document.getElementById(`cm-${p}`).hidden = p !== part;
    });
  },

  resetRound() {
    this.stopLoops();
    this.clearItems(true);
    this.phase = "idle";
    this.elapsed = 0;
    this.spawnIn = 400;
    this.recentKinds = [];
    this.hitStreak = 0;
    this.lastSeconds = -1;
    this.stats = { hits: 0, catClicks: 0, missed: 0, spawnedMice: 0, spawnedCats: 0 };
    this.updateScore();
    this.updateTimer();
    document.getElementById("cm-count").hidden = true;
  },

  /* ---------- começar ---------- */
  begin() {
    if (this.phase !== "idle") return;
    AudioSys.sfx("click");
    this.historyBefore = gameState.intentionalFailureScore;   // "histórico de falhas" antes deste jogo
    this.show("play");
    this.phase = "countdown";
    const count = document.getElementById("cm-count");
    count.hidden = false;

    let n = this.cfg.countdownSeconds;
    const tickDown = () => {
      if (this.phase !== "countdown") return;
      if (n > 0) {
        count.textContent = String(n);
        count.classList.remove("pop"); void count.offsetWidth; count.classList.add("pop");
        AudioSys.sfx("click");
        n--;
        this.later(tickDown, 700);
      } else {
        count.textContent = TEXTS.cm.go;
        count.classList.remove("pop"); void count.offsetWidth; count.classList.add("pop");
        this.later(() => {
          count.hidden = true;
          this.startPlaying();
        }, 450);
      }
    };
    tickDown();
  },

  startPlaying() {
    if (this.phase !== "countdown") return;
    this.phase = "playing";
    this.last = performance.now();
    this.raf = requestAnimationFrame(t => this.loop(t));
  },

  /* ---------- laço principal ---------- */
  loop(now) {
    if (this.phase !== "playing") return;
    const dt = Math.min(100, now - this.last);   // aba em segundo plano pausa o jogo
    this.last = now;
    this.tick(dt);
    if (this.elapsed >= this.duration) { this.finish(); return; }
    this.raf = requestAnimationFrame(t => this.loop(t));
  },

  lerp(a, b, t) { return a + (b - a) * t; },

  tick(dt) {
    this.elapsed += dt;
    const p = Math.min(1, this.elapsed / this.duration);
    const c = this.cfg;

    // vida útil dos bichos
    for (const item of this.slots.map(s => s.item).filter(Boolean)) {
      item.ttl -= dt;
      if (item.ttl <= 0) {
        if (item.kind === "mouse") this.stats.missed++;
        this.removeItem(item, "leave");
      }
    }

    // novas aparições
    this.spawnIn -= dt;
    if (this.spawnIn <= 0) {
      const maxNow = Math.round(this.lerp(c.maxStart, c.maxEnd, p));
      const active = this.slots.filter(s => s.item).length;
      if (active < maxNow && this.spawn(p)) {
        this.spawnIn = this.lerp(c.spawnStartMs, c.spawnEndMs, p) * UI.rand(0.75, 1.25);
      } else {
        this.spawnIn = 90;
      }
    }

    this.updateTimer();
  },

  spawn(p) {
    const free = this.slots.filter(s => !s.item);
    if (!free.length) return false;
    const c = this.cfg;
    const slot = UI.pick(free);

    // nunca 3 gatos seguidos; o primeiro bicho é sempre um ratinho
    let kind = Math.random() < this.lerp(c.catChanceStart, c.catChanceEnd, p) ? "cat" : "mouse";
    const last2 = this.recentKinds.slice(-2);
    if (!this.recentKinds.length || (last2.length === 2 && last2.every(k => k === "cat"))) kind = "mouse";
    this.recentKinds.push(kind);

    const life = this.lerp(c.lifeStartMs, c.lifeEndMs, p) * UI.rand(0.6, 1.1);   // alguns somem bem rápido
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `cm-item ${kind}${Math.random() < 0.35 ? " alt" : ""}`;
    btn.setAttribute("aria-label", kind === "mouse" ? "Ratinho" : "Gatinho");
    const art = document.createElement("span");
    art.className = "cm-art";
    btn.appendChild(art);
    Characters.mount(art, kind);
    slot.el.appendChild(btn);

    const item = { kind, slot, el: btn, ttl: life, done: false };
    slot.item = item;
    btn.addEventListener("click", () => this.click(item));

    if (kind === "mouse") this.stats.spawnedMice++; else this.stats.spawnedCats++;
    return true;
  },

  /* ---------- clique ---------- */
  click(item) {
    if (item.done || this.phase !== "playing") return;
    const board = document.getElementById("cm-grid");

    if (item.kind === "mouse") {
      this.stats.hits++;
      this.hitStreak++;
      AudioSys.sfx("correct");
      Particles.burst(item.el, ["✦", "♥", "✨"], 5);
      this.removeItem(item, "caught");
      if (this.hitStreak > 0 && this.hitStreak % 4 === 0) this.flashDuda("happy");
    } else {
      this.stats.catClicks++;
      this.hitStreak = 0;
      gameState.mistakeCount++;
      AudioSys.sfx("wrong");
      Particles.burst(item.el, ["♡"], 3);
      this.removeItem(item, "angry");
      board.classList.remove("shake"); void board.offsetWidth; board.classList.add("shake");
      // a cada 2 gatos clicados o copo perde 1 coração
      if (this.stats.catClicks % 2 === 0) Hud.setHearts(gameState.hearts - 1);
      else Hud.animate("shake");
      this.flashDuda(UI.pick(["silly", "confused", "surprised"]));
    }
    this.updateScore();
  },

  flashDuda(mood) {
    Characters.mount(this.duda, "duda", mood);
    this.duda.classList.remove("pop"); void this.duda.offsetWidth; this.duda.classList.add("pop");
    clearTimeout(this.moodTimer);
    this.moodTimer = setTimeout(() => {
      if (this.phase === "playing") Characters.mount(this.duda, "duda", "idle");
    }, 900);
  },

  removeItem(item, how) {
    if (item.done) return;
    item.done = true;
    item.slot.item = null;
    item.el.disabled = true;
    item.el.classList.add(how);
    setTimeout(() => item.el.remove(), how === "leave" ? 200 : 380);
  },

  clearItems(instant) {
    this.slots.forEach(s => {
      if (s.item) { s.item.done = true; s.item = null; }
      s.el.querySelectorAll(".cm-item").forEach(el => (instant ? el.remove() : el.classList.add("leave")));
    });
  },

  /* ---------- placar e relógio ---------- */
  updateScore() {
    if (!this.stats) return;
    document.getElementById("cm-mice").textContent = this.stats.hits;
    document.getElementById("cm-cats").textContent = this.stats.catClicks;
  },

  updateTimer() {
    const left = Math.max(0, this.duration - this.elapsed);
    document.getElementById("cm-bar").style.transform = `scaleX(${(left / this.duration).toFixed(3)})`;
    const secs = Math.ceil(left / 1000);
    if (secs !== this.lastSeconds) {
      this.lastSeconds = secs;
      const el = document.getElementById("cm-seconds");
      el.textContent = String(secs);
      el.setAttribute("aria-label", `${secs} ${TEXTS.cm.secondsLabel}`);
    }
  },

  /* ---------- fim e avaliação ---------- */
  evaluate() {
    const s = this.stats, c = this.cfg;
    const accuracy = s.spawnedMice ? s.hits / s.spawnedMice : 0;
    const extreme = accuracy < c.extremeAccuracy || (s.catClicks >= c.extremeCatClicks && s.catClicks > s.hits);
    let rating = "bad";
    if (extreme) rating = "extreme";
    else if (accuracy >= c.goodAccuracy && s.catClicks <= c.goodMaxCatClicks) rating = "good";
    return { accuracy, rating };
  },

  finish() {
    if (this.phase !== "playing") return;
    this.phase = "done";
    this.stopLoops();
    this.clearItems(false);
    clearTimeout(this.moodTimer);

    const s = this.stats, c = this.cfg, R = TEXTS.cm.result;
    const { accuracy, rating } = this.evaluate();
    const hadHistory = this.historyBefore >= c.historyThreshold;

    // ---- aplica no estado do jogo (uma única vez por rodada) ----
    gameState.catMouse = { hits: s.hits, catClicks: s.catClicks, missed: s.missed, spawnedMice: s.spawnedMice, accuracy: Number(accuracy.toFixed(2)), rating };
    if (!gameState.miniGamesCompleted.includes(2)) gameState.miniGamesCompleted.push(2);
    gameState.currentMiniGame = 3;
    if (rating !== "good") gameState.failureCount++;

    let mood, msg;
    if (rating === "good") {
      mood = "happy"; msg = UI.pick(R.good);
      Hud.setHearts(gameState.hearts + c.heartsReward, "pop");
    } else if (rating === "bad") {
      mood = "silly"; msg = UI.pick(R.bad);
    } else {
      mood = "confused";
      gameState.intentionalFailureScore += c.extremeIntent;
      msg = R.extremeNoHistory;
      if (hadHistory) {
        gameState.intentionalFailureScore += c.historyBonusIntent;
        gameState.corruptionLevel = Math.min(GAME_CONFIG.maxCorruption, gameState.corruptionLevel + c.historyCorruption);
        msg = R.extremeHistory;
      }
    }
    if (gameState.intentionalFailureScore >= GAME_CONFIG.secretEndingThreshold) gameState.route = "secret";

    // já aponta para o próximo estado: recarregar a página não repete a rodada
    gameState.currentScreen = GAME_STATES.INTERLUDE_2;
    saveGame({ silent: true });

    // ---- mostra o resultado ----
    document.getElementById("cm-result-title").textContent = R.title;
    document.getElementById("cm-result-stats").textContent =
      R.stats.replace("{hits}", s.hits).replace("{spawned}", s.spawnedMice).replace("{cats}", s.catClicks);
    document.getElementById("cm-result-msg").textContent = msg;
    document.getElementById("cm-continue").textContent = R.next;
    Characters.mount(this.duda, "duda", mood);
    this.duda.classList.remove("pop"); void this.duda.offsetWidth; this.duda.classList.add("pop");
    if (rating === "good") Particles.burst(this.duda, ["♥", "♡", "✦", "✨"], 14);
    syncCorruptionVisuals();                 // se a corrupção subiu, a tela escurece aos poucos
    Hud.render();

    this.later(() => {
      this.show("result");
      document.getElementById("cm-continue").focus({ preventScroll: true });
    }, 450);
  }
};
