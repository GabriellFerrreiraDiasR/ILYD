/* =========================================================
   gameState.js — estados do jogo e o objeto de estado salvo
   ========================================================= */

const GAME_STATES = Object.freeze({
  MENU: "MENU",
  INTRO: "INTRO",
  QUIZ: "QUIZ",
  QUIZ_RESULT: "QUIZ_RESULT",
  INTERLUDE_1: "INTERLUDE_1",
  CATS_MICE: "CATS_MICE",
  INTERLUDE_2: "INTERLUDE_2",
  LETTER: "LETTER",
  NORMAL_ENDING: "NORMAL_ENDING",
  SECRET_TRANSITION: "SECRET_TRANSITION",
  SECRET_ENDING: "SECRET_ENDING",
  CREDITS: "CREDITS"
});

/* Telas que nunca viram "ponto de retorno" do CONTINUAR */
const NON_RESUMABLE = [GAME_STATES.MENU, GAME_STATES.CREDITS];

function createDefaultState() {
  return {
    currentScreen: GAME_STATES.MENU,
    currentMiniGame: 0,
    miniGamesCompleted: [],
    mistakeCount: 0,              // erros "normais"
    failureCount: 0,              // minigames com desempenho ruim
    intentionalFailureScore: 0,   // padrão de falha deliberada
    route: "normal",              // "normal" | "secret"
    corruptionLevel: 0,           // 0..maxCorruption
    normalEndingUnlocked: false,
    secretEndingUnlocked: false,
    letterRead: false,
    hugShown: false,
    gameFinished: false,
    hearts: GAME_CONFIG.maxHearts,
    quizIndex: 0,
    quizCorrect: 0,
    quizIntentScore: 0,           // parte do intentionalFailureScore vinda do quiz
    quizWrongStreak: 0,           // erros seguidos no quiz
    catMouse: null                // resultado do minigame 2: { hits, catClicks, missed, spawnedMice, accuracy, rating }
  };
}

let gameState = createDefaultState();

/* Aplica o nível de corrupção ao <body> (o CSS reage a data-corruption) */
function syncCorruptionVisuals() {
  const level = Math.max(0, Math.min(GAME_CONFIG.maxCorruption, gameState.corruptionLevel | 0));
  document.body.dataset.corruption = String(level);
  if (typeof AudioSys !== "undefined") AudioSys.applyCorruption(level);
}
