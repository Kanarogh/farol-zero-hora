// Dono: agente de HISTÓRIA
// Roteiro e fases. b=barcos s=serpentes w=baleias g=fantasmas r=gelo c=barris l=boias-lente v=velocidades tb=tipo do barco (bote, balsa ou null) storm=segundos entre raios
const CAPS=[
 {n:'A mesma noite',t:'O relógio marca meia-noite. Marcava ontem também, se houvesse ontem.'},
 {n:'O livro do óleo',t:'O mar parou no meio de um gesto. Alguém anotou o porquê.'},
 {n:'O que anda no escuro',t:'Nem todo barco precisa de luz. Os que não precisam são o problema.'},
 {n:'Zero hora',t:'Falta um minuto para tudo. Falta há muito tempo.'}
];
const PERS={nina:{n:'Nina'},bento:{n:'Bento'},dalva:{n:'Capitã Dalva'},mare:{n:'A Maré'}};
const NIGHTS=[
 // ===== CAPÍTULO 1: luz = tempo, forma do facho, serpente, velocidades =====
 // Sacada: o barco só anda enquanto você o acompanha com a luz.
 {id:'n1',cap:0,n:'Primeira luz',h:'Segure o dedo no mar e arraste. O barco só anda enquanto está iluminado.',oil:26,best:0.55,
  b:[[[190,120],[120,300],DL]],
  antes:[{q:'dalva',t:'Então você é {a neta|o neto} do Bento. {Bem-vinda|Bem-vindo}. É meia-noite.'},{q:'nina',t:'Já era meia-noite quando acordei no cais. Faz horas.'},{q:'dalva',t:'Faz não. Esse é o problema.'},{q:'dalva',t:'Tem um barco parado lá fora. Aponta a luz nele e segura.'}],
  depois:[{q:'nina',t:'Ele andou! E o relógio da torre também.'},{q:'dalva',t:'Só enquanto teve luz. Agora parou tudo de novo. Menos a conta do óleo.'}]},
 // Sacada: um facho comprido e fino pega um barco; curto e largo pega os dois.
 {id:'n2',cap:0,n:'Dois rumos',h:'Dedo longe: luz fina e comprida. Dedo perto: luz larga e curta.',oil:40,best:0.44,
  b:[[[120,130],[80,320],DL],[[250,110],[285,300],DR]],
  antes:[{q:'nina',t:'Achei o diário do meu avô. Todas as páginas são da mesma hora.'},{q:'bento',t:'0h00. Luz que vai longe é magra. Luz que fica perto é gorda. Vale também para parente.'}]},
 // Sacada: a serpente dorme ao lado da rota; ilumine só a beirada do barco.
 {id:'n3',cap:0,n:'A serpente',h:'Ela caça o barco mais próximo, mas só quando é iluminada. Aponte ao lado e deixe-a dormir.',oil:30,best:0.56,
  b:[[[235,100],[120,250],[60,390],DL]],s:[[225,250]],
  antes:[{q:'dalva',t:'Está vendo a serpente? Dorme feito cunhado em dia de mudança.'},{q:'nina',t:'E se a luz bater nela?'},{q:'dalva',t:'Aí levanta com fome. Feito cunhado.'}]},
 // Sacada: a lancha foge da serpente, o cargueiro não. Quem pode passar com ela acordada?
 {id:'n13',cap:0,n:'Lancha e cargueiro',h:'A lancha é mais rápida que a serpente. O cargueiro é bem mais lento. Escolha quem corre risco.',oil:44,best:0.50,v:[48,26],
  b:[[[215,85],[290,230],[320,390],DR],[[90,160],[60,330],DL]],s:[[155,265],[180,160]],
  antes:[{q:'nina',t:'Por que a lancha tem tanta pressa?'},{q:'dalva',t:'O dono deve dinheiro nos dois portos.'},{q:'nina',t:'E o cargueiro?'},{q:'dalva',t:'Leva um piano. E o pianista, que não ajuda.'}]},
 // Sacada: cada barco tem a sua serpente; é preciso parar e planejar a ordem.
 {id:'n7',cap:0,n:'Ninho',h:'Duas serpentes, dois barcos. Solte o dedo e pense: parado, tudo congela.',oil:46,best:0.46,
  b:[[[50,100],[60,260],[110,390],DL],[[310,110],[230,220],[300,380],DR]],s:[[130,190],[300,270]],
  antes:[{q:'mare',t:'{Faroleira nova|Faroleiro novo}. A mesma luz de sempre.'},{q:'nina',t:'Quem falou?'},{q:'mare',t:'Quem está embaixo de tudo. Cuidado com o ninho. Ou não.'}],
  depois:[{q:'nina',t:'Capitã, o mar falou comigo.'},{q:'dalva',t:'Não responde. Ela pega intimidade.'},{q:'bento',t:'0h00. Ouvi o apito ao norte. Ela vem chegando.'},{q:'nina',t:'Ela quem? E por que essa tinta ainda está molhada?'}]},

 // ===== CAPÍTULO 2: baleia, gelo, barril =====
 // Sacada: a baleia só sai do caminho se você gastar luz com ela.
 {id:'n4',cap:1,n:'Baleia no caminho',h:'Ela não ataca, mas afunda quem bater. Ilumine a baleia para ela sair da frente.',oil:30,best:0.57,
  b:[[[180,95],[195,290],[290,400],DR]],w:[[140,215,250,215]],
  antes:[{q:'dalva',t:'Essa é boazinha. Não morde, não persegue. Só não desvia.'},{q:'nina',t:'Conheço uma capitã assim.'}]},
 // Sacada: o gelo tapa a luz; é preciso empurrá-lo com o facho antes de seguir o barco.
 {id:'n5',cap:1,n:'Gelo à deriva',h:'O gelo faz sombra e prende quem está atrás. Ilumine o gelo para ele se mover.',oil:42,best:0.46,
  b:[[[80,110],[70,250],[110,370],DL],[[290,130],[230,270],[300,390],DR]],r:[[100,345,20,190,335],[250,350,18,165,365]],s:[[130,215]],
  antes:[{q:'nina',t:'Gelo, nesta época do ano?'},{q:'dalva',t:'Que época, {menina|menino}? É meia-noite.'}]},
 // Sacada: o gelo que prende um barco vira escudo do outro: ao sair da frente, faz sombra em cima da serpente.
 {id:'n14',cap:1,n:'Cobertor de sombra',h:'Serpente na sombra continua dormindo. Tire o gelo da frente de um barco e use-o para escondê-la.',oil:44,best:0.51,
  b:[[[261,103],[222,309],DR],[[60,190],[50,360],DL]],r:[[115,345,24,182,336]],s:[[180,215],[305,235]],
  antes:[{q:'bento',t:'0h00. Nem toda sombra é defeito da luz. Algumas são cobertor.'},{q:'nina',t:'Ele escreveu isso com o mar desse jeito?'},{q:'dalva',t:'Seu avô filosofa mais quando está com medo.'}]},
 // Sacada: o tanque não dá; os barris decidem a rota.
 {id:'n6',cap:1,n:'Fundo do tanque',h:'O óleo não dá para tudo. Ilumine cada barril por um instante para reabastecer.',oil:17,best:0.22,
  b:[[[60,110],[120,260],[60,400],DL],[[300,100],[250,260],[300,400],DR]],c:[[180,330],[185,130]],s:[[205,215]],
  antes:[{q:'nina',t:'O tanque está quase vazio. Foi por isso que o farol apagou?'},{q:'dalva',t:'Tem barril boiando. Pesca com a luz.'}],
  depois:[{q:'nina',t:'Conferi o livro do óleo. Naquela noite o tanque estava cheio.'},{q:'dalva',t:'Que letra bonita ele tinha, né?'},{q:'nina',t:'Capitã. Farol com tanque cheio não apaga sozinho.'}]},
 // Sacada: três barcos na mesma raia e uma baleia de cancela; a fila tem que caber no vão.
 {id:'n15',cap:1,n:'Comboio',h:'Três barcos, uma raia só. Abra a cancela com a baleia e passe a fila de uma vez.',oil:18,best:0.51,
  b:[[[175,185],[180,320],[90,430],DL],[[165,130],[180,320],[90,430],DL],[[185,80],[180,320],[270,430],DR]],w:[[180,262,275,250]],c:[[60,300]],s:[[70,170]],
  antes:[{q:'dalva',t:'Três barcos em fila. Alguém na frente parou para olhar a baleia.'},{q:'nina',t:'E os de trás?'},{q:'dalva',t:'Pararam para reclamar do da frente.'}],
  depois:[{q:'mare',t:'Vocês me culpam pela hora parada. Eu odeio ficar parada.'},{q:'mare',t:'Pergunte quem apagou a luz. Eu não tenho mãos.'},{q:'nina',t:'Capitã, a senhora sabia?'},{q:'dalva',t:'Sabia que essa pergunta ia chegar.'}]},

 // ===== CAPÍTULO 3: fantasma, boia-lente =====
 // Sacada: regra invertida; a luz que faltar no fantasma é passo que ele dá.
 {id:'n8',cap:2,n:'Navios fantasmas',h:'Eles são ao contrário: andam no escuro e congelam na luz. Fique de olho.',oil:28,best:0.55,
  b:[[[90,100],[150,260],[60,400],DL]],g:[[110,300,10],[270,300,22]],
  antes:[{q:'nina',t:'Aquele navio está andando sem luz.'},{q:'dalva',t:'Esses afundaram faz anos. O relógio deles já estava parado.'},{q:'dalva',t:'Só andam quando você olha para o outro lado. Olha para eles.'}]},
 // Sacada: o barco nasce na sombra de um gelo que não sai; só a boia-lente o alcança.
 {id:'n16',cap:2,n:'Vidro na água',h:'O facho não alcança atrás do gelo. Toque a boia-lente com a luz e ela clareia tudo em volta.',oil:46,best:0.52,
  b:[[[190,150],[120,215],[50,380],DL],[[310,130],[325,330],DR]],r:[[184,330,28,184,330]],l:[[122,175]],s:[[245,235]],
  antes:[{q:'bento',t:'0h00. Soltei uma boia de vidro no mar. A luz chega nela e se espalha. Invenção minha. Quase.'},{q:'nina',t:'Quase?'},{q:'dalva',t:'O vidro era da minha cristaleira.'}]},
 // Sacada: a boia fica na linha do barco e, de passagem, segura o fantasma ao lado.
 {id:'n17',cap:2,n:'Luz de cabeceira',h:'Um facho, dois serviços: siga o barco com a boia acesa e o fantasma ao lado dela não anda.',oil:42,best:0.52,
  b:[[[60,95],[85,250],[60,400],DL],[[290,95],[270,250],[300,400],DR]],l:[[120,290],[245,290]],g:[[150,225,12],[210,225,12]],
  antes:[{q:'nina',t:'Se a boia ficar acesa perto deles, eles param?'},{q:'dalva',t:'Criança dorme com a luz acesa. Fantasma também.'}]},
 // Sacada: gelo, baleia e fantasma juntos; cada um pede um uso diferente da luz.
 {id:'n9',cap:2,n:'Cemitério de navios',h:'Segure o fantasma, afaste a baleia, contorne o gelo. Uma coisa de cada vez.',oil:50,best:0.53,
  b:[[[70,120],[100,280],DL],[[280,95],[260,250],[300,400],DR]],g:[[180,82,11]],r:[[125,330,20,205,320]],w:[[262,235,120,215]],
  antes:[{q:'nina',t:'Achei a lista da sua última viagem. {Uma passageira|Um passageiro} só.'},{q:'dalva',t:'Cemitério de navios à frente. Conversa depois.'}],
  depois:[{q:'nina',t:'{A passageira|O passageiro} sou eu. Foi a senhora que me trouxe. E o meu casaco ainda está molhado.'},{q:'dalva',t:'Casaco demora a secar quando a noite é a mesma.'},{q:'nina',t:'Capitã, onde está a sua balsa?'}]},
 // Sacada: um único bote, lento, com um fantasma na curva da rota; é preciso decidir onde congelá-lo.
 {id:'n18',cap:2,n:'O bote do Bento',h:'Fantasma congelado na rota vira parede. Deixe-o sair da curva no escuro e só então prenda-o na luz.',oil:42,best:0.55,v:[26],tb:['bote'],
  b:[[[230,95],[250,230],[120,300],DL]],g:[[185,260,14],[120,150,8]],l:[[245,310]],
  antes:[{q:'nina',t:'Aquele é o bote do meu avô! Ele voltou!'},{q:'dalva',t:'{nome}, espera.'},{q:'nina',t:'Esperar é só o que se faz aqui.'}],
  depois:[{q:'nina',t:'Vazio. Só tem uma página do diário, arrancada.'},{q:'bento',t:'0h00. A onda está em cima da balsa. {A|O} {nome} está a bordo. Apaguei o farol.'},{q:'nina',t:'Foi ele. Parou o mundo antes de a onda cair em mim.'},{q:'dalva',t:'E foi buscar a gente, de lampião na mão. O bote só levava dois. Ele me deu os remos.'}]},

 // ===== CAPÍTULO 4: tempestade e tudo junto =====
 // Sacada: o raio acorda o que você tomou cuidado para não acordar; conte o tempo.
 {id:'n10',cap:3,n:'Tempestade',h:'Quando o raio cai, o mar inteiro acorda por um segundo. Olhe a contagem.',oil:44,best:0.54,storm:5,
  b:[[[130,100],[70,260],[80,400],DL],[[270,130],[300,300],DR]],s:[[185,235],[190,340]],
  antes:[{q:'nina',t:'Então ele está lá, na balsa, embaixo da onda. Se eu iluminar, ela cai.'},{q:'dalva',t:'Se não iluminar, ele fica.'},{q:'mare',t:'Chega de pausa. Eu também quero terminar o que comecei.'}]},
 // Sacada: o barco está preso na sombra, sem boia; só o raio o empurra, um passo por vez.
 {id:'n19',cap:3,n:'Carona de raio',h:'O raio alcança onde o facho não chega. Gaste a contagem em lugar seguro e deixe-o empurrar o barco.',oil:44,best:0.52,storm:3,
  b:[[[185,130],[125,165],[50,360],DL],[[310,110],[325,330],DR]],r:[[182,330,27,182,330]],s:[[245,250]],
  antes:[{q:'nina',t:'Tem um barco atrás do gelo. Sem boia, eu não alcanço.'},{q:'mare',t:'Toma um raio.'},{q:'nina',t:'Você está me ajudando?'},{q:'mare',t:'Estou entediada. Parece, mas não é igual.'}]},
 // Sacada: pouco óleo e três barcos; a ordem dos barris resolve a noite.
 {id:'n11',cap:3,n:'Mar fechado',h:'Barris, baleia e serpentes. Escolha a ordem com calma.',oil:30,best:0.50,
  b:[[[180,85],[110,230],[60,380],DL],[[300,110],[250,280],[305,400],DR],[[55,130],[60,300],DL]],w:[[105,240,250,215]],s:[[190,165],[180,330]],c:[[320,215],[125,410]],
  antes:[{q:'nina',t:'Quero o mar vazio antes de chegar perto da balsa.'},{q:'dalva',t:'A noite inteira sem uma alma. Agora todo mundo quer atracar junto.'}]},
 // Sacada: a serpente dorme bem em cima da raia do cargueiro; só sai de lá se a lancha da Dalva a puxar.
 {id:'n20',cap:3,n:'Isca',h:'A serpente segue o barco mais próximo. Use a lancha para tirá-la da rota do cargueiro.',oil:46,best:0.47,v:[48,26],
  b:[[[190,225],[290,190],[325,370],DR],[[115,90],[125,300],DL]],s:[[120,205]],
  antes:[{q:'dalva',t:'Arrumei uma lancha. Vou passar na frente dela.'},{q:'nina',t:'A senhora vai de isca.'},{q:'dalva',t:'De capitã. Isca não reclama do serviço.'}],
  depois:[{q:'nina',t:'A senhora voltou.'},{q:'dalva',t:'Esqueci o casaco.'},{q:'dalva',t:'Seu avô me deu os remos, {nome}. Eu remei. Vai lá buscar aquele velho.'}]},
 // Sacada: a balsa passa entre duas serpentes, as pontas da onda; o vão só cabe um facho fino e bem mirado.
 {id:'n12',cap:3,n:'Zero hora',h:'Bento está na balsa, a mais lenta. Luz fina nela, escuro no resto. Solte o dedo e respire.',oil:48,best:0.48,storm:9,v:[26,34,34],tb:['balsa',null,null],
  b:[[[185,95],[180,250],[80,410],DL],[[45,190],[45,330],DL],[[325,170],[320,300],DR]],s:[[105,205],[255,205]],g:[[30,105,7]],w:[[300,300,190,290]],c:[[250,130]],l:[[150,330]],
  antes:[{q:'nina',t:'Facho fino. Acendo a balsa e deixo a onda no escuro.'},{q:'mare',t:'E se a sua mão tremer, eu caio. Não é maldade. É o que onda faz.'},{q:'dalva',t:'Não treme.'},{q:'nina',t:'Aguenta aí, vô. Só mais um minuto.'}],
  depois:[{q:'nina',t:'Vô. Que horas são?'},{q:'bento',t:'0h01. Eu tinha esquecido como era esse número.'},{q:'dalva',t:'Vinte noites de serviço e só posso cobrar uma.'},{q:'nina',t:'Olha. Soltei a luz, e o mar continuou.'}]}
];
// Frases da tela de derrota: serpente, baleia, fantasma, óleo
const DICAS_DERROTA={
 s:['A serpente só anda na luz. Aponte ao lado dela.','Afaste o dedo: facho fino acorda menos gente.','Ela segue o barco mais próximo. Dá para usar isso.','Dalva: "Eu avisei do cunhado."'],
 w:['A baleia vai e volta. Ilumine-a até abrir passagem.','Solte o dedo, veja para onde ela está virada e só então siga.','Dalva: "Ela não viu. Ela nunca vê."'],
 g:['Fantasma anda no escuro. Passe a luz nele de vez em quando.','Quanto mais perto do barco, mais luz o fantasma merece.','Uma boia-lente acesa segura o fantasma por você.'],
 oleo:['Soltar o dedo não gasta óleo. Pense no escuro.','Um facho que pega dois barcos custa o mesmo que um.','Barril: um segundo de luz devolve oito de óleo.','Dalva: "Óleo não dá em árvore. Dá em barril."']
};
// sobra de óleo do solver no fácil e no difícil, na ordem das noites (base das estrelas)
[0.67, 0.59, 0.68, 0.63, 0.6, 0.68, 0.61, 0.64, 0.46, 0.68, 0.66, 0.64, 0.65, 0.67, 0.67, 0.65, 0.59, 0.63, 0.61, 0.62].forEach((b,i)=>NIGHTS[i].bestF=b);
[0.47, 0.35, 0.49, 0.41, 0.37, 0.5, 0.33, 0.43, 0.2, 0.49, 0.47, 0.44, 0.44, 0.46, 0.48, 0.47, 0.48, 0.45, 0.39, 0.49].forEach((b,i)=>NIGHTS[i].bestD=b);
