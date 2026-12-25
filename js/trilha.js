// Trilha de fundo, som dos barcos, vozes das falas e a abertura "toque para acender" (o navegador só libera som depois de um toque).
// As músicas são geradas por arte-fonte/trilhas.py e trilhas_noites.py. Cada arquivo tem uma cauda além de `dur`: a volta
// seguinte entra em cima da cauda, então a emenda não aparece. A música não reage à luz: toca contínua, como um fundo.
const TRILHAS={tema:{dur:55.384615},conversa:{dur:40.851064},noite:{dur:53.333333},
 mar:{dur:60},abismo:{dur:58.181818},fantasma:{dur:55.384615},tempestade:{dur:58.181818},zerohora:{dur:60},semfim:{dur:53.333333}};
const POR_CAP=['mar','abismo','fantasma','tempestade'],TOM=[0,1,-1,2,0]; // cada noite do capítulo muda tom e andamento
const DAS_NOITES=[...POR_CAP,'zerohora','semfim'].map(k=>TRILHAS[k]);
let trilhaOn=false,trilhaAtual='';
const faixaDa=n=>n<0?'semfim':NIGHTS[n].id=='n12'?'zerohora':POR_CAP[Math.floor(n/5)]||'mar';
const afina=()=>TRILHAS[trilhaAtual]?.rit||1; // sinos e vitória soam no tom em que a música está
function ligaTrilha(){if(trilhaOn||!ac)return;trilhaOn=true;
 try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){} // iPhone no silencioso
 for(const m of Object.values(TRILHAS)){m.vol=ac.createGain();m.vol.gain.value=0;m.vol.connect(busMus);m.src=[];m.prox=0;m.alvo=0}
 busca('tema').then(buscaAmostras).then(()=>busca('noite')).then(()=>busca('conversa')).then(()=>busca(faixaDa(nextNight())))}
// baixa só o que vai tocar e solta da memória as faixas de noites que ficaram para trás
function busca(k){const m=TRILHAS[k];if(m.buf||Date.now()<(m.espera||0))return Promise.resolve();if(m.pede)return m.pede;
 return m.pede=fetch(`audio/${k}.mp3`).then(r=>{if(!r.ok)throw r.status;return r.arrayBuffer()}).then(b=>new Promise((s,n)=>ac.decodeAudioData(b,s,n))).then(b=>{m.buf=b;if(DAS_NOITES.includes(m))for(const o of DAS_NOITES)if(o!=m&&!o.ativa&&!o.src.length)o.buf=null}).catch(()=>{m.espera=Date.now()+3000}).finally(()=>{m.pede=null})}
// o que deve tocar agora: [faixa, volume, tom]
function cenaSonora(){
 if(mode!='play')return['tema',.9,0];
 if(typeof prologando!='undefined'&&prologando)return['noite',.85,0];
 if(falaAtual)return over==1&&g.livre?['tema',.55,0]:night>=14?['noite',.55,0]:['conversa',.62,0];
 if(g.livre)return['tema',.8,0];
 const f=faixaDa(night),q=night<0||f=='zerohora'?0:TOM[night%5];
 if(!$('somp').hidden&&!$('home').hidden)return['tema',.9,0];
 if(pausado&&$('somp').hidden)return[f,.4,q];
 if(!$('end').hidden)return over==1?['tema',.7,0]:[f,.45,q];
 return[f,VOL_NOITE,q]}
const VOL_NOITE=.75;
function trilha(){if(!ac||!trilhaOn||ac.state!='running')return;const t=ac.currentTime;let[q,v,tom]=cenaSonora();
 // enquanto a faixa nova não chega, a que está tocando continua
 if(!TRILHAS[q].buf){busca(q);const a=TRILHAS[trilhaAtual];if(a?.buf&&a.ativa){q=trilhaAtual;tom=a.tom}}
 if(mode=='play'){const f=faixaDa(night);if(!TRILHAS[f].buf)busca(f)} // já vem durante a conversa
 for(const k in TRILHAS){const m=TRILHAS[k],toca=k==q;
  if(!m.buf){if(toca)busca(k);continue}
  const para=()=>{for(const s of m.src){s.v.gain.setTargetAtTime(0,t,.06);try{s.stop(t+.4)}catch(e){}}m.src=[]};
  if(toca&&(!m.ativa||m.tom!=tom)){if(m.tom!=tom||!(m.sai&&t<m.sai)){para();m.prox=t+.05;m.tom=tom;m.rit=2**(tom/12)}m.ativa=true;m.alvo=-1}
  if(!toca&&m.ativa){m.ativa=false;m.sai=t+2.5;m.alvo=0;m.vol.gain.setTargetAtTime(0,t,.45)}
  if(toca&&m.alvo!=v){m.vol.gain.setTargetAtTime(v,t,.35);m.alvo=v}
  if((toca||t<m.sai)&&t>m.prox-.4){const s=ac.createBufferSource();s.buffer=m.buf;s.playbackRate.value=m.rit;s.v=ac.createGain();s.connect(s.v).connect(m.vol);const a=Math.max(t,m.prox);s.start(a);m.src=m.src.slice(-1);m.src.push(s);m.prox=a+m.dur/m.rit}
  if(!toca&&m.src.length&&t>=m.sai)para()}
 trilhaAtual=q;somBarcos(t);somMar(t)}

/* ---------- mar ----------
   Gravações de verdade, só durante a fase: conversa, menu, pausa e telas de fim ficam apenas com a música.
   Ondas calmas nos capítulos 1 e 3; praia, mais agitada, nos capítulos 2 e 4. No sem fim, uma ou outra. A luz não mexe nelas. */
let somDoMar=null,marSemFim='onda-calma';
const marDa=n=>n<0?marSemFim:Math.floor(n/5)%2?'onda-praia':'onda-calma';
function somMar(t){const quer=mode=='play'&&!falando&&!falaAtual&&!pausado&&!over&&!prologando?marDa(night):'';
 if(somDoMar&&somDoMar.k!=quer){somDoMar.g.gain.setTargetAtTime(0,t,.25);somDoMar.s.stop(t+1.5);somDoMar=null}
 if(quer&&!somDoMar&&AMOSTRAS[quer]){const s=ac.createBufferSource(),g=ac.createGain();s.buffer=AMOSTRAS[quer];s.loop=true;s.loopStart=.5;s.loopEnd=40.5;g.gain.value=0;g.gain.setTargetAtTime(VOL_MAR,t,.6);s.connect(g).connect(busMar);s.start(t,.5+Math.random()*39);somDoMar={k:quer,s,g}}}
const VOL_MAR=.53;

/* ---------- amostras curtas: efeitos, vozes e motores ----------
   Geradas por arte-fonte/efeitos_som.py com instrumentos gravados. Se alguma não chegar, jogo.js usa um som sintetizado. */
const AMOSTRAS={},CURTAS=['porto','barril','bonus','vitoria','naufragio','oleo','serpente','buzina'].map(k=>'fx-'+k).concat(['nina','lia','tito','caio','bento','dalva','mare'].map(k=>'voz-'+k),['barco','cargueiro','lancha','bote','balsa'].map(k=>'casco-'+k),['onda-calma','onda-praia']);
let pedeAmostras=null;
function buscaAmostras(){return pedeAmostras||(pedeAmostras=Promise.all(CURTAS.map(async k=>{for(let q=0;q<3&&!AMOSTRAS[k];q++)try{const x=await fetch(`audio/${k}.mp3`);if(!x.ok)throw 0;const b=await x.arrayBuffer();AMOSTRAS[k]=await new Promise((s,n)=>ac.decodeAudioData(b,s,n))}catch(e){await new Promise(s=>setTimeout(s,2500))}})))}
// toca uma amostra; devolve false se ela ainda não existe
function amostra(k,v=1,rit=1,bus,at=0){const b=AMOSTRAS[k];if(!ac||!b)return false;if(sv.mute||ac.state=='suspended')return true;const s=ac.createBufferSource(),g=ac.createGain();s.buffer=b;s.playbackRate.value=rit;g.gain.value=v;s.connect(g).connect(bus||efx);s.start(ac.currentTime+at);return true}

/* ---------- barcos andando ----------
   Cada tipo tem um laço de 8 s (com meio segundo de sobra nas pontas, por isso a volta não aparece). Toca só enquanto o
   barco anda na luz; o andamento oscila um pouco para nunca soar igual. */
const VOZES=new Map(),FORCA={barco:.62,cargueiro:.8,lancha:.52,bote:.62,balsa:1};
const cascoDe=k=>AMOSTRAS['casco-'+(FORCA[k]?k:'barco')];
function somBarcos(t){
 const anda=mode=='play'&&beam&&!pausado&&!falando&&!over&&!sv.mute&&g.oil>0?g.boats.filter(o=>!o.done&&!o.sunk&&lit(g,beam,o.x,o.y)).sort((a,b)=>VOZES.has(b)-VOZES.has(a)).slice(0,3):[];
 for(const o of anda)if(!VOZES.has(o)&&cascoDe(tipoBarco(o))){const k=tipoBarco(o),s=ac.createBufferSource(),v=ac.createGain(),p=ac.createStereoPanner?.();s.buffer=cascoDe(k);s.loop=true;s.loopStart=.5;s.loopEnd=8.5;v.gain.value=0;
  s.connect(v);p?v.connect(p).connect(busBar):v.connect(busBar);const jeito=.95+Math.random()*.1;s.playbackRate.value=jeito;s.start(t,.5+Math.random()*7);VOZES.set(o,{s,v,p,jeito,forca:FORCA[k]||FORCA.barco,alvo:0,lado:9,muda:t+1,visto:t})}
 const vol=[0,1,.68,.54][anda.length];
 for(const[o,z]of VOZES){const on=anda.includes(o),a=on?vol*z.forca:0;if(on)z.visto=t;
  if(a!=z.alvo){z.v.gain.setTargetAtTime(a,t,.05);z.alvo=a} // entra e sai em 0,15 s
  if(on){const x=Math.max(-.5,Math.min(.5,(o.x-180)/300));if(z.p&&Math.abs(x-z.lado)>.02){z.p.pan.setTargetAtTime(x,t,.05);z.lado=x}
   if(t>z.muda){z.muda=t+.8+Math.random()*1.2;z.s.playbackRate.setTargetAtTime(z.jeito*(.95+Math.random()*.1),t,.5)}}
  else if(t-z.visto>1.5){try{z.s.stop()}catch(e){}z.v.disconnect();z.p?.disconnect();VOZES.delete(o)}}}
// voz de cada um: uma nota curtinha a cada par de letras, num instrumento só seu, passeando pela mesma escala da música
const VOZ={nina:.5,lia:.5,tito:.42,caio:.6,bento:.5,dalva:.4,mare:.5};
function vozFala(q,l,i){if(i%2||!/[a-zà-ú0-9]/i.test(l))return;const n=q=='nina'?heroi():q;amostra('voz-'+n,VOZ[n]*(.8+Math.random()*.25),2**([0,2,4,7,9,-3][l.toLowerCase().charCodeAt(0)%6]/12))}
/* ---------- painel de volume (menu e pausa) ---------- */
const somMenu=()=>{const b=$('bsom');b.setAttribute('aria-pressed',!sv.mute);b.setAttribute('aria-label','Som e volume')};
function pintaSom(){somMenu();$('bsnd').setAttribute('aria-pressed',!sv.mute);$('bsnd').querySelector('span').textContent=sv.mute?'Som desligado':'Som ligado';$('vols').classList.toggle('mudo',sv.mute);
 for(const k of VOLS){const i=$('v'+k);i.value=sv.vol[k];i.style.setProperty('--p',sv.vol[k]+'%');i.setAttribute('aria-valuetext',sv.vol[k]+'%');$('n'+k).textContent=sv.vol[k]?sv.vol[k]+'%':'mudo'}}
function painelSom(){pintaSom();$('somp').hidden=false}
// amostra ao soltar o controle, porque no menu e na pausa não há barco andando
let proxAmostra=0;
function ouveVolume(k){if(!ac||sv.mute)return;if(k=='efe')sfx.dock();if(k=='mar'&&AMOSTRAS['onda-calma']&&ac.currentTime>proxAmostra){const t=ac.currentTime,s=ac.createBufferSource(),v=ac.createGain();proxAmostra=t+3;s.buffer=AMOSTRAS['onda-calma'];s.connect(v).connect(busMar);v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(VOL_MAR,t+.4);v.gain.setValueAtTime(VOL_MAR,t+2.2);v.gain.linearRampToValueAtTime(0,t+3);s.start(t,8);s.stop(t+3.1)}
 if(k=='bar'&&ac.currentTime>proxAmostra){proxAmostra=ac.currentTime+1.8;const s=ac.createBufferSource(),v=ac.createGain(),t=ac.currentTime;s.buffer=cascoDe('barco');if(!s.buffer)return;s.loop=true;s.loopStart=.5;s.loopEnd=8.5;s.connect(v).connect(busBar);v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(FORCA.barco,t+.1);v.gain.setValueAtTime(FORCA.barco,t+1.5);v.gain.linearRampToValueAtTime(0,t+1.8);s.start(t);s.stop(t+1.85)}}
for(const k of VOLS){$('v'+k).addEventListener('input',e=>{sv.vol[k]=+e.target.value;if(sv.mute&&sv.vol[k]){sv.mute=false;amb()}aplicaVolumes();pintaSom()});$('v'+k).addEventListener('change',()=>{save();audio();ligaTrilha();ouveVolume(k)})}
$('bsom').addEventListener('click',painelSom);$('bvol').addEventListener('click',painelSom);
$('bsnd').addEventListener('click',()=>{sv.mute=!sv.mute;save();amb();pintaSom()});
$('vpadrao').addEventListener('click',()=>{for(const k of VOLS)sv.vol[k]=70;sv.mute=false;save();amb();aplicaVolumes();pintaSom()});
$('vfecha').addEventListener('click',()=>{$('somp').hidden=true});
addEventListener('keydown',e=>{if(e.key=='Escape'&&!$('somp').hidden){e.stopImmediatePropagation();$('somp').hidden=true}},true);
somMenu();
document.body.classList.add('porta');
const acorda=()=>{audio();ligaTrilha();if(document.body.classList.contains('porta')){document.body.classList.remove('porta');
 buscaAmostras().then(()=>{});const toca=n=>{if(!amostra('fx-buzina',.8)&&n<8)setTimeout(toca,250,n+1)};toca(0)}}; // buzina do farol
$('porta').addEventListener('click',acorda);
for(const e of['pointerup','touchend','keydown'])document.addEventListener(e,()=>{audio();ligaTrilha()},{passive:true});
