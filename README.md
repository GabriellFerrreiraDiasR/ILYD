# Para Duda ♡

Um joguinho 2D que roda direto no navegador (HTML + CSS + JavaScript, sem instalar nada).

> Este README é a versão da **Etapa 1**. A documentação completa (dificuldade, final secreto, cores etc.) entra na Etapa 6.

## Como rodar

**Jeito mais fácil:** dê dois cliques em `index.html`.

**Servidor local (recomendado):**

```bash
cd duda-game
python3 -m http.server 8000
# abra http://localhost:8000
```

Sem internet o jogo funciona, só que com fontes de reserva no lugar das fontes do Google.

## O que já existe (Etapa 1)

- Menu (COMEÇAR, CONTINUAR, REINICIAR, CRÉDITOS)
- Introdução com diálogo
- Salvamento automático (`localStorage`) com o aviso "Progresso salvo ♡"
- Copo de gin como medidor de corações
- Personagens provisórios em SVG (DUDA, EU, mascote, gato e rato)
- Sistema de áudio preparado (funciona mesmo sem arquivos)

Os outros estados (quiz, gatos e ratos, carta, finais) mostram uma tela "Em construção" até serem feitos.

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
