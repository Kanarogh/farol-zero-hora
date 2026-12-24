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
 for(const m of Object.values(TRILHAS)){m.vol=ac.createGain();m.vol.gain.value=0;m.vol.connect(mestre);m.src=[];m.prox=0;m.alvo=0}
 busca('tema').then(()=>busca('noite')).then(()=>busca('conversa')).then(()=>busca(faixaDa(nextNight())))}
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
 if(pausado)return[f,.4,q];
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
 trilhaAtual=q;somBarcos(t)}

/* ---------- barcos andando ----------
   Um laço de 8 s por tipo de barco, feito aqui mesmo na primeira vez que ele anda. O laço toca só enquanto o barco está
   na luz; o andamento oscila um pouco para nunca soar igual. */
const CASCOS={},VOZES=new Map(),VOL_BARCO=1;
const RECEITA={
 barco(n,toc,agua){n(35,.018,(t,k)=>toc(t,k%2?345:300,34,.5+.2*Math.random()));n(4,.2,t=>agua(t,2.4,420,760,.2))},
 cargueiro(n,toc,agua){n(19,.02,(t,k)=>{const v=.5+.15*Math.random();toc(t,k%2?158:148,15,v);toc(t+.012,k%2?330:310,26,v*.6)});n(3,.2,t=>agua(t,3,300,520,.22))},
 lancha(n,toc,agua){n(88,.008,(t,k)=>toc(t,430+30*Math.sin(k/88*TAU*3),52,.3+.12*Math.random()));n(6,.15,t=>agua(t,1.8,800,1350,.2))},
 bote(n,toc,agua){n(5,.09,t=>{toc(t,520,70,.22);toc(t+.1,430,70,.16);agua(t+.14,.85,430,950,.85);for(let i=0;i<3;i++)toc(t+.95+i*.13+Math.random()*.06,1000+Math.random()*600,45,.05,0)})},
 balsa(n,toc,agua){n(25,.02,(t,k)=>{const v=.45+.15*Math.random();toc(t,k%2?205:185,20,v);toc(t+.01,k%2?410:380,34,v*.45)});n(3,.35,(t,k)=>{for(let i=0;i<13;i++)toc(t+.5*(i/13)**.8,560+i*(k%2?14:-12),95,.1*Math.sin((i+1)/14*Math.PI),.05)});n(3,.2,t=>agua(t,3,320,560,.2))}};
const FORCA={barco:.0095,cargueiro:.0115,lancha:.009,bote:.013,balsa:.0155};
function fazCasco(tipo){const R=22050,D=8,N=R*D,b=ac.createBuffer(1,N,R),d=b.getChannelData(0);
 // batida curta de motor ou madeira; o que passa do fim volta para o começo, então o laço não tem emenda
 const toc=(t,f,cai,v,ar=.5)=>{const a=(t+D)*R|0,n=5/cai*R|0;let r=0;for(let i=0;i<n;i++){const u=i/R,e=Math.exp(-u*cai);r+=(Math.random()*2-1-r)*.2;d[(a+i)%N]+=v*e*Math.min(1,u*350)*(Math.sin(TAU*f*u*(1+.1*Math.exp(-u*45)))+.35*e*Math.sin(TAU*f*2.3*u)+ar*r)}};
 // água no casco: ruído que passa por um filtro que sobe e desce
 const agua=(t,dur,f0,f1,v)=>{const a=(t+D)*R|0,n=dur*R|0;let lo=0,ba=0,r=0;for(let i=0;i<n;i++){const u=i/n,w=Math.sin(Math.PI*u)**2,F=2*Math.sin(Math.PI*(f0+(f1-f0)*w)/R);r+=(Math.random()*2-1-r)*.35;lo+=F*ba;ba+=F*(r*2-lo-.8*ba);d[(a+i)%N]+=v*w*ba}};
 RECEITA[tipo]((q,solto,f)=>{for(let k=0;k<q;k++)f(k*D/q+(Math.random()-.5)*2*solto,k)},toc,agua);
 // iguala os tipos pelo que um alto-falante de celular reproduz (acima de uns 300 Hz)
 let h=0,q=0,e=0;for(let i=0;i<N;i++){h+=(d[i]-h)*.09;const x=d[i]-h;q+=(x-q)*.09;e+=(x-q)**2}const k=FORCA[tipo]/Math.sqrt(e/N);for(let i=0;i<N;i++)d[i]*=k;return b}
function somBarcos(t){
 if(mode=='play'&&!beam){const k=(night<0?['barco','cargueiro','lancha']:g.boats.map(tipoBarco)).find(k=>RECEITA[k]&&!CASCOS[k]);if(k)CASCOS[k]=fazCasco(k)} // apronta no escuro, para não engasgar com a luz acesa
 const anda=mode=='play'&&beam&&!pausado&&!falando&&!over&&!sv.mute&&g.oil>0?g.boats.filter(o=>!o.done&&!o.sunk&&lit(g,beam,o.x,o.y)).sort((a,b)=>VOZES.has(b)-VOZES.has(a)).slice(0,3):[];
 for(const o of anda)if(!VOZES.has(o)){const k=tipoBarco(o),s=ac.createBufferSource(),v=ac.createGain(),p=ac.createStereoPanner?.();s.buffer=CASCOS[k]||(CASCOS[k]=fazCasco(RECEITA[k]?k:'barco'));s.loop=true;v.gain.value=0;
  s.connect(v);p?v.connect(p).connect(mestre):v.connect(mestre);const jeito=.95+Math.random()*.1;s.playbackRate.value=jeito;s.start(t,Math.random()*7);VOZES.set(o,{s,v,p,jeito,alvo:0,lado:9,muda:t+1,visto:t})}
 const vol=[0,1,.68,.54][anda.length]*VOL_BARCO;
 for(const[o,z]of VOZES){const on=anda.includes(o),a=on?vol:0;if(on)z.visto=t;
  if(a!=z.alvo){z.v.gain.setTargetAtTime(a,t,.05);z.alvo=a} // entra e sai em 0,15 s
  if(on){const x=Math.max(-.5,Math.min(.5,(o.x-180)/300));if(z.p&&Math.abs(x-z.lado)>.02){z.p.pan.setTargetAtTime(x,t,.05);z.lado=x}
   if(t>z.muda){z.muda=t+.8+Math.random()*1.2;z.s.playbackRate.setTargetAtTime(z.jeito*(.95+Math.random()*.1),t,.5)}}
  else if(t-z.visto>1.5){try{z.s.stop()}catch(e){}z.v.disconnect();z.p?.disconnect();VOZES.delete(o)}}}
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
