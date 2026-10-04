/* =========================================================
   dialogue.js — caixa de diálogo com digitação
   Dialogue.play(linhas, { onLine, onDone })
   Clique / Enter / Espaço: completa a fala, depois avança.
   ========================================================= */

const Dialogue = {
  root: null, box: null, nameEl: null, textEl: null, srEl: null,
  lines: [], index: 0, typing: false, timer: null, fullText: "",
  onLine: null, onDone: null, active: false,

  init() {
    this.root = document.getElementById("dialogue");
    this.box = document.getElementById("dialogue-box");
    this.nameEl = document.getElementById("dialogue-name");
    this.textEl = document.getElementById("dialogue-text");
    this.srEl = document.getElementById("dialogue-sr");
    this.box.addEventListener("click", () => this.advance());
  },

  speakerName(who) {
    if (who === "duda") return GAME_CONFIG.protagonistName;
    if (who === "eu") return GAME_CONFIG.playerName;
    return "";
  },

  play(lines, { onLine = null, onDone = null } = {}) {
    this.lines = lines;
    this.index = 0;
    this.onLine = onLine;
    this.onDone = onDone;
    this.active = true;
    this.root.hidden = false;
    this.showLine();
    this.box.focus({ preventScroll: true });
  },

  showLine() {
    const line = this.lines[this.index];
    this.root.dataset.who = line.who || "narrator";
    this.nameEl.textContent = this.speakerName(line.who);
    this.fullText = UI.fill(line.text);
    this.srEl.textContent = (this.nameEl.textContent ? this.nameEl.textContent + ": " : "") + this.fullText;
    if (this.onLine) this.onLine(line, this.index);
    this.type();
  },

  type() {
    clearInterval(this.timer);
    this.textEl.textContent = "";
    if (UI.reducedMotion()) {
      this.textEl.textContent = this.fullText;
      this.typing = false;
      return;
    }
    this.typing = true;
    let i = 0;
    this.timer = setInterval(() => {
      i++;
      this.textEl.textContent = this.fullText.slice(0, i);
      if (i >= this.fullText.length) { clearInterval(this.timer); this.typing = false; }
    }, GAME_CONFIG.typingSpeedMs);
  },

  advance() {
    if (!this.active) return;
    if (this.typing) {                       // primeiro clique: completa a fala
      clearInterval(this.timer);
      this.textEl.textContent = this.fullText;
      this.typing = false;
      return;
    }
    AudioSys.sfx("click");
    if (this.index < this.lines.length - 1) {
      this.index++;
      this.showLine();
    } else {
      const done = this.onDone;
      this.hide();
      if (done) done();
    }
  },

  hide() {
    clearInterval(this.timer);
    this.active = false;
    this.typing = false;
    if (this.root) this.root.hidden = true;
  }
};
