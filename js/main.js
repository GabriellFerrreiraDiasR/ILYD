/* =========================================================
   main.js — ponto de partida do jogo
   ========================================================= */

document.addEventListener("DOMContentLoaded", () => {
  Particles.init(document.getElementById("particles"));
  Hud.init();
  AudioSys.init();
  Dialogue.init();
  Navigation.init();
  Screens.init();
  Quiz.init();

  Navigation.go(GAME_STATES.MENU, { save: false, instant: true });
});
