/* =========================================================
   characters.js — personagens placeholder (SVG) + troca por imagens

   Como funciona: Characters.mount(elemento, "duda", "happy")
   1) desenha o SVG embutido na hora;
   2) se existir assets/characters/duda-happy.png (ou duda-idle.png),
      troca o desenho pela imagem automaticamente.
   ========================================================= */

const INK = "#4a2c3d";
const ln = (w = 3) => `stroke="${INK}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`;

const Characters = (() => {

  /* ---------- helpers de desenho ---------- */

  function heartPath(cx, cy, s) {
    return `M${cx} ${cy + s * 0.9} C${cx - s * 1.6} ${cy - s * 0.1} ${cx - s * 0.8} ${cy - s * 1.3} ${cx} ${cy - s * 0.4} ` +
           `C${cx + s * 0.8} ${cy - s * 1.3} ${cx + s * 1.6} ${cy - s * 0.1} ${cx} ${cy + s * 0.9}Z`;
  }

  function starPath(cx, cy, r) {
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const ang = -Math.PI / 2 + (i * Math.PI) / 5;
      const rad = i % 2 === 0 ? r : r * 0.45;
      pts.push(`${(cx + Math.cos(ang) * rad).toFixed(1)} ${(cy + Math.sin(ang) * rad).toFixed(1)}`);
    }
    return `M${pts.join(" L")}Z`;
  }

  /* Cachos: contorno grosso + preenchimento + espirais claras */
  function blob(circles, fill, light) {
    const shapes = circles.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join("");
    const swirls = circles.map(([x, y, r]) =>
      `<path d="M${x - r * 0.5} ${y + r * 0.2} Q${x - r * 0.1} ${y - r * 0.65} ${x + r * 0.45} ${y - r * 0.1}"/>`).join("");
    return `<g fill="${INK}" stroke="${INK}" stroke-width="7">${shapes}</g>
            <g fill="${fill}">${shapes}</g>
            <g fill="none" stroke="${light}" stroke-width="2.5" stroke-linecap="round">${swirls}</g>`;
  }

  /* =======================================================
     DUDA — cabelo 3C/3A, olhos verdes, pele parda, gargantilha
     ======================================================= */
  const D = { skin: "#c98f68", shade: "#b57853", hair: "#3b211a", hairLight: "#6a4435", top: "#fff1df" };

  function dudaEye(cx, cy, o = {}) {
    const { dx = 0, dy = 0, rx = 9, ry = 11, iris = 6.5 } = o;
    return `
      <ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#fff" ${ln(2.5)}/>
      <circle cx="${cx + dx}" cy="${cy + dy}" r="${iris}" fill="#62b983"/>
      <circle cx="${cx + dx}" cy="${cy + dy}" r="${iris * 0.5}" fill="#2a1a24"/>
      <circle cx="${cx + dx - 2}" cy="${cy + dy - 2.5}" r="2" fill="#fff"/>
      <path d="M${cx - rx - 1} ${cy - 1} Q${cx} ${cy - ry - 5} ${cx + rx + 1} ${cy - 1}" fill="none" ${ln(3.5)}/>`;
  }
  const dudaEyeHappy = (cx, cy) =>
    `<path d="M${cx - 10} ${cy + 3} Q${cx} ${cy - 11} ${cx + 10} ${cy + 3}" fill="none" ${ln(3.5)}/>`;
  const brow = d => `<path d="${d}" fill="none" stroke="#2a1812" stroke-width="4.5" stroke-linecap="round"/>`;

  function dudaFace(expr) {
    const LX = 100, RX = 140, Y = 120;
    const P = {
      idle: {
        eyes: dudaEye(LX, Y) + dudaEye(RX, Y),
        brows: brow("M88 101 Q100 95 112 100") + brow("M128 100 Q140 95 152 101"),
        mouth: `<path d="M109 146 Q120 154 131 146" fill="none" ${ln(3)}/>`,
        extra: ""
      },
      happy: {
        eyes: dudaEyeHappy(LX, Y) + dudaEyeHappy(RX, Y),
        brows: brow("M88 97 Q100 90 112 96") + brow("M128 96 Q140 90 152 97"),
        mouth: `<path d="M103 142 Q120 170 137 142 Z" fill="#b9475a" ${ln(3)}/><path d="M111 157 Q120 150 129 157 Q120 164 111 157Z" fill="#ff8da1"/>`,
        extra: `<path d="${heartPath(184, 70, 7)}" fill="#ff8fb1" ${ln(2.5)}/><path d="${heartPath(58, 82, 5)}" fill="#ffc2d6" ${ln(2.5)}/>`
      },
      surprised: {
        eyes: dudaEye(LX, Y, { rx: 10, ry: 13, iris: 5 }) + dudaEye(RX, Y, { rx: 10, ry: 13, iris: 5 }),
        brows: brow("M88 92 Q100 83 112 90") + brow("M128 90 Q140 83 152 92"),
        mouth: `<ellipse cx="120" cy="151" rx="7" ry="10" fill="#b9475a" ${ln(3)}/>`,
        extra: `<path d="M184 78 l11 -7 M187 94 l13 0 M56 78 l-11 -7" fill="none" ${ln(3)}/>`
      },
      confused: {
        eyes: dudaEye(LX, Y, { dx: 3 }) + dudaEye(RX, Y, { dx: 3, ry: 9 }),
        brows: brow("M88 95 Q100 87 112 94") + brow("M128 101 L152 96"),
        mouth: `<path d="M106 151 Q113 143 120 151 T134 149" fill="none" ${ln(3)}/>`,
        extra: `<text x="176" y="68" font-size="38" font-family="'Patrick Hand',cursive" fill="#b79cf5" stroke="${INK}" stroke-width="1.2">?</text>`
      },
      thinking: {
        eyes: dudaEye(LX, Y, { dx: 4, dy: -4 }) + dudaEye(RX, Y, { dx: 4, dy: -4 }),
        brows: brow("M88 99 Q100 93 112 98") + brow("M128 94 Q140 88 152 94"),
        mouth: `<path d="M114 151 Q124 146 133 150" fill="none" ${ln(3)}/>`,
        extra: `<circle cx="176" cy="66" r="4" fill="#fff" ${ln(2)}/><circle cx="188" cy="48" r="6" fill="#fff" ${ln(2)}/><circle cx="204" cy="24" r="10" fill="#fff" ${ln(2)}/>`
      },
      sad: {
        eyes: dudaEye(LX, Y, { dy: 3, ry: 10 }) + dudaEye(RX, Y, { dy: 3, ry: 10 }),
        brows: brow("M88 103 Q100 101 112 94") + brow("M128 94 Q140 101 152 103"),
        mouth: `<path d="M108 155 Q120 142 132 155" fill="none" ${ln(3)}/>`,
        extra: `<path d="M87 136 Q82 146 87 151 Q93 146 87 136Z" fill="#a9d6f5" ${ln(2)}/>`
      },
      scared: {
        eyes: dudaEye(LX, Y, { rx: 10, ry: 13, iris: 4.5 }) + dudaEye(RX, Y, { rx: 10, ry: 13, iris: 4.5 }),
        brows: brow("M88 99 Q100 95 112 87") + brow("M128 87 Q140 95 152 99"),
        mouth: `<path d="M106 152 Q113 144 120 152 Q127 160 134 152 Q127 166 113 166 Z" fill="#b9475a" ${ln(3)}/>`,
        extra: `<path d="M172 96 Q166 108 172 114 Q179 108 172 96Z" fill="#a9d6f5" ${ln(2)}/>`
      },
      smile: {
        eyes: dudaEye(LX, Y, { ry: 10 }) + dudaEye(RX, Y, { ry: 10 }),
        brows: brow("M88 99 Q100 92 112 98") + brow("M128 98 Q140 92 152 99"),
        mouth: `<path d="M104 143 Q120 164 136 143 Q120 150 104 143Z" fill="#fff" ${ln(3)}/>`,
        extra: `<path d="${heartPath(184, 74, 6)}" fill="#ffc2d6" ${ln(2.5)}/>`
      }
    };
    // careta engraçada: piscadinha + língua de fora
    P.silly = {
      eyes: dudaEyeHappy(LX, Y) + dudaEye(RX, Y, { dx: -3, dy: -2, iris: 7 }),
      brows: brow("M88 94 Q100 88 112 95") + brow("M128 101 Q140 96 152 100"),
      mouth: `<path d="M104 146 Q120 154 136 144" fill="#b9475a" ${ln(3)}/><path d="M117 150 Q124 172 132 150Z" fill="#ff8da1" ${ln(2.5)}/>`,
      extra: `<path d="M180 70 l9 -5 M182 84 l12 1" fill="none" ${ln(3)}/>`
    };
    P.letter = P.smile;
    return P[expr] || P.idle;
  }

  function dudaSVG(expr = "idle") {
    const f = dudaFace(expr);

    const backCurls = [[74, 92, 27], [96, 64, 29], [126, 56, 30], [154, 66, 28], [174, 94, 27],
                       [182, 128, 25], [178, 164, 24], [66, 128, 26], [60, 164, 24], [90, 206, 18], [150, 210, 18]];
    const lowCurls = [[62, 196, 22], [178, 200, 21]];
    const fringe = [[92, 80, 15], [118, 72, 16], [146, 78, 15], [166, 92, 13], [76, 98, 13]];

    const envelope = expr === "letter" ? `
      <rect x="78" y="252" width="84" height="56" rx="6" fill="#fffdf9" ${ln(3)}/>
      <path d="M78 254 L120 284 L162 254" fill="none" ${ln(3)}/>
      <path d="${heartPath(120, 284, 8)}" fill="#e8576f" ${ln(2.5)}/>
      <circle cx="74" cy="288" r="11" fill="${D.skin}" ${ln(3)}/>
      <circle cx="166" cy="288" r="11" fill="${D.skin}" ${ln(3)}/>` : "";

    return `<svg viewBox="0 0 240 340" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
      ${blob(backCurls, D.hair, D.hairLight)}
      <!-- pescoço e ombros -->
      <path d="M104 150 L104 208 Q120 218 136 208 L136 150 Z" fill="${D.shade}" ${ln(3)}/>
      <path d="M52 340 L58 252 Q70 222 104 210 Q120 220 136 210 Q170 222 182 252 L188 340 Z" fill="${D.skin}" ${ln(3)}/>
      <!-- blusa clean girl, ombro de fora -->
      <path d="M52 340 L56 264 Q120 242 184 264 L188 340 Z" fill="${D.top}" ${ln(3)}/>
      <path d="M40 340 Q34 282 52 262 Q66 264 74 284 Q70 312 74 340 Z" fill="${D.top}" ${ln(3)}/>
      <path d="M200 340 Q206 282 188 262 Q174 264 166 284 Q170 312 166 340 Z" fill="${D.top}" ${ln(3)}/>
      <path d="M74 276 Q120 262 166 276" fill="none" stroke="#e8cfae" stroke-width="2.5" stroke-linecap="round"/>
      <path d="M70 296 Q120 282 170 296" fill="none" stroke="#e8cfae" stroke-width="2.5" stroke-linecap="round"/>
      ${blob(lowCurls, D.hair, D.hairLight)}
      <!-- rosto -->
      <ellipse cx="120" cy="116" rx="44" ry="50" fill="${D.skin}" ${ln(3)}/>
      <path d="M117 133 Q120 138 124 133" fill="none" stroke="#9c6446" stroke-width="2.5" stroke-linecap="round"/>
      <ellipse cx="87" cy="142" rx="9" ry="5" fill="#ff9fb5" opacity=".55"/>
      <ellipse cx="153" cy="142" rx="9" ry="5" fill="#ff9fb5" opacity=".55"/>
      ${f.eyes}${f.brows}${f.mouth}
      ${blob(fringe, D.hair, D.hairLight)}
      <!-- gargantilha com coraçãozinho -->
      <path d="M103 172 Q120 183 137 172 L137 181 Q120 192 103 181 Z" fill="#2a1a24" ${ln(2.5)}/>
      <path d="${heartPath(120, 196, 5)}" fill="#ff8fb1" ${ln(2)}/>
      ${f.extra}
      ${envelope}
    </svg>`;
  }

  /* =======================================================
     EU — cabelo 3B wolf cut/mullet, olheiras, brinco de cruz,
          camisa de banda
     ======================================================= */
  const M = { skin: "#b9825d", shade: "#a26f4d", hair: "#2b1d1f", hairLight: "#5a4044", tee: "#26222b" };

  function euEye(cx, cy, dark) {
    return `
      <ellipse cx="${cx}" cy="${cy}" rx="8.5" ry="6.5" fill="#fff" ${ln(2.5)}/>
      <circle cx="${cx}" cy="${cy}" r="4.6" fill="#4a2e22"/>
      <circle cx="${cx}" cy="${cy}" r="2.4" fill="#120a0c"/>
      ${dark ? "" : `<circle cx="${cx - 1.6}" cy="${cy - 1.8}" r="1.5" fill="#fff"/>`}
      <path d="M${cx - 10} ${cy - 1} Q${cx} ${cy - 11} ${cx + 10} ${cy - 1}" fill="none" ${ln(3)}/>
      <path d="M${cx - 9} ${cy + 9} Q${cx} ${cy + 16} ${cx + 9} ${cy + 9}" fill="rgba(98,70,112,.38)" stroke="#6d4c78" stroke-width="2.5" stroke-linecap="round"/>`;
  }

  function euSVG(expr = "idle") {
    const dark = expr === "dark";
    const mouth = {
      idle: `<path d="M110 156 Q122 160 133 153" fill="none" ${ln(3)}/>`,
      smile: `<path d="M107 152 Q121 168 135 150 Q121 158 107 152Z" fill="#fff" ${ln(3)}/>`,
      dark: `<path d="M110 158 L134 158" fill="none" ${ln(3)}/>`
    }[expr] || "";

    const topCurls = [[88, 62, 22], [112, 50, 24], [138, 52, 24], [160, 66, 22], [72, 86, 20], [176, 90, 20]];
    const sideFluff = [[70, 116, 19], [64, 140, 15], [170, 116, 19], [176, 140, 15]];
    const mulletBack = [[92, 196, 17], [120, 204, 18], [148, 196, 17], [82, 172, 15], [158, 172, 15]];
    const fringe = [[96, 78, 15], [118, 72, 15], [141, 77, 15], [160, 92, 12], [80, 94, 12]];

    return `<svg viewBox="0 0 240 340" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
      ${blob(mulletBack.concat(sideFluff, topCurls), M.hair, M.hairLight)}
      <!-- pescoço -->
      <path d="M102 156 L102 210 Q120 220 138 210 L138 156 Z" fill="${M.shade}" ${ln(3)}/>
      <!-- camisa de banda -->
      <path d="M26 340 L38 252 Q70 218 102 212 Q120 224 138 212 Q170 218 202 252 L214 340 Z" fill="${M.tee}" ${ln(3)}/>
      <path d="M102 212 Q120 230 138 212" fill="none" stroke="#4d4658" stroke-width="5" stroke-linecap="round"/>
      <circle cx="120" cy="284" r="24" fill="none" stroke="#f1ecf6" stroke-width="3"/>
      <path d="${starPath(120, 284, 17)}" fill="#e8576f" stroke="#f1ecf6" stroke-width="2" stroke-linejoin="round"/>
      <text x="120" y="324" text-anchor="middle" font-size="19" font-weight="700" letter-spacing="3" fill="#f1ecf6" font-family="Impact,'Arial Black',sans-serif">RIFF</text>
      <!-- orelhas -->
      <ellipse cx="77" cy="128" rx="7" ry="10" fill="${M.skin}" ${ln(3)}/>
      <ellipse cx="163" cy="128" rx="7" ry="10" fill="${M.skin}" ${ln(3)}/>
      <!-- rosto -->
      <ellipse cx="120" cy="122" rx="43" ry="54" fill="${M.skin}" ${ln(3)}/>
      <path d="M117 142 Q121 147 125 142" fill="none" stroke="#8a5a3e" stroke-width="2.5" stroke-linecap="round"/>
      ${euEye(102, 126, dark)}${euEye(138, 126, dark)}
      <path d="M87 111 L114 108" fill="none" stroke="#1d1214" stroke-width="5.5" stroke-linecap="round"/>
      <path d="M126 108 L153 111" fill="none" stroke="#1d1214" stroke-width="5.5" stroke-linecap="round"/>
      ${mouth}
      ${blob(fringe, M.hair, M.hairLight)}
      <!-- brinco de cruz -->
      <g><path d="M75 140 v17 M68 147 h14" fill="none" stroke="${INK}" stroke-width="6.5" stroke-linecap="round"/>
         <path d="M75 140 v17 M68 147 h14" fill="none" stroke="#d6dae6" stroke-width="3" stroke-linecap="round"/></g>
      ${dark ? `<ellipse cx="120" cy="124" rx="43" ry="54" fill="#6b0a18" opacity=".16"/><path d="M96 150 Q120 160 144 150" fill="none" stroke="#8c0f1f" stroke-width="2.5" stroke-linecap="round" opacity=".55"/>` : ""}
    </svg>`;
  }

  /* =======================================================
     MASCOTE — bichinho mágico ORIGINAL usado como espaço
     reservado da Lulu. Coloque a sua arte em assets/lulu/.
     ======================================================= */
  function mascotSVG(expr = "idle") {
    const happy = expr === "happy";
    const confused = expr === "confused";
    const eyes = happy
      ? `<path d="M38 66 Q46 54 54 66" fill="none" ${ln(3.5)}/><path d="M66 66 Q74 54 82 66" fill="none" ${ln(3.5)}/>`
      : `<ellipse cx="46" cy="66" rx="7" ry="${confused ? 6 : 9}" fill="#2a1a24"/><ellipse cx="74" cy="66" rx="7" ry="9" fill="#2a1a24"/>
         <circle cx="44" cy="62" r="2.6" fill="#fff"/><circle cx="72" cy="62" r="2.6" fill="#fff"/>`;
    const mouth = happy
      ? `<path d="M50 78 Q60 94 70 78 Z" fill="#b9475a" ${ln(2.5)}/>`
      : confused
        ? `<path d="M52 84 Q57 78 62 84 T70 82" fill="none" ${ln(2.5)}/>`
        : `<path d="M53 80 Q60 86 67 80" fill="none" ${ln(2.8)}/>`;
    const arms = happy
      ? `<path d="M22 70 Q10 52 16 38" fill="none" ${ln(3.5)}/><path d="M98 70 Q110 52 104 38" fill="none" ${ln(3.5)}/>`
      : `<path d="M20 80 Q12 88 18 96" fill="none" ${ln(3.5)}/><path d="M100 80 Q108 88 102 96" fill="none" ${ln(3.5)}/>`;
    return `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
      <path d="M44 30 Q38 14 30 9" fill="none" ${ln(3)}/><path d="M76 30 Q82 14 90 9" fill="none" ${ln(3)}/>
      <path d="${starPath(30, 9, 8)}" fill="#fff0b3" ${ln(2.5)}/><path d="${starPath(90, 9, 8)}" fill="#fff0b3" ${ln(2.5)}/>
      ${arms}
      <path d="M60 24 C92 24 104 52 102 78 C100 100 82 112 60 112 C38 112 20 100 18 78 C16 52 28 24 60 24Z" fill="#d9c8ff" ${ln(3.5)}/>
      <ellipse cx="60" cy="94" rx="24" ry="14" fill="#efe6ff"/>
      <ellipse cx="42" cy="113" rx="11" ry="6" fill="#b79cf5" ${ln(3)}/><ellipse cx="78" cy="113" rx="11" ry="6" fill="#b79cf5" ${ln(3)}/>
      ${eyes}
      <ellipse cx="34" cy="78" rx="6" ry="4" fill="#ff9fb5" opacity=".6"/><ellipse cx="86" cy="78" rx="6" ry="4" fill="#ff9fb5" opacity=".6"/>
      ${mouth}
      <path d="${heartPath(60, 40, 5)}" fill="#ff8fb1" ${ln(2)}/>
    </svg>`;
  }

  /* =======================================================
     GATO e RATO — bem diferentes entre si (cor, orelhas, cauda)
     ======================================================= */
  function catSVG() {
    return `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
      <path d="M22 62 L26 16 L54 38Z" fill="#ffb877" ${ln(3.5)}/><path d="M98 62 L94 16 L66 38Z" fill="#ffb877" ${ln(3.5)}/>
      <path d="M29 48 L31 28 L44 39Z" fill="#ffc2d6"/><path d="M91 48 L89 28 L76 39Z" fill="#ffc2d6"/>
      <ellipse cx="60" cy="68" rx="42" ry="35" fill="#ffb877" ${ln(3.5)}/>
      <path d="M52 38 v10 M60 36 v12 M68 38 v10" fill="none" stroke="#d9823a" stroke-width="3.5" stroke-linecap="round"/>
      <ellipse cx="43" cy="66" rx="9" ry="10" fill="#fff6b0" ${ln(2.8)}/><ellipse cx="77" cy="66" rx="9" ry="10" fill="#fff6b0" ${ln(2.8)}/>
      <ellipse cx="43" cy="66" rx="2.6" ry="8" fill="#2a1a24"/><ellipse cx="77" cy="66" rx="2.6" ry="8" fill="#2a1a24"/>
      <path d="M55 80 L65 80 L60 87Z" fill="#ff8fb1" ${ln(2)}/>
      <path d="M60 87 Q54 96 47 90 M60 87 Q66 96 73 90" fill="none" ${ln(2.8)}/>
      <path d="M14 78 L36 82 M14 90 L36 88 M106 78 L84 82 M106 90 L84 88" fill="none" ${ln(2.2)}/>
      <path d="M38 102 Q60 112 82 102" fill="none" stroke="#e8576f" stroke-width="6" stroke-linecap="round"/>
      <circle cx="60" cy="110" r="6" fill="#ffe27a" ${ln(2.5)}/>
    </svg>`;
  }

  function mouseSVG() {
    return `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
      <path d="M94 104 Q124 100 112 70 Q108 60 114 52" fill="none" stroke="#ff9fb5" stroke-width="5" stroke-linecap="round"/>
      <circle cx="26" cy="36" r="20" fill="#cfc8dc" ${ln(3.5)}/><circle cx="94" cy="36" r="20" fill="#cfc8dc" ${ln(3.5)}/>
      <circle cx="26" cy="36" r="11" fill="#ffc2d6"/><circle cx="94" cy="36" r="11" fill="#ffc2d6"/>
      <path d="M60 36 C88 36 98 62 94 84 C90 102 74 108 60 108 C46 108 30 102 26 84 C22 62 32 36 60 36Z" fill="#cfc8dc" ${ln(3.5)}/>
      <path d="M44 84 Q60 112 76 84 Q60 74 44 84Z" fill="#e9e4f1" ${ln(2.5)}/>
      <circle cx="60" cy="86" r="5.5" fill="#ff8fb1" ${ln(2)}/>
      <circle cx="45" cy="68" r="5" fill="#2a1a24"/><circle cx="75" cy="68" r="5" fill="#2a1a24"/>
      <circle cx="43.5" cy="66.5" r="1.7" fill="#fff"/><circle cx="73.5" cy="66.5" r="1.7" fill="#fff"/>
      <rect x="56" y="94" width="4" height="7" rx="1" fill="#fff" ${ln(1.8)}/><rect x="61" y="94" width="4" height="7" rx="1" fill="#fff" ${ln(1.8)}/>
      <path d="M44 86 L24 82 M44 90 L24 94 M76 86 L96 82 M76 90 L96 94" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>
    </svg>`;
  }

  /* =======================================================
     DISCO DE VINIL — pequeno enfeite ♪ (referência à Laufey)
     ======================================================= */
  function vinylSVG() {
    const grooves = [44, 38, 32, 26].map(r => `<circle cx="60" cy="60" r="${r}" fill="none" stroke="#5b4255" stroke-width="1.5"/>`).join("");
    return `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
      <circle cx="60" cy="60" r="54" fill="#2d2230" ${ln(3.5)}/>
      ${grooves}
      <path d="M24 38 Q34 20 54 14" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".35"/>
      <circle cx="60" cy="60" r="19" fill="#ffc2d6" ${ln(3)}/>
      <circle cx="60" cy="60" r="3.5" fill="#fffdf9" ${ln(2)}/>
      <text x="60" y="53" text-anchor="middle" font-size="15" fill="#4a2c3d" font-family="'Patrick Hand',cursive">♪</text>
    </svg>`;
  }

  /* ---------- montagem com troca por imagem ---------- */

  const NAMES = { duda: () => GAME_CONFIG.protagonistName, eu: () => GAME_CONFIG.playerName };

  function urlsFor(kind, expr) {
    const a = GAME_CONFIG.assets;
    switch (kind) {
      case "duda": return [a.duda[expr], a.duda.idle];
      case "eu": return [a.eu[expr], a.eu.idle];
      case "mascot": return [a.mascot[expr], a.mascot.idle];
      case "cat": return [a.cat];
      case "mouse": return [a.mouse];
      default: return [];
    }
  }

  const drawers = { duda: dudaSVG, eu: euSVG, mascot: mascotSVG, cat: catSVG, mouse: mouseSVG, vinyl: vinylSVG };

  function mount(container, kind, expr = "idle") {
    if (!container || !drawers[kind]) return;
    container.dataset.kind = kind;
    container.dataset.expr = expr;
    container.innerHTML = drawers[kind](expr);

    const label = NAMES[kind] ? NAMES[kind]() : "";
    if (label && container.getAttribute("aria-hidden") !== "true") {
      container.setAttribute("role", "img");
      container.setAttribute("aria-label", label);
    }

    Assets.firstAvailable(urlsFor(kind, expr)).then(url => {
      if (url && container.dataset.kind === kind && container.dataset.expr === expr) {
        container.innerHTML = `<img src="${url}" alt="" draggable="false">`;
      }
    });
  }

  return { mount, heartPath, starPath, drawers };
})();
