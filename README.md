# Farol Zero Hora

Jogo de navegador, feito para celular, em que você controla a luz de um farol e **o tempo só passa onde ela bate**.

**[Jogar agora](https://kanarogh.github.io/farol-zero-hora/)**

## Como jogar

- Segure e arraste para iluminar o mar. Barco na luz anda; no escuro, fica parado no tempo.
- Perto do farol o facho é largo e curto; longe, estreito e comprido.
- A luz gasta óleo. Leve os barcos ao porto antes que ele acabe.
- Cuidado com o que mais você ilumina: nem tudo no mar deve acordar.

São 20 noites, três dificuldades e um modo sem fim. O progresso fica salvo no navegador do aparelho.

Depois da primeira visita o jogo também abre sem internet. Para instalar, use "Adicionar à tela de início" no menu do navegador.

## Rodar no computador

Não tem build nem dependências. Na pasta do projeto:

```
python3 -m http.server 8000
```

Abra `http://localhost:8000`. Para mexer no código sem o cache atrapalhar, marque "Bypass for network" (ou "Ignorar para a rede") em Application > Service Workers, nas ferramentas do navegador.

## Estrutura

| Pasta ou arquivo | O que tem |
|---|---|
| `index.html`, `css/`, `js/` | o jogo |
| `assets/`, `audio/` | imagens e trilha prontas |
| `fontes/` | Londrina Solid e Alegreya Sans, com suas licenças |
| `icones/`, `manifest.webmanifest` | ícones e dados do aplicativo instalado |
| `sw.js`, `js/offline.js` | modo offline |
| `arte-fonte/` | código que gera a arte e a música |
| `ferramentas/versao.mjs` | atualiza a versão do cache |
| `test/` | testes (Node e Python com Playwright) |

Para gerar a arte de novo: `npm install --no-save sharp playwright` e `node arte-fonte/gera.mjs`. A música usa Python com numpy, scipy e ffmpeg.

## Publicar uma atualização

O GitHub Pages publica a raiz da branch `main`.

1. Faça as mudanças e teste.
2. Rode `node ferramentas/versao.mjs`. Ele muda a versão do cache em `sw.js`. **Sem esse passo, quem já jogou continua na versão antiga** e quem chega agora fica sem o modo offline.
3. Faça commit e push na `main`.

A versão nova baixa em segundo plano e entra na abertura seguinte do jogo, nunca no meio de uma partida.

## Direitos

Código, arte, música e história: todos os direitos reservados ao autor. As fontes têm licença própria (SIL Open Font License 1.1, em `fontes/`).

## Créditos do som

Composições próprias, tocadas com os instrumentos gravados do banco [GeneralUser GS](https://www.schristiancollins.com), de S. Christian Collins, de uso livre em música e jogos. O banco não vai neste repositório: veja `arte-fonte/gravados.py`.

Sons do mar: `audio/onda-praia.mp3` vem de [uma gravação de Luftrum](https://freesound.org/people/Luftrum/sounds/48412/) ([CC BY](https://creativecommons.org/licenses/by/3.0/)), editado em laço; `audio/onda-calma.mp3` vem do projeto [Moodist](https://github.com/remvze/moodist), que usa gravações com licença Pixabay ou CC0, também editado em laço.
