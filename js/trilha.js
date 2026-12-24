// Trilha de fundo, vozes das falas e a abertura "toque para acender" (o navegador só libera som depois de um toque).
// As músicas são geradas por arte-fonte/trilhas.py. Cada arquivo tem uma cauda além de `dur`: a volta seguinte entra
// em cima da cauda, então a emenda não aparece.
const TRILHAS={tema:{dur:55.384615},conversa:{dur:40.851064},noite:{dur:53.333333},
 mar:{dur:34.285714,bpm:112},abismo:{dur:36.923077,bpm:78},fantasma:{dur:41.73913,bpm:138,tempo:3},tempestade:{dur:38.4,bpm:150,tempo:2},zerohora:{dur:45.714286,bpm:126,tempo:3},semfim:{dur:48,bpm:120}};
const POR_CAP=['mar','abismo','fantasma','tempestade'],TOM=[0,1,-1,2,0]; // cada noite do capítulo muda tom e andamento
let trilhaOn=false,trilhaAtual='';
const faixaDa=n=>n<0?'semfim':NIGHTS[n].id=='n12'?'zerohora':POR_CAP[Math.floor(n/5)]||'mar';
function ligaTrilha(){if(trilhaOn||!ac)return;trilhaOn=true;
 try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){} // iPhone no silencioso
 for(const m of Object.values(TRILHAS)){m.vol=ac.createGain();m.vol.gain.value=0;m.fil=ac.createBiquadFilter();m.fil.type='lowpass';m.fil.frequency.value=14000;m.fil.connect(m.vol).connect(mestre);m.src=[];m.prox=0;m.alvo=0}
 busca('tema').then(()=>busca('noite')).then(()=>busca('conversa')).then(()=>busca(faixaDa(nextNight())))}
// baixa só o que vai tocar e solta da memória as faixas de noites que ficaram para trás
function busca(k){const m=TRILHAS[k];if(m.buf||m.falhou>2)return Promise.resolve();if(m.pede)return m.pede;
 return m.pede=fetch(`audio/${k}.mp3`).then(r=>{if(!r.ok)throw r.status;return r.arrayBuffer()}).then(b=>new Promise((s,n)=>ac.decodeAudioData(b,s,n))).then(b=>{m.buf=b;if(m.bpm)for(const o of Object.values(TRILHAS))if(o!=m&&o.bpm&&!o.ativa&&!o.src.length)o.buf=null}).catch(()=>{m.falhou=(m.falhou||0)+1}).finally(()=>{m.pede=null})}
// o que deve tocar agora: [faixa, volume, abertura do filtro, tom]
function cenaSonora(){
 if(mode!='play')return['tema',.9,14000,0];
 if(typeof prologando!='undefined'&&prologando)return['noite',.85,9000,0];
 if(falaAtual)return over==1&&g.livre?['tema',.55,9000,0]:night>=14?['noite',.62,5000,0]:['conversa',.62,9000,0];
 const f=faixaDa(night),q=night<0||f=='zerohora'?0:TOM[night%5];
 if(pausado)return[f,.3,450,q];
 if(!$('end').hidden)return over==1?['tema',.7,14000,0]:[f,.4,600,q];
 if(g.livre)return['tema',.8,14000,0];
 return beam||over==1?[f,1.7,18000,q]:[f,.7,520,q]} // no escuro a música fica debaixo d'água; na luz ela explode
function trilha(){if(!ac||!trilhaOn||ac.state!='running')return;const t=ac.currentTime,[q,v,f,tom]=cenaSonora();
 for(const k in TRILHAS){const m=TRILHAS[k],toca=k==q;
  if(!m.buf){if(toca)busca(k);continue}
  const para=()=>{for(const s of m.src)try{s.stop()}catch(e){}m.src=[]};
  if(toca&&(!m.ativa||m.tom!=tom)){if(m.tom!=tom||!(m.sai&&t<m.sai)){para();m.prox=t+.05;m.tom=tom;m.rit=2**(tom/12)}m.ativa=true;m.alvo=-1}
  if(!toca&&m.ativa){m.ativa=false;m.sai=t+2.5;m.alvo=0;m.vol.gain.setTargetAtTime(0,t,.45)}
  if(toca){if(m.alvo!=v){m.vol.gain.setTargetAtTime(v,t,m.alvo<=0?.3:.07);m.alvo=v}if(m.corte!=f){m.fil.frequency.setTargetAtTime(f,t,f>5000?.05:.1);m.corte=f}}
  if((toca||t<m.sai)&&t>m.prox-.4){const s=ac.createBufferSource();s.buffer=m.buf;s.playbackRate.value=m.rit;s.connect(m.fil);const a=Math.max(t,m.prox);s.start(a);m.ini=a;m.src=m.src.slice(-1);m.src.push(s);m.prox=a+m.dur/m.rit}
  if(!toca&&m.src.length&&t>=m.sai)para()}
 trilhaAtual=q}
// 1 na batida do tambor, caindo até 0: o facho pulsa com ela
function batida(){const m=TRILHAS[trilhaAtual];if(!m?.bpm||!m.src?.length||sv.mute||ac.state!='running')return 0;const p=60/m.bpm*(m.tempo||1)/m.rit,x=((ac.currentTime-m.ini)%p+p)%p/p;return Math.exp(-x*5)}
let ultimoBaque=-9;
function baque(){if(!ac||ac.currentTime-ultimoBaque<.7)return;ultimoBaque=ac.currentTime;tone(105,.4,'sine',.24,42);chiado(.35,.16,'bandpass',500,2600,0,.03)}
// voz de cada um: um sonzinho por par de letras, com o tom dançando conforme a letra
const VOZ={nina:[470,'triangle',.11,.065],bento:[150,'sawtooth',.05,.09],dalva:[250,'square',.035,.07],mare:[205,'sine',.12,.22],lia:[415,'triangle',.11,.07],tito:[300,'triangle',.12,.065],caio:[215,'triangle',.14,.075]};
function vozFala(q,l,i){if(i%2||!/[a-zà-ú0-9]/i.test(l))return;const[f,ty,v,d]=VOZ[q=='nina'?heroi():q]||VOZ.nina,k=2**([0,2,4,7,9,-3][l.toLowerCase().charCodeAt(0)%6]/12),h=f*k;tone(h,d,ty,v,q=='mare'?h*.8:h*1.06,0,null,q=='mare'||q=='bento')}
const somMenu=()=>{$('bsom').setAttribute('aria-pressed',!sv.mute);$('bsom').setAttribute('aria-label',sv.mute?'Ligar o som':'Desligar o som')};
$('bsom').addEventListener('click',()=>{sv.mute=!sv.mute;save();chaves();somMenu()});
$('bsnd').addEventListener('click',somMenu);somMenu();
document.body.classList.add('porta');
const acorda=()=>{audio();ligaTrilha();if(document.body.classList.contains('porta')){document.body.classList.remove('porta');
 for(const[f,v]of[[98,.13],[147,.07],[196,.05]])tone(f,1.9,'triangle',v,0,0,null,1)}}; // buzina do farol
$('porta').addEventListener('click',acorda);
for(const e of['pointerup','touchend','keydown'])document.addEventListener(e,()=>{audio();ligaTrilha()},{passive:true});
