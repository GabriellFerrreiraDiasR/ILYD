# Para Duda ♡

Um joguinho 2D que roda direto no navegador (HTML + CSS + JavaScript, sem instalar nada).

> Este README é a versão da **Etapa 3**. A documentação completa (dificuldade, final secreto, cores etc.) entra na Etapa 6.

## Como rodar

**Jeito mais fácil:** dê dois cliques em `index.html`.

**Servidor local (recomendado):**

```bash
cd duda-game
python3 -m http.server 8000
# abra http://localhost:8000
```

Sem internet o jogo funciona, só que com fontes de reserva no lugar das fontes do Google.

## O que já existe (Etapas 1, 2 e 3)

- Menu (COMEÇAR, CONTINUAR, REINICIAR, CRÉDITOS)
- Introdução com diálogo
- Salvamento automático (`localStorage`) com o aviso "Progresso salvo ♡"
- Copo de gin como medidor de corações
- Personagens provisórios em SVG (DUDA, EU, mascote, gato e rato)
- Sistema de áudio preparado (funciona mesmo sem arquivos)
- **Quiz da Lulu** com 5 perguntas, reações da DUDA, mascote comemorando, copo de gin perdendo corações (nunca zera) e tela de resultado
- Detecção sutil de falha deliberada no quiz (veja abaixo) e referências à Laufey (disco de vinil, falas e créditos)
- **Interlúdios** com DUDA e EU conversando (o 2º muda de tom quando a corrupção já começou)
- **Gatos e Ratos**: 15 segundos, 12 tocas, dificuldade crescente, jogável no mouse, no toque e no teclado

Os outros estados (carta e finais) mostram uma tela "Em construção" até serem feitos.

## 🎵 Onde colocar a música "From the Start" (Laufey)

1. Pegue o arquivo da música em **MP3** (um que você tenha o direito de usar).
2. Renomeie para exatamente: `from-the-start.mp3`
3. Coloque dentro da pasta: **`assets/audio/`**
   (caminho final: `duda-game/assets/audio/from-the-start.mp3`)
4. Pronto. Ela toca automaticamente:
   - na tela de **CRÉDITOS** (já funciona nesta etapa);
   - na **cena do abraço** do final normal (entra na Etapa 4).

Se o arquivo não existir ou tiver outro nome, o jogo continua normal, só sem música.
Para usar outro nome/caminho, edite `js/data.js` → `GAME_CONFIG.assets.audio.music.fromTheStart`.

> Dica: o navegador só toca som depois do primeiro clique da pessoa na página. Por isso a música dos créditos começa quando ela clica em CRÉDITOS. Isso é normal.
> Se for publicar o jogo na internet, lembre que a música tem direitos autorais.

## Onde editar

| O quê | Onde |
|---|---|
| Nomes, durações, limites, caminhos de assets | `js/data.js` → `GAME_CONFIG` |
| Textos e diálogos | `js/data.js` → `TEXTS` |
| Perguntas do quiz | `js/data.js` → `QUIZ_QUESTIONS` |
| Falas dos interlúdios | `js/data.js` → `TEXTS.interlude1` e `TEXTS.interlude2` |
| Dificuldade de Gatos e Ratos | `js/data.js` → `GAME_CONFIG.catMouse` (e `catMouseDuration`) |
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

## Gatos e Ratos: como funciona

- A tela tem 12 "tocas" (4 x 3). Bichos aparecem e somem; clicar em **rato** = +1 ponto, clicar em **gato** = erro.
- No teclado, as tocas são as teclas **Q W E R / A S D F / Z X C V** (o mesmo desenho da grade).
- A dificuldade sobe de 0 a 15 s: aparecem mais bichos, mais rápido e ficam menos tempo na tela. Ajuste em `GAME_CONFIG.catMouse`.
- A cada 2 gatos clicados o copo de gin perde 1 coração. Com bom desempenho, ele recupera 2.

Avaliação ao final:

| Resultado | Quando | Efeito |
|---|---|---|
| Bom | acertou 55% dos ratos ou mais e clicou em até 3 gatos | DUDA feliz, copo recupera corações |
| Ruim | o meio-termo | DUDA faz careta, sem consequência |
| Extremamente ruim | menos de 20% dos ratos, ou 6+ gatos clicados (e mais gatos que ratos) | `intentionalFailureScore` +2 |
| Extremamente ruim **com histórico** | igual ao anterior, já tendo 2+ pontos de falha deliberada | +2 pontos extras e a corrupção sobe 3 níveis |

Os dois jogos juntos podem chegar a 8 pontos (`secretEndingThreshold`), que é o que abre a rota secreta. Quem só joga mal uma vez não chega lá.
