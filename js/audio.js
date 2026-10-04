/* =========================================================
   audio.js — música e efeitos
   Se os arquivos de assets/audio/ não existirem, os efeitos
   usam sons sintetizados simples e a música fica em silêncio.
   Nada quebra.
   ========================================================= */

const AudioSys = {
  enabled: true,
  unlocked: false,
  music: null,
  musicKey: null,
  corruption: 0,
  status: {},      // sfx: "ok" | "missing"
  sfxEls: {},
  ctx: null,
  btn: null,

  init() {
    try { this.enabled = localStorage.getItem(GAME_CONFIG.soundKey) !== "off"; } catch (e) { /* ignora */ }

    this.btn = document.getElementById("btn-sound");
    this.btn.addEventListener("click", () => { this.unlock(); this.toggle(); });
    ["pointerdown", "keydown", "touchstart"].forEach(ev =>
      window.addEventListener(ev, () => this.unlock(), { once: true, passive: true }));
    this.refreshButton();

    // descobre quais efeitos existem de verdade
    Object.entries(GAME_CONFIG.assets.audio.sfx).forEach(([key, url]) => {
      const el = new Audio();
      el.preload = "auto";
      el.addEventListener("canplaythrough", () => { this.status[key] = "ok"; this.sfxEls[key] = el; }, { once: true });
      el.addEventListener("error", () => { this.status[key] = "missing"; }, { once: true });
      el.src = url;
    });
  },

  unlock() {
    if (this.unlocked) return;
    this.unlocked = true;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    } catch (e) { /* sem Web Audio */ }
    this.tryPlayMusic();
  },

  baseVolume() {
    // some aos poucos nas últimas fases da corrupção
    if (this.corruption >= 8) return 0.45 * (this.corruption === 8 ? 0.35 : 0.1);
    return 0.45;
  },

  /* ---------- música ---------- */
  playMusic(key) {
    if (key === this.musicKey && this.music) return;
    this.stopMusic();
    this.musicKey = key;
    const url = GAME_CONFIG.assets.audio.music[key];
    if (!url) return;
    const el = new Audio();
    el.loop = true;
    el.addEventListener("error", () => { if (this.music === el) this.music = null; }, { once: true });
    el.src = url;
    this.music = el;
    this.applyCorruption(this.corruption);
    this.tryPlayMusic();
  },

  tryPlayMusic() {
    if (!this.enabled || !this.unlocked || !this.music) return;
    const p = this.music.play();
    if (p && p.catch) p.catch(() => { /* navegador bloqueou; tenta de novo no próximo clique */ });
  },

  stopMusic() {
    if (this.music) { this.music.pause(); }
    this.music = null;
    this.musicKey = null;
  },

  /* a música fica mais lenta e baixa conforme a corrupção sobe */
  applyCorruption(level) {
    this.corruption = level;
    if (!this.music) return;
    this.music.playbackRate = Math.max(0.55, 1 - level * 0.05);
    this.music.volume = Math.max(0, Math.min(1, this.baseVolume()));
  },

  /* ---------- efeitos ---------- */
  sfx(key) {
    if (!this.enabled) return;
    if (this.status[key] === "ok" && this.sfxEls[key]) {
      const clone = this.sfxEls[key].cloneNode();
      clone.volume = 0.6;
      const p = clone.play();
      if (p && p.catch) p.catch(() => {});
      return;
    }
    this.synth(key);
  },

  tone(freq, start, dur, type = "sine", vol = 0.12) {
    if (!this.ctx) return;
    const t0 = this.ctx.currentTime + start;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain).connect(this.ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  },

  synth(key) {
    if (!this.ctx) return;
    switch (key) {
      case "click":      this.tone(740, 0, 0.07); break;
      case "correct":    this.tone(660, 0, 0.1); this.tone(880, 0.09, 0.12); this.tone(1175, 0.18, 0.2); break;
      case "wrong":      this.tone(280, 0, 0.14, "triangle", 0.14); this.tone(210, 0.12, 0.24, "triangle", 0.14); break;
      case "transition": this.tone(440, 0, 0.18, "sine", 0.08); this.tone(554, 0.08, 0.2, "sine", 0.08); this.tone(660, 0.16, 0.3, "sine", 0.08); break;
      case "horror":     this.tone(55, 0, 0.9, "sawtooth", 0.18); this.tone(58, 0, 0.9, "sawtooth", 0.14); break;
      default: break;
    }
  },

  /* ---------- botão de som ---------- */
  toggle() {
    this.enabled = !this.enabled;
    try { localStorage.setItem(GAME_CONFIG.soundKey, this.enabled ? "on" : "off"); } catch (e) { /* ignora */ }
    if (this.enabled) { this.tryPlayMusic(); this.sfx("click"); }
    else if (this.music) { this.music.pause(); }
    this.refreshButton();
  },

  refreshButton() {
    if (!this.btn) return;
    this.btn.textContent = this.enabled ? "🔊 SOM" : "🔇 SOM";
    this.btn.setAttribute("aria-pressed", String(this.enabled));
    this.btn.setAttribute("aria-label", this.enabled ? "Som ligado. Clique para desligar" : "Som desligado. Clique para ligar");
  }
};
