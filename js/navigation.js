/* =========================================================
   navigation.js — troca de telas (estados) com transição
   Cada tela registra { enter(), exit() } em Navigation.register.
   Estados ainda sem tela mostram a tela "Em construção".
   ========================================================= */

/* Em qual etapa de desenvolvimento cada estado será construído */
const STAGE_OF = {
  QUIZ: 2, QUIZ_RESULT: 2,
  INTERLUDE_1: 3, CATS_MICE: 3, INTERLUDE_2: 3,
  LETTER: 4, NORMAL_ENDING: 4,
  SECRET_TRANSITION: 5, SECRET_ENDING: 5
};

const Navigation = {
  current: null,
  busy: false,
  handlers: {},
  fadeEl: null,

  init() { this.fadeEl = document.getElementById("fade"); },

  register(name, handler) { this.handlers[name] = handler; },

  section(name) { return document.querySelector(`.screen[data-screen="${name}"]`); },

  /* go("QUIZ")  ·  opções: { save: true, instant: false } */
  async go(name, opts = {}) {
    const { save = true, instant = false } = opts;
    if (this.busy) return;
    this.busy = true;
    const fast = instant || UI.reducedMotion();

    try {
      if (!fast && this.current) {
        this.fadeEl.classList.add("on");
        await UI.wait(320);
      }

      // sai da tela atual
      if (this.current) {
        const old = this.handlers[this.current];
        if (old && old.exit) old.exit();
        const oldSection = document.querySelector(".screen.active");
        if (oldSection) oldSection.classList.remove("active");
      }
      Dialogue.hide();

      // entra na nova
      this.current = name;
      document.body.dataset.screen = name;
      const handler = this.handlers[name];
      const section = this.section(handler ? name : "PLACEHOLDER");
      section.classList.add("active");
      section.scrollTop = 0;

      if (handler) handler.enter(opts);
      else this.showPlaceholder(name);

      // salvamento automático a cada mudança de tela importante
      if (save && !NON_RESUMABLE.includes(name)) {
        gameState.currentScreen = name;
        saveGame();
      }
    } finally {
      await UI.wait(fast ? 0 : 60);
      this.fadeEl.classList.remove("on");
      this.busy = false;
    }
  },

  showPlaceholder(name) {
    const t = TEXTS.placeholder;
    document.getElementById("placeholder-title").textContent = t.title;
    document.getElementById("placeholder-text").textContent =
      t.text.replace("{stage}", STAGE_OF[name] || "?");
    document.getElementById("btn-placeholder-back").textContent = t.back;
    Hud.hide();
    Particles.start({ max: 8, interval: 1400 });
    document.getElementById("btn-placeholder-back").focus({ preventScroll: true });
  }
};
