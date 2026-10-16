/* =========================================================
   hud.js — medidor de "corações": o copo grande de gin,
   com os mascotes ao lado
   ========================================================= */

const Hud = {
  el: null,

  init() { this.el = document.getElementById("hud"); },

  show() { if (this.el) { this.el.hidden = false; this.render(); } },
  hide() { if (this.el) this.el.hidden = true; },

  /* Copo: o nível da bebida e os coraçõezinhos dentro dele = corações restantes */
  glassSVG(hearts, max, corruption = 0) {
    const frac = Math.max(0, Math.min(1, hearts / max));
    const bottom = 186, topMax = 54;
    const liquidTop = bottom - (bottom - topMax) * (0.18 + 0.82 * frac);
    const slots = [[58, 150], [78, 134], [52, 116], [72, 98], [60, 80]];
    const inside = slots.slice(0, Math.max(0, hearts)).map(([x, y]) =>
      `<path d="${Characters.heartPath(x, y, 6)}" fill="#e8576f" stroke="#4a2c3d" stroke-width="2" stroke-linejoin="round"/>`).join("");
    const crack = corruption > 0
      ? `<path d="M70 38 L63 66 L73 86 L65 118 L72 140" fill="none" stroke="#4a2c3d" stroke-width="2.5" stroke-linecap="round" opacity="${Math.min(1, corruption * 0.25)}"/>`
      : "";
    const glassPath = "M24 36 L38 178 Q39 188 50 188 L70 188 Q81 188 82 178 L96 36 Z";

    return `<svg viewBox="0 0 120 200" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
      <defs>
        <clipPath id="glass-clip"><path d="${glassPath}"/></clipPath>
        <linearGradient id="gin-drink" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#ffc2d6"/><stop offset=".55" stop-color="#e3c9ff"/><stop offset="1" stop-color="#b9d9ff"/>
        </linearGradient>
      </defs>
      <!-- canudo -->
      <path d="M78 14 L62 156" stroke="#4a2c3d" stroke-width="9" stroke-linecap="round"/>
      <path d="M78 14 L62 156" stroke="#ff8fb1" stroke-width="5" stroke-linecap="round"/>
      <path d="M78 14 L62 156" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-dasharray="7 11"/>
      <!-- vidro -->
      <path d="${glassPath}" fill="rgba(255,255,255,.55)"/>
      <g clip-path="url(#glass-clip)">
        <rect x="10" y="${liquidTop.toFixed(1)}" width="100" height="${(200 - liquidTop).toFixed(1)}" fill="url(#gin-drink)"/>
        <ellipse cx="60" cy="${liquidTop.toFixed(1)}" rx="40" ry="4" fill="#fff" opacity=".5"/>
        <rect x="38" y="${(liquidTop + 4).toFixed(1)}" width="22" height="22" rx="5" transform="rotate(-14 49 ${(liquidTop + 15).toFixed(1)})" fill="#e6f5ff" opacity=".8" stroke="#4a2c3d" stroke-width="2"/>
        <rect x="64" y="${(liquidTop + 14).toFixed(1)}" width="18" height="18" rx="5" transform="rotate(16 73 ${(liquidTop + 23).toFixed(1)})" fill="#e6f5ff" opacity=".8" stroke="#4a2c3d" stroke-width="2"/>
        ${inside}
        <path d="M34 60 L42 150" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".6"/>
      </g>
      <path d="${glassPath}" fill="none" stroke="#4a2c3d" stroke-width="3.5" stroke-linejoin="round"/>
      ${crack}
      <!-- enfeite de coração na borda -->
      <path d="M92 40 Q104 38 108 30" fill="none" stroke="#4a2c3d" stroke-width="2.5" stroke-linecap="round"/>
      <path d="${Characters.heartPath(108, 26, 8)}" fill="#ff8fb1" stroke="#4a2c3d" stroke-width="2.5" stroke-linejoin="round"/>
    </svg>`;
  },

  /* Atualiza os corações (nunca chega a zero: o jogo não tem "game over") */
  setHearts(n, anim = "shake") {
    gameState.hearts = Math.max(1, Math.min(GAME_CONFIG.maxHearts, n));
    this.render();
    if (anim) this.animate(anim);
  },

  animate(cls) {
    const glass = this.el && this.el.querySelector(".hud-glass");
    if (!glass) return;
    glass.classList.remove("shake", "pop");
    void glass.offsetWidth;
    glass.classList.add(cls);
  },

  render() {
    if (!this.el) return;
    const max = GAME_CONFIG.maxHearts;
    const hearts = Math.max(0, Math.min(max, gameState.hearts));
    this.el.innerHTML = `
      <div class="hud-mascot bob" id="hud-m1" aria-hidden="true"></div>
      <div class="hud-glass" role="img" aria-label="Medidor de corações: ${hearts} de ${max}">${this.glassSVG(hearts, max, gameState.corruptionLevel)}</div>
      <div class="hud-mascot bob delay" id="hud-m2" aria-hidden="true"></div>`;
    Characters.mount(document.getElementById("hud-m1"), "mascot", "idle");
    Characters.mount(document.getElementById("hud-m2"), "mascot", "happy");
  }
};
