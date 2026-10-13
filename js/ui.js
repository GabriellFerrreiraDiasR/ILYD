/* =========================================================
   ui.js — utilitários: toast, confirmação, partículas, assets
   ========================================================= */

const UI = {
  _toastTimer: null,

  reducedMotion() {
    return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  },

  wait(ms) { return new Promise(res => setTimeout(res, ms)); },
  rand(min, max) { return Math.random() * (max - min) + min; },
  pick(list) { return list[Math.floor(Math.random() * list.length)]; },

  /* Troca {duda} e {eu} pelos nomes configurados */
  fill(text) {
    return String(text)
      .replace(/\{duda\}/g, GAME_CONFIG.protagonistName)
      .replace(/\{eu\}/g, GAME_CONFIG.playerName);
  },

  toast(message, ms = 1800) {
    const el = document.getElementById("toast");
    if (!el) return;
    el.textContent = message;
    el.classList.add("show");
    clearTimeout(this._toastTimer);
    this._toastTimer = setTimeout(() => el.classList.remove("show"), ms);
  },

  /* Janela de confirmação do próprio jogo. Retorna Promise<boolean>. */
  confirm({ title, text, yes, no }) {
    return new Promise(resolve => {
      const modal = document.getElementById("modal");
      const yesBtn = document.getElementById("modal-yes");
      const noBtn = document.getElementById("modal-no");
      const previous = document.activeElement;

      document.getElementById("modal-title").textContent = title;
      document.getElementById("modal-text").textContent = text;
      yesBtn.textContent = yes;
      noBtn.textContent = no;
      modal.hidden = false;
      noBtn.focus();

      const close = result => {
        modal.hidden = true;
        yesBtn.removeEventListener("click", onYes);
        noBtn.removeEventListener("click", onNo);
        modal.removeEventListener("keydown", onKey);
        if (previous && previous.focus && !previous.hidden) previous.focus();
        resolve(result);
      };
      const onYes = () => close(true);
      const onNo = () => close(false);
      const onKey = e => {
        if (e.key === "Escape") { e.preventDefault(); close(false); }
        if (e.key === "Tab") {           // mantém o foco dentro da janela
          const order = [noBtn, yesBtn];
          const i = order.indexOf(document.activeElement);
          e.preventDefault();
          order[(i + (e.shiftKey ? -1 : 1) + order.length) % order.length].focus();
        }
      };
      yesBtn.addEventListener("click", onYes);
      noBtn.addEventListener("click", onNo);
      modal.addEventListener("keydown", onKey);
    });
  }
};

/* ---------------------------------------------------------
   Partículas flutuantes (corações, estrelas...)
   --------------------------------------------------------- */
const Particles = {
  layer: null,
  timer: null,
  glyphs: ["♥", "♡", "✦", "✧", "✨"],
  max: 16,

  init(layer) { this.layer = layer; },

  setGlyphs(list) { this.glyphs = list; },

  start({ max = 16, interval = 700 } = {}) {
    this.stop();
    if (!this.layer) return;
    this.max = max;
    const seed = UI.reducedMotion() ? 3 : 6;
    for (let i = 0; i < seed; i++) this.spawn(true);
    if (!UI.reducedMotion()) this.timer = setInterval(() => this.spawn(), interval);
  },

  stop() {
    clearInterval(this.timer);
    this.timer = null;
    if (this.layer) this.layer.innerHTML = "";
  },

  spawn(scatter = false) {
    if (!this.layer || this.layer.childElementCount >= this.max) return;
    const glyph = UI.pick(this.glyphs);
    const p = document.createElement("span");
    const kind = glyph === "♥" || glyph === "♡" ? "p-heart" : glyph === "✨" ? "p-spark" : glyph === "♪" ? "p-note" : "p-star";
    p.className = `particle ${kind}`;
    p.textContent = glyph;
    p.style.left = `${UI.rand(2, 96)}%`;
    p.style.setProperty("--size", `${UI.rand(0.9, 2.1).toFixed(2)}rem`);
    p.style.setProperty("--dx", `${UI.rand(-60, 60).toFixed(0)}px`);
    p.style.setProperty("--rot", `${UI.rand(-35, 35).toFixed(0)}deg`);
    p.style.setProperty("--dur", `${UI.rand(8, 14).toFixed(1)}s`);
    if (scatter) p.style.animationDelay = `-${UI.rand(0, 8).toFixed(1)}s`;
    p.addEventListener("animationend", () => p.remove());
    this.layer.appendChild(p);
  }
};

/* Explosãozinha de corações/estrelas a partir de um elemento */
Particles.burst = function (anchor, glyphs = ["♥", "♡", "✦", "✨"], count = 10) {
  const layer = document.getElementById("burst");
  if (!layer || !anchor || UI.reducedMotion()) return;
  const stage = layer.getBoundingClientRect();
  const box = anchor.getBoundingClientRect();
  const cx = box.left + box.width / 2 - stage.left;
  const cy = box.top + box.height / 3 - stage.top;
  for (let i = 0; i < count; i++) {
    const p = document.createElement("span");
    const g = UI.pick(glyphs);
    p.className = `burst-p ${g === "♥" || g === "♡" ? "p-heart" : g === "♪" ? "p-note" : "p-star"}`;
    p.textContent = g;
    p.style.left = `${cx}px`;
    p.style.top = `${cy}px`;
    const ang = (Math.PI * 2 * i) / count + UI.rand(-0.3, 0.3);
    const dist = UI.rand(60, 150);
    p.style.setProperty("--bx", `${(Math.cos(ang) * dist).toFixed(0)}px`);
    p.style.setProperty("--by", `${(Math.sin(ang) * dist - 40).toFixed(0)}px`);
    p.style.fontSize = `${UI.rand(1.1, 2).toFixed(2)}rem`;
    p.addEventListener("animationend", () => p.remove());
    layer.appendChild(p);
  }
};

/* ---------------------------------------------------------
   Assets: descobre se uma imagem existe (com cache)
   --------------------------------------------------------- */
const Assets = {
  _cache: new Map(),

  exists(url) {
    if (!url) return Promise.resolve(false);
    if (!this._cache.has(url)) {
      this._cache.set(url, new Promise(resolve => {
        const img = new Image();
        img.onload = () => resolve(true);
        img.onerror = () => resolve(false);
        img.src = url;
      }));
    }
    return this._cache.get(url);
  },

  async firstAvailable(urls) {
    for (const url of urls) {
      if (await this.exists(url)) return url;
    }
    return null;
  }
};
