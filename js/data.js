/* =========================================================
   data.js — CONFIGURAÇÃO CENTRAL, TEXTOS E PERGUNTAS
   Quase tudo que você vai querer editar no jogo está aqui.
   ========================================================= */

/* Expressões disponíveis. Cada uma pode ter uma imagem própria:
   assets/characters/duda-<expressao>.png  (ex.: duda-happy.png)
   Se a imagem não existir, o jogo usa o desenho SVG embutido. */
const DUDA_EXPRESSIONS = ["idle", "happy", "surprised", "confused", "thinking", "sad", "scared", "smile", "letter", "silly"];
const EU_EXPRESSIONS = ["idle", "smile", "dark"];
const MASCOT_EXPRESSIONS = ["idle", "happy", "confused"];

const GAME_CONFIG = {
  /* ---- Nomes ---- */
  protagonistName: "DUDA",
  playerName: "EU",            // troque pelo seu nome se quiser

  /* ---- Save ---- */
  saveKey: "duda-game-save-v1",
  soundKey: "duda-game-sound-v1",

  /* ---- Geral ---- */
  maxHearts: 5,                // "corações" do copo de gin
  typingSpeedMs: 26,           // velocidade da digitação dos diálogos

  /* ---- Quiz (Etapa 2) ---- */
  quizQuestionCount: 5,
  quizMaxIntentScore: 4,       // o quiz sozinho nunca passa disso (o limite secreto é maior)

  /* ---- Gatos e Ratos (Etapa 3) ---- */
  catMouseDuration: 15000,
  catMouse: {
    // grade de "tocas" (sempre 4 x 3 = 12 posições; teclas Q W E R / A S D F / Z X C V)
    spawnStartMs: 900,  spawnEndMs: 260,     // intervalo entre aparições (começo -> fim)
    lifeStartMs: 1800,  lifeEndMs: 1000,      // quanto tempo cada bicho fica na tela
    maxStart: 3,        maxEnd: 7,           // máximo de bichos ao mesmo tempo
    catChanceStart: 0.30, catChanceEnd: 0.50,// chance de ser gato
    countdownSeconds: 3,
    // avaliação
    goodAccuracy: 0.55, goodMaxCatClicks: 3,     // "bom desempenho"
    extremeAccuracy: 0.20, extremeCatClicks: 6,  // "extremamente ruim"
    historyThreshold: 2,        // intentionalFailureScore que conta como "histórico de falhas"
    extremeIntent: 2,           // +pontos de falha deliberada se for extremamente ruim
    historyBonusIntent: 2,      // +pontos extras se ainda houver histórico
    historyCorruption: 3,       // +corrupção se extremamente ruim COM histórico
    heartsReward: 2             // corações devolvidos ao copo no bom desempenho
  },

  /* ---- Rota secreta (Etapa 5) ---- */
  secretEndingThreshold: 8,    // intentionalFailureScore necessário
  maxCorruption: 9,            // níveis 0..9 = fases 1..10
  corruptionIntensity: 1,      // 0 a 1.5 — multiplica o efeito visual

  /* ---- Caminhos dos assets ----
     Coloque a imagem com o nome certo na pasta e ela substitui o desenho. */
  assets: {
    duda: Object.fromEntries(DUDA_EXPRESSIONS.map(e => [e, `assets/characters/duda-${e}.png`])),
    eu: Object.fromEntries(EU_EXPRESSIONS.map(e => [e, `assets/characters/eu-${e}.png`])),
    mascot: Object.fromEntries(MASCOT_EXPRESSIONS.map(e => [e, `assets/lulu/lulu-${e}.png`])),
    cat: "assets/cats/gato.png",
    mouse: "assets/mice/rato.png",
    hug: "assets/characters/abraco.png",
    audio: {
      music: {
        menu: "assets/audio/menu.mp3",
        normal: "assets/audio/normal.mp3",
        minigame: "assets/audio/minigame.mp3",
        secret: "assets/audio/secret.mp3",
        // Música do final da rota normal (Etapa 4). Coloque o SEU arquivo aqui.
        fromTheStart: "assets/audio/from-the-start.mp3"
      },
      sfx: {
        click: "assets/audio/click.wav",
        correct: "assets/audio/correct.wav",
        wrong: "assets/audio/wrong.wav",
        transition: "assets/audio/transition.wav",
        horror: "assets/audio/horror.wav"
      }
    }
  }
};

/* =========================================================
   TEXTOS
   {duda} e {eu} são trocados pelos nomes de GAME_CONFIG.
   ========================================================= */
const TEXTS = {
  menu: {
    title: "Para Duda ♡",
    subtitle: "um joguinho feito só pra você",
    start: "COMEÇAR",
    continue: "CONTINUAR",
    reset: "REINICIAR",
    credits: "CRÉDITOS"
  },

  saved: "Progresso salvo ♡",
  saveFailed: "Não consegui salvar neste navegador :(",
  nothingToReset: "Ainda não tem nada pra reiniciar ♡",
  resetDone: "Progresso apagado.",

  confirmStart: {
    title: "Começar de novo?",
    text: "Já existe um progresso salvo. Se você começar agora, ele será apagado.",
    yes: "Começar de novo",
    no: "Voltar"
  },
  confirmReset: {
    title: "Apagar o progresso?",
    text: "Isso apaga o save e o jogo volta ao começo.",
    yes: "Apagar",
    no: "Cancelar"
  },

  /* Introdução. who: "narrator" | "duda" | "eu"   mood: expressão da DUDA */
  intro: [
    { who: "narrator", mood: "idle",      text: "Era uma vez uma {duda} que abriu um link achando que era só mais uma página qualquer." },
    { who: "duda",     mood: "confused",  text: "Hm? Que desenho fofo é esse?" },
    { who: "eu",       mood: "surprised", text: "Oi, {duda}. Fiz isso aqui pra você. Um jogo de verdade, só seu." },
    { who: "duda",     mood: "surprised", text: "Peraí... você fez um jogo inteiro pra mim?" },
    { who: "eu",       mood: "smile",     text: "Fiz sim kkkkk. São só três joguinhos rapidinhos. Tem Lulu, tem gatinho, tem rato... e um copo de gin que a gente finge que é só desenho." },
    { who: "duda",     mood: "happy",     text: "Tá bom, eu quero jogar!" },
    { who: "eu",       mood: "happy",     text: "Só tenta de verdade, tá? ♡ O jogo percebe quando a gente joga no automático." },
    { who: "duda",     mood: "thinking",  text: "Hmm... tá. Vamos ver no que dá." },
    { who: "eu",       mood: "happy",     text: "E se você chegar até o final, tem uma trilha sonora te esperando. Dica: é jazz, é fofa e é a Laufey ♪" },
    { who: "duda",     mood: "surprised", text: "PARA. Você colocou Laufey?! Agora eu preciso zerar esse jogo." }
  ],

  quiz: {
    title: "Quanto você conhece a Lulu?",
    progress: "Pergunta {n} de {total}",
    next: "PRÓXIMA",
    finish: "VER RESULTADO",
    keysHint: "dica: as teclas 1 a 4 também funcionam",
    reveal: "Era: {answer}",
    correct: [
      "Acertou! ♡",
      "Isso! A Lulu ficou orgulhosa ✨",
      "Sabia que você sabia kkkk",
      "Fã de verdade! Isso merece Laufey no repeat ♪",
      "Perfeita!"
    ],
    wrong: [
      "Ops! Quase...",
      "Kkkkk a Lulu transformou sua resposta num bichinho.",
      "Hmm, não foi dessa vez.",
      "Aiai... o copo perdeu um coração."
    ]
  },

  quizResult: {
    title: "Resultado",
    score: "{correct} de {total} certas",
    great: "Uau, você conhece a Lulu mesmo! A pixiezinha aprovou ♡",
    ok: "Nada mal! Dá pra melhorar, mas o carinho valeu ♡",
    low: "Kkkkk tudo bem, a Lulu ainda gosta de você.",
    suspicious: "Hmm... você tem certeza que estava tentando? ♡",
    next: "CONTINUAR ♡"
  },

  /* ---------- INTERLÚDIOS ----------
     who: "duda" | "eu"   ·   duda / eu: expressão de cada um nessa fala
     corruptTo: (opcional) sobe a corrupção para esse nível, de forma gradual */
  interlude1: {
    normal: [
      { who: "duda", duda: "happy",    eu: "smile", text: "Foi mais fácil do que eu pensei! Você só botou pergunta que eu sei, né?" },
      { who: "eu",   duda: "smile",    eu: "smile", text: "Kkkkk talvez. Tem Lulu até demais aqui, eu sei." },
      { who: "duda", duda: "happy",    eu: "smile", text: "Tem. E eu não reclamo." }
    ],
    suspicious: [
      { who: "eu",   duda: "idle",     eu: "idle",  text: "Hm." },
      { who: "duda", duda: "silly",    eu: "idle",  text: "O que foi?" },
      { who: "eu",   duda: "silly",    eu: "smile", text: "Você tá levando isso a sério? kkkkk" },
      { who: "duda", duda: "thinking", eu: "smile", text: "Tô! ...mais ou menos." },
      { who: "eu",   duda: "thinking", eu: "smile", text: "Tá bom. Mas eu percebi, viu? ♡" }
    ],
    tail: [
      { who: "eu",   duda: "idle",     eu: "idle",  text: "Agora o próximo é de reflexo. Vão aparecer gatinhos e ratinhos, e você clica só nos ratinhos." },
      { who: "duda", duda: "confused", eu: "idle",  text: "Só nos ratinhos? E os gatinhos?" },
      { who: "eu",   duda: "confused", eu: "smile", text: "Os gatinhos você deixa em paz. Eles são sensíveis ♡" },
      { who: "duda", duda: "thinking", eu: "smile", text: "Tá... eu não vou clicar neles. Acho." },
      { who: "eu",   duda: "smile",    eu: "happy", text: "Boa sorte! São só 15 segundos." }
    ]
  },

  interlude2: {
    normal: [
      { who: "duda", duda: "smile",    eu: "smile", text: "Ainda não acredito que você fez um jogo inteiro pra mim." },
      { who: "eu",   duda: "smile",    eu: "smile", text: "Fiz kkkk. Falta só um." },
      { who: "duda", duda: "thinking", eu: "idle",  text: "Só um? E esse é difícil?" },
      { who: "eu",   duda: "thinking", eu: "happy", text: "É o mais simples de todos. Prometo." },
      { who: "duda", duda: "happy",    eu: "happy", text: "Se tiver Laufey tocando no final, eu perdoo qualquer coisa." },
      { who: "eu",   duda: "happy",    eu: "smile", text: "Não prometo nada... mas também não vou te impedir ♡" }
    ],
    /* usado quando a corrupção já começou (falha deliberada nos dois jogos) */
    dark: [
      { who: "duda", duda: "confused", eu: "idle",  text: "Tá meio escuro aqui, né?" },
      { who: "eu",   duda: "confused", eu: "idle",  text: "É só a tela." },
      { who: "duda", duda: "thinking", eu: "idle",  text: "Hmm... parece que as cores sumiram um pouco.", corruptTo: 4 },
      { who: "eu",   duda: "thinking", eu: "idle",  text: "Você não tá nem tentando, né?" },
      { who: "duda", duda: "confused", eu: "idle",  text: "Tô jogando, ué..." },
      { who: "eu",   duda: "confused", eu: "dark",  text: "Tudo bem. Falta só um. Você não precisa acertar nada.", corruptTo: 5 },
      { who: "eu",   duda: "idle",     eu: "dark",  text: "É só abrir uma carta." }
    ]
  },

  /* ---------- GATOS E RATOS ---------- */
  cm: {
    title: "Gatos e Ratos",
    rulesTitle: "Como jogar",
    rules: [
      "Clique só nos RATINHOS. Cada um vale 1 ponto.",
      "NÃO clique nos gatinhos. Eles ficam bravos.",
      "Dá pra jogar no teclado também: as teclas Q W E R, A S D F e Z X C V são as 12 tocas."
    ],
    start: "COMEÇAR",
    go: "JÁ!",
    mice: "Ratinhos",
    cats: "Gatos clicados",
    secondsLabel: "segundos restantes",
    result: {
      title: "Resultado",
      stats: "Ratinhos: {hits} de {spawned} · Gatos clicados: {cats}",
      good: [
        "Que reflexo! Os ratinhos não têm chance ♡",
        "Uau! Caçadora de ratinhos nível máximo ✨"
      ],
      bad: [
        "Kkkkk os gatinhos agradecem a visita ♡",
        "Quase! Os ratinhos fugiram rápido demais.",
        "Tudo bem, aquele gato tava muito convincente."
      ],
      extremeNoHistory: "Hmm... você viu os ratinhos? ♡",
      extremeHistory: "Você tá fazendo isso de propósito?",
      next: "CONTINUAR ♡"
    }
  },

  /* Falas sutis da detecção de falha deliberada (usadas na Etapa 5) */
  suspicion: [
    "Você tem certeza que está tentando? ♡",
    "Você tá fazendo isso de propósito?"
  ],

  /* TEXTOS EXATOS — não altere sem querer (Etapas 4 e 5) */
  letter: "Foi simples! mas esse é o joguinho que fiz pra você espero que tenha gostado kkkkkkkk",
  secretFinal: "eu já esperava que fosse um não",

  credits: [
    "Um jogo feito com carinho por {eu}, só pra {duda}.",
    "Inspirado na sensação de jogos curtos e pessoais, como Print I Love U, mas com arte, textos e minigames próprios.",
    "League of Legends e a Lulu pertencem à Riot Games. Aqui aparecem só como carinho de fã.",
    "Música: \"From the Start\", de Laufey ♪",
    "Obrigado por jogar ♡"
  ],

  placeholder: {
    title: "Em construção ♡",
    text: "Esta parte do jogo ainda está sendo feita (Etapa {stage} de 6).",
    back: "VOLTAR AO MENU"
  }
};

/* =========================================================
   PERGUNTAS DO QUIZ DA LULU
   correctAnswer = índice (começando em 0) da alternativa certa.
   obviousWrong  = alternativas bobas; escolher essas várias vezes
                   conta como sinal de erro de propósito (Etapa 5).
   Nomes das habilidades no padrão do cliente em português (PT-BR);
   se algum estiver diferente no seu, é só corrigir aqui.
   ========================================================= */
const QUIZ_QUESTIONS = [
  {
    question: "Que tipo de criatura é a Lulu?",
    options: ["Yordle", "Humana", "Dragão", "Robô"],
    correctAnswer: 0,
    obviousWrong: [3],
    hint: "Pequena, esperta e cheia de magia."
  },
  {
    question: "Quem é a fadinha que acompanha a Lulu?",
    options: ["Pix", "Poro", "Tibbers", "Um pato de borracha"],
    correctAnswer: 0,
    obviousWrong: [3],
    hint: "O nome é curtinho e brilha."
  },
  {
    question: "Qual habilidade transforma um inimigo em um bichinho inofensivo?",
    options: ["Lança Cintilante (Q)", "Capricho (W)", "Ajude, Pix! (E)", "Crescimento Selvagem (R)"],
    correctAnswer: 1,
    obviousWrong: [],
    hint: "Fica na tecla W."
  },
  {
    question: "Qual é a ultimate da Lulu, que faz um aliado crescer e jogar inimigos pro alto?",
    options: ["Lança Cintilante", "Capricho", "Ajude, Pix!", "Crescimento Selvagem"],
    correctAnswer: 3,
    obviousWrong: [],
    hint: "Fica grandão e selvagem."
  },
  {
    question: "Qual é a cor predominante da Lulu?",
    options: ["Roxo / lilás", "Vermelho vivo", "Laranja neon", "Preto e branco, tipo vaca"],
    correctAnswer: 0,
    obviousWrong: [3],
    hint: "Combina com o tema do jogo ♡"
  }
];
