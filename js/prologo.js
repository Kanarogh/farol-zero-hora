// Prólogo: quem é a gente e como chegou, antes da noite 1. Quatro cenas montadas com os mesmos assets do jogo.
// Textos sem gênero: servem para qualquer protagonista. Não contam nada que a história só revela depois.
const PROLOGO=[
 {c:'carta',t:'Bento, seu avô, cuida sozinho do farol de uma ilha no meio do nada. Ele te convidou por carta. Telefone, diz ele, é moda passageira.'},
 {c:'mar',t:'E você foi. Atravessou o mar de noite e só lembra do farol brilhando ao longe. Em que barco? Boa pergunta.'},
 {c:'cais',t:'Acordou no cais da ilha, com o casaco pingando e nenhuma explicação. O relógio da torre marca meia-noite. Pelo menos ele funciona.'},
 {c:'farol',t:'No farol, luz apagada e nem sinal do Bento. Só um café ainda quente na mesa. Alguém vai ter que cuidar da lâmpada. Adivinha quem.'}];
let prologando=null;
const RP={};function foto(n){if(!(n in RP)){RP[n]=null;const i=new Image();i.onload=()=>RP[n]=i;i.src=`assets/${n}.webp`}return RP[n]}
const retratoP=()=>foto('ret-'+heroi()+'-seria');
const sorte=i=>{const x=Math.sin(i*127.1+3.7)*43758.5453;return x-Math.floor(x)};
const CENAS={
 fundo(q,a=0){const G=q.createLinearGradient(0,0,0,400);G.addColorStop(0,'#071c25');G.addColorStop(.62,'#123c48');G.addColorStop(1,'#0c2a33');q.fillStyle=G;q.fillRect(-500,-160,1360,760);q.fillStyle='#fdf3d3';for(let i=0;i<150;i++){q.globalAlpha=.2+.55*sorte(i+500);const e=sorte(i+900)>.85?2.3:1.3;q.fillRect(-300+sorte(i)*960,-80+sorte(i+200)*(275-a),e,e)}q.globalAlpha=1},
 agua(q,y,t){const G=q.createLinearGradient(0,y,0,400);G.addColorStop(0,'#17505c');G.addColorStop(1,'#0a2831');q.fillStyle=G;q.fillRect(-500,y,1360,700-y);q.strokeStyle='#4f9aa0';q.lineWidth=1.5;q.lineCap='round';q.globalAlpha=.5;q.beginPath();for(let i=0;i<110;i++){const x=-300+sorte(i+40)*960+Math.sin(t*1.1+i)*4,Y=y+9+sorte(i+80)*(480-y),w=5+(i%4)*3;q.moveTo(x-w,Y);q.quadraticCurveTo(x,Y-3,x+w,Y)}q.stroke();q.globalAlpha=1},
 carta(q,t){q.fillStyle='#3a2230';q.fillRect(-500,-160,1360,760);q.strokeStyle='#2c1826';q.lineWidth=3;for(let y=-90;y<560;y+=62){q.beginPath();q.moveTo(-500,y-5);q.lineTo(860,y+9);q.stroke()}
  const L=q.createRadialGradient(180,170,20,180,170,270);L.addColorStop(0,`rgba(255,205,120,${.42+.03*Math.sin(t*5)})`);L.addColorStop(1,'rgba(255,190,100,0)');q.fillStyle=L;q.fillRect(-500,-160,1360,760);
  q.save();q.translate(104,128);q.rotate(-.1);q.fillStyle='#1d0f1a66';q.fillRect(-67,-82,142,176);q.fillStyle='#fdf6e2';q.fillRect(-72,-88,142,176);q.fillStyle='#1c5560';q.fillRect(-62,-78,122,124);const b=foto('ret-bento');if(b)q.drawImage(b,-62,-72,122,118);q.fillStyle='#5a3340';q.font='italic 700 17px "Alegreya Sans",system-ui,sans-serif';q.textAlign='center';q.fillText('Vô Bento',0,73);q.restore();
  q.save();q.translate(224,284);q.rotate(.06);q.fillStyle='#1d0f1a66';q.fillRect(-95,-70,200,160);q.fillStyle='#fdf0cf';q.beginPath();q.moveTo(-100,-78);q.lineTo(98,-76);q.lineTo(100,82);q.lineTo(-98,80);q.fill();q.strokeStyle='#d9c08e';q.lineWidth=1.2;q.beginPath();q.moveTo(-100,20);q.lineTo(99,21);q.stroke();q.fillStyle='#4a2c3a';q.textAlign='left';q.font='italic 700 21px "Alegreya Sans",system-ui,sans-serif';[nomeDoJogo()+',','aqui é sossegado.','Traga casaco.'].forEach((s,i)=>q.fillText(s,-84,-48+i*27,172));q.font='italic 700 18px "Alegreya Sans",system-ui,sans-serif';q.fillText('Seu avô, Bento',-40,58,126);q.restore()},
 mar(q,t){CENAS.fundo(q);sp('lua',0,70,70,1,1.5,0,q);const a=Math.PI+.34*Math.sin(t*.45)-.1,X=292,Y=170;
  CENAS.agua(q,232,t);const G=q.createRadialGradient(X,Y,4,X,Y,330);G.addColorStop(0,'#fff3bde0');G.addColorStop(.4,'#8fe0c266');G.addColorStop(1,'#8fe0c200');q.fillStyle=G;q.beginPath();q.moveTo(X,Y);q.arc(X,Y,330,a-.13,a+.13);q.fill();
  q.fillStyle='#0b262e';q.beginPath();q.moveTo(212,240);q.quadraticCurveTo(250,214,300,216);q.quadraticCurveTo(350,214,420,240);q.fill();sp('farol-luz',1,X,Y,1,.62,0,q);
  sp('barco-escuro',0,96+t*1.6,296+Math.sin(t*1.4)*3,1,1.7,Math.sin(t*1.1)*.04,q)},
 cais(q,t){CENAS.fundo(q);sp('nuvem',0,70,72,1,1.6,0,q);sp('nuvem',1,300,48,1,1.3,0,q);CENAS.agua(q,212,0);
  // torre do relógio, parada na meia-noite
  q.fillStyle='#17323d';q.strokeStyle='#23142e';q.lineWidth=4;q.beginPath();q.moveTo(212,250);q.lineTo(218,72);q.lineTo(302,72);q.lineTo(308,250);q.closePath();q.fill();q.stroke();q.fillStyle='#7a3b35';q.beginPath();q.moveTo(206,74);q.lineTo(260,22);q.lineTo(314,74);q.closePath();q.fill();q.stroke();
  const L=q.createRadialGradient(260,122,8,260,122,74);L.addColorStop(0,'#ffe9a388');L.addColorStop(1,'#ffe9a300');q.fillStyle=L;q.fillRect(180,40,170,170);q.fillStyle='#fdf0cf';q.beginPath();q.arc(260,122,31,0,TAU);q.fill();q.stroke();q.strokeStyle='#23142e';q.lineWidth=2;q.beginPath();for(let i=0;i<12;i++){const a=i*TAU/12;q.moveTo(260+Math.sin(a)*24,122-Math.cos(a)*24);q.lineTo(260+Math.sin(a)*28,122-Math.cos(a)*28)}q.stroke();q.lineCap='round';q.lineWidth=4.5;q.beginPath();q.moveTo(260,122);q.lineTo(260,107);q.stroke();q.strokeStyle='#e4532c';q.lineWidth=2.6;q.beginPath();q.moveTo(260,122);q.lineTo(260+(t%2<.12?.8:0),98);q.stroke();
  const r=retratoP();if(r){q.drawImage(r,14,58,232,232*r.naturalHeight/r.naturalWidth)}
  q.fillStyle='#4a2f33';q.strokeStyle='#23142e';q.lineWidth=3;for(let i=-10;i<20;i++){q.beginPath();q.rect(-14+i*44,250,43,320);q.fill();q.stroke()}q.fillStyle='#6a4540';q.fillRect(-500,244,1360,16);q.strokeRect(-500,244,1360,16);
  q.fillStyle='#bfeaf0';for(let i=0;i<7;i++){const u=(t*.8+i*.37)%1;q.globalAlpha=.8*(1-u);q.beginPath();q.arc(66+i*24,262+u*44,2.4,0,TAU);q.fill()}q.globalAlpha=1},
 farol(q,t){CENAS.fundo(q,20);sp('lua',0,72,64,1,1.5,0,q);sp('nuvem',0,96+Math.sin(t*.2)*4,96,1,1.7,0,q);sp('nuvem',1,310,70,1,1.4,0,q);CENAS.agua(q,262,0);q.fillStyle='#0b262e';q.beginPath();q.moveTo(-40,600);q.quadraticCurveTo(90,318,205,322);q.quadraticCurveTo(330,318,470,600);q.fill();sp('farol-escuro',0,196,146,1,2.1,0,q)}};
function prologo(fim){const el=$('prologo'),cn=$('pcena'),q=cn.getContext('2d'),tx=$('ptxt');let i=-1,n=0,tm=0,t0=0,vivo=true;
 const calmo=matchMedia('(prefers-reduced-motion:reduce)').matches;
 const completa=()=>{clearInterval(tm);n=PROLOGO[i].t.length;tx.textContent=PROLOGO[i].t;el.classList.add('pronto')};
 const acaba=()=>{if(!vivo)return;vivo=false;clearInterval(tm);prologando=null;el.hidden=true;fim()};
 const segue=()=>{if(i>=0&&n<PROLOGO[i].t.length)return completa();if(++i>=PROLOGO.length)return acaba();n=0;t0=performance.now();el.classList.remove('pronto');cn.classList.remove('entra');void cn.offsetWidth;cn.classList.add('entra');
  $('ppontos').innerHTML=PROLOGO.map((_,k)=>`<i class="${k<=i?'on':''}"></i>`).join('');if(i==3&&typeof tone=='function')tone(98,2.2,'triangle',.12,0,0,null,1);
  const s=PROLOGO[i].t,v=document.createTextNode(''),r=document.createElement('span');tx.textContent='';r.textContent=s;tx.append(v,r);if(calmo)return completa();
  tm=setInterval(()=>{v.data=s.slice(0,++n);r.textContent=s.slice(n);if(n>=s.length)completa()},24)};
 const quadro=()=>{if(!vivo||prologando!==eu)return;const w=cn.clientWidth,h=cn.clientHeight,d=Math.min(2,devicePixelRatio||1);if(w&&h){if(cn.width!=Math.round(w*d)||cn.height!=Math.round(h*d)){cn.width=Math.round(w*d);cn.height=Math.round(h*d)}
   const k=Math.min(w/360,h/400),t=calmo?0:(performance.now()-t0)/1000,z=k*(1+Math.min(.05,t*.005));q.setTransform(d*z,0,0,d*z,d*(w-360*z)/2,d*(h-400*z)/2);CENAS[PROLOGO[i].c](q,t)}requestAnimationFrame(quadro)};
 const eu=prologando={segue,acaba,para(){vivo=false;clearInterval(tm);el.hidden=true}};el.hidden=false;segue();quadro()}
$('prologo').addEventListener('click',e=>{if(!prologando)return;audio();e.target.closest('#ppula')?prologando.acaba():prologando.segue()});
addEventListener('keydown',e=>{if(!prologando)return;if((e.key==' '||e.key=='Enter')&&e.target.id!='ppula'){e.preventDefault();prologando.segue()}else if(e.key=='Escape')prologando.acaba()});
