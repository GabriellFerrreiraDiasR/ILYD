/* =========================================================
   screens.js — telas desta etapa: MENU, INTRO, CREDITS
   (e o botão de voltar da tela "Em construção")
   ========================================================= */

const Screens = {

  /* ligações que acontecem uma única vez */
  init() {
    const m = TEXTS.menu;
    document.getElementById("menu-title").textContent = m.title;
    document.getElementById("menu-subtitle").textContent = m.subtitle;
    document.getElementById("btn-start").textContent = m.start;
    document.getElementById("btn-continue").textContent = m.continue;
    document.getElementById("btn-reset").textContent = m.reset;
    document.getElementById("btn-credits").textContent = m.credits;
    document.title = m.title;

    document.getElementById("btn-start").addEventListener("click", () => this.startNewGame());
    document.getElementById("btn-continue").addEventListener("click", () => { AudioSys.sfx("transition"); continueGame(); });
    document.getElementById("btn-reset").addEventListener("click", () => this.askReset());
    document.getElementById("btn-credits").addEventListener("click", () => { AudioSys.sfx("click"); Navigation.go(GAME_STATES.CREDITS, { save: false }); });
    document.getElementById("btn-credits-back").addEventListener("click", () => { AudioSys.sfx("click"); Navigation.go(GAME_STATES.MENU, { save: false }); });
    document.getElementById("btn-placeholder-back").addEventListener("click", () => { AudioSys.sfx("click"); Navigation.go(GAME_STATES.MENU, { save: false }); });

    // sons de clique em todos os botões do menu
    document.querySelectorAll(".menu-buttons .btn").forEach(b =>
      b.addEventListener("click", () => AudioSys.sfx("click")));

    // setas ↑ ↓ passam pelos botões do menu
    document.querySelector(".menu-buttons").addEventListener("keydown", e => {
      if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
      const list = [...document.querySelectorAll(".menu-buttons .btn")].filter(b => !b.hidden);
      const i = list.indexOf(document.activeElement);
      if (i < 0) return;
      e.preventDefault();
      list[(i + (e.key === "ArrowDown" ? 1 : -1) + list.length) % list.length].focus();
    });

    Navigation.register(GAME_STATES.MENU, { enter: () => this.enterMenu(), exit: () => Particles.stop() });
    Navigation.register(GAME_STATES.INTRO, { enter: () => this.enterIntro(), exit: () => { Particles.stop(); Dialogue.hide(); } });
    Navigation.register(GAME_STATES.CREDITS, { enter: () => this.enterCredits(), exit: () => Particles.stop() });
  },

  mountMascots(root) {
    root.querySelectorAll("[data-mascot]").forEach(el => Characters.mount(el, "mascot", el.dataset.mascot));
  },

  /* ---------- MENU ---------- */
  enterMenu() {
    Hud.hide();
    document.body.dataset.corruption = "0";      // o menu é sempre fofo
    AudioSys.applyCorruption(0);

    const duda = document.getElementById("menu-duda");
    Characters.mount(duda, "duda", "idle");
    this.mountMascots(document.querySelector('[data-screen="MENU"]'));

    document.getElementById("btn-continue").hidden = !hasSave();
    Particles.setGlyphs(["♥", "♡", "✦", "✧", "✨"]);
    Particles.start({ max: 18, interval: 650 });
    AudioSys.playMusic("menu");

    document.getElementById("btn-start").focus({ preventScroll: true });
  },

  async startNewGame() {
    if (hasSave()) {
      const ok = await UI.confirm(TEXTS.confirmStart);
      if (!ok) return;
    }
    resetGame();
    AudioSys.sfx("transition");
    Navigation.go(GAME_STATES.INTRO);
  },

  async askReset() {
    if (!hasSave()) { UI.toast(TEXTS.nothingToReset); return; }
    const ok = await UI.confirm(TEXTS.confirmReset);
    if (!ok) return;
    resetGame();
    document.getElementById("btn-continue").hidden = true;
    UI.toast(TEXTS.resetDone);
    document.getElementById("btn-start").focus({ preventScroll: true });
  },

  /* ---------- INTRODUÇÃO ---------- */
  enterIntro() {
    Hud.show();
    syncCorruptionVisuals();
    const duda = document.getElementById("intro-duda");
    Characters.mount(duda, "duda", "idle");
    this.mountMascots(document.querySelector('[data-screen="INTRO"]'));

    Particles.setGlyphs(["♥", "♡", "✦", "✧", "✨"]);
    Particles.start({ max: 10, interval: 1100 });
    AudioSys.playMusic("normal");

    let lastMood = "idle";
    // espera a cortina abrir antes da primeira fala
    UI.wait(UI.reducedMotion() ? 0 : 650).then(() => {
      if (Navigation.current !== GAME_STATES.INTRO) return;
      Dialogue.play(TEXTS.intro, {
        onLine: line => {
          const mood = line.mood || "idle";
          if (mood !== lastMood) {
            lastMood = mood;
            Characters.mount(duda, "duda", mood);
            duda.classList.remove("pop");
            void duda.offsetWidth;            // reinicia a animação
            duda.classList.add("pop");
          }
        },
        onDone: () => {
          gameState.currentMiniGame = 1;
          Navigation.go(GAME_STATES.QUIZ);
        }
      });
    });
  },

  /* ---------- CRÉDITOS ---------- */
  enterCredits() {
    Hud.hide();
    document.getElementById("credits-body").innerHTML =
      TEXTS.credits.map(t => `<p>${UI.fill(t).replace(/&/g, "&amp;").replace(/</g, "&lt;")}</p>`).join("");
    Particles.setGlyphs(["♥", "♡", "✦", "✧", "✨", "♪"]);
    Particles.start({ max: 12, interval: 900 });
    AudioSys.playMusic("fromTheStart");     // assets/audio/from-the-start.mp3 (coloque o seu arquivo)
    document.getElementById("btn-credits-back").focus({ preventScroll: true });
  }
};
