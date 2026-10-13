# Para Duda ♡

Um joguinho 2D que roda direto no navegador (HTML + CSS + JavaScript, sem instalar nada).

> Este README é a versão da **Etapa 2**. A documentação completa (dificuldade, final secreto, cores etc.) entra na Etapa 6.

## Como rodar

**Jeito mais fácil:** dê dois cliques em `index.html`.

**Servidor local (recomendado):**

```bash
cd duda-game
python3 -m http.server 8000
# abra http://localhost:8000
```

Sem internet o jogo funciona, só que com fontes de reserva no lugar das fontes do Google.

## O que já existe (Etapas 1 e 2)

- Menu (COMEÇAR, CONTINUAR, REINICIAR, CRÉDITOS)
- Introdução com diálogo
- Salvamento automático (`localStorage`) com o aviso "Progresso salvo ♡"
- Copo de gin como medidor de corações
- Personagens provisórios em SVG (DUDA, EU, mascote, gato e rato)
- Sistema de áudio preparado (funciona mesmo sem arquivos)
- **Quiz da Lulu** com 5 perguntas, reações da DUDA, mascote comemorando, copo de gin perdendo corações (nunca zera) e tela de resultado
- Detecção sutil de falha deliberada no quiz (veja abaixo) e referências à Laufey (disco de vinil, falas e créditos)

Os outros estados (interlúdios, gatos e ratos, carta, finais) mostram uma tela "Em construção" até serem feitos.

## Onde editar

| O quê | Onde |
|---|---|
| Nomes, durações, limites, caminhos de assets | `js/data.js` → `GAME_CONFIG` |
| Textos e diálogos | `js/data.js` → `TEXTS` |
| Perguntas do quiz | `js/data.js` → `QUIZ_QUESTIONS` |
| Cores | `css/style.css` → `:root` |
| Trocar o desenho dos personagens | coloque PNGs em `assets/` (veja `assets/LEIA-ME.txt`) |

## Resetar o save

Pelo botão **REINICIAR** do menu, ou no console do navegador:

```js
localStorage.removeItem("duda-game-save-v1")
```

## Quiz: como funciona a "falha deliberada"

Um erro isolado só tira um coração. O `intentionalFailureScore` sobe (até `quizMaxIntentScore`, padrão 4) quando:

- a pessoa escolhe uma alternativa marcada em `obviousWrong` na pergunta (+1), ou
- erra 3 ou mais perguntas seguidas (+1 a cada erro depois disso).

Com 2 pontos aparece "Você tem certeza que está tentando? ♡", com 3, "Você tá fazendo isso de propósito?". Ainda sem terror: o limite do final secreto (`secretEndingThreshold`, padrão 8) só é atingido com os próximos minigames.

## Música da Laufey no final

O final da rota normal (Etapa 4) vai tocar **"From the Start"**. Por direitos autorais, o arquivo não vem no projeto: coloque o seu em
`assets/audio/from-the-start.mp3` (caminho configurável em `js/data.js` → `assets.audio.music.fromTheStart`).
