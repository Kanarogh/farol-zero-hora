// Robô do modo sem fim. Usa o gerador e as regras do próprio jogo (js/sim.js).
// node test/semfim.js [partidas]
const fs=require('fs'),src=fs.readFileSync(__dirname+'/../js/sim.js','utf8');
const S=new Function(src+';return{L,LR,step,beamTo,lit,cone,mkSemFim,geraSemFim,eventoSemFim,vivos,longeRota,FOLGA,semente,curva}')();
const {L,step,beamTo,lit,mkSemFim,geraSemFim,eventoSemFim,vivos,longeRota,FOLGA}=S;
// 'preve': além das regras simples, imagina o próximo segundo para cada opção de luz, como quem pensa com o mar parado
// reacao: de quanto em quanto tempo decide; erro: imprecisão do dedo; medo: distância em que respeita monstros
const PERFIS={distraído:{reacao:.6,erro:22,medo:0},iniciante:{reacao:.45,erro:14,medo:75},atento:{reacao:.45,erro:9,medo:90,preve:.8},perito:{reacao:.35,erro:3,medo:90,preve:1.3}};
function nota(g,b,P){let n=0;const V=vivos(g);
 for(const o of V)if(lit(g,b,o.x,o.y)){n+=10+o.y*.012+o.s*.05;
  if(P.medo)for(const m of g.mons){if(m.k=='s'&&!lit(g,b,m.x,m.y))continue;const d=Math.hypot(m.x-o.x,m.y-o.y);const q=o.p[o.i],r=Math.hypot(q[0]-o.x,q[1]-o.y)||1,px=o.x+(q[0]-o.x)/r*24,py=o.y+(q[1]-o.y)/r*24;const d2=Math.hypot(m.x-px,m.y-py);if(d<P.medo&&(m.k!='w'||(d<62&&d2<d)))n-=(P.medo-d)*(m.k=='s'?.5:.35)}}
 if(P.medo)for(const m of g.mons){let d=1e9;for(const o of V)d=Math.min(d,Math.hypot(m.x-o.x,m.y-o.y));const on=lit(g,b,m.x,m.y);
  if(m.k=='s'&&on)n-=4+Math.max(0,P.medo-d)*.22;if(m.k=='g'&&!on&&d<70)n-=(70-d)*.25;if(m.k=='w'&&on&&d<80)n+=5}
 for(const c of g.cans)if(!c.got&&lit(g,b,c.x,c.y))n+=g.oil<g.max-7?9:0;
 return n}
const copia=g=>({...g,boats:vivos(g).map(o=>({...o})),mons:g.mons.map(o=>({...o})),rocks:[],lens:g.lens.map(o=>({...o})),cans:g.cans.map(o=>({...o}))});
const falta=g=>vivos(g).reduce((a,o)=>{let x=o.x,y=o.y;for(let i=o.i;i<o.p.length;i++){a+=Math.hypot(o.p[i][0]-x,o.p[i][1]-y);[x,y]=o.p[i]}return a},0);
function imagina(g,b,P){const c=copia(g),f0=falta(c);let n=0;for(let t=0;t<P.preve;t+=.1)for(const e of step(c,b,.1)){if(e.e=='sink')n-=500;if(e.e=='dock')n+=25;if(e.e=='can')n+=60}
 n+=(f0-falta(c))/P.preve;for(const q of c.cans)if(!q.got)n+=g.oil<g.max-7?q.f*40:0;
 for(const m of c.mons)for(const o of vivos(c)){const d=Math.hypot(m.x-o.x,m.y-o.y);if(d<P.medo)n-=(P.medo-d)*(m.k=='w'?.15:m.k=='g'?.4:.45)}
 return n}
function joga(seed,P,checa){const g=mkSemFim(seed),r=S.semente(seed^0x5bd1),vistos=new WeakSet(),problemas=[],tipos=new Set();let b=null,prox=0,motivo='tempo',lente=false;
 const confere=()=>{for(const m of g.mons)if(!vistos.has(m)){vistos.add(m);for(const o of vivos(g))if(Math.hypot(m.x-o.x,m.y-o.y)<FOLGA.barco-1||longeRota(o,m.x,m.y)<FOLGA.rota[m.k]-1)problemas.push(`monstro ${m.k} nasceu em cima`)}
  for(const o of g.boats)if(!vistos.has(o)){vistos.add(o);tipos.add(o.s);for(const m of g.mons)if(Math.hypot(m.x-o.x,m.y-o.y)<FOLGA.barco-1)problemas.push('barco nasceu ao lado de '+m.k)}
  if(g.lens.length)lente=true;if(!vivos(g).length)problemas.push('mar vazio')};
 confere();
 while(g.t<1500){if(g.t>=prox){prox=g.t+P.reacao;let best=-1e9;
   const T=[...vivos(g),...g.lens,...g.cans.filter(c=>!c.got),...g.mons.filter(m=>m.k!='s')];
   for(const o of T)for(const da of P.medo?[0,-.12,.12,-.25,.25]:[0])for(const k of P.medo?[.9,1.05,1.3]:[1]){const dx=o.x-L.x,dy=o.y-L.y,x=L.x+(dx*Math.cos(da)-dy*Math.sin(da))*k,y=L.y+(dx*Math.sin(da)+dy*Math.cos(da))*k,B=beamTo(x,y),n=P.preve?imagina(g,B,P):nota(g,B,P);
    if(n>best){best=n;b=beamTo(x+(r()-.5)*2*P.erro,y+(r()-.5)*2*P.erro)}}}
  for(const e of step(g,b,1/30)){eventoSemFim(g,e);if(e.e=='sink'&&g.vidas<=0)motivo='vidas';if(e.e=='dry'&&g.oil<=0)motivo='óleo'}
  if(motivo!='tempo')break;geraSemFim(g);confere()}
 return{n:g.saved,t:g.t,motivo,problemas,tipos,lente,serie:g.melhor}}
module.exports={joga,PERFIS};
if(require.main===module){const N=+process.argv[2]||30;let ruins=0;const tipos=new Set();
 for(const[nome,P]of Object.entries(PERFIS)){const R=[];for(let i=0;i<N;i++)R.push(joga(i+1,P));const v=R.map(r=>r.n).sort((a,b)=>a-b),q=p=>v[Math.min(N-1,Math.floor(p*N))],mt={};
  for(const r of R){mt[r.motivo]=(mt[r.motivo]||0)+1;ruins+=r.problemas.length;r.tipos.forEach(t=>tipos.add(t));if(r.problemas[0]&&ruins<4)console.log(r.problemas[0])}
  const F=[[0,0],[1,3],[4,7],[8,12],[13,19],[20,29],[30,49],[50,1e9]];
  console.log(`${nome.padEnd(10)} salvos p10=${q(.1)} mediana=${q(.5)} p90=${q(.9)} max=${v[N-1]} | tempo de luz médio ${(R.reduce((a,r)=>a+r.t,0)/N).toFixed(0)}s | fim ${JSON.stringify(mt)} | viu lente ${R.filter(r=>r.lente).length}`);
  console.log('   '+F.map(([a,b])=>`${a}${b>1e8?'+':b>a?'-'+b:''}: ${v.filter(x=>x>=a&&x<=b).length}`).join('  '))}
 console.log('nascimentos injustos:',ruins,'| velocidades de barco vistas:',[...tipos].sort().join(', '));process.exitCode=ruins?1:0}
