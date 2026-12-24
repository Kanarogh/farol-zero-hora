# Assets do Farol Zero Hora

Arte original, desenhada em SVG por `arte-fonte/*.mjs` (fontes prontos em `arte-fonte/svg/`) e rasterizada por `node arte-fonte/gera.mjs [filtro]`.
`atlas.json` repete em JSON tudo o que está nesta tabela, para carregar direto no Flutter/Flame.

## Regras
- WebP com transparência. 1 unidade do mundo = 3 px (mar, costa e cartaz: 2 px; varanda: 6 px; retratos: 1 px; logo: 2,2 px).
- Animação: tira horizontal, quadros de mesma largura, da esquerda para a direita. Largura do quadro = largura do arquivo / quadros.
- Âncora: ponto (x, y) do objeto no jogo, medido em unidades do mundo a partir do canto superior esquerdo do quadro.
- Tudo olha para a direita; espelhe no eixo x para virar.
- `-escuro` = parado no tempo (azul-petróleo com luar); `-luz` = dentro do facho (cor viva). Os dois têm o mesmo recorte: troque sem mexer na posição.
- O quadro avança com o tempo do próprio objeto, que só corre na luz (o fantasma é o contrário).

| arquivo | quadros | tamanho no mundo | âncora | uso |
|---|---|---|---|---|
| barco | 1 | 56 x 48 | 25,5 / 34 | velocidade padrão (escala 1,13) |
| cargueiro | 1 | 68 x 48 | 33 / 34 | velocidade < 30 |
| lancha | 1 | 66 x 38 | 36 / 24 | velocidade > 42 |
| bote | 1 | 62 x 30 | 30 / 16 | a remo, vazio (o.tipo) |
| balsa | 1 | 66 x 44 | 31 / 30 | passageiros, Bento na proa (o.tipo) |
| serpente | 6 | 84 x 50 | 44 / 34 | nado, 9 quadros/s |
| serpente-dorme | 1 | 84 x 36 | 42 / 20 | nunca acordou |
| serpente-bote | 1 | 90 x 54 | 44 / 36 | a menos de 46 do barco |
| baleia | 4 | 100 x 48 | 54 / 30 | nado, 4,5 quadros/s |
| baleia-dorme | 1 | 100 x 44 | 54 / 26 | nunca iluminada |
| esguicho | 4 | 28 x 26 | 14 / 24 | só na luz, sem par |
| fantasma | 4 | 70 x 56 | 34 / 39 | 4 quadros/s, anda no escuro |
| gelo-a, gelo-b | 1 | 50 x 42 | 25 / 24 | feito para raio 19 |
| barril | 1 | 28 x 30 | 14 / 16,5 | óleo |
| boia-lente | 2 | 28 x 42 | 14 / 28 | 0 apagada, 1 acesa |
| espuma | 4 | 72 x 14 | 36 / 4 | rastro dos barcos |
| respingo | 5 | 52 x 40 | 26 / 31 | naufrágio, 8 quadros/s, sem par |
| onda | 3 | 26 x 7 | 13 / 3,5 | 3 desenhos diferentes, não é animação |
| relampago | 1 | 30 x 62 | 16 / 0 | queda do raio, sem par |
| raio | 1 | 16 x 34 | 8 / 17 | ícone, sem par |
| lua | 1 | 34 x 34 | 17 / 17 | sem par |
| nuvem | 2 | 72 x 22 | 36 / 13 | 2 desenhos, sem par |
| sol | 1 | 54 x 54 | 27 / 27 | só no final, sem par |
| nuvem-dia | 2 | 72 x 22 | 36 / 13 | final, sem par |
| fundo-dia | 1 | 400 x 830 | 0 / 0 | nascer do sol, 2 px |
| farol | 2 | 50 x 136 | 26 / 34 | sem pessoa; 0 apagado, 1 aceso; âncora = centro da lente (180,505) |
| varanda-nina, varanda-lia, varanda-tito, varanda-caio | 1 | 20 x 23 (6 px por unidade) | 26 / 10 | protagonista com lanterna e o trecho do corrimão; desenhe depois de `farol` e do clarão da lente (-luz com o farol aceso), na mesma âncora (180,505). No cartaz: escala 3,52 em (352,470) |
| vila-e | 1 | 96 x 84 | 78 / 30 | âncora na doca (46,492) |
| vila-d | 1 | 96 x 84 | 18 / 30 | âncora na doca (314,492) |
| costa | 1 | 720 x 165 | 360 / 30 | âncora na lente do farol; espelhe para telas largas |
| fundo | 1 | 400 x 830 | 0 / 0 | céu e mar; horizonte a 236 do topo (y=46 do mundo) |
| cartaz | 1 | 480 x 1040 | 0 / 0 | abertura, sem pessoa; lente em (352,470) |
| ret-nina, ret-lia, ret-tito, ret-caio (e cada um com `-seria`) | 1 | 400 x 386 px | base | protagonistas, sorrindo e sérios |
| ret-bento, ret-dalva, ret-mare | 1 | 400 x 386 px | base | bustos dos diálogos |
| logo | 1 | 446 x 262 | - | logotipo |
