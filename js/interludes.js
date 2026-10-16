/* =========================================================
   interludes.js — pequenas cenas entre os minigames
   INTERLUDE_1 (depois do quiz)  ->  CATS_MICE
   INTERLUDE_2 (depois dos gatos e ratos)  ->  LETTER

   Os textos ficam em js/data.js → TEXTS.interlude1 / interlude2.
   O interlúdio 2 muda de tom sozinho quando a corrupção já começou.
   ========================================================= */

const Interludes = {
  duda: null,
  eu: null,
  mood: { duda: null, eu: null },

  init() {
    this.duda = document.getElementById("il-duda");
    this.eu = document.getElementById("il-eu");
    Navigation.register(GAME_STATES.INTERLUDE_1, {
      section: "INTERLUDE",
      enter: () => this.enter(GAME_STATES.INTERLUDE_1),
      exit: () => this.leave()
    });
    Navigation.register(GAME_STATES.INTERLUDE_2, {
      section: "INTERLUDE",
      enter: () => this.enter(GAME_STATES.INTERLUDE_2),
      exit: () => this.leave()
    });
  },

  leave() {
    Dialogue.hide();
    Particles.stop();
  },

  linesFor(name) {
    if (name === GAME_STATES.INTERLUDE_1) {
      const T = TEXTS.interlude1;
      const head = gameState.quizIntentScore >= 3 ? T.suspicious : T.normal;
      return head.concat(T.tail);
    }
    const T = TEXTS.interlude2;
    return gameState.corruptionLevel >= 1 ? T.dark : T.normal;
  },

  setMood(who, mood) {
    if (!mood || this.mood[who] === mood) return;
    this.mood[who] = mood;
    const el = who === "duda" ? this.duda : this.eu;
    Characters.mount(el, who, mood);
    el.classList.remove("pop");
    void el.offsetWidth;
    el.classList.add("pop");
  },

  enter(name) {
    Hud.show();
    syncCorruptionVisuals();

    this.mood = { duda: null, eu: null };
    Characters.mount(this.duda, "duda", "idle");
    Characters.mount(this.eu, "eu", "idle");
    this.mood = { duda: "idle", eu: "idle" };
    Screens.mountMascots(document.querySelector('[data-screen="INTERLUDE"]'));

    Particles.setGlyphs(["♥", "♡", "✦", "✧", "✨", "♪"]);
    Particles.start({ max: 10, interval: 1200 });
    AudioSys.playMusic("normal");

    const lines = this.linesFor(name);
    const next = name === GAME_STATES.INTERLUDE_1 ? GAME_STATES.CATS_MICE : GAME_STATES.LETTER;

    // espera a cortina abrir antes da primeira fala
    UI.wait(UI.reducedMotion() ? 0 : 650).then(() => {
      if (Navigation.current !== name) return;
      Dialogue.play(lines, {
        onLine: line => {
          this.setMood("duda", line.duda);
          this.setMood("eu", line.eu);
          this.duda.classList.toggle("dim", line.who === "eu");
          this.eu.classList.toggle("dim", line.who === "duda");
          // a corrupção sobe aos poucos durante a conversa (nunca desce)
          if (line.corruptTo && gameState.corruptionLevel < line.corruptTo) {
            gameState.corruptionLevel = Math.min(GAME_CONFIG.maxCorruption, line.corruptTo);
            syncCorruptionVisuals();
            Hud.render();
            saveGame({ silent: true });
          }
        },
        onDone: () => Navigation.go(next)
      });
    });
  }
};
