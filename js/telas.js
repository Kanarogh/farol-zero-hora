// Dono: agente de ARTE/UX
/* ---------- utilidades ---------- */
let falaAtual=null;
const CAPITULOS=()=>typeof CAPS!='undefined'&&CAPS.length?CAPS:[{n:'As noites',t:'Leve cada barco ao porto.'}];
const capDe=i=>typeof CAPS!='undefined'&&CAPS.length?(NIGHTS[i].cap??Math.min(CAPS.length-1,Math.floor(i/Math.ceil(NIGHTS.length/CAPS.length)))):0;
const nomeDe=q=>q=='nina'?nomeDoJogo():typeof PERS!='undefined'&&PERS[q]?PERS[q].n:{nina:'Nina',bento:'Bento',dalva:'Capitã Dalva',mare:'A Maré'}[q]||'';
const poePausa=v=>{try{pausado=v}catch(e){}};
const ico=(n,cl='',st='')=>`<svg class="${cl}" style="${st}" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-${n}"/></svg>`;
const luzes=(n,atraso)=>[0,1,2].map(i=>ico('luz',i<n?'on':'',atraso&&i<n?`animation-delay:${.35+i*.4}s`:'')).join('');
const show=id=>{for(const s of['home','nights','end','pausa','salvos','novo','perso'])$(s).hidden=s!=id;$('fala').hidden=true;falaAtual?.para();falaAtual=null;if(typeof prologando!='undefined'&&prologando){prologando.para();prologando=null}document.body.classList.remove('conversa');$('hud').hidden=id!=''&&id!='end';frotaDe=''};
/* ---------- abertura ---------- */
function home(){mode='home';poePausa(false);beam=aim=null;amb(false);g=mkGame(DEMO);dawn=0;parts=[];efeitos=[];$('hint').innerHTML='';show('home');
 // sem partida no nível atual, mostra a última que foi jogada
 const U=sv.jogos.filter(temProgresso).sort((a,b)=>b.t-a.t)[0];if(U&&!temProgresso(jogo())&&!jogo().novo){sv.dif=U.dif;sv.at[U.dif]=U.id}
 const J=jogo(),u=J.meio?J.meio.n:nextNight();$('play').textContent=completo(J)&&!J.meio?'Rever a última noite':temProgresso(J)?`Continuar: noite ${u+1}`:'Jogar';
 if(temProgresso(J)||J.novo){const n=document.createElement('small');n.textContent=`Nível ${DIF[J.dif].n.toLowerCase()}`;$('play').append(n)}
 const ha=sv.jogos.filter(temProgresso);$('linhajogos').hidden=!ha.length;$('bnovo').disabled=false;$('bsalvos').innerHTML=`Jogos salvos<small>${ha.length} ${ha.length==1?'jogo':'jogos'}</small>`;
 $('endless').innerHTML='Noite sem fim'+(recorde()?`<small>Recorde: ${recorde()} ${recorde()==1?'barco':'barcos'}</small>`:'');
 const t=NIGHTS.reduce((s,_,i)=>s+estrelas(i),0);$('tonights').innerHTML='Carta das noites'+(t?`<small>${t} de ${NIGHTS.length*3} luzes</small>`:'')}
/* ---------- carta náutica ---------- */
const ENFEITES=[[['barco',.8,1.15],['gelo-a',.16,1]],[['baleia',.2,1.2],['cargueiro',.8,1]],[['serpente',.8,1.25],['fantasma',.2,1.2]],[['fantasma',.8,1.25],['lancha',.2,1.1]]];
function nights(){if(mode=='play'){mode='home';beam=aim=null;amb(false);poePausa(false);g=mkGame(DEMO);dawn=0;$('hint').innerHTML=''}
 show('nights');$('cdif').textContent=`Nível ${DIF[sv.dif].n.toLowerCase()}`;const w=Math.min(innerWidth,460),u=nextNight(),ZIG=[.24,.44,.7,.74,.46,.24],P=[];let y=26,h='',cap=-1,s=99,contorno='',iniCap=0;const r=()=>(s=s*16807%2147483647)/2147483647;const total=NIGHTS.reduce((s,_,i)=>s+estrelas(i),0);
 const livre=i=>liberada(i),capPronto=k=>NIGHTS.every((_,i)=>capDe(i)!=k||estrelas(i));let enf='',halos='',rosaY=0;
 const altCap=C=>{const d=document.createElement('div');d.className='capit';d.style.width=w+'px';d.innerHTML=`<small>Capítulo</small><h3>${C.n}</h3><p>${C.t}</p>`;$('rolo').append(d);const a=d.offsetHeight;d.remove();return a};
 NIGHTS.forEach((n,i)=>{const k=capDe(i);if(k!=cap){cap=k;const C=CAPITULOS()[k]||{n:'',t:''};if(i)y+=26;h+=`<div class="capit ${livre(i)?'':'fechado'}" style="top:${y}px"><small>Capítulo ${k+1}</small><h3>${C.n}</h3><p>${C.t}</p></div>`;y+=altCap(C)+44;iniCap=y;if(!i)rosaY=y+112;
   const v=capPronto(k)?'luz':'escuro';for(const[j,e]of(ENFEITES[k%4]).entries()){const a=AT[e[0]],z=e[2],yy=iniCap+[-6,232][j]+(j?14:0),x=w*.17;if(j==0)continue;enf+=enfeite(e[0],v,x,yy,z)}
   enf+=enfeite(ENFEITES[k%4][0][0],v,w*.83,iniCap+6,ENFEITES[k%4][0][2])}
  const x=w*ZIG[(i-NIGHTS.findIndex((_,q)=>capDe(q)==k))%6];P.push([x,y]);const e=estrelas(i),li=livre(i);if(e)halos+=`<div class="halo" style="left:${x}px;top:${y}px"></div>`;
  h+=`<button class="no ${e?'feita':''} ${i==u&&!e?'now':''}" data-i="${i}" ${li?'':'disabled'} style="left:${x}px;top:${y}px" aria-label="Noite ${i+1}, ${li?n.n+(e?`, ${e} de 3 luzes`:''):'trancada'}">${li?i+1:ico('cadeado')}</button>`;
  if(li){const dir=x>w*.55,m=i==u&&!e?58:42;h+=`<div class="rot ${dir?'d':''}" style="top:${y}px;${dir?`right:${w-x+m}px`:`left:${x+m}px`}">${n.n}${e?`<div class="luzes">${luzes(e)}</div>`:''}</div>`}y+=96});
 y+=30;
 for(let k=0;k<y/150;k++){const cx=r()*w,cy=70+k*150+r()*60,R=60+r()*70;for(let q=0;q<3;q++){const a=[];for(let j=0;j<9;j++){const an=j/9*TAU,rr=(R-q*20)*(.8+.35*Math.sin(j*2.3+k)+.1*r());a.push([cx+Math.cos(an)*rr*1.25,cy+Math.sin(an)*rr])}contorno+=`<path d="${fecha(a)}" fill="#1b5561" fill-opacity=".16" stroke="#2c6a75" stroke-width="1.300"/>`}
  contorno+=`<text x="${cx-6}" y="${cy+4}" fill="#4d8b92" font-size="13" font-family="Alegreya Sans,sans-serif" font-style="italic">${8+Math.floor(r()*70)}</text>`}
 let grade='';for(let q=60;q<y;q+=120)grade+=`M0,${q}H${w}`;for(let q=w/4;q<w;q+=w/4)grade+=`M${q},0V${y}`;
 const rota=a=>{let d=`M${a[0]}`;for(let i=1;i<a.length;i++){const[p,q]=[a[i-1],a[i]],m=(p[1]+q[1])/2;d+=`C${p[0]},${m} ${q[0]},${m} ${q}`}return d};
 // a rota é traçada por capítulo, para não passar por cima dos títulos
 const porCap=n=>{let d='',a=[];for(let i=0;i<n;i++){if(i&&capDe(i)!=capDe(i-1)){d+=rota(a);a=[]}a.push(P[i])}return a.length?d+rota(a):d};
 let feito=0;while(feito<NIGHTS.length&&estrelas(feito))feito++;
 const g1=$('grid');g1.style.width=w+'px';g1.style.height=y+'px';
 g1.innerHTML=`<svg class="mapa" viewBox="0 0 ${w} ${y}" aria-hidden="true"><path d="${grade}" stroke="#1d4d59" stroke-width="1"/>${contorno}${rosa(44,rosaY)}<path d="${porCap(P.length)}" fill="none" stroke="#1c1029" stroke-width="9" stroke-linecap="round" opacity=".55"/><path d="${porCap(P.length)}" fill="none" stroke="#5f979c" stroke-width="3.500" stroke-dasharray="1 11" stroke-linecap="round"/>${feito?`<path d="${porCap(Math.min(feito+1,P.length))}" fill="none" stroke="#ffd35e" stroke-width="4.500" stroke-dasharray="10 9" stroke-linecap="round"/>`:''}</svg>${halos}${enf}${h}`;
 $('total').innerHTML=`${ico('luz')}${total}/${NIGHTS.length*3}`;$('total').setAttribute('aria-label',`${total} de ${NIGHTS.length*3} luzes acesas`);
 const ro=$('rolo');ro.scrollTop=u<2?0:P[u][1]-ro.clientHeight*.5}
const enfeite=(n,v,x,y,z)=>{const a=AT[n];return`<div class="enf" style="left:${x-a[1]*z/2}px;top:${y-a[2]*z/2}px;width:${a[1]*z}px;height:${a[2]*z}px;background-image:url(assets/${n}-${v}.webp);background-size:${a[0]*100}% 100%"></div>`};
const fecha=a=>{const n=a.length,q=i=>a[(i+n)%n];let d=`M${a[0]}`;for(let i=0;i<n;i++){const[o,p,s,t]=[q(i-1),q(i),q(i+1),q(i+2)];d+=`C${p[0]+(s[0]-o[0])/6},${p[1]+(s[1]-o[1])/6} ${s[0]-(t[0]-p[0])/6},${s[1]-(t[1]-p[1])/6} ${s}`}return d+'Z'};
const rosa=(x,y)=>`<g transform="translate(${x},${y})"><circle r="32" fill="#0d303b" stroke="#4d8b92" stroke-width="1.500"/><circle r="27" fill="none" stroke="#4d8b92" stroke-dasharray="1 6" stroke-width="3"/>${[45,135,225,315].map(a=>`<path transform="rotate(${a})" d="M0,-19L4,-4H-4Z" fill="#4d8b92"/>`).join('')}${[0,90,180,270].map(a=>`<g transform="rotate(${a})"><path d="M0,-29L6,-6L0,0Z" fill="${a?'#8fc0bf':'#f0603a'}"/><path d="M0,-29L-6,-6L0,0Z" fill="${a?'#fdf3d3':'#ff9a6e'}"/></g>`).join('')}<text y="-37" text-anchor="middle" fill="#fdf3d3" font-size="16" font-family="Londrina Solid,sans-serif">N</text></g>`;
addEventListener('resize',()=>{if(!$('nights').hidden)nights()});
/* ---------- dica e painel ---------- */
function hint(t,p){const h=$('hint');h.innerHTML='';const s=document.createElement('strong');s.textContent=t;h.append(s,p||'');h.style.opacity=1}
let frotaDe='',oleoDe='',trovDe='';
function hud(){const e=night<0,f=Math.max(0,Math.min(1,g.oil/g.max)),o=f.toFixed(3);
 if(o!=oleoDe){oleoDe=o;$('fill').style.transform=`scaleX(${o})`;$('oil').className=f<.22?'low':''}
 const k=e?`e${g.saved},${lives}`:`${g.saved}/${g.need}`;
 if(k!=frotaDe){frotaDe=k;$('count').textContent=e?`${g.saved} salvos, ${lives} ${lives==1?'vida':'vidas'}`:`Barcos ${g.saved}/${g.need}`;
  const b=on=>`<svg class="${on?'on':''}" viewBox="0 0 28 24"><use href="#i-barco"/></svg>`;
  $('frota').innerHTML=e?b(1)+`<b>${g.saved}</b>`+[0,1,2].map(i=>`<svg class="v ${i<lives?'on':''}" viewBox="0 0 24 24"><use href="#i-boia"/></svg>`).join(''):Array.from({length:g.need},(_,i)=>b(i<g.saved)).join('')}
 const t=g.storm?Math.max(0,1-g.bolt/g.storm):-1,q=t<0?'':t.toFixed(2);if(q!==trovDe){trovDe=q;$('trov').hidden=t<0;if(t>=0){$('trovArco').style.strokeDashoffset=100-t*100;$('trov').className=t>.72?'ja':''}}}
/* ---------- fim de noite. r={win,s:luzes 0-3,rec:novo recorde,why:motivo,k:causa s|w|g|oleo} ---------- */
function telaFim(r){const{win,s,rec,why,k}=r,e=night<0,fim=win&&!e&&night==NIGHTS.length-1;show('end');$('hud').hidden=true;$('hint').style.opacity=0;$('end').classList.toggle('fim',!!fim);
 const causa=k||(/serpente/i.test(why||'')?'s':/baleia/i.test(why||'')?'w':/fantasma/i.test(why||'')?'g':/óleo/i.test(why||'')?'oleo':'');
 $('eret').src=`assets/ret-${fim?'bento':win||rec?heroi():causa=='oleo'?'bento':causa=='g'?'mare':'dalva'}.webp`;
 $('es').hidden=!win;$('es').innerHTML=win?luzes(s,!fim):'';$('es').setAttribute('aria-label',`${s||0} de 3 luzes`);
 $('eo').hidden=!win||fim;const b=$('eo').querySelector('b');b.style.transform='scaleX(0)';if(win){const f=Math.max(0,Math.min(1,g.oil/g.max));$('eo').querySelector('span').textContent=`Óleo que sobrou: ${Math.round(f*100)}%`;requestAnimationFrame(()=>requestAnimationFrame(()=>b.style.transform=`scaleX(${f})`))}
 // a dica só fala do que existe na noite; na 15 e na 20 ninguém faz piada
 const N=NIGHTS[night],grave=/^n1[28]$/.test(N?.id||''),D=(DICAS_DERROTA[causa]||[]).filter(d=>!(grave&&/: "/.test(d))&&!(N&&!N.l&&/boia/i.test(d))&&!(N&&!N.c&&/barril/i.test(d)));if(N?.id=='n18'&&causa=='g')D.splice(0,9,'Espere o fantasma sair da curva. Só então ponha a luz nele.');
 const um=l=>l[Math.random()*l.length|0];$('ed').textContent=!win&&D.length?um(D):'';
 $('e2').textContent=fim||win&&!e?'Carta das noites':'Menu';
 if(e){$('et').textContent=!g.saved?'Nenhum barco salvo':g.saved==1?'1 barco salvo':`${g.saved} barcos salvos`;$('ep').textContent=rec?'Novo recorde! Até a baleia virou para olhar.':`${why||''} ${recorde()?`Seu recorde continua sendo ${recorde()}.`:'O recorde ainda é zero. Dá para melhorar.'}`;$('e1').textContent='Jogar de novo'}
 else if(fim){$('et').textContent='0h01';const t=NIGHTS.reduce((q,_,i)=>q+estrelas(i),0);$('ep').textContent=`Amanheceu. Desta vez, de verdade.`;$('ed').textContent=`Você acendeu ${t} de ${NIGHTS.length*3} luzes.`;$('e1').textContent='Noite sem fim'}
 else if(win){const v=NIGHTS[night].id=='n18';$('et').textContent=v?'O bote chegou':'Todos em casa!';$('ep').textContent=v?'Agora você sabe onde o seu avô está. Falta ir buscar.':s==3?um(g.oil/g.max>=.4?['Três luzes! Sobrou óleo até para fritar pastel.','Três luzes! A Dalva quase elogiou. Quase.','Três luzes! Dá para ver daqui até a semana que vem, se ela vier.']:['Três luzes! Com esse tanque, ninguém faria melhor.']):s==2?'Muito bem! Com um pouco mais de óleo no tanque, as três acendem.':'Chegou todo mundo. O óleo, quase não. Economize para acender as três luzes.';$('e1').textContent='Próxima noite'}
 else{$('et').textContent=/^n1[28]$/.test(NIGHTS[night].id)?'Mais uma vez':causa=='oleo'?'Ih, apagou.':'Ih, afundou.';$('ep').textContent=why||'';$('e1').textContent='Tentar de novo'}}
/* ---------- conversa ---------- */
// falas com h:'seria' mostram o retrato sério do protagonista
const COR={nina:'#d9861a',bento:'#a8432e',dalva:'#27456e',mare:'#167f88'};
function dialogo(falas,aoTerminar){const fim=aoTerminar||(()=>{});if(!falas||!falas.length)return fim();
 const el=$('fala'),b=$('balao');const pessoa=NIGHTS[night]?.id=='n12'&&over==1; // no fim, Bento fala de viva voz
 let i=-1,ant='',tm=0,n=0,txt='';el.hidden=false;document.body.classList.add('conversa');
 const completa=()=>{clearInterval(tm);n=txt.length;$('ftxt').textContent=txt;b.classList.add('pronto')};
 const acaba=()=>{clearInterval(tm);if(!falaAtual)return;falaAtual=null;el.hidden=true;document.body.classList.remove('conversa');fim()};
 const segue=()=>{if(i>=0&&n<txt.length)return completa();if(++i>=falas.length)return acaba();const f=falas[i];txt=ajustaFala(f.t);n=0;b.classList.remove('pronto');b.classList.toggle('diario',f.q=='bento'&&!pessoa);
  $('fnome').textContent=nomeDe(f.q)+(f.q=='bento'&&!pessoa?', no diário':'');$('fnome').style.setProperty('--cor',COR[f.q]||'');$('falaq').className=f.q=='nina'?'':'dir';
  const im=$('fret');const rt=f.q=='nina'&&f.h=='seria'?heroi()+'-seria':f.q=='nina'?heroi():f.q;if(rt!=ant){const novo=!ant||ant.split('-')[0]!=rt.split('-')[0];ant=rt;im.src=`assets/ret-${rt}.webp`;if(novo){im.classList.remove('entra');void im.offsetWidth;im.classList.add('entra')}}
  if(matchMedia('(prefers-reduced-motion:reduce)').matches)return completa();
  const t=$('ftxt');const s=document.createElement('span');t.textContent='';const v=document.createTextNode('');t.append(v,s);s.textContent=txt;tm=setInterval(()=>{n=Math.min(txt.length,n+1);v.data=txt.slice(0,n);if(typeof vozFala=='function')vozFala(f.q,txt[n-1],n);s.textContent=txt.slice(n);if(n>=txt.length)completa()},22)};
 falaAtual?.para();falaAtual={segue,acaba,para:()=>clearInterval(tm)};segue()}
$('fala').addEventListener('click',e=>{if(!falaAtual)return;audio();e.target.closest('#pula')?falaAtual.acaba():falaAtual.segue()});
addEventListener('keydown',e=>{if(falaAtual&&(e.key==' '||e.key=='Enter')&&e.target.id!='pula'){e.preventDefault();falaAtual.segue()}else if(e.key=='Escape'&&mode=='play'&&!over)$('pausa').hidden?pausa():continua()});
/* ---------- pausa ---------- */
const chaves=()=>{$('bsnd').setAttribute('aria-pressed',!sv.mute);$('bvib').setAttribute('aria-pressed',!sv.semVib)};
function pausa(){if(mode!='play'||over||falaAtual)return;poePausa(true);amb(false);$('pnoite').textContent=(night<0?'Noite sem fim':`Noite ${night+1}: ${NIGHTS[night].n}`)+`, ${DIF[sv.dif].n.toLowerCase()}`;$('bretry').textContent=night<0?'Recomeçar':'Recomeçar a noite';$('bvib').hidden=!navigator.vibrate;$('bvib').parentNode.style.gridTemplateColumns=navigator.vibrate?'':'1fr';chaves();$('pausa').hidden=false}
const continua=()=>{$('pausa').hidden=true;poePausa(false)};
const NIVEL=['Mais óleo e monstros lentos, quase de pijama','Nem moleza nem castigo: o jogo como foi pensado','Pouco óleo e monstros rápidos, de mau humor'];
/* ---------- jogos salvos ---------- */
let novoDif=1,apagar=0;
function dataJogo(t){if(!t)return'Salvo antes desta versão';const d=new Date(t),h=new Date(),dia=x=>new Date(x.getFullYear(),x.getMonth(),x.getDate()),n=Math.round((dia(h)-dia(d))/864e5),hr=d.toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'});
 return n<=0?`Hoje, ${hr}`:n==1?`Ontem, ${hr}`:d.toLocaleDateString('pt-BR',{day:'numeric',month:'short',year:'numeric'})}
const esc=s=>s.replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
let novoH='nina';
function escolheHeroi(){show('perso');$('home').hidden=false;const j=jogo();novoH=heroiDe(j).id;$('pnome').value=limpaNome(j.nome);pintaHerois()}
function pintaHerois(){$('herois').innerHTML=HEROIS.map(h=>`<button type="button" data-h="${h.id}" aria-pressed="${h.id==novoH}"><img src="assets/ret-${h.id}.webp" alt=""><span>${h.m?'Neto':'Neta'}</span></button>`).join('');$('pnome').placeholder=HEROIS.find(h=>h.id==novoH).n}
$('herois').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;novoH=b.dataset.h;for(const x of $('herois').children)x.setAttribute('aria-pressed',x==b);$('pnome').placeholder=HEROIS.find(h=>h.id==novoH).n});
$('persof').addEventListener('submit',e=>{e.preventDefault();audio();$('pnome').blur();sv.dif=novoDif;sv.jogos=sv.jogos.filter(temProgresso);criaJogo(novoDif,true,novoH,$('pnome').value);save();start(0)});
function pintaNovo(){[...$('ndif').children].forEach((b,i)=>b.setAttribute('aria-pressed',i==novoDif));$('ndesc').textContent=NIVEL[novoDif];
 const cheio=sv.jogos.filter(temProgresso).length>=MAX_JOGOS;$('ntxt').textContent=cheio?`Você já tem ${MAX_JOGOS} jogos salvos. É muito farol para um Bento só. Apague um para começar outro.`:sv.jogos.some(temProgresso)?'A história recomeça na noite 1. O jogo de antes continua em Jogos salvos, sem ciúme.':'Escolha o nível. Ele vale para o jogo inteiro, então nada de se exibir.';$('ncomeca').hidden=cheio}
function novoJogo(){novoDif=sv.dif;show('novo');$('home').hidden=false;pintaNovo()}
function salvos(){show('salvos');const L=sv.jogos.filter(temProgresso).sort((a,b)=>b.t-a.t),at=jogo().id;
 $('lista').innerHTML=(salvou?'':'<p class="aviso">Este navegador está bloqueando o salvamento. Se você fechar a página, o progresso vai para o fundo do mar.</p>')+(L.length?L.map(j=>{const n=j.meio?j.meio.n:proximaDe(j),luz=NIGHTS.reduce((s,_,i)=>s+(j.est[idNoite(i)]||0),0),fim=completo(j);
  return `<article class="jogo ${j.id==at?'atual':''}"><button class="abre" data-j="${+j.id}"><img src="assets/ret-${heroiDe(j).id}.webp" alt=""><small>${esc(nomeDoJogo(j))} · ${DIF[j.dif].n}${j.id==at?' · em uso':''}</small><b>${fim?'História completa':`Noite ${n+1}: ${NIGHTS[n].n}`}</b><span>${ico('luz')}${luz} de ${NIGHTS.length*3} luzes</span><span>${dataJogo(j.t)}${j.meio?', parado no meio da noite':''}</span></button>`+
   (apagar==j.id?`<div class="certeza"><span>Apagar de vez?</span><button data-sim="${+j.id}">Apagar</button><button data-nao="1">Manter</button></div>`:`<button class="lixo" data-x="${+j.id}" aria-label="Apagar este jogo"><svg viewBox="0 0 24 24"><path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13M10.500 11v5M13.500 11v5"/></svg></button>`)+'</article>'}).join(''):'<p class="aviso">Nada por aqui ainda. O jogo salva sozinho, a sua parte é jogar.</p>')}
$('ndif').addEventListener('click',e=>{const b=e.target.closest('button');if(b){novoDif=[...$('ndif').children].indexOf(b);pintaNovo()}});
$('lista').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;audio();
 if(d.j){const j=sv.jogos.find(j=>j.id==d.j);if(!j)return;sv.dif=j.dif;sv.at[j.dif]=j.id;save();start(j.meio?j.meio.n:proximaDe(j),true)}
 else if(d.x){apagar=+d.x;salvos()}else if(d.nao){apagar=0;salvos()}
 else if(d.sim){sv.jogos=sv.jogos.filter(j=>j.id!=d.sim);sv.at=sv.at.map(a=>a==d.sim?0:a);apagar=0;save();salvos()}});
const click=(id,f)=>$(id).addEventListener('click',()=>{audio();f()});
click('play',()=>{if(!temProgresso(jogo())&&!jogo().novo)return novoJogo();const m=jogo().meio;start(m?m.n:nextNight(),true)});click('tonights',nights);click('endless',()=>start(-1));click('back',home);click('bnovo',novoJogo);click('bsalvos',()=>{apagar=0;salvos()});click('sback',home);click('nvolta',home);
click('ncomeca',escolheHeroi);click('pvolta',()=>{show('novo');$('home').hidden=false;pintaNovo()});
click('bpausa',pausa);click('bcont',continua);click('bretry',()=>{continua();start(night)});click('bmenu',home);click('bmapa',nights);
click('bsnd',()=>{sv.mute=!sv.mute;chaves();save()});click('bvib',()=>{sv.semVib=!sv.semVib;chaves();save();if(!sv.semVib&&typeof vibra=='function')vibra(30)});
click('e1',()=>over==1?start(night==NIGHTS.length-1?-1:proximaNoite(night)):start(night));click('e2',()=>over==1&&night>=0?nights():home());
$('grid').addEventListener('click',e=>{const b=e.target.closest('button');if(b&&!b.disabled){audio();start(+b.dataset.i,true)}});
