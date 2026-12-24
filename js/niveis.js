// Dono: agente de HISTÓRIA
// Roteiro e fases. b=barcos s=serpentes w=baleias g=fantasmas r=gelo c=barris l=boias-lente v=velocidades tb=tipo do barco (bote, balsa ou null) storm=segundos entre raios
const CAPS=[
 {n:'A mesma noite',t:'É meia-noite. Daqui a pouco também. Melhor ir se acostumando.'},
 {n:'O livro do óleo',t:'Toda casa tem uma conta que ninguém quer abrir. O farol também.'},
 {n:'O que anda no escuro',t:'Tem navio que dispensa luz, porto e boas maneiras.'},
 {n:'Zero hora',t:'Falta um minuto. Faz tempo que falta um minuto.'}
];
const PERS={nina:{n:'Nina'},bento:{n:'Bento'},dalva:{n:'Capitã Dalva'},mare:{n:'A Maré'}};
const NIGHTS=[
 // ===== CAPÍTULO 1: luz = tempo, forma do facho, serpente, velocidades =====
 // Sacada: o barco só anda enquanto você o acompanha com a luz.
 {id:'n1',cap:0,n:'Primeira luz',h:'Segure o dedo no mar e arraste. O barco só anda na luz. No escuro, ele empaca.',oil:26,best:0.55,
  b:[[[190,120],[120,300],DL]],
  antes:[{q:'dalva',t:'Você é {a neta|o neto} do Bento? {Bem-vinda|Bem-vindo}! Capitã Dalva. Minha balsa está... estacionada.'},
   {q:'nina',t:'Que horas são? Era meia-noite quando acordei, e isso já faz umas três horas.'},
   {q:'dalva',t:'Meia-noite. Aqui é sempre meia-noite. Ótimo para quem odeia segunda-feira.'},
   {q:'dalva',t:'Está vendo aquele barco parado? Aponta a luz nele e segura. Eu ajudo reclamando daqui.'}],
  depois:[{q:'nina',t:'Ele andou! E o relógio da torre andou junto!'},
   {q:'dalva',t:'Só enquanto teve luz. Agora parou tudo de novo. Menos a conta do óleo, essa nunca para.'}]},
 // Sacada: um facho comprido e fino pega um barco; curto e largo pega os dois.
 {id:'n2',cap:0,n:'Dois rumos',h:'Dedo longe do farol: luz fina e comprida. Dedo perto: luz larga e curta.',oil:40,best:0.44,
  b:[[[120,130],[80,320],DL],[[250,110],[285,300],DR]],
  antes:[{q:'nina',t:'Achei o diário do meu avô. Todas as páginas são da mesma hora: meia-noite.'},
   {q:'dalva',t:'E ele vivia dizendo que não tinha tempo para nada.'},
   {q:'bento',t:'0h00. Luz que vai longe fica fina. Luz que fica perto se espalha. Igual visita no sofá.'},
   {q:'nina',t:'Isso é poesia ou manual de instruções?'},
   {q:'dalva',t:'Com o Bento, a gente nunca soube.'}]},
 // Sacada: a serpente dorme ao lado da rota; ilumine só a beirada do barco.
 {id:'n3',cap:0,n:'Sono leve',h:'A serpente acorda na luz e caça o barco mais próximo. Mire ao lado dela e respeite o cochilo.',oil:30,best:0.56,
  b:[[[235,100],[120,250],[60,390],DL]],s:[[225,250]],
  antes:[{q:'dalva',t:'Está vendo a serpente? Dorme igual ao meu cunhado em dia de mudança.'},
   {q:'nina',t:'E se a luz bater nela?'},
   {q:'dalva',t:'Acorda com fome e vai no que estiver mais perto. Igual ao meu cunhado.'}],
  depois:[{q:'nina',t:'Cheguei faz horas e o meu casaco ainda está pingando.'},
   {q:'dalva',t:'É a maresia. Olha lá, um peixe!'},
   {q:'nina',t:'A senhora está mudando de assunto?'},
   {q:'dalva',t:'Estava. E ia tão bem.'}]},
 // Sacada: a lancha foge da serpente, o cargueiro não. Quem pode passar com ela acordada?
 {id:'n13',cap:0,n:'Lancha e cargueiro',h:'A lancha é mais rápida que a serpente. O cargueiro é bem mais lento. Escolha quem corre risco.',oil:44,best:0.50,v:[48,26],
  b:[[[215,85],[290,230],[320,390],DR],[[90,160],[60,330],DL]],s:[[155,265],[180,160]],
  antes:[{q:'nina',t:'Por que aquela lancha tem tanta pressa?'},
   {q:'dalva',t:'É do meu cunhado. Ele deve dinheiro nos dois portos.'},
   {q:'nina',t:'E o cargueiro?'},
   {q:'dalva',t:'Leva um piano. E o pianista, que até agora não carregou nada.'}]},
 // Sacada: cada barco tem a sua serpente; é preciso parar e planejar a ordem.
 {id:'n7',cap:0,n:'Ninho',h:'Duas serpentes, dois barcos. Apavorou? Solte o dedo: o mar congela e você pensa com calma.',oil:46,best:0.46,
  b:[[[50,100],[60,260],[110,390],DL],[[310,110],[230,220],[300,380],DR]],s:[[130,190],[300,270]],
  antes:[{q:'mare',t:'{Faroleira nova|Faroleiro novo}! Até que enfim. Não converso com ninguém desde a meia-noite.'},
   {q:'nina',t:'Quem falou?',h:'seria'},
   {q:'mare',t:'A Maré, prazer. Moro aqui em volta. Em toda a volta.'},
   {q:'mare',t:'Tem um ninho de serpentes aí na frente. Cuidado. Ou não. Eu adoro visita.'}],
  depois:[{q:'nina',t:'Capitã, o mar falou comigo.'},
   {q:'dalva',t:'Não dá corda. Ela conta a mesma onda a noite inteira.'},
   {q:'bento',t:'0h00. Ouvi o apito ao norte. Ela vem chegando. E eu nem varri a casa.'},
   {q:'nina',t:'Ela quem? E por que essa tinta ainda está molhada?',h:'seria'},
   {q:'dalva',t:'Tinta boa, essa. Olha lá, um peixe!'}]},

 // ===== CAPÍTULO 2: baleia, gelo, barril =====
 // Sacada: a baleia só sai do caminho se você gastar luz com ela.
 {id:'n4',cap:1,n:'Baleia folgada',h:'A baleia não ataca, mas quem bate nela afunda. Ilumine a baleia até ela sair da frente.',oil:30,best:0.57,
  b:[[[180,95],[195,290],[290,400],DR]],w:[[140,215,250,215]],
  antes:[{q:'dalva',t:'Essa aí é um doce. Não morde, não persegue, não faz mal a ninguém. Só não sai da frente.'},
   {q:'nina',t:'Conheço uma capitã assim.'},
   {q:'dalva',t:'Olha o respeito com a baleia.'}]},
 // Sacada: o gelo tapa a luz; é preciso empurrá-lo com o facho antes de seguir o barco.
 {id:'n5',cap:1,n:'Gelo à deriva',h:'O gelo faz sombra, e barco na sombra não anda. Ilumine o gelo até ele sair do caminho.',oil:42,best:0.46,
  b:[[[80,110],[70,250],[110,370],DL],[[290,130],[230,270],[300,390],DR]],r:[[100,345,20,190,335],[250,350,18,165,365]],s:[[130,215]],
  antes:[{q:'nina',t:'Gelo? Nesta época do ano?'},
   {q:'dalva',t:'Que época? É meia-noite.'},
   {q:'nina',t:'E ninguém acha isso estranho? O café do meu avô está quente desde que eu cheguei!'},
   {q:'dalva',t:'Café que não esfria e boleto que não vence. Estranho é reclamar.'}]},
 // Sacada: o gelo que prende um barco vira escudo do outro: ao sair da frente, faz sombra em cima da serpente.
 {id:'n14',cap:1,n:'Cobertor de sombra',h:'Serpente na sombra não acorda. Tire o gelo da frente do barco e faça a sombra cobrir a serpente.',oil:44,best:0.51,
  b:[[[261,103],[222,309],DR],[[60,190],[50,360],DL]],r:[[115,345,24,182,336]],s:[[180,215],[305,235]],
  antes:[{q:'bento',t:'0h00. Nem toda sombra é defeito da luz. Algumas são cobertor. As outras são defeito mesmo.'},
   {q:'nina',t:'Ele escreveu isso com o mar desse jeito?'},
   {q:'dalva',t:'Bento com medo vira filósofo. Num temporal, ele me explicou o sentido da vida.'},
   {q:'nina',t:'E qual é?'},
   {q:'dalva',t:'Não sei. Eu estava ocupada tirando água da balsa.'}]},
 // Sacada: o tanque não dá; os barris decidem a rota.
 {id:'n6',cap:1,n:'Fundo do tanque',h:'O óleo é pouco. Segure a luz em cada barril por um segundo e o tanque enche um pouco.',oil:17,best:0.22,
  b:[[[60,110],[120,260],[60,400],DL],[[300,100],[250,260],[300,400],DR]],c:[[180,330],[185,130]],s:[[205,215]],
  antes:[{q:'nina',t:'O tanque está quase vazio. Foi por isso que o farol apagou?',h:'seria'},
   {q:'dalva',t:'Olha lá, um barril!'},
   {q:'nina',t:'A senhora está mudando de assunto de novo.'},
   {q:'dalva',t:'Estou. Mas desta vez tem barril mesmo. Pesca com a luz.'}],
  depois:[{q:'nina',t:'Conferi o livro do óleo. Na noite em que o farol apagou, o tanque estava cheio.',h:'seria'},
   {q:'dalva',t:'Que letra caprichada a do seu avô, né?'},
   {q:'nina',t:'Capitã. Farol de tanque cheio não apaga sozinho.',h:'seria'}]},
 // Sacada: três barcos na mesma raia e uma baleia de cancela; a fila tem que caber no vão.
 {id:'n15',cap:1,n:'Trânsito',h:'Três barcos na mesma fila. Ilumine a baleia até ela abrir passagem e leve todos de uma vez.',oil:18,best:0.51,
  b:[[[175,185],[180,320],[90,430],DL],[[165,130],[180,320],[90,430],DL],[[185,80],[180,320],[270,430],DR]],w:[[180,262,275,250]],c:[[60,300]],s:[[70,170]],
  antes:[{q:'dalva',t:'Três barcos em fila. O da frente parou para ver a baleia.'},
   {q:'nina',t:'E os outros dois?'},
   {q:'dalva',t:'Pararam para reclamar do da frente. É assim em qualquer rua do mundo.'}],
  depois:[{q:'mare',t:'Vocês acham que fui eu que parei a noite. Logo eu, que vivo de ir e voltar!'},
   {q:'mare',t:'Pergunte quem apagou a luz. Eu não fui. Eu nem tenho mão.'},
   {q:'nina',t:'Capitã, a senhora sabe quem foi?',h:'seria'},
   {q:'dalva',t:'Eu sabia que essa pergunta ia chegar. Estava torcendo para ela pegar trânsito.'}]},

 // ===== CAPÍTULO 3: fantasma, boia-lente =====
 // Sacada: regra invertida; a luz que faltar no fantasma é passo que ele dá.
 {id:'n8',cap:2,n:'Navios fantasmas',h:'Fantasma é do contra: anda fora da luz e congela dentro dela. Passe a luz nele de vez em quando.',oil:28,best:0.55,
  b:[[[90,100],[150,260],[60,400],DL]],g:[[110,300,10],[270,300,22]],
  antes:[{q:'nina',t:'Aquele navio está andando no escuro!',h:'seria'},
   {q:'dalva',t:'Esse afundou faz anos. Ninguém teve coragem de contar para ele.'},
   {q:'dalva',t:'Só anda quando a luz está em outro canto. Você olha, ele disfarça.'}]},
 // Sacada: o barco nasce na sombra de um gelo que não sai; só a boia-lente o alcança.
 {id:'n16',cap:2,n:'Vidro na água',h:'Este gelo não sai do lugar. Mire na boia de vidro: ela clareia tudo em volta, até atrás dele.',oil:46,best:0.52,
  b:[[[190,150],[120,215],[50,380],DL],[[310,130],[325,330],DR]],r:[[184,330,28,184,330]],l:[[122,175]],s:[[245,235]],
  antes:[{q:'bento',t:'0h00. Soltei uma boia de vidro no mar. A luz bate nela e se espalha. Invenção minha. Quase toda.'},
   {q:'nina',t:'Quase?'},
   {q:'dalva',t:'O vidro era da minha cristaleira.'},
   {q:'nina',t:'E a senhora deixou?'},
   {q:'dalva',t:'Fui pegar uma taça e só achei um bilhete: "Obrigado".'}]},
 // Sacada: a boia fica na linha do barco e, de passagem, segura o fantasma ao lado.
 {id:'n17',cap:2,n:'Luz de cabeceira',h:'Siga o barco com a luz pegando também a boia. Acesa, ela congela o fantasma que está ao lado.',oil:42,best:0.52,
  b:[[[60,95],[85,250],[60,400],DL],[[290,95],[270,250],[300,400],DR]],l:[[120,290],[245,290]],g:[[150,225,12],[210,225,12]],
  antes:[{q:'nina',t:'Se a boia ficar acesa perto deles, os fantasmas param?'},
   {q:'dalva',t:'Param. No escuro todo mundo é valente.'},
   {q:'mare',t:'Para mim ninguém nunca deixou uma luzinha acesa. Só comentando.'},
   {q:'nina',t:'Boa noite, Maré.'},
   {q:'mare',t:'Ganhei um boa-noite! Esse eu vou guardar no fundo.'}]},
 // Sacada: gelo, baleia e fantasma juntos; cada um pede um uso diferente da luz.
 {id:'n9',cap:2,n:'Cemitério de navios',h:'Luz no fantasma para ele parar, na baleia e no gelo para eles saírem. Uma coisa de cada vez.',oil:50,best:0.53,
  b:[[[70,120],[100,280],DL],[[280,95],[260,250],[300,400],DR]],g:[[180,82,11]],r:[[125,330,20,205,320]],w:[[262,235,120,215]],
  antes:[{q:'nina',t:'Achei a lista da sua última viagem, capitã. {Uma passageira|Um passageiro} só.',h:'seria'},
   {q:'dalva',t:'Olha lá, um cemitério de navios!'},
   {q:'nina',t:'Capitã...',h:'seria'},
   {q:'dalva',t:'Esse é de verdade, {nome}. Primeiro os barcos. Depois a gente conversa.'}],
  depois:[{q:'nina',t:'{A passageira|O passageiro} da lista sou eu. Foi a senhora que me trouxe. E o meu casaco ainda pinga.',h:'seria'},
   {q:'dalva',t:'Se a noite é a mesma, casaco nenhum seca.'},
   {q:'nina',t:'Capitã, cadê a sua balsa?',h:'seria'},
   {q:'dalva',t:'Eu falei: estacionada. Só não falei onde.'}]},
 // Sacada: um único bote, lento, com um fantasma na curva da rota; é preciso decidir onde congelá-lo.
 {id:'n18',cap:2,n:'O bote do Bento',h:'Fantasma parado na rota vira parede. Ilumine outro canto até ele sair da curva. Só então congele.',oil:42,best:0.55,v:[26],tb:['bote'],
  b:[[[230,95],[250,230],[120,300],DL]],g:[[185,260,14],[120,150,8]],l:[[245,310]],
  antes:[{q:'nina',t:'Aquele é o bote do meu avô! Ele voltou!'},
   {q:'dalva',t:'{nome}, espera.'},
   {q:'nina',t:'Esperar é só o que se faz nesta ilha!',h:'seria'}],
  depois:[{q:'nina',t:'Vazio. Só tem uma página arrancada do diário.',h:'seria'},
   {q:'bento',t:'0h00. A onda está em cima da balsa. {A|O} {nome} está a bordo. Apaguei o farol.'},
   {q:'nina',t:'Foi ele. Parou o mundo antes de a onda cair em mim.',h:'seria'},
   {q:'dalva',t:'Depois foi buscar a gente, de lampião na mão. O bote só levava dois.'},{q:'dalva',t:'Ele me deu os remos. Na pressa, nem amarrei o bote direito.'}]},

 // ===== CAPÍTULO 4: tempestade e tudo junto =====
 // Sacada: o raio acorda o que você tomou cuidado para não acordar; conte o tempo.
 {id:'n10',cap:3,n:'Tempestade',h:'Cada raio acende o mar inteiro por um segundo e acorda todo mundo. Olhe a contagem no alto da tela.',oil:44,best:0.54,storm:5,
  b:[[[130,100],[70,260],[80,400],DL],[[270,130],[300,300],DR]],s:[[185,235],[190,340]],
  antes:[{q:'nina',t:'Então ele está lá, na balsa, embaixo da onda. Se eu iluminar, ela cai.',h:'seria'},
   {q:'dalva',t:'Se não iluminar, ele fica.'},
   {q:'mare',t:'Estou com essa onda no ar faz uma eternidade. Vocês não imaginam a cãibra.'}]},
 // Sacada: o barco está preso na sombra, sem boia; só o raio o empurra, um passo por vez.
 {id:'n19',cap:3,n:'Carona de raio',h:'O raio alcança o barco atrás do gelo e o faz andar. Gaste a contagem com a luz longe da serpente.',oil:44,best:0.52,storm:3,
  b:[[[185,130],[125,165],[50,360],DL],[[310,110],[325,330],DR]],r:[[182,330,27,182,330]],s:[[245,250]],
  antes:[{q:'nina',t:'Tem um barco atrás do gelo e nenhuma boia. Assim eu não alcanço.',h:'seria'},
   {q:'dalva',t:'Nem olha para mim. A cristaleira acabou.'},
   {q:'mare',t:'Eu empresto um raio.'},
   {q:'nina',t:'Você está me ajudando?'},
   {q:'mare',t:'Estou entediada. Por fora é igualzinho.'}]},
 // Sacada: pouco óleo e três barcos; a ordem dos barris resolve a noite.
 {id:'n11',cap:3,n:'Fim de feira',h:'Pouco óleo para três barcos. Solte o dedo, escolha a ordem e ilumine os barris no caminho.',oil:30,best:0.50,
  b:[[[180,85],[110,230],[60,380],DL],[[300,110],[250,280],[305,400],DR],[[55,130],[60,300],DL]],w:[[105,240,250,215]],s:[[190,165],[180,330]],c:[[320,215],[125,410]],
  antes:[{q:'nina',t:'Quero o mar vazio antes de chegar perto da balsa.',h:'seria'},
   {q:'dalva',t:'A noite inteira sem uma alma. Agora todo mundo resolve atracar junto.'},
   {q:'mare',t:'Já vão todos? Tudo bem. Eu fico aqui. Sozinha. Imensa.'}]},
 // Sacada: a serpente dorme bem em cima da raia do cargueiro; só sai de lá se a lancha da Dalva a puxar.
 {id:'n20',cap:3,n:'Isca',h:'A serpente segue o barco mais próximo. Use a lancha para puxar a danada para fora da rota do cargueiro.',oil:46,best:0.47,v:[48,26],
  b:[[[190,225],[290,190],[325,370],DR],[[115,90],[125,300],DL]],s:[[120,205]],
  antes:[{q:'dalva',t:'Peguei emprestada a lancha do meu cunhado. Vou passar na frente da serpente.'},
   {q:'nina',t:'Ele sabe?'},
   {q:'dalva',t:'Vai saber quando acordar.'},
   {q:'nina',t:'Capitã, o nome disso é isca.',h:'seria'},
   {q:'dalva',t:'Isca não reclama do serviço. Eu vou reclamar o caminho inteiro.'}],
  depois:[{q:'nina',t:'A senhora voltou!'},
   {q:'dalva',t:'Esqueci o casaco.'},
   {q:'dalva',t:'Naquela noite seu avô me deu os remos, {nome}. E eu remei. Penso nisso desde a meia-noite.'},
   {q:'dalva',t:'Agora vai lá e traz aquele teimoso para casa.'}]},
 // Sacada: a balsa passa entre duas serpentes, as pontas da onda; o vão só cabe um facho fino e bem mirado.
 {id:'n12',cap:3,n:'Zero hora',h:'Bento está na balsa, a mais lenta de todas. Leve os três com luz fina, um de cada vez. Solte o dedo e respire.',oil:48,best:0.48,storm:9,v:[26,34,34],tb:['balsa',null,null],
  b:[[[185,95],[180,250],[80,410],DL],[[45,190],[45,330],DL],[[325,170],[320,300],DR]],s:[[105,205],[255,205]],g:[[30,105,7]],w:[[300,300,190,290]],c:[[250,130]],l:[[150,330]],
  antes:[{q:'nina',t:'Luz fina, só na balsa. A onda fica no escuro, parada.',h:'seria'},
   {q:'mare',t:'Se a sua mão tremer, eu caio. Não é maldade. É o que onda faz.'},
   {q:'dalva',t:'Não vai tremer.'},
   {q:'nina',t:'Aguenta aí, vô. Só mais um minuto.',h:'seria'}],
  depois:[{q:'nina',t:'Vô! Que horas são?'},
   {q:'bento',t:'0h01. Eu tinha esquecido como era esse número.'},
   {q:'dalva',t:'Vinte noites de serviço e só posso cobrar uma. Fora a cristaleira.'},
   {q:'nina',t:'Olha. Eu soltei a luz, e o mar continuou.'},
   {q:'bento',t:'Então vamos entrando, {nome}. Agora o café esfria.'}]}
];
// Frases da tela de derrota: serpente, baleia, fantasma, óleo
const DICAS_DERROTA={
 s:['A serpente só nada na luz. Mire ao lado dela.','Dedo longe do farol, luz fina. Luz fina acorda menos gente.','Ela persegue o barco mais próximo. Dá para usar isso a seu favor.','Dalva: "É igual ao meu cunhado. Se está dormindo, deixa."'],
 w:['A baleia vai e volta. Ilumine até ela abrir passagem.','Solte o dedo, veja para que lado ela está virada e só então siga.','Dalva: "Baleia não dá passagem. A gente ilumina, espera e agradece."'],
 g:['Fantasma anda quando a luz está em outro canto. Volte nele de vez em quando.','Fantasma perto do barco? Luz nele primeiro, barco depois.','Boia acesa segura o fantasma ao lado enquanto você leva o barco.','A Maré: "Que pena. Mas já que o barco veio, ele fica para o jantar."'],
 oleo:['Dedo solto não gasta óleo. Planeje no escuro, que é de graça.','Dois barcos na mesma luz gastam o óleo de um só.','Um segundo de luz no barril devolve oito de óleo. Melhor negócio do mar.','Bento, no diário: "0h00. Óleo não dá em árvore. Dá em barril."']
};
// sobra de óleo do solver no fácil e no difícil, na ordem das noites (base das estrelas)
[0.67, 0.59, 0.68, 0.63, 0.6, 0.68, 0.61, 0.64, 0.46, 0.68, 0.66, 0.64, 0.65, 0.67, 0.67, 0.65, 0.59, 0.63, 0.61, 0.62].forEach((b,i)=>NIGHTS[i].bestF=b);
[0.47, 0.35, 0.49, 0.41, 0.37, 0.5, 0.33, 0.43, 0.2, 0.49, 0.47, 0.44, 0.44, 0.46, 0.48, 0.47, 0.48, 0.45, 0.39, 0.49].forEach((b,i)=>NIGHTS[i].bestD=b);
