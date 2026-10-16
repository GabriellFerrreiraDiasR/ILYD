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
  Interludes.init();
  CatsMice.init();

  Navigation.go(GAME_STATES.MENU, { save: false, instant: true });
});
