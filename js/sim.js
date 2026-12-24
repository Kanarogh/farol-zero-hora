// Dono: agente de JOGABILIDADE
// Regras do jogo, sem nada de desenho. Mundo de 360 x 620.
const L={x:180,y:505},DL=[46,492],DR=[314,492];
const beamTo=(x,y)=>{const R=Math.min(560,Math.max(95,Math.hypot(x-L.x,y-L.y)+42));return{a:Math.atan2(y-L.y,x-L.x),R,h:Math.min(.95,28000/(R*R))}};
function mkBoat(p,s,tipo){return{p,tipo:tipo||null,s:s||34,i:1,x:p[0][0],y:p[0][1],dir:p[1][0]<p[0][0]?-1:1,t:0,done:false,sunk:false}}
// Contato em elipse (meia largura, meia altura), do tamanho do casco desenhado com uma folga a favor do jogador
const HIT={s:[21,17],w:[37,19],g:[24,16]};
const bate=(m,o)=>{const h=HIT[m.k];return Math.hypot((o.x-m.x)/h[0],(o.y-m.y)/h[1])<1};
// A serpente precisa de ALERTA segundos de luz antes de nadar; m.alerta vai de 0 a 1 e baixa devagar no escuro
const ALERTA=.35;
// dificuldade: o óleo, v velocidade dos monstros, al aviso da serpente (s), r intervalo dos raios
const DIF=[{n:'Fácil',o:1.35,v:.78,al:.6,r:1.35},{n:'Médio',o:1,v:1,al:ALERTA,r:1},{n:'Difícil',o:.86,v:1.13,al:.2,r:.85}];
function mkGame(N,d=1){const D=DIF[d]||DIF[1],o=d==2&&N.c?.96:D.o;return{t:0,oil:N.oil*o,max:N.oil*o,al:D.al,dv:D.v,dol:D.o,need:N.b.length,saved:0,lost:0,
 boats:N.b.map((p,i)=>mkBoat(p,N.v&&N.v[i],N.tb&&N.tb[i])),rocks:(N.r||[]).map(([x,y,r,X,Y])=>({x,y,r,A:[x,y],B:[X,Y],to:1,t:0})),
 cans:(N.c||[]).map(([x,y])=>({x,y,f:0,t:0})),lens:(N.l||[]).map(([x,y])=>({x,y,on:false,t:0})),storm:(N.storm||0)*D.r,bolt:(N.storm||0)*D.r,flash:0,
 mons:[...(N.s||[]).map(([x,y])=>({k:'s',x,y,hx:x,hy:y,v:42*D.v,t:0,dir:1,alerta:0})),
  ...(N.w||[]).map(([x,y,X,Y])=>({k:'w',x,y,A:[x,y],B:[X,Y],to:1,v:46*D.v,t:0,dir:X>x?1:-1})),
  ...(N.g||[]).map(([x,y,v])=>({k:'g',x,y,hx:x,hy:y,v,t:0,dir:-1}))]}}
// bóia-lente: quando o facho a toca, ilumina um círculo de raio LR em volta dela
const LR=78;
function lit(g,b,x,y){if(!b)return false;if(g.flash>0||cone(g,b,x,y))return true;for(const l of g.lens)if(l.on&&Math.hypot(l.x-x,l.y-y)<LR)return true;return false}
function cone(g,b,x,y){
 const dx=x-L.x,dy=y-L.y,d=Math.hypot(dx,dy);if(d>b.R)return false;
 let a=Math.atan2(dy,dx)-b.a;a=Math.atan2(Math.sin(a),Math.cos(a));if(Math.abs(a)>b.h)return false;
 for(const r of g.rocks){const u=((r.x-L.x)*dx+(r.y-L.y)*dy)/(d*d);if(u>0&&u<1&&Math.hypot(L.x+dx*u-r.x,L.y+dy*u-r.y)<r.r&&Math.hypot(x-r.x,y-r.y)>r.r)return false}
 return true}
// Avança o mundo. Sem luz (b nulo) nada acontece. Devolve os eventos do passo.
function step(g,b,dt){
 const ev=[];if(!b||g.oil<=0)return ev;
 g.t+=dt;g.oil-=dt;
 if(g.storm){if(g.flash>0)g.flash-=dt;else if((g.bolt-=dt)<=0){g.flash=.9;g.bolt=g.storm;ev.push({e:'bolt'})}}
 for(const l of g.lens){l.on=cone(g,b,l.x,l.y);if(l.on)l.t+=dt}
 for(const o of g.boats){if(o.done||o.sunk)continue;
  if((o.lit=lit(g,b,o.x,o.y))){o.t+=dt;let m=o.s*dt;
   while(m>0&&o.i<o.p.length){const q=o.p[o.i],dx=q[0]-o.x,dy=q[1]-o.y,d=Math.hypot(dx,dy);if(Math.abs(dx)>4)o.dir=Math.sign(dx);
    if(d<=m){o.x=q[0];o.y=q[1];o.i++;m-=d}else{o.x+=dx/d*m;o.y+=dy/d*m;m=0}}
   if(o.i>=o.p.length){o.done=true;o.ordem=++g.saved;ev.push({e:'dock',x:o.x,y:o.y})}}}
 for(const c of g.cans)if(!c.got&&(c.lit=lit(g,b,c.x,c.y))){c.t+=dt;c.f+=dt/1.1;if(c.f>=1){c.got=true;g.oil=Math.min(g.max+8,g.oil+8);ev.push({e:'can',x:c.x,y:c.y})}}
 for(const o of g.rocks)if(lit(g,b,o.x,o.y)){o.t+=dt;const q=o.to?o.B:o.A,dx=q[0]-o.x,dy=q[1]-o.y,d=Math.hypot(dx,dy);if(d<1)o.to^=1;else{const p=Math.min(d,22*dt);o.x+=dx/d*p;o.y+=dy/d*p}}
 for(const m of g.mons){const on=lit(g,b,m.x,m.y);if(on&&!m.lit&&m.k!='g'&&!(m.alerta>.4))ev.push({e:'wake',k:m.k});m.lit=on;
  if(m.k=='s')m.alerta=on?Math.min(1,m.alerta+dt/g.al):Math.max(0,m.alerta-dt);
  if(m.k=='g'?!on:on){m.t+=dt;
   if(m.k=='w'){const q=m.to?m.B:m.A,dx=q[0]-m.x,dy=q[1]-m.y,d=Math.hypot(dx,dy);if(d<1)m.to^=1;else{const p=Math.min(d,m.v*dt);m.dir=Math.sign(dx)||m.dir;m.x+=dx/d*p;m.y+=dy/d*p}}
   else if(m.k=='g'||m.alerta>.999){let n=null,nd=1e9;for(const o of g.boats)if(!o.done&&!o.sunk){const d=Math.hypot(o.x-m.x,o.y-m.y);if(d<nd){nd=d;n=o}}
    if(n&&nd>1){if(Math.abs(n.x-m.x)>3)m.dir=Math.sign(n.x-m.x);const p=Math.min(nd,m.v*dt);m.x+=(n.x-m.x)/nd*p;m.y+=(n.y-m.y)/nd*p}}}
  for(const o of g.boats)if(!o.done&&!o.sunk&&bate(m,o)){o.sunk=true;g.lost++;ev.push({e:'sink',k:m.k,x:o.x,y:o.y});if(m.hx!=null){m.x=m.hx;m.y=m.hy;m.lit=false;if(m.k=='s')m.alerta=0;break}}}
 if(g.oil<=0){g.oil=0;ev.push({e:'dry'})}
 return ev}

/* ---------- mira: do dedo para o facho ---------- */
const MIRA0=30,MIRA1=62;
// Transforma o dedo (coordenadas do mundo) num ponto de mira estável. ang = ângulo atual do facho (ou null).
// Perto do farol o ângulo do dedo salta com qualquer tremor: dentro de MIRA0 mantém o ângulo, até MIRA1 vai liberando.
// Abaixo da linha do farol só há terra: o facho deita para o lado do dedo em vez de iluminar a areia.
function miraDe(x,y,ang,extra=0,dt=1/60){
 const dx=x-L.x,dy=y-L.y,d=Math.hypot(dx,dy);let a=d>.01?Math.atan2(dy,dx):-Math.PI/2;
 if(ang==null){if(d<MIRA0)a=-Math.PI/2}
 else{let k=Math.min(1,Math.max(0,(d-MIRA0)/(MIRA1-MIRA0)));k=k*k*(3-2*k);k=1-Math.pow(1-k,dt*60);let e=a-ang;e=Math.atan2(Math.sin(e),Math.cos(e));a=ang+e*k}
 a=Math.atan2(Math.sin(a),Math.cos(a));const B=.12;
 if(a>B&&a<Math.PI-B){const m=Math.PI/2,lado=ang!=null&&Math.abs(a-m)<.35?(Math.cos(ang)<0?-1:1):(a>m?-1:1);a=lado<0?Math.PI-B:B}
 const R=d+extra;return{x:L.x+Math.cos(a)*R,y:L.y+Math.sin(a)*R}}

/* ---------- final: o tempo voltou a andar ----------
   soltaOMar(g) prepara o mundo depois da última vitória e passeio(g,dt) o move sem facho e sem afundar ninguém.
   g.livre = true; cada barco salvo ganha o.cais=true e x,y de uma vaga (o último a chegar fica na ponta da doca). */
function soltaOMar(g){g.livre=true;g.flash=0;
 for(const d of[DL,DR]){const s=d==DL?1:-1,F=g.boats.filter(o=>o.done&&(o.p.at(-1)[0]<L.x)==(s>0)).sort((a,b)=>(b.ordem||0)-(a.ordem||0));
  F.forEach((o,k)=>{o.cais=true;o.x=d[0]+s*36*k;o.y=d[1]-5*k;o.dir=-s})}
 for(const m of g.mons){m.lit=false;m.px=m.x;m.py=m.y;m.pt=0;if(m.k=='s')m.alerta=1}
 for(const l of g.lens)l.on=false}
function passeio(g,dt){
 for(const o of g.boats)if(o.cais)o.t+=dt*.7;
 for(const l of g.lens)l.t+=dt;for(const q of g.cans)q.t+=dt*.7;
 for(const m of g.mons){m.t+=dt*.7;m.pt+=dt;
  if(m.k=='w'){const q=m.to?m.B:m.A,dx=q[0]-m.x,dy=q[1]-m.y,d=Math.hypot(dx,dy);if(d<1)m.to^=1;else{const p=Math.min(d,20*dt);if(Math.abs(dx)>1)m.dir=Math.sign(dx);m.x+=dx/d*p;m.y+=dy/d*p}}
  else{if(m.py>370)m.py-=Math.min(45*dt,m.py-370);m.px+=(Math.min(290,Math.max(70,m.px))-m.px)*Math.min(1,dt); // longe das docas
   const raio=m.k=='s'?26:16,w=m.k=='s'?.55:.35,a=m.pt*w,x=m.x;m.x=m.px+Math.sin(a)*raio;m.y=m.py+Math.sin(a*2)*raio*.22;if(Math.abs(Math.cos(a))>.15&&m.x!=x)m.dir=Math.sign(m.x-x)}}}

/* ---------- modo sem fim ---------- */
const semente=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
// distância de um ponto ao que falta da rota de um barco
function longeRota(o,x,y){let m=Math.hypot(o.x-x,o.y-y),ax=o.x,ay=o.y;for(let i=o.i;i<o.p.length;i++){const[bx,by]=o.p[i],vx=bx-ax,vy=by-ay,u=Math.min(1,Math.max(0,((x-ax)*vx+(y-ay)*vy)/(vx*vx+vy*vy||1)));m=Math.min(m,Math.hypot(ax+vx*u-x,ay+vy*u-y));ax=bx;ay=by}return m}
const rota=o=>{let s=0,x=o.x,y=o.y;for(let i=o.i;i<o.p.length;i++){s+=Math.hypot(o.p[i][0]-x,o.p[i][1]-y);[x,y]=o.p[i]}return s};
const FOLGA={barco:115,rota:{s:52,w:62,g:62}}; // distâncias mínimas de nascimento
const ORDEM=['s','w','s','g','s','w','g'];
function mkSemFim(seed,d=1){const g=mkGame({oil:32,b:[]},d);g.need=0;g.rnd=semente(seed==null?Math.random()*2**31:seed);g.serie=0;g.melhor=0;g.vidas=3;g.nBarco=0;g.nMon=0;g.nCan=0;g.nLente=0;g.espera=0;geraSemFim(g);return g}
// quantos de cada coisa, conforme os barcos salvos
const curva=n=>({barcos:n<2?1:n<7?2:n<16?3:4,mons:n<2?0:n<5?1:n<9?2:n<14?3:n<22?4:5,oleo:Math.max(.38,.95-n*.018)});
const vivos=g=>g.boats.filter(o=>!o.done&&!o.sunk);
function geraSemFim(g){
 if(g.t<g.espera&&vivos(g).length)return;const n=g.saved,C=curva(n),R=(a,b)=>a+g.rnd()*(b-a);
 g.boats=vivos(g);g.cans=g.cans.filter(o=>!o.got);
 for(let v=g.boats.length;v<C.barcos;v++){let o=null;
  // carga: 0 veleiro, 26 cargueiro (a partir de 3 salvos), 48 lancha (a partir de 5)
  const q=g.rnd(),s=n>=5&&q<.26?48:n>=3&&q>.76?26:34;
  for(let k=0;k<60&&!o;k++){const e=g.rnd()<.5,x=R(35,325),c=mkBoat([[x,85],[e?R(50,170):R(190,310),R(230,330)],[e?60:300,410],e?DL:DR],s);
   if(g.boats.every(b=>Math.hypot(b.x-x,b.y-85)>55)&&g.mons.every(m=>Math.hypot(m.x-x,m.y-85)>FOLGA.barco&&longeRota(c,m.x,m.y)>FOLGA.rota[m.k]))o=c}
  if(!o){if(!g.boats.length&&g.mons.length){g.mons.shift();v--;continue}g.espera=g.t+.5;break} // sem lugar justo: um monstro mergulha, ou espera
  o.val=rota(o)/o.s;g.boats.push(o);g.nBarco++}
 if(g.mons.length<C.mons){const k=ORDEM[g.nMon%ORDEM.length];let m=null;
  for(let i=0;i<60&&!m;i++){const x=R(45,315),y=R(140,335);
   if(g.mons.some(o=>Math.hypot(o.x-x,o.y-y)<75)||g.boats.some(o=>Math.hypot(o.x-x,o.y-y)<FOLGA.barco||longeRota(o,x,y)<FOLGA.rota[k]))continue;
   const X=x<180?R(270,320):R(40,90);
   m=k=='w'?{k,x,y,A:[x,y],B:[X,y+R(-20,20)],to:1,v:46*g.dv,t:0,dir:X>x?1:-1}:{k,x,y,hx:x,hy:y,v:(k=='g'?8:42)*g.dv,t:0,dir:1,alerta:0}}
  if(m){g.mons.push(m);g.nMon++}else g.espera=g.t+.5}
 // óleo no mar: um barril a cada três barcos salvos, nunca dois juntos
 if(n>=4&&!g.cans.length&&Math.floor((n-1)/3)>g.nCan){g.nCan=Math.floor((n-1)/3);g.cans.push({x:R(60,300),y:R(140,370),f:0,t:0})}
 // bóia-lente: aparece com 4 salvos e muda de lugar a cada 6, perto da rota de um barco
 if(n>=4&&g.boats.length&&Math.floor((n+2)/6)>g.nLente){for(let i=0;i<40;i++){const x=R(50,310),y=R(150,350);if(g.mons.every(m=>m.k=='w'||Math.hypot(m.x-x,m.y-y)>LR+18)&&g.boats.some(o=>longeRota(o,x,y)<45)){g.nLente=Math.floor((n+2)/6);g.lens=[{x,y,on:false,t:0}];break}}}
 if(n>=14&&!g.storm)g.storm=g.bolt=11}
// Aplica um evento de step() ao modo sem fim. Devolve {bonus,vida} quando a sequência premia.
function eventoSemFim(g,e){
 if(e.e=='dock'){const o=g.boats.find(o=>o.done&&!o.pago);if(o)o.pago=true;g.serie++;g.melhor=Math.max(g.melhor,g.serie);
  const bonus=g.serie%3?0:Math.min(5,2+g.serie/3),vida=g.serie%10==0&&g.vidas<3;if(vida)g.vidas++;
  g.oil=Math.min(g.max,g.oil+(o?o.val:12)*curva(g.saved).oleo*(1+(g.dol-1)*.6)+bonus);
  if(g.saved%5==0&&g.mons.length>=curva(g.saved).mons&&g.mons.length)g.mons.shift(); // o mais antigo mergulha e outro nasce longe
  return bonus||vida?{bonus,vida}:null}
 if(e.e=='sink'){g.serie=0;g.vidas--}
 return null}
