// Dono: agente de JOGABILIDADE

/* ---------- preferências do aparelho ---------- */
const mqCalm=matchMedia('(prefers-reduced-motion:reduce)');let calm=mqCalm.matches;
mqCalm.addEventListener?.('change',e=>{calm=e.matches});
/* ---------- progresso ---------- */
let sv={st:[],rec:0,mute:false,semVib:false};
try{const o=JSON.parse(localStorage.getItem('farol0h')||'{}');if(o&&typeof o=='object')Object.assign(sv,o)}catch(e){}
let salvou=true;const save=()=>{try{localStorage.setItem('farol0h',JSON.stringify(sv));salvou=true}catch(e){salvou=false}};
// quem jogou a versão antiga tem estrelas por índice (12 noites = n1..n12); agora é por id
if(!Array.isArray(sv.st))sv.st=[];
if(!sv.est||typeof sv.est!='object'){sv.est={};sv.st.slice(0,12).forEach((s,i)=>{if(s>0)sv.est['n'+(i+1)]=Math.min(3,s)});if(sv.st.length)save()}
if(!sv.visto||typeof sv.visto!='object')sv.visto={};
sv.rec=+sv.rec||0;
// cada dificuldade guarda luzes e recorde próprios; o médio usa sv.est e sv.rec, que já existiam
if(![0,1,2].includes(sv.dif))sv.dif=1;
for(const k of['estF','estD'])if(!sv[k]||typeof sv[k]!='object')sv[k]={};
// Jogos salvos: cada partida da história é {id,dif,est:{noite:luzes},visto,novo,t:quando,meio:{n,g}}.
// sv.at[dif] diz qual está em uso em cada dificuldade. sv.est/estF/estD são do formato antigo: só servem para migrar.
if(!Array.isArray(sv.jogos)){sv.jogos=[];sv.at=[0,0,0];[sv.estF,sv.est,sv.estD].forEach((e,d)=>{if(Object.keys(e).length||d==1&&Object.keys(sv.visto).length)sv.jogos.push({id:sv.at[d]=d+1,dif:d,est:{...e},visto:{...sv.visto},t:0})});save()}
sv.jogos=sv.jogos.filter(j=>j&&j.id&&j.est&&j.visto&&[0,1,2].includes(j.dif));if(!Array.isArray(sv.at))sv.at=[0,0,0];
const MAX_JOGOS=12;
// protagonistas: todos netos do Bento. j.h é o escolhido e j.nome o nome digitado (vazio = nome padrão)
const HEROIS=[{id:'nina',n:'Nina'},{id:'lia',n:'Lia'},{id:'tito',n:'Tito',m:1},{id:'caio',n:'Caio',m:1}];
const heroiDe=j=>HEROIS.find(h=>h.id==j?.h)||HEROIS[0],limpaNome=s=>String(s??'').replace(/[<>{}|\u0000-\u001f]/g,'').replace(/\s+/g,' ').trim().slice(0,14).trim();
const heroi=()=>heroiDe(jogo()).id,nomeDoJogo=(j=jogo())=>limpaNome(j.nome)||heroiDe(j).n;
// {feminino|masculino} e {nome} nas falas
const ajustaFala=t=>t.replace(/\{([^{}|]*)\|([^{}|]*)\}/g,(_,f,m)=>heroiDe(jogo()).m?m:f).replace(/\{nome\}/g,()=>nomeDoJogo());
function criaJogo(d,novo,h,nome){const j={id:1+Math.max(0,...sv.jogos.map(j=>j.id)),h:h||'nina',nome:limpaNome(nome),dif:d,est:{},visto:{},novo:!!novo,t:Date.now()};sv.jogos.push(j);sv.at[d]=j.id;return j}
const jogoDe=d=>sv.jogos.find(j=>j.id==sv.at[d]&&j.dif==d)||sv.jogos.filter(j=>j.dif==d).sort((a,b)=>b.t-a.t)[0];
const jogo=()=>jogoDe(sv.dif)||criaJogo(sv.dif);
const temProgresso=j=>!!(j&&(Object.keys(j.est).length||j.meio));
const proximaDe=j=>{const i=NIGHTS.findIndex((_,i)=>!j.est[idNoite(i)]);return i<0?NIGHTS.length-1:i};
const completo=j=>NIGHTS.every((_,i)=>j.est[idNoite(i)]);
// meio da noite: fora da luz o tempo não passa, então basta guardar o mar como está
function guardaMeio(){if(mode!='play'||over||night<0||!(g.t>0))return;const j=jogo();j.meio={n:night,g};j.t=Date.now();save()}
const luzesDif=()=>jogo().est,chaveRec=()=>['recF','rec','recD'][sv.dif],recorde=()=>+sv[chaveRec()]||0;
// num jogo novo só valem as noites vencidas nele; nos outros, vencer em qualquer nível abre a noite
const venceu=i=>{const k=idNoite(i),a=jogo();return a.novo?!!a.est[k]:sv.jogos.some(j=>j.est[k])};
const idNoite=i=>NIGHTS[i]&&(NIGHTS[i].id||'n'+(i+1));
globalThis.estrelas=i=>luzesDif()[idNoite(i)]||0;
globalThis.nextNight=()=>{const i=NIGHTS.findIndex((_,i)=>!estrelas(i));return i<0?NIGHTS.length-1:i};
// a última noite só abre com todas as outras vencidas, mesmo que um progresso antigo já tenha estrela nela
globalThis.liberada=i=>{const u=NIGHTS.findIndex((_,k)=>!venceu(k));return u<0||i<=u||venceu(i)&&i<NIGHTS.length-1};
globalThis.proximaNoite=i=>i+1<NIGHTS.length&&liberada(i+1)?i+1:nextNight();
function vibra(ms){if(sv.semVib||!navigator.vibrate)return;try{navigator.vibrate(ms)}catch(e){}}

/* ---------- som ----------
   efeitos -> mestre -> compressor. Mar e música tocam contínuos: a luz não mexe neles.
   A música e o som dos barcos andando ficam em trilha.js. */
let ac,mestre,efx,busMus,busMar,busBar,eco,ruido,mudo=false;
// volumes escolhidos pela pessoa, de 0 a 100; 70 é o ponto em que o som foi mixado
const VOLS=['mus','mar','bar','efe'];if(!sv.vol||typeof sv.vol!='object')sv.vol={};for(const k of VOLS){const v=sv.vol[k];sv.vol[k]=Number.isFinite(v)?Math.max(0,Math.min(100,v)):70}
const ganho=k=>(sv.vol[k]/70)**1.7;
function aplicaVolumes(){if(!ac)return;for(const[k,b]of[['mus',busMus],['mar',busMar],['bar',busBar],['efe',efx]])b.gain.setTargetAtTime(ganho(k),ac.currentTime,.03)}
function audio(){
 if(!ac){const A=window.AudioContext||window.webkitAudioContext;if(!A)return;try{ac=new A()}catch(e){ac=null;return}
  const G=(v,d)=>{const n=ac.createGain();n.gain.value=v;n.connect(d);return n};
  const comp=ac.createDynamicsCompressor();comp.threshold.value=-16;comp.ratio.value=8;comp.attack.value=.004;comp.release.value=.2;comp.connect(ac.destination);
  mudo=sv.mute;mestre=G(mudo?0:.8,comp);efx=G(ganho('efe'),mestre);busMus=G(ganho('mus'),mestre);busMar=G(ganho('mar'),mestre);busBar=G(ganho('bar'),mestre);
  eco=G(.3,efx);const at=ac.createDelay(1),fb=ac.createGain();at.delayTime.value=.31;fb.gain.value=.38;const ent=ac.createGain();ent.connect(at);at.connect(fb).connect(at);at.connect(eco);eco=ent;
  ruido=ac.createBuffer(1,ac.sampleRate*4,ac.sampleRate);const d=ruido.getChannelData(0);let v=0;for(let i=0;i<d.length;i++){v=v*.97+(Math.random()*2-1)*.03;d[i]=v*6}
  const f=ac.sampleRate/4|0;for(let i=0;i<f;i++){const k=i/f;d[i]=d[i]*k+d[d.length-f+i]*(1-k)} // emenda sem estalo
  const s=ac.createBufferSource();s.buffer=ruido;s.loop=true;s.loopEnd=(d.length-f)/ac.sampleRate;
  // ondas ao longe: só o grave do ruído (dois filtros em 240 Hz), indo e vindo. Sem agudo, não chia; as gotas ficam em trilha.js
  const f1=ac.createBiquadFilter(),f2=ac.createBiquadFilter(),mar=G(.05,busMar),onda=ac.createOscillator();for(const x of[f1,f2]){x.type='lowpass';x.frequency.value=240;x.Q.value=.5}s.connect(f1).connect(f2).connect(mar);s.start();
  onda.frequency.value=.11;onda.connect(G(.045,mar.gain));onda.start()}
 if(ac.state!='running')ac.resume?.().catch(()=>{})}
// acompanha o botão de som; é chamada a cada quadro pelo laço e também por telas.js
function amb(){if(!ac||mudo===sv.mute)return;mudo=sv.mute;mestre.gain.setTargetAtTime(mudo?0:.8,ac.currentTime,.02)}
function tone(f,d,ty='sine',v=.16,to,at=0,bus,wet){if(!ac||sv.mute||ac.state=='suspended')return;const t=ac.currentTime+at,o=ac.createOscillator(),g=ac.createGain();o.type=ty;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+Math.min(.02,d*.2));g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(bus||efx);if(wet)g.connect(eco);o.start(t);o.stop(t+d+.05);return o}
function chiado(d,v,tipo,f,f2,at=0,ataque=.02,bus){if(!ac||sv.mute||ac.state=='suspended')return;const t=ac.currentTime+at,s=ac.createBufferSource(),q=ac.createBiquadFilter(),g=ac.createGain();s.buffer=ruido;q.type=tipo;q.Q.value=tipo=='bandpass'?1.4:.7;q.frequency.setValueAtTime(f,t);q.frequency.exponentialRampToValueAtTime(f2,t+d);
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+ataque);g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(q).connect(g).connect(bus||efx);s.start(t,Math.random()*2);s.stop(t+d+.05)}
const sino=(f,v,at=0)=>[[1,1,1.9],[2.02,.45,1.2],[2.76,.32,.8],[5.4,.12,.35]].forEach(([k,a,d])=>tone(f*k,d,'sine',v*a,0,at,null,k<2.1));
const quando={};const pode=(k,ms)=>{const n=performance.now();if(n-(quando[k]||-1e9)<ms)return false;quando[k]=n;return true};
// bolha: um tom curtinho que sobe, é o que o ouvido entende como água
const gota=(at,v,bus)=>{const f=330+Math.random()*420;tone(f,.07+Math.random()*.07,'sine',v,f*(1.5+Math.random()*.5),at,bus)};
const noTom=()=>typeof afina=='function'?afina():1;
const sfx={
 toque(){if(pode('toque',90))tone(420,.09,'triangle',.05,300)},
 dock(){if(amostra('fx-porto',.8,noTom()))return;const f=587.33*noTom();sino(f,.17);sino(f,.11,.34)},
 can(){const k=noTom();if(amostra('fx-barril',.8,k))return;tone(392*k,.16,'triangle',.17,523*k);tone(784*k,.3,'sine',.13,0,.12,null,1)},
 wake(k){if(!pode('w'+k,k=='w'?2600:700))return;
  if(k=='w'){for(const[f,to,at,d]of[[140,235,0,1.1],[232,150,1,1.3]]){const o=tone(f,d,'sine',.15,to,at,null,1);tone(f*2.01,d,'sine',.045,to*2.01,at,null,1);if(o){const l=ac.createOscillator(),lg=ac.createGain();l.frequency.value=5;lg.gain.value=5;l.connect(lg).connect(o.frequency);l.start();l.stop(ac.currentTime+at+d)}}}
  else if(!amostra('fx-serpente',.75)){tone(310,.5,'triangle',.1,120);tone(150,.55,'sawtooth',.05,96);chiado(.35,.16,'bandpass',1300,600,0,.09)}},
 sink(){if(amostra('fx-naufragio',.9)){for(let i=0;i<7;i++)gota(.25+i*.11+Math.random()*.06,.05,efx);return}for(const f of[87.31,110.5]){tone(f,1.5,'sawtooth',.06,f*.93);tone(f*2,1.3,'triangle',.07,f*1.86)}chiado(1.1,.24,'lowpass',520,110,.1,.08);for(let i=0;i<7;i++)gota(.25+i*.11+Math.random()*.06,.05,efx)},
 bolt(){chiado(2,.5,'lowpass',520,60,.05,.03);tone(52,1.4,'sine',.18,30,.04)},
 dry(){if(amostra('fx-oleo',.8))return;tone(330,.9,'triangle',.15,80)},
 bonus(){const k=noTom();if(amostra('fx-bonus',.7,k,null,.4))return;[587.33,880].forEach((f,i)=>tone(f*k,.22,'triangle',.11,0,.5+i*.09))},
 win(){const k=noTom();if(amostra('fx-vitoria',.9,k))return;[293.66,440,587.33,659.26,880].forEach((f,i)=>tone(f*k,1.3,'triangle',.11,0,i*.14,null,1))}}; // Ré, Lá e Mi: combina com o fim de todas as trilhas

/* ---------- estado ---------- */
let mode='home',night=0,g,beam=null,aim=null,over=0,dawn=0,parts=[],shake=0,W,H,S,OX,OY,x0,x1,y0,clock=0,waves=[],rain=[],lives=3,
 pausado=false,mira=null,falando=false,lento=0,acum=0,dicaAte=0;
const PASSO=1/120; // passo fixo do mundo: igual em 30, 60 e 120 quadros por segundo
const DEMO={oil:1e9,b:[[[60,325],[120,385],DL],[[320,320],[250,390],DR]],s:[[205,350]],w:[[70,425,120,430]]};
// resolução do canvas: arte.js mede os quadros e pede degraus mais leves (nunca volta a subir, para não oscilar)
let degrau=0;
function tela(){const d=Math.min([2,1.5,1.15][degrau],devicePixelRatio||1);cv.width=Math.round(W*d);cv.height=Math.round(H*d);c.setTransform(d*S,0,0,d*S,d*OX,d*OY)}
function ajustaResolucao(q){q=Math.max(0,Math.min(2,q|0));if(q==degrau)return;degrau=q;tela()}
function size(){W=innerWidth;H=innerHeight;S=Math.min(W/360,(H-14)/620);OX=(W-360*S)/2;OY=H-620*S;tela();x0=-OX/S;x1=x0+W/S;y0=-OY/S;
 waves=[];for(let y=y0+12;y<560;y+=25)for(let x=x0;x<x1;x+=54)waves.push({x:x+Math.random()*44,y:y+Math.random()*18,w:6+Math.random()*9,t:Math.random()*9});
 rain=[];for(let i=0;i<Math.min(260,(x1-x0)*.36);i++)rain.push({x:x0+Math.random()*(x1-x0),y:y0+Math.random()*(620-y0)})}
addEventListener('resize',size);size();
const avisa=(t,p,s=3.2)=>{hint(t,p);dicaAte=g.t+s};
// mostra falas se houver e se telas.js souber mostrar; senão segue direto
function falar(falas,fim){if(typeof dialogo!='function'||!falas||!falas.length)return fim();falando=true;let foi=false;const f=()=>{if(foi)return;foi=true;falando=false;fim()};try{dialogo(falas,f)}catch(e){console.error(e);f()}}
function start(i,retoma){aim=null;if(i>=NIGHTS.length)i=-1;night=i;mode='play';pausado=falando=false;over=dawn=shake=lento=acum=0;parts=[];apaga();
 const N=NIGHTS[i];const J=N&&jogo(),M=retoma&&J&&J.meio&&J.meio.n==i&&J.meio.g;if(J){if(!M)delete J.meio;J.t=Date.now();save()}g=M||(N?mkGame(N,sv.dif):mkSemFim(undefined,sv.dif));lives=N?3:g.vidas;show('');$('hint').style.opacity=0;hud();
 const run=g,id=idNoite(i),comeca=()=>{if(g!==run||mode!='play')return;if(N&&!jogo().visto[id]){jogo().visto[id]=1;save()}
  if(typeof tituloNoite=='function')tituloNoite(N?`Noite ${i+1}`:'Noite sem fim',N?N.n:DIF[sv.dif].n);
  N?avisa(`Noite ${i+1}: ${N.n}`,N.h):avisa('Noite sem fim','Cada barco salvo devolve óleo, e três seguidos dão bônus. Você tem três vidas. A Maré tem todas.',4)};
 if(!N||jogo().visto[id])return comeca();
 const fala=()=>{if(g===run&&mode=='play')falar(N.antes,comeca)};
 if(i==0&&typeof prologo=='function'){falando=true;$('hud').hidden=true;prologo(()=>{falando=false;$('hud').hidden=false;fala()})}else fala()}
function finish(win,why,k){if(over)return;over=win?1:2;let s=0;const run=g,N=NIGHTS[night];pid=null;aim=null;
 if(win){apaga();const f=g.oil/g.max,p=(sv.dif==0?N.bestF:sv.dif==2?N.bestD:0)||N.best||.5,id=idNoite(night);s=f>=p*.55?3:f>=p*.25?2:1;delete jogo().meio;jogo().t=Date.now();luzesDif()[id]=Math.max(luzesDif()[id]||0,s);save();sfx.win();vibra([20,60,20]);if(id=='n12')soltaOMar(g)}
 else{if(N){delete jogo().meio;save()}if(!lento)apaga()}
 const rec=night<0&&g.saved>recorde();if(rec){sv[chaveRec()]=g.saved;save()}
 setTimeout(()=>{if(g!==run||mode!='play')return;const fim=()=>{if(g===run&&mode=='play')telaFim({win,s,rec,why,k})},id=idNoite(night);
  // o `depois` aparece só na primeira vitória (visto passa de 1 para 2)
  if(win&&jogo().visto[id]!==2){jogo().visto[id]=2;save();falar(N.depois,fim)}else fim()},win?1700:1150)}

/* ---------- toque ----------
   Um dedo só. A luz nasce na hora do toque e segue o dedo por um filtro que segura o tremor
   quando ele está parado e quase some quando ele corre. No toque a mira fica um pouco além do
   dedo (e o alcance passa mais 42), então o alvo aparece acima da ponta e não embaixo dela. */
let pid=null,fil=null,luz=0,soltando=false,alem=0;const ALEM=14,TOQUE_MIN=.09;
const pos=e=>({x:Math.max(x0-20,Math.min(x1+20,(e.clientX-OX)/S)),y:Math.max(y0-20,Math.min(660,(e.clientY-OY)/S))});
function apaga(){if(aim)guardaMeio();pid=null;aim=fil=mira=null;soltando=false;luz=0;if(mode=='play')beam=null}
function miraLuz(dt){
 if(!fil)fil={x:aim.x,y:aim.y,v:0};
 else{const dx=aim.x-fil.x,dy=aim.y-fil.y,d=Math.hypot(dx,dy),v=d/Math.max(dt,.004);fil.v+=(v-fil.v)*(v>fil.v?.7:.25);const k=1-Math.exp(-6.283*(6+fil.v*.05)*dt);fil.x+=dx*k;fil.y+=dy*k}
 const m=miraDe(fil.x,fil.y,beam?beam.a:null,alem,dt);beam=beamTo(m.x,m.y);const r=beam.R-24;mira={x:L.x+Math.cos(beam.a)*r,y:L.y+Math.sin(beam.a)*r}}
cv.addEventListener('pointerdown',e=>{if(e.pointerType=='mouse'&&e.button)return;audio();if(mode!='play'||over||pausado||falando)return;
 if(pid!=null&&!e.isPrimary)return; // segundo dedo; um novo dedo primário quer dizer que o anterior se perdeu
 apaga();pid=e.pointerId;alem=e.pointerType=='touch'?ALEM:0;try{cv.setPointerCapture(pid)}catch(_){}aim=pos(e);miraLuz(1/60)});
cv.addEventListener('pointermove',e=>{if(e.pointerId!=pid||!aim||soltando)return;if(e.pointerType=='mouse'&&!e.buttons||e.clientX<0||e.clientY<0||e.clientX>W||e.clientY>H)return apaga();aim=pos(e)});
cv.addEventListener('pointerup',e=>{audio();if(e.pointerId!=pid)return;pid=null;if(aim&&luz<TOQUE_MIN)soltando=true;else apaga()}); // toque curto ainda dá um pulso de luz
for(const t of['pointercancel','lostpointercapture'])cv.addEventListener(t,e=>{if(e.pointerId==pid)apaga()});
cv.addEventListener('touchstart',e=>e.preventDefault(),{passive:false});
for(const t of['touchend','touchcancel'])cv.addEventListener(t,e=>{if(!e.touches.length&&pid!=null)apaga()});
const largou=()=>{if(aim)apaga()};
addEventListener('blur',largou);addEventListener('pagehide',largou);
document.addEventListener('visibilitychange',()=>{if(document.hidden){largou();ac?.suspend?.().catch(()=>{})}else if(ac)ac.resume?.().catch(()=>{})});
cv.addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener('click',e=>{if(e.target.closest?.('button'))sfx.toque()});

/* ---------- laço ---------- */
const WHY={s:['A serpente fez um lanche. Era um barco.','A serpente acordou com fome. O barco estava perto.','A serpente só queria um abraço. O barco não aguentou.'],
 w:['Um barco bateu na baleia. Ela nem sentiu.','Um barco testou a baleia. A baleia passou no teste.','A baleia estava na preferencial. O barco não viu a placa.'],
 g:['O navio fantasma levou um barco para a turma dele.','O fantasma deu um susto no barco. Foi o último.','O fantasma só queria companhia. Agora tem um barco.']};
const WHY_SERIO={s:['A serpente alcançou o barco.'],w:['O barco bateu na baleia.'],g:['O navio fantasma alcançou o barco.']};
const motivo=k=>{const l=(night==14||night==19?WHY_SERIO:WHY)[k];return l[Math.random()*l.length|0]};
function evento(e){
 if(typeof fx=='function')fx(e);
 if(e.e=='wake'){sfx.wake(e.k);if(e.k=='s')vibra(12)}
 if(e.e=='bolt'){sfx.bolt();vibra(25);shake=calm?0:4}
 if(e.e=='can'){sfx.can();vibra(12);burst(e.x,e.y,'#ffd37a')}
 if(e.e=='dock'){sfx.dock();vibra(18);burst(e.x,e.y-8,'#fff3bd',22);
  if(night<0){const p=eventoSemFim(g,e);lives=g.vidas;if(p){sfx.bonus();avisa(`Sequência de ${g.serie}`,`+${Math.round(p.bonus)} de óleo${p.vida?' e uma vida de volta':''}`,2)}}
  else if(g.saved==g.need)finish(true)}
 if(e.e=='sink'){sfx.sink();vibra([45,40,70]);shake=calm?0:6;lento=.6;burst(e.x,e.y,'#eafff4',26);
  if(night<0){eventoSemFim(g,e);lives=g.vidas;if(lives<=0)finish(false,motivo(e.k),e.k)}else finish(false,motivo(e.k),e.k)}
 if(e.e=='dry'&&!over&&g.oil<=0){sfx.dry();finish(false,'O óleo acabou antes de todo mundo chegar.','oleo')}}
function passo(dt){ // um passo fixo do mundo
 if(mode=='home'){step(g,beam,dt);if(g.lost||g.saved)g=mkGame(DEMO)}
 else if(over==1){if(g.livre)passeio(g,dt)}
 else if(over==2){if(beam&&lento){const{saved,lost}=g;step(g,beam,dt);g.saved=saved;g.lost=lost}} // só a cena do naufrágio
 else if(aim&&!over){for(const e of step(g,beam,dt))evento(e);if(night<0&&!over)geraSemFim(g)}}
let last=0;
function tick(now){requestAnimationFrame(tick);if(typeof trilha=='function')trilha();
 const real=Math.min(.1,Math.max(0,(now-last)/1000||0));last=now; // depois de uma travada anda no máximo 0,1 s
 if(pausado&&mode=='play'){if(aim)apaga();amb();draw();return}
 const dt=lento>0&&!calm?real*.22:real;clock+=dt;
 if(mode=='home'){const k=calm?.6:clock*.35;beam={a:-Math.PI/2+Math.sin(k)*1.05,R:235,h:.34};mira=null}
 else if(aim&&!over)miraLuz(real);
 for(acum+=dt;acum>=PASSO;acum-=PASSO)passo(PASSO);
 amb();
 if(mode=='play'){if(aim&&!over){if(g.t>dicaAte)$('hint').style.opacity=0;hud()}if(aim){luz+=real;if(soltando&&luz>=TOQUE_MIN)apaga()}}
 if(lento>0&&(lento-=real)<=0){lento=0;if(over)apaga()}
 if(over==1&&dawn<1)dawn=Math.min(1,dawn+dt*.8);if(shake>0)shake=Math.max(0,shake-real*20);
 // na vitória a luz se espalha e o mar para de novo; só no final (g.livre) ele continua sozinho
 const claro=dawn>0&&(dawn<1||g.livre);if(beam||claro){for(const w of waves)if(claro||lit(g,beam,w.x,w.y))w.t+=dt;if(g.storm)chove(dt,claro)}
 for(const p of parts){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=90*dt;p.l-=dt*1.3}parts=parts.filter(p=>p.l>0).slice(-140);
 draw();if(mode=='play'&&mira&&alem&&!over)typeof desenhaMira=='function'?desenhaMira():anel();if(typeof efeitosTopo=='function')efeitosTopo(real)}
// gota que acaba a queda ou sai da luz renasce em outro ponto iluminado: a densidade fica igual dentro do facho
function chove(dt,tudo){const solto=()=>({x:x0+Math.random()*(x1-x0),y:y0+Math.random()*(620-y0)}),amplo=tudo||g.flash>0;
 for(const r of rain){if(!tudo&&!lit(g,beam,r.x,r.y))continue;r.y+=dt*330;r.q=(r.q??Math.random()*.6)-dt;
  if(r.q>0&&r.y<620&&(tudo||lit(g,beam,r.x,r.y)))continue;
  let n=solto();if(!amplo)for(let k=0;k<6;k++){const a=beam.a+(Math.random()*2-1)*beam.h,d=beam.R*Math.sqrt(Math.random());n={x:L.x+Math.cos(a)*d,y:L.y+Math.sin(a)*d};if(n.y<620&&lit(g,beam,n.x,n.y))break}
  r.x=n.x;r.y=n.y;r.q=.25+Math.random()*.5}}
function anel(){c.strokeStyle='#fff3bdb0';c.lineWidth=1.6;c.beginPath();c.arc(mira.x,mira.y,4.5,0,TAU);c.stroke()}
home();
const boot=d=>{if(d&&d.night!=null&&d.mode=='play')start(d.night,true);requestAnimationFrame(tick)};
const ligar=()=>{const hot=window.claude?.hot;hot?.snapshot?.(()=>({mode,night}));hot?.ready?hot.ready(boot):boot(hot?.data)};
// espera a arte; se ela falhar ou demorar demais, o jogo abre com o que houver
(async()=>{try{if(typeof carregaArte=='function')await Promise.race([carregaArte(p=>globalThis.aoCarregar?.(p)),new Promise(r=>setTimeout(r,9000))])}catch(e){console.error(e)}ligar()})();
