import{P,S,B,T,GLOW,circ,poly,espuma,vig,INK,curva,rnd}from'./base.mjs';
export function ninaMini(x,y,s){return T(x,y,s,
 P('M-24,60L-20,30H20L24,60Z',{f:'#3b4a78',ow:4,s:[-5,0],h:null})+P('M-30,36C-32,0 -20,-20 0,-20C20,-20 32,0 30,36C10,44 -10,44 -30,36Z',{f:'#f6bd3a',ow:4,s:[-6,-6]})+S('M0,-14V38',INK,3,.5)+
 P([circ(-20,-44,17),circ(16,-46,17),circ(-24,-24,13),circ(-2,-60,18),circ(22,-28,12)],{f:'#4a2136',ow:4,s:[-4,-5],h:null})+P(circ(0,-37,19),{f:'#cf8a5c',ow:3,s:[-3,-4],h:null})+
 P('M-20,-46C-12,-60 14,-60 20,-46C8,-52 -8,-52 -20,-46Z',{f:'#f0603a',ow:3,s:null,h:null})+B(circ(-8,-37,3.2)+circ(7,-37,3.2),INK)+S('M-6,-29q6,5 11,0',INK,2.6)+
 S('M-22,0C-40,4 -52,-10 -54,-30',INK,15)+S('M-22,0C-40,4 -52,-10 -54,-30','#f6bd3a',9)+S('M-54,-34v12',INK,4)+P('M-66,-22h24l3,28h-30Z',{f:'#5b4a5c',ow:3,s:null,h:null})+GLOW(B('M-61,-17h14l3,18h-20Z','#ffe58f')))}
/* a mesma pose da Nina para os outros netos: muda corpo, cabelo, chapéu e cor */
function mini(x,y,s,o){return T(x,y,s,P('M-24,60L-20,30H20L24,60Z',{f:o.calca,ow:4,s:[-5,0],h:null})+(o.tras||'')+P(o.corpo||'M-30,36C-32,0 -20,-20 0,-20C20,-20 32,0 30,36C10,44 -10,44 -30,36Z',{f:o.capa,ow:4,s:[-6,-6],in:o.detalhe||''})+P(circ(0,-37,19,o.alto||19),{f:o.pele,ow:3,s:[-3,-4],h:null,in:o.rosto||''})+B(circ(-8,-37,3.2)+circ(7,-37,3.2),INK)+S('M-6,-29q6,5 11,0',INK,2.6)+(o.frente||'')+
 S('M-22,0C-40,4 -52,-10 -54,-30',INK,15)+S('M-22,0C-40,4 -52,-10 -54,-30',o.manga||o.capa,9)+S('M-54,-34v12',INK,4)+P('M-66,-22h24l3,28h-30Z',{f:'#5b4a5c',ow:3,s:null,h:null})+GLOW(B('M-61,-17h14l3,18h-20Z','#ffe58f')))}
export const MINI={nina:ninaMini,
 lia:(x,y,s)=>mini(x,y,s,{calca:'#5a3350',capa:'#2a9c93',pele:'#85503a',tras:P([circ(-1,-72,15,13),...[0,1,2,3,4].flatMap(i=>[circ(-21-i*1.4,-34+i*12,7),circ(21+i*1.4,-34+i*12,7)])],{f:'#2b1a2e',ow:4,s:[-3,-4],h:null}),
  frente:P('M-20,-36C-22,-62 22,-62 20,-36C12,-50 -12,-50 -20,-36Z',{f:'#2b1a2e',ow:3,s:null,h:null})+P('M-9,-62h18v6h-18Z',{f:'#ffcf6a',ow:2,s:null,h:null})+P('M-20,-20C-8,-14 8,-14 20,-20C24,-8 14,-2 0,-2C-14,-2 -24,-8 -20,-20ZM4,-4h14l2,26h-14Z',{f:'#f0603a',ow:3,s:[-3,-4],h:null})}),
 tito:(x,y,s)=>mini(x,y,s,{calca:'#c9601e',capa:'#f3e6c6',pele:'#e8b08a',alto:21,corpo:'M-25,36C-27,0 -18,-20 0,-20C18,-20 27,0 25,36C10,44 -10,44 -25,36Z',detalhe:B('M-30,14H30V50H-30ZM-17,-24h8V20h-8ZM9,-24h8V20h-8Z','#e8792c'),
  tras:P('M-18,-52L-30,-30L-22,-32L-24,-20L-10,-26H12L25,-20L22,-32L30,-30L18,-52Z',{f:'#a4502a',ow:4,s:null,h:null}),
  frente:P('M-20,-50C-22,-78 6,-84 24,-72C38,-64 38,-52 28,-56C22,-58 20,-54 20,-50Z',{f:'#4a76b4',ow:4,s:[-4,-5]})+P('M-22,-56H22V-45H-22Z',{f:'#f0a03a',ow:3,s:null,h:[2,2]})}),
 caio:(x,y,s)=>mini(x,y,s,{calca:'#3a3550',capa:'#3f8a5c',pele:'#b0744a',corpo:'M-36,36C-39,2 -26,-19 0,-20C26,-19 39,2 36,36C12,44 -12,44 -36,36Z',detalhe:B('M-9,-24L0,40L9,-24Z','#fdf0cf')+B('M-40,18H-10V25H-40ZM10,18H40V25H10Z','#ffd35e'),
  rosto:B('M-20,-33C-10,-22 10,-22 20,-33V-14H-20Z','#2a1220',.4),frente:P([circ(-15,-52,9),circ(-5,-58,10),circ(7,-58,10),circ(16,-51,8),circ(0,-50,8)],{f:'#2a1a22',ow:4,s:null,h:[2,3]})+P('M-15,-20C-6,-14 6,-14 15,-20C16,-10 8,-8 2,-6L0,4L-5,-6C-12,-8 -16,-12 -15,-20Z',{f:'#c8402f',ow:3,s:null,h:null})})};
const grade=d=>S(d,INK,8)+S(d,'#ffcf6a',3.6);
/* pessoa na varanda, no mesmo lugar do farol, com o trecho do corrimão por cima */
export const varanda=id=>`<clipPath id="chao"><path d="M-400,-400H400V90H-400Z"/></clipPath><g clip-path="url(#chao)">${MINI[id](-116,34,.98)}</g>`+grade('M-146,14V90M-112,14V90M-146,14H-76M-146,52H-76');
/* farol: origem = centro da lente (180,505 no mundo) */
export function farol(on){const tw=y=>94+(y-110)*.095;let tij='';const r=rnd(4);
 for(let y=130;y<760;y+=22)for(let k=0;k<3;k++)if(r()>.45)tij+=`M${-tw(y)+20+r()*tw(y)*1.5},${y}h${16+r()*14}`;
 const faixa=(a,b)=>`M${-tw(a)-6},${a}Q0,${a+26} ${tw(a)+6},${a}L${tw(b)+6},${b}Q0,${b+26} ${-tw(b)-6},${b}Z`;
 const corpo=`M-94,104L94,104L${tw(760)},760Q0,800 ${-tw(760)},760Z`;
 return P(corpo,{f:'#fdf0d3',ow:7,s:[-44,0],h:[10,0],in:B(faixa(180,290),'#ee5a34')+B(faixa(400,510),'#ee5a34')+B(faixa(620,730),'#ee5a34')+S(tij,'#9b6a5a',4,.42)+B(`M34,100L${46},800L200,800L200,100Z`,'#3b1550',.16)})+
 [[-22,330],[14,552]].map(([x,y])=>P(`M${x-20},${y+50}V${y}C${x-20},${y-28} ${x+20},${y-28} ${x+20},${y}V${y+50}Z`,{f:'#5b3a3a',ow:5,s:null,h:null})+GLOW(B(`M${x-13},${y+44}V${y+2}C${x-13},${y-17} ${x+13},${y-17} ${x+13},${y+2}V${y+44}Z`,'#ffcf6a'))+S(`M${x},${y-12}V${y+44}M${x-13},${y+14}h26`,'#5b3a3a',4)+S(`M${x-24},${y+54}h48`,INK,9)+S(`M${x-24},${y+53}h48`,'#fdf0d3',4)).join('')+
 // varanda
 P('M-128,92L-94,140H94L128,92Z',{f:'#2a7f86',ow:6,s:[-10,-8],in:S('M-80,96l16,40M-30,96l6,44M30,96l-6,44M80,96l-16,40','#1a5560',5)})+
 // lanterna
 (on?GLOW(B('M-78,-86H78V78H-78Z','#fff1a8')+B(circ(0,0,62),'#fffbe0')):B('M-78,-86H78V78H-78Z','#5f9ca3')+B('M-78,-86H-20L-60,78H-78ZM10,-86H34L-6,78H-30Z','#9fd0cf',.7))+
 (on?x=>GLOW(x):x=>x)(P('M-34,58C-46,20 -46,-24 -30,-58H30C46,-24 46,20 34,58Z',{f:on?'#ffe06a':'#86bcc0',ow:4,ol:on?'#c9832f':INK,s:null,h:null,in:S('M-44,-36H44M-46,-14H46M-46,10H46M-42,34H42',on?'#fffbe0':'#c9ebe6',6)+B(circ(0,0,17,24),on?'#fff':'#dff5f2')}))+
 S('M-78,-86V80M-28,-86V80M28,-86V80M78,-86V80M-78,-4H78',INK,7)+S('M-78,-86V80M78,-86V80','#2a7f86',3)+
 P('M-108,-82C-100,-134 -56,-178 0,-184C56,-178 100,-134 108,-82Z',{f:'#ee5a34',ow:7,s:[-22,-14],in:S('M-50,-84C-44,-130 -22,-168 0,-184M50,-84C44,-130 22,-168 0,-184M0,-84V-184','#a8301f',5)})+P('M-118,-92H118V-74H-118Z',{f:'#2a7f86',ow:5,s:[-6,-6]})+
 P(circ(0,-194,15),{f:'#ffcf6a',ow:5,s:[-4,-4]})+S('M0,-208V-262',INK,7)+P('M-46,-246H30V-262L60,-239L30,-216V-232H-46Z',{f:'#ffcf6a',ow:4,s:null,h:null})+
 S('M-146,14V94M-112,14V94M112,14V94M146,14V94M-146,14H-76M76,14H146M-146,52H-76M76,52H146',INK,8)+S('M-146,14V94M-112,14V94M112,14V94M146,14V94M-146,14H-76M76,14H146M-146,52H-76M76,52H146','#ffcf6a',3.6)+P('M-156,86H156V104H-156Z',{f:'#fdf0d3',ow:5,s:[-6,-6]})}
const mato=(x,y,s,c='#2f7d5b')=>T(x,y,s,P('M-40,10C-50,-10 -34,-14 -30,-34C-22,-22 -18,-24 -10,-50C0,-30 4,-28 14,-42C18,-24 26,-24 40,-26C32,-10 44,-4 40,10Z',{f:c,ow:4,s:[-5,-6]}));
const pedra=(x,y,s,c='#6f5a78',v=0)=>T(x,y,s,P(v?'M-70,40L-60,-10L-20,-44L26,-34L64,2L76,40Z':'M-60,40L-66,4L-34,-30L18,-26L56,8L60,40Z',{f:c,ow:5/Math.abs(s),s:[-12,-14],in:B(v?'M-60,-10L-20,-44L26,-34L6,-6L-30,4Z':'M-66,4L-34,-30L18,-26L0,-2L-36,8Z','#a48aa0',.8)+S(v?'M6,-6L18,40M-30,4L-36,40':'M0,-2L14,40','#3b2550',4,.6)}));
function casa(x,y,w,h,cor,tel,o={}){const p=h+w*.36;return P(`M${x},${y}V${y-h}L${x+w/2},${y-p}L${x+w},${y-h}V${y}Z`,{f:cor,ow:5,s:[-14,-4],in:S(`M${x+6},${y-h*.35}h${w*.24}M${x+w*.6},${y-h*.15}h${w*.22}`,INK,3,.25)+B(`M${x},${y-12}h${w}v14h${-w}Z`,INK,.25)})+
 P(`M${x-14},${y-h+8}L${x+w/2},${y-p-22}L${x+w+14},${y-h+8}L${x+w+6},${y-h+22}L${x+w/2},${y-p+4}L${x-6},${y-h+22}Z`,{f:tel,ow:5,s:[-6,-7]})+
 (o.porta==null?'':P(`M${x+o.porta},${y}v-46q0,-14 14,-14t14,14v46Z`,{f:'#6b3a2e',ow:4,s:[-4,-3],h:null})+B(circ(x+o.porta+21,y-24,3),'#ffcf6a'))+(o.j||[]).map(([a,b])=>vig(x+a,y-b,26,28)).join('')}
const cais=(a,b,y)=>{let s='';for(let x=a+20;x<b;x+=74)s+=P(`M${x},${y+6}h18v104h-18Z`,{f:'#6b3a2e',ow:4,s:[-6,0],h:null});
 s+=P(`M${a},${y-8}H${b}V${y+18}H${a}Z`,{f:'#b8774a',ow:5,s:[-4,-9],in:S(Array.from({length:Math.ceil((b-a)/30)},(_,i)=>`M${a+i*30},${y-8}v28`).join(''),'#6b3a2e',3.5)});return s};
const poste=(x,y)=>S(`M${x},${y}V${y-92}q0,-16 18,-16`,INK,9)+S(`M${x},${y}V${y-92}q0,-16 18,-16`,'#7a8a92',4)+P(`M${x+8},${y-108}h22l6,28h-34Z`,{f:'#5b4a5c',ow:3,s:null,h:null})+GLOW(B(`M${x+12},${y-104}h14l4,20h-22Z`,'#ffe58f')+B(circ(x+19,y-92,40),'#ffd873',.16));
const coqueiro=(x,y,s,r=0)=>T(x,y,s,P('M-12,0C-6,-60 -2,-110 16,-160L30,-158C18,-110 14,-60 14,0Z',{f:'#a9714a',ow:5,s:[-6,0],h:[3,0],in:S('M-14,-24l28,6M-10,-52l26,6M-6,-80l26,6M0,-108l26,6M6,-134l24,6','#6b3a2e',4)})+
 [[-150,'#2c7a58'],[-28,'#2c7a58'],[-196,'#3f9a68'],[16,'#3f9a68'],[-100,'#4fb07a'],[-60,'#4fb07a']].map(([a,c])=>`<g transform="translate(24,-162) rotate(${a})">${P('M0,-6C30,-34 78,-30 112,18L96,8L94,22L78,6L72,20L58,2L50,14L38,0L28,10L18,2L0,8Z',{f:c,ow:4,s:[0,-8],h:[0,4]})}</g>`).join('')+P([circ(14,-154,9),circ(32,-152,9)],{f:'#8a4f33',ow:4,s:[-3,-3],h:null}),r);
const barraca=(x)=>S(`M${x},46v-70M${x+76},46v-70`,INK,7)+P(`M${x-14},-22L${x+4},-54H${x+72}L${x+90},-22Z`,{f:'#fdf0d3',ow:4,s:[-4,-7],in:B(`M${x+8},-60h16l-6,44h-22ZM${x+42},-60h16l4,44h-20Z`,'#ee5a34')});
/* vila esquerda: palafitas sobre o cais; origem no fim do cais (46,492) */
export function vilaE(){return coqueiro(-440,70,1.15,-6)+casa(-620,52,130,86,'#7fae7a','#a8432e',{porta:16,j:[[78,60]]})+casa(-372,52,122,112,'#6fc0c4','#b8482e',{j:[[16,84],[80,84],[80,42]],porta:20})+casa(-246,52,104,76,'#f0a83a','#8f3a34',{porta:58,j:[[16,56]]})+
 cais(-660,132,58)+poste(98,56)+S('M-140,-12C-120,4 -96,6 -78,-4',INK,3)+P('M-122,50v-40h40v40Z',{f:'#c9832f',ow:4,in:S('M-122,10l40,40M-82,10l-40,40','#7a4a20',4)})+P('M-80,50v-28h30v28Z',{f:'#8a5236',ow:4,in:S('M-80,34h32','#fdf0d3',4)})+S('M56,54q10,-22 24,-10',INK,7)+S('M56,54q10,-22 24,-10','#e8d2a0',3.5)+
 [-640,-566,-492,-418,-344,-270,-196,-122,-48,26,100].map((x,i)=>espuma(x-10,x+28,158,12,i+2)).join('')+pedra(-330,196,1.1)+pedra(-250,214,.8,'#7d6684',1)+mato(-410,200,1.1,'#3f8f62')}
/* vila direita (origem 314,492): capela e barraca de peixe sobre o cais */
export function vilaD(){return coqueiro(420,70,1.15,4)+casa(470,52,130,90,'#d9809a','#a8432e',{porta:80,j:[[18,62]]})+
 P('M236,52V-36H340V52Z',{f:'#fdf0d3',ow:5,s:[-14,0]})+P('M222,-28L288,-78L354,-28L344,-14L288,-54L232,-14Z',{f:'#b8482e',ow:5,s:[-6,-7]})+P('M262,-40V-128H314V-40Z',{f:'#fdf0d3',ow:5,s:[-12,0]})+P('M250,-124L288,-178L326,-124Z',{f:'#2a7f86',ow:5,s:[-10,-6]})+S('M288,-178v-28M278,-194h20',INK,6)+P('M275,-78v-20c0,-18 26,-18 26,0v20Z',{f:'#3b2a4a',ow:4,s:null,h:null})+P('M280,-80c0,-20 16,-20 16,0Z',{f:'#ffcf6a',ow:3,s:null,h:null})+P('M274,52v-44c0,-18 28,-18 28,0v44Z',{f:'#6b3a2e',ow:4,h:null})+vig(244,-6,20,28)+vig(312,-6,20,28)+
 barraca(130)+P('M126,52v-26h84v26Z',{f:'#8a5236',ow:4,in:S('M126,38h84','#6b3a2e',3)})+P('M136,28q14,-16 30,0q-14,10 -30,0ZM170,26q12,-14 28,0q-14,10 -28,0Z',{f:'#9fd4dc',ow:3,s:[-3,-4],h:null})+
 cais(-132,660,58)+poste(-128,56)+P('M52,50v-36h38v36Z',{f:'#c9832f',ow:4,in:S('M52,32h38','#7a4a20',4)})+T(-66,34,1,P(circ(0,0,20,17),{f:'#e8d2a0',ow:4,s:[-5,-5]})+S('M-14,-8q14,8 28,0M-18,2q18,8 36,0','#a07a48',4))+
 [-112,-38,36,110,184,258,332,406,480,554,628].map((x,i)=>espuma(x-10,x+28,158,12,i+5)).join('')+pedra(300,196,1.1)+pedra(220,214,.8,'#7d6684',1)+mato(380,200,1.1,'#3f8f62')}
/* ilha e costa da frente: origem (180,505); 720 de mundo de largura */
export function costa(){let g='';const r=rnd(12);
 const fundo=[];for(let x=-2900;x<=2900;x+=145)fundo.push([x,Math.abs(x)<700?330+r()*24:210+r()*60]);
 g+=P(curva([...fundo,[2900,1100],[-2900,1100]],true),{f:'#3c8a6a',ow:6,s:[0,-26],h:[0,9],in:Array.from({length:120},()=>{const x=-2900+r()*5800,y=280+r()*200;return S(`M${x},${y}q5,-20 -4,-30M${x+8},${y}q2,-16 10,-24`,'#27644f',5,.7)}).join('')});
 const f3=[];for(let x=-2900;x<=2900;x+=170)f3.push([x,Math.abs(x)<640?470:330+r()*60]);
 g+=P(curva([...f3,[2900,1100],[-2900,1100]],true),{f:'#4fa070',ow:4,s:[0,-20],h:[0,8],in:Array.from({length:90},()=>{const x=-2900+r()*5800,y=400+r()*150;return S(`M${x},${y}q5,-20 -4,-30M${x+8},${y}q2,-16 10,-24`,'#2f7a5e',5,.7)}).join('')});
 for(const[x,y,k,q]of[[-1180,360,1.5,-5],[-1010,400,1.1,8],[1060,370,1.5,6],[1240,390,1.2,-6],[-2100,350,1.6,4],[2050,360,1.6,-4],[-760,440,.9,-8]])g+=coqueiro(x,y,k,q);
 for(const[x,y,k]of[[-900,440,1.3],[-640,520,1.2],[720,480,1.3],[900,440,1],[-1330,430,1.4],[1380,430,1.3]])g+=mato(x,y,k,'#3f8f62');
 g+=casa(760,470,120,80,'#e0c26a','#a8432e',{porta:16,j:[[72,56]]})+S('M822,476C800,540 900,560 860,640',INK,30,.25)+S('M822,476C800,540 900,560 860,640','#d9b98a',22);
 // rochedo do farol
 g+=P('M-520,900L-500,610L-420,560L-350,470L-262,452L-190,384L-90,372L70,366L186,392L250,448L352,470L420,566L506,620L530,900Z',{f:'#7a627f',ow:8,s:[-30,-34],in:
  B('M-350,470L-262,452L-190,384L-90,372L70,366L186,392L250,448L160,470L40,450L-60,476L-180,470L-240,520L-340,530Z','#a98fa6')+B('M-180,470L-60,476L-90,600L-170,680L-240,520ZM40,450L160,470L190,580L120,700L30,600Z','#8d7391')+
  S('M-180,470L-240,520L-170,680M-60,476L-90,600L-50,760M40,450L30,600L120,700M160,470L190,580L300,640M-420,560L-330,620L-350,760M352,470L330,580','#452c58',6,.6)+
  B('M-250,440C-150,350 170,346 250,446C200,430 170,440 140,424C90,440 40,410 -10,430C-60,410 -110,440 -150,424C-190,440 -220,430 -250,440Z','#4fa070')});
 g+=mato(-190,420,1.1,'#3f8f62')+mato(196,430,1.2,'#3f8f62')+mato(-330,520,1)+mato(330,520,1.1);
 // escada
 for(let i=0;i<9;i++)g+=P(`M${-46-i*5+Math.sin(i)*8},${400+i*36}h${96+i*9}v22h${-96-i*9}Z`,{f:'#d9c3a4',ow:4,s:[-5,-9]});
 // casinha do faroleiro
 g+=casa(150,470,130,74,'#6fb8c0','#a8432e',{porta:18,j:[[80,54]]});
 const f2=[];for(let x=-2900;x<=2900;x+=130)f2.push([x,Math.abs(x)<420?800+r()*40:560+r()*110]);
 g+=P(curva([...f2,[2900,1300],[-2900,1300]],true),{f:'#235b57',ow:7,s:[0,-24],h:[0,8]});
 for(let x=-2840;x<2900;x+=150+r()*120)if(Math.abs(x)>470)g+=r()>.5?mato(x,620+r()*50,1.3+r()*.6,'#2f7a5e'):pedra(x,620+r()*40,1.1+r()*.5,'#5d4c70',r()>.5?1:0);
 return g}
/* céu + mar pintados; 400x830 de mundo, origem no topo esquerdo; horizonte a y=46 do mundo (236*8 un. abaixo do topo) */
export function fundo(luz){const HZ=236*8,W=3200,H=6640,r=rnd(77);let s='';
 const dia=luz=='dia',ceu=dia?['#5fb9c9','#ffd9a0','#ff9a6a']:luz?['#1f7f8f','#5fc0b0','#ffe2a0']:['#061820','#0c2c37','#1e5058'],mar=dia?['#ffd9a0','#7fd6bd','#35b0a6','#1f8f98']:luz?['#8fe0c4','#3fb8a8','#1f938f','#167a80']:['#1b4954','#123943','#0d2c36','#0a232c'];
 s+=`<defs><linearGradient id="ceu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${ceu[0]}"/><stop offset=".7" stop-color="${ceu[1]}"/><stop offset="1" stop-color="${ceu[2]}"/></linearGradient><linearGradient id="mar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${mar[0]}"/><stop offset=".18" stop-color="${mar[1]}"/><stop offset=".6" stop-color="${mar[2]}"/><stop offset="1" stop-color="${mar[3]}"/></linearGradient></defs><rect width="${W}" height="${HZ+20}" fill="url(#ceu)"/>`;
 for(let i=0;i<(dia?0:110);i++){const x=r()*W,y=r()*r()*(HZ-120),q=2+r()*5;s+=B(r()>.86?`M${x},${y-q*2.6}L${x+q*.6},${y-q*.6}L${x+q*2.6},${y}L${x+q*.6},${y+q*.6}L${x},${y+q*2.6}L${x-q*.6},${y+q*.6}L${x-q*2.6},${y}L${x-q*.6},${y-q*.6}Z`:circ(x,y,q),luz?'#fff6cf':'#bfe0dc',.35+r()*.55)}
 // serras (casam nas bordas para o espelho)
 const serra=(h,cor,sd,op)=>{const q=rnd(sd),a=[];for(let x=-100;x<=W+100;x+=130)a.push([x,HZ-h*(.35+q()*.75)]);return B(curva(a)+`L${W+100},${HZ+20}L-100,${HZ+20}Z`,cor,op)};
 s+=serra(210,dia?'#e08a78':luz?'#6cbcae':'#17424d',5,.8)+serra(120,dia?'#a8607a':luz?'#3f9c96':'#10343f',9,1);
 s+=`<rect y="${HZ}" width="${W}" height="${H-HZ}" fill="url(#mar)"/>`+S(`M0,${HZ+3}H${W}`,luz?'#fff3c4':'#4d8a8e',7,.8);
 // faixas de vaga pintadas
 for(let k=0;k<22;k++){const u=k/22,y=HZ+30+Math.pow(u,1.25)*(H-HZ),am=10+u*34,a=[],b=[];const f=r()*9;for(let x=-160;x<=W+160;x+=160){const z=y+Math.sin(x*.004*(1.6-u)+f)*am+(r()-.5)*am*.8;a.push([x,z]);b.unshift([x,z+30+am*1.5+(r()-.5)*am])}
  s+=B(curva(a)+'L'+curva(b).slice(1)+'Z',k%2?(luz?'#b9f2dc':'#2b6470'):(luz?'#0f6d78':'#071c25'),k%2?.16:.17)+S(curva(a),luz?'#d9fff0':'#4f8f96',3+u*3,.2)}
 for(let i=0;i<420;i++){const u=Math.pow(r(),.8),y=HZ+20+u*(H-HZ),x=r()*W,w=(18+r()*50)*(.4+u);s+=S(`M${x-w},${y}q${w*.5},${-w*.24} ${w},0t${w},0`,luz?(r()>.5?'#d9fff0':'#11707a'):(r()>.5?'#3f7d86':'#081e27'),2.5+u*3,.18+r()*.22)}
 return s}
export{mato,pedra,casa};
