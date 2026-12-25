// Dono: agente de ARTE/UX
const $=i=>document.getElementById(i),cv=$('sea'),TAU=Math.PI*2;
let c=cv.getContext('2d',{alpha:false}); // durante o facho, aponta por instantes para a camada da luz
/* ---------- sprites ----------
   nome:[quadros, largura, altura, âncora x, âncora y] em unidades do mundo; 1 = arquivo único, 2 = par -escuro/-luz.
   Gerados por arte-fonte/gera.mjs; a mesma tabela está em assets/atlas.json para uso no Flutter/Flame. */
const AT={barco:[1,56,48,25.5,34,2],cargueiro:[1,68,48,33,34,2],lancha:[1,66,38,36,24,2],
 bote:[1,62,30,30,16,2],balsa:[1,66,44,31,30,2],sol:[1,54,54,27,27,1],'nuvem-dia':[2,72,22,36,13,1],'fundo-dia':[1,400,830,0,0,1],
 serpente:[6,84,50,44,34,2],'serpente-dorme':[1,84,36,42,20,2],'serpente-bote':[1,90,54,44,36,2],
 baleia:[4,100,48,54,30,2],'baleia-dorme':[1,100,44,54,26,2],esguicho:[4,28,26,14,24,1],fantasma:[4,70,56,34,39,2],
 'gelo-a':[1,50,42,25,24,2],'gelo-b':[1,50,42,25,24,2],barril:[1,28,30,14,16.5,2],'boia-lente':[2,28,42,14,28,2],
 raio:[1,16,34,8,17,1],relampago:[1,30,62,16,0,1],espuma:[4,72,14,36,4,2],respingo:[5,52,40,26,31,1],onda:[3,26,7,13,3.5,2],
 lua:[1,34,34,17,17,1],nuvem:[2,72,22,36,13,1],farol:[2,50,136,26,34,2],
 'varanda-nina':[1,20,23,26,10,2],'varanda-lia':[1,20,23,26,10,2],'varanda-tito':[1,20,23,26,10,2],'varanda-caio':[1,20,23,26,10,2],
 'vila-e':[1,96,84,78,30,2],'vila-d':[1,96,84,18,30,2],
 costa:[1,720,165,360,30,2],fundo:[1,400,830,0,0,2],cartaz:[1,480,1040,0,0,2]};
const IM={}; // 'barco-luz' -> imagem pronta
function carregaArte(ao){
 const l=[];for(const n in AT)AT[n][5]==2?l.push(n+'-escuro',n+'-luz'):l.push(n);
 for(const p of['nina','nina-seria','lia','lia-seria','tito','tito-seria','caio','caio-seria','bento','dalva','mare'])l.push('ret-'+p);
 let ok=0;const diz=()=>{const p=ok/l.length;try{ao&&ao(p)}catch(e){}const b=$('cbar');if(b)b.style.transform=`scaleX(${p})`};diz();
 return Promise.all(l.map(n=>new Promise(r=>{let i=new Image(),foi=0,tent=0;const fim=()=>{if(foi)return;foi=1;ok++;diz();r()};setTimeout(fim,6000); // arquivo que não responde não segura a abertura
  i.onload=()=>{const a=AT[n.replace(/-(luz|escuro)$/,'')];if(a){IM[n]=i;if(foi)fundoDe=cartDe=''}(i.decode?i.decode().catch(()=>{}):Promise.resolve()).then(fim)};i.onerror=()=>{if(tent++)return fim();setTimeout(()=>{i.src='assets/'+n+'.webp?2'},400)};i.src='assets/'+n+'.webp'})))
  .then(()=>{fundoDe=cartDe='';const k=$('carrega');if(k){k.classList.add('foi');setTimeout(()=>k.remove(),500)}})}
/* ---------- cenário guardado e perdido ----------
   As camadas prontas moram na memória de vídeo, e o Android pode apagá-la quando o app vai para segundo plano: elas voltam
   vazias (pretas). Por isso tudo é refeito ao voltar, quando o navegador avisa e quando uma amostra da camada sai preta. */
let naCPU=false,perdas=0,olhoEm=0,olho=null; // naCPU: último recurso, camadas na memória comum, que nunca some
const folha=(w,h,opaca)=>{const o=document.createElement('canvas');o.width=w;o.height=h;for(const e of['contextlost','contextrestored'])o.addEventListener(e,refazArte);return[o,o.getContext('2d',{alpha:!opaca,willReadFrequently:naCPU})]};
function refazArte(){fundoDe=cartDe='';PR.clear();camF=camM=null}
function vazia(o){if(!o||!o.width)return false;if(!olho){olho=document.createElement('canvas');olho.width=olho.height=6;olho=olho.getContext('2d',{willReadFrequently:true})}
 olho.clearRect(0,0,6,6);olho.drawImage(o,0,0,6,6);const d=olho.getImageData(0,0,6,6).data;let m=0;for(let i=0;i<d.length;i+=4)m=Math.max(m,d[i]+d[i+1]+d[i+2]);return m<6}
function vigia(t){if(t<olhoEm)return;olhoEm=t+1200;if(!vazia(mode=='home'?cE:camE)&&!vazia(mode=='home'?cZ:camL)){perdas=0;return}if(++perdas>2)naCPU=true;olhoEm=t+150;refazArte()}
addEventListener('pageshow',()=>{refazArte();olhoEm=0});document.addEventListener('visibilitychange',()=>{if(!document.hidden){refazArte();olhoEm=0}});
for(const e of['contextlost','contextrestored'])cv.addEventListener(e,ev=>{if(e=='contextrestored'&&typeof tela=='function')tela();refazArte()});

/* cópia do sprite já no tamanho exato da tela: desenhar 1:1 é bem mais barato que reduzir a cada quadro */
let PR=new Map();
function pronto(n,a,e){const k=n+e.toFixed(2);let o=PR.get(k);if(o)return o;const i=IM[n],K=cv.width/(x1-x0)*e,q=a[0],w=Math.max(1,Math.round(a[1]*K)),h=Math.max(1,Math.round(a[2]*K)),fw=i.naturalWidth/q;
 if(PR.size>140)PR.clear();let t;[o,t]=folha(w*q,h);t.imageSmoothingQuality='high';for(let f=0;f<q;f++)t.drawImage(i,f*fw,0,fw,i.naturalHeight,f*w,0,w,h);o.fw=w;PR.set(k,o);return o}
/* desenha o quadro q do sprite n, virado por dir (1 ou -1), com escala e */
function sp(n,q,x,y,dir=1,e=1,rot=0,ct=c){if(!IM[n])return reserva(n,x,y,dir,ct);const a=AT[n]||AT[n.replace(/-(luz|escuro)$/,'')],i=pronto(n,a,e),w=i.fw;
 if(dir==1&&!rot){ct.drawImage(i,q*w,0,w,i.height,x-a[3]*e,y-a[4]*e,a[1]*e,a[2]*e);return}
 ct.save();ct.translate(x,y);if(rot)ct.rotate(rot);ct.scale(dir*e,e);ct.drawImage(i,q*w,0,w,i.height,-a[3],-a[4],a[1],a[2]);ct.restore()}

// sem o arquivo de arte, uma silhueta simples mantém o jogo jogável
const SEMARTE={barco:'#ee5a34',cargueiro:'#1f5f78',lancha:'#f6a62a',bote:'#3f8f9a',balsa:'#fdf3d3',serpente:'#8f3176',baleia:'#2468a0',fantasma:'#d9f3e2',gelo:'#c3ecf2',barril:'#d98b3a',boia:'#ffd35e',farol:'#fdf0d3'};
function reserva(n,x,y,dir,ct){const k=n.split('-')[0],cor=SEMARTE[k];if(!cor)return;const esc=n.endsWith('-escuro');ct.save();ct.translate(x,y);ct.scale(dir,1);ct.fillStyle=k=='fantasma'?(esc?'#7fe0c0':'#c9c9d6'):esc&&k!='farol'?'#7fa9b0':cor;ct.strokeStyle='#23142e';ct.lineWidth=2;ct.beginPath();
 if(k=='farol'){ct.rect(-13,14,26,86);ct.rect(-10,-10,20,24)}else if(k=='serpente'||k=='baleia')ct.ellipse(0,2,k=='baleia'?34:26,k=='baleia'?14:8,0,0,TAU);else if(k=='gelo'){ct.moveTo(-19,14);ct.lineTo(-4,-18);ct.lineTo(19,14);ct.closePath()}else if(k=='barril'||k=='boia')ct.arc(0,0,10,0,TAU);
 else{ct.moveTo(-21,0);ct.lineTo(22,-2);ct.lineTo(13,11);ct.lineTo(-15,11);ct.closePath();if(k!='bote'){ct.moveTo(0,-2);ct.lineTo(0,-26);ct.lineTo(14,-4);ct.closePath()}}ct.fill();ct.stroke();ct.restore()}

/* quem está na varanda: heroi() (jogo.js) devolve 'nina', 'lia', 'tito' ou 'caio'; sem o arquivo da pessoa, fica a Nina */
function naVaranda(v){let q='nina';try{if(typeof heroi=='function')q=heroi()}catch(e){}const n='varanda-'+q+'-'+v;return IM[n]?n:'varanda-nina-'+v}

/* ---------- camadas paradas, pintadas uma vez por tamanho de tela ---------- */
let fundoDe='',camE,camL,camD,camT,camTL; // mar escuro, mar claro, terra à noite, terra no amanhecer
const LUA=[286,-16];
function camada(alt,f,opaca){const k=cv.width/(x1-x0),[o,q]=folha(cv.width,Math.max(1,Math.ceil(alt*k)),opaca);q.scale(k,k);f(q);return o}
const TY=462; // topo da camada de terra
function preparaFundo(){
 const chave=[cv.width,cv.height,x0,y0].join();if(chave==fundoDe)return;fundoDe=chave;PR.clear();cE=cZ=null;cartDe='';const alt=cv.height*(x1-x0)/cv.width;
 const mar=v=>camada(alt,q=>{q.translate(-x0,-y0);q.fillStyle=v=='escuro'?'#0d2c36':'#1f938f';q.fillRect(x0,y0,x1-x0,alt);
  const i=IM['fundo-'+v];if(i){const w=400,ini=Math.floor((x0+20)/w)*w-20;for(let x=ini,k=Math.round((ini+20)/w);x<x1;x+=w,k++){q.save();if(k%2){q.translate(x+w,0);q.scale(-1,1)}else q.translate(x,0);q.drawImage(i,0,-190,w+.6,830);q.restore()}
   if(y0<-190){const g0=q.createLinearGradient(0,y0,0,-190);g0.addColorStop(0,v=='dia'?'#4aa9bd':v=='luz'?'#17727f':'#04141b');g0.addColorStop(1,v=='dia'?'#5fb9c9':v=='luz'?'#1f7f8f':'#061820');q.fillStyle=g0;q.fillRect(x0,y0,x1-x0,-190-y0+1)}}
  const lx=x1>400?x1-90:LUA[0],dia=v=='dia',ly=dia?30:Math.max(y0+92,LUA[1]),RH=dia?190:90;
  let h=q.createRadialGradient(lx,ly,12,lx,ly,RH);h.addColorStop(0,dia?'#fff0b0e0':'#fdf0c455');h.addColorStop(1,dia?'#ffd08000':'#fdf0c400');q.fillStyle=h;q.fillRect(lx-RH,ly-RH,2*RH,Math.min(2*RH,46-ly+RH+(dia?150:0)));
  q.save();q.beginPath();q.rect(x0,y0,x1-x0,46-y0);q.clip();sp(dia?'sol':'lua',0,lx,ly,1,dia?1.15:1,0,q);q.globalAlpha=.9;
  for(const[x,y,k,e]of[[lx-34,ly+14,1,.8],[70,-6,0,.9],[190,-34,1,.62],[-90,-10,1,1],[-220,-30,0,.9],[470,-26,0,1],[590,-8,1,.9]])if(x>x0-40&&x<x1+40)sp(dia?'nuvem-dia':'nuvem',k,dia&&x==lx-34?x-46:x,Math.max(y,y0+84)-(dia?10:0),1,e,0,q);q.restore();
  // esteira da lua na água
  q.lineCap='round';let s=7;const r=()=>(s=s*16807%2147483647)/2147483647;for(let k=0;k<70;k++){const u=k/70,y=49+u*u*250,w=(2+r()*9)*(.5+u*1.3);q.strokeStyle=dia?'#fff2b8':v=='luz'?'#fff6d0':'#d9e6c9';q.globalAlpha=(1-u)*(.16+r()*.3);q.lineWidth=.8+u*1.2;const x=lx+(r()-.5)*(14+u*46);q.beginPath();q.moveTo(x-w,y);q.quadraticCurveTo(x,y-1.5-u,x+w,y);q.stroke()}q.globalAlpha=1;
  if(v!='escuro'){h=q.createRadialGradient(L.x,L.y,8,L.x,L.y,430);h.addColorStop(0,'#fff6c8f0');h.addColorStop(.12,'#ffefad88');h.addColorStop(.34,'#ffefad20');h.addColorStop(1,'#ffefad00');q.fillStyle=h;q.fillRect(L.x-430,L.y-430,860,560)}},1);
 const terra=v=>camada(620-TY+30,q=>{q.translate(-x0,-TY);
  if(!IM['costa-'+v]){q.fillStyle='#103c3c';q.fillRect(x0,545,x1-x0,200);return}
  sp('vila-e-'+v,0,DL[0],DL[1],1,1,0,q);sp('vila-d-'+v,0,DR[0],DR[1],1,1,0,q);
  // cais e costa seguem até a borda em telas largas (cópias espelhadas)
  for(let k=1;-k*96-32>x0-96;k++)sp('vila-e-'+v,0,k%2?DL[0]-78*2-k*96+96-0:DL[0]-k*96,DL[1],k%2?-1:1,1,0,q);
  for(let k=1;360+k*96-32<x1+96;k++)sp('vila-d-'+v,0,k%2?DR[0]+78*2+k*96-96:DR[0]+k*96,DR[1],k%2?-1:1,1,0,q);
  sp('costa-'+v,0,L.x,L.y,1,1,0,q);for(let k=1;180+k*720-360<x1;k++)sp('costa-'+v,0,L.x+k*720,L.y,k%2?-1:1,1,0,q);for(let k=1;180-k*720+360>x0;k++)sp('costa-'+v,0,L.x-k*720,L.y,k%2?-1:1,1,0,q)});
 camE=mar('escuro');camL=mar('luz');camD=null;pintaDia=()=>camD||(camD=mar('dia'));camT=terra('escuro');camTL=terra('luz')}

/* ---------- mundo: a mesma cena desenhada duas vezes, no escuro (parada) e na luz (viva) ---------- */
// a última noite termina com o dia nascendo: sol, sem chuva
const ultima=()=>mode=='play'&&night>=0&&over==1&&NIGHTS[night]?.id=='n12';
const tipoBarco=o=>o.tipo&&AT[o.tipo]?o.tipo:o.s<30?'cargueiro':o.s>42?'lancha':'barco';
let pintaDia=()=>null,naLuz=()=>true;
const perto=m=>{let d=1e9;for(const o of g.boats)if(!o.done&&!o.sunk)d=Math.min(d,Math.hypot(o.x-m.x,o.y-m.y));return d};
function barcoS(o,v){const n=tipoBarco(o),b=n=='lancha'?1.6:n=='cargueiro'||n=='balsa'?.7:1.1;
 sp('espuma-'+v,Math.floor(o.t*(n=='lancha'?7:4))%4,o.x-o.dir*3,o.y+8,o.dir,n=='barco'?.8:.94);
 sp(n+'-'+v,0,o.x,o.y+Math.sin(o.t*3.4)*b,o.dir,1.13,o.dir*Math.sin(o.t*2.6)*(n=='cargueiro'||n=='balsa'?.018:.045))}
function serpS(m,v){const al=m.alerta??1,dorme=m.t==0||al<=0;
 if(dorme){sp('serpente-dorme-'+v,0,m.x,m.y,m.dir,1.13);return}
 if(al<1){sp('serpente-'+v,0,m.x,m.y,m.dir,1.13);return}
 const d=mode=='play'?perto(m):99;d<46?sp('serpente-bote-'+v,0,m.x,m.y+Math.sin(m.t*9),m.dir,1.13):sp('serpente-'+v,Math.floor(m.t*9)%6,m.x,m.y,m.dir,1.13)}
function baleiaS(m,v){if(m.t==0){sp('baleia-dorme-'+v,0,m.x,m.y,m.dir,1.06);return}
 sp('baleia-'+v,Math.floor(m.t*4.5)%4,m.x,m.y+Math.sin(m.t*2)*1.5,m.dir,1.06);
 const q=Math.floor(m.t*6)%16;if(v=='luz'&&q<5)sp('esguicho',[0,1,2,2,3][q],m.x+m.dir*13,m.y-13)}
function fantS(m,v){const f=v=='escuro'?1:.96;c.globalAlpha=f;sp('fantasma-'+v,Math.floor(m.t*4)%4,m.x,m.y+Math.sin(m.t*2.2)*1.8,m.dir);c.globalAlpha=1}
function geloS(r,v,i){sp((i%2?'gelo-b-':'gelo-a-')+v,0,r.x,r.y+Math.sin(r.t*1.6)*.8,1,r.r/19)}
function barrilS(o,v){sp('barril-'+v,0,o.x,o.y+Math.sin(o.t*4)*1.6,1,1.1,Math.sin(o.t*3)*.09);
 if(o.f>0&&v=='luz'){c.lineCap='round';c.strokeStyle='#23142e';c.lineWidth=5;c.beginPath();c.arc(o.x,o.y,19,0,TAU);c.stroke();c.strokeStyle='#ffd35e';c.lineWidth=3;c.beginPath();c.arc(o.x,o.y,19,-1.571,-1.571+TAU*Math.min(1,o.f));c.stroke()}}
function lenteS(l,v){if(v=='escuro'&&!l.on){c.strokeStyle='#8fc6c838';c.lineWidth=1.2;c.setLineDash([3,7]);c.beginPath();c.arc(l.x,l.y,LR,0,TAU);c.stroke();c.setLineDash([])}
 sp('boia-lente-'+v,l.on?1:0,l.x,l.y+Math.sin(l.t*3)*1.2,1,1.1)}
function world(v){const luz=v=='luz';
 for(let i=0;i<waves.length;i+=qualidade>1?2:1){const w=waves[i];if(w.y<52||!naLuz(w.x,w.y,16))continue;const k=Math.sin(w.t*2);sp('onda-'+v,i%3,w.x+k*3,w.y+k,1,w.w<9?.7:w.w<12?.85:1)}
 // rota: gotas de luz até o cais
 c.fillStyle=luz?'#fffbe0':'#9fcfd0';c.globalAlpha=luz?.85:.34;c.beginPath();
 for(const o of g.boats)if(!o.done&&!o.sunk){let ax=o.x,ay=o.y+7,s=24;for(let i=o.i;i<o.p.length;i++){const bx=o.p[i][0],by=o.p[i][1]+7,d=Math.hypot(bx-ax,by-ay)||1;for(;s<d;s+=11){const x=ax+(bx-ax)*s/d,y=ay+(by-ay)*s/d;c.moveTo(x+1.3,y);c.arc(x,y,1.3,0,TAU)}s-=d;ax=bx;ay=by}}
 c.fill();c.globalAlpha=1;
 const t=[];g.rocks.forEach((r,i)=>naLuz(r.x,r.y,r.r*1.6)&&t.push([r.y,geloS,r,i]));
 for(const o of g.cans)if(!o.got&&naLuz(o.x,o.y,24))t.push([o.y,barrilS,o]);for(const l of g.lens)if(naLuz(l.x,l.y,30))t.push([l.y,lenteS,l]);
 for(const o of g.boats)if((!o.done||o.cais)&&!o.sunk&&naLuz(o.x,o.y,42))t.push([o.y,barcoS,o]);
 for(const m of g.mons)if(naLuz(m.x,m.y,58))t.push([m.y,m.k=='s'?serpS:m.k=='w'?baleiaS:fantS,m]);
 t.sort((a,b)=>a[0]-b[0]);for(const a of t)a[1](a[2],v,a[3]);
 if(g.storm&&!ultima()){c.strokeStyle=luz?'#ffffffa0':'#9fd0d83a';c.lineWidth=1.1;c.beginPath();for(let i=0;i<rain.length;i+=1+qualidade){const r=rain[i];if(!naLuz(r.x,r.y,8))continue;c.moveTo(r.x,r.y);c.lineTo(r.x-2.2,r.y+10)}c.stroke()}}

/* ---------- facho ---------- */
function shape(b,c){const n=72;c.moveTo(L.x,L.y);for(let i=0;i<=n;i++){const a=b.a-b.h+2*b.h*i/n,ux=Math.cos(a),uy=Math.sin(a);let R=b.R;
  for(const r of g.rocks){const px=r.x-L.x,py=r.y-L.y,u=px*ux+py*uy,q=Math.abs(px*uy-py*ux);if(u>0&&q<r.r)R=Math.min(R,u+Math.sqrt(r.r*r.r-q*q))}c.lineTo(L.x+ux*R,L.y+uy*R)}c.closePath()}
// camadas prontas são coladas pixel a pixel, sem reamostrar
let tx=0,ty=0;const cola=(i,y)=>{if(!i)return;c.save();c.setTransform(1,0,0,1,tx,ty+y);c.drawImage(i,0,0);c.restore()},mar=i=>cola(i,0);
const graos=Array.from({length:64},(_,i)=>[(i*.61803)%1,(i*.7548)%1,.5+(i*.37)%1*1.1,(i*.29)%1*TAU]);
function poeira(X,Y,a,h,R,t){if(qualidade>1)return; // poeira e garoa que só andam enquanto há luz
 c.fillStyle='#fffbe0';for(const f of[0,1]){c.globalAlpha=f?.5:.26;c.beginPath();for(let i=f;i<graos.length;i+=2+qualidade*2){const p=graos[i],u=(p[0]+t*.014*(1+p[2]))%1,v=p[1]*2-1+Math.sin(t*.8+p[3])*.12;if(Math.abs(v)>.94)continue;const d=30+u*(R-40),x=X+Math.cos(a+v*h)*d,y=Y+Math.sin(a+v*h)*d+Math.sin(t+p[3])*2,r=p[2]*(.6+u*.6);c.moveTo(x+r,y);c.arc(x,y,r,0,TAU)}c.fill()}c.globalAlpha=1}
function reflexo(b,t){if(qualidade>1)return; // brilhos deitados na água ao longo do eixo da luz
 c.strokeStyle='#fffbd8';c.lineCap='round';for(const f of[0,1]){c.globalAlpha=f?.34:.18;c.lineWidth=f?1.3:2.2;c.beginPath();for(let i=f;i<34;i+=2){const p=graos[i],d=44+(i/34)*(b.R-60),larg=d*Math.min(.5,b.h)*.5,x=L.x+Math.cos(b.a)*d+(p[1]-.5)*larg,y=L.y+Math.sin(b.a)*d+(p[0]-.5)*8,w=(3+p[2]*6)*(1+Math.sin(t*2.4+p[3])*.45);if(y<52||y>520)continue;c.moveTo(x-w,y);c.quadraticCurveTo(x,y-1.6,x+w,y)}c.stroke()}c.globalAlpha=1}
/* Camada da luz: uma máscara pequena (1/4) é ampliada num canvas à parte e a cena clara é pintada só por cima dela,
   que dá borda macia e soma facho e boias sem emenda. fonte = fundo claro pronto; cx = caixa em pixels. */
let camF,camM;
function revela(fonte,cx,mascara,cena){if(!fonte)return;const Q=4;
 const X=Math.max(0,Math.floor(cx[0]/Q)*Q),Y=Math.max(0,Math.floor(cx[1]/Q)*Q),LG=Math.min(cv.width,Math.ceil(cx[2]/Q)*Q)-X,AL=Math.min(cv.height,Math.ceil(cx[3]/Q)*Q)-Y;if(LG<=0||AL<=0)return;
 // o canvas acompanha o tamanho do facho (em degraus), para não copiar a tela inteira a cada quadro
 const z=typeof ajustaResolucao=='function'?1:[1,.66,.5][qualidade], // com DPR menor não precisa reduzir de novo
  lg=Math.round(LG*z),al=Math.round(AL*z),w=Math.ceil(lg/192)*192,h=Math.ceil(al/192)*192;if(!camF){camF=document.createElement('canvas');camF.width=0;camM=document.createElement('canvas')}
 if(camF.width<w||camF.height<h||camF.width*camF.height>w*h*2.5){camF.width=w;camF.height=h;camM.width=w/Q;camM.height=h/Q}
 const tela=c,T=tela.getTransform(),m=camM.getContext('2d');T.e=(T.e-tx-X)*z;T.f=(T.f-ty-Y)*z;T.a*=z;T.d*=z;m.setTransform(1,0,0,1,0,0);m.clearRect(0,0,camM.width,camM.height);m.setTransform(T.a/Q,0,0,T.d/Q,T.e/Q,T.f/Q);mascara(m);
 c=camF.getContext('2d');try{c.save();c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,camF.width,camF.height);c.drawImage(camM,0,0,camM.width,camM.height,0,0,camF.width,camF.height);
  c.globalCompositeOperation='source-atop';c.drawImage(fonte,X,Y,LG,AL,0,0,lg,al);c.setTransform(T);cena();c.restore()}finally{c=tela}
 c.save();c.setTransform(1,0,0,1,tx,ty);c.drawImage(camF,0,0,lg,al,X,Y,LG,AL);c.restore()}
// máscara de um cone: opaca no meio, some nas bordas e na ponta
function cone1(m,X,Y,a,h,R,forma,e){const G=m.createConicGradient?m.createConicGradient(a-h-.02,X,Y):null,k=(2*h+.04)/TAU;
 if(G){for(const[p,o]of[[0,0],[e*.35,.38],[e,1],[1-e,1],[1-e*.35,.38],[1,0]])G.addColorStop(p*k,`rgba(0,0,0,${o})`);G.addColorStop(Math.min(1,k+.0001),'rgba(0,0,0,0)')}
 m.fillStyle=G||'#000';m.beginPath();forma(m);m.fill();const F=m.createRadialGradient(X,Y,R*.82,X,Y,R);F.addColorStop(0,'rgba(0,0,0,0)');F.addColorStop(.6,'rgba(0,0,0,.35)');F.addColorStop(1,'rgba(0,0,0,.95)');m.globalCompositeOperation='destination-out';m.fillStyle=F;m.beginPath();m.moveTo(X,Y);m.arc(X,Y,R+6,a-h-.1,a+h+.1);m.fill();m.globalCompositeOperation='source-over'}
const caixa=(X,Y,a,h,R)=>{const b=[X-8,Y-8,X+8,Y+8];for(let i=0;i<=10;i++){const q=a-h+2*h*i/10,x=X+Math.cos(q)*R*1.02,y=Y+Math.sin(q)*R*1.02;b[0]=Math.min(b[0],x);b[1]=Math.min(b[1],y);b[2]=Math.max(b[2],x);b[3]=Math.max(b[3],y)}return b};
function facho(b){const R=b.R,on=g.lens.filter(l=>l.on),K=cv.width/(x1-x0),bx=caixa(L.x,L.y,b.a,b.h,R);
 for(const l of on){bx[0]=Math.min(bx[0],l.x-LR);bx[1]=Math.min(bx[1],l.y-LR);bx[2]=Math.max(bx[2],l.x+LR);bx[3]=Math.max(bx[3],l.y+LR)}
 naLuz=(x,y,m)=>{for(const l of on)if(Math.hypot(x-l.x,y-l.y)<LR+m)return true;const dx=x-L.x,dy=y-L.y,d=Math.hypot(dx,dy);if(d>R+m)return false;if(d<m*1.5)return true;let a=Math.atan2(dy,dx)-b.a;a=Math.abs(Math.atan2(Math.sin(a),Math.cos(a)));return a<b.h+m/d};
 try{revela(camL,[(bx[0]-x0)*K,(bx[1]-y0)*K,(bx[2]-x0)*K,(bx[3]-y0)*K],m=>{cone1(m,L.x,L.y,b.a,b.h,R,q=>shape(b,q),Math.min(.28,.05/b.h));
   for(const l of on){const G=m.createRadialGradient(l.x,l.y,0,l.x,l.y,LR);G.addColorStop(0,'#000');G.addColorStop(.84,'#000');G.addColorStop(.93,'rgba(0,0,0,.5)');G.addColorStop(1,'rgba(0,0,0,0)');m.fillStyle=G;m.beginPath();m.arc(l.x,l.y,LR,0,TAU);m.fill()}},
  ()=>{for(const l of on){const G=c.createRadialGradient(l.x,l.y-14,3,l.x,l.y-14,46);G.addColorStop(0,'#fff6c8d0');G.addColorStop(.3,'#ffefad60');G.addColorStop(1,'#ffefad00');c.fillStyle=G;c.fillRect(l.x-46,l.y-60,92,92)}
   reflexo(b,g.t);world('luz');poeira(L.x,L.y,b.a,b.h,R,g.t);for(const l of on)poeira(l.x,l.y,0,Math.PI,LR,g.t)})}finally{naLuz=()=>true}}

/* ---------- abertura: o cartaz, com o facho virando escuro em cor ---------- */
let cartDe='',cE,cZ,cP;
function preparaCartaz(){const chave=cv.width+','+cv.height;if(chave==cartDe)return;const E=IM['cartaz-escuro'],Z=IM['cartaz-luz'];if(!E||!Z)return;cartDe=chave;camE=camL=camD=camT=camTL=null;fundoDe='';
 const d=cv.width/W,k=Math.max(H/1040,Math.min(W/480,H/780)),ox=(W-480*k)/2,oy=-(1040*k-H)*.55;cP={k:d*k,x:d*ox,y:d*oy,ox:ox/k};
 const faz=(i,ex)=>{const[o,q]=folha(cv.width,cv.height,true);q.imageSmoothingQuality='high';q.setTransform(cP.k,0,0,cP.k,cP.x,cP.y);if(cP.ox<1){q.drawImage(i,0,0,480,1040);ex(q);return o}
  // tela larga: mar e céu continuam para os lados e o cartaz se dissolve neles
  const F=IM[i==E?'fundo-escuro':'fundo-luz'],e=520/236,w=400*e;if(F)for(let n=-Math.ceil((cP.ox+240)/w);n*w<480+cP.ox;n++){q.save();if(n%2){q.translate((n+1)*w,0);q.scale(-1,1)}else q.translate(n*w,0);q.drawImage(F,0,0,w+1,830*e);q.restore()}
  const t=document.createElement('canvas');t.width=960;t.height=2080;const u=t.getContext('2d');u.drawImage(i,0,0);const G=u.createLinearGradient(0,0,960,0);for(const[x,o]of[[0,0],[.16,1],[.86,1],[1,0]])G.addColorStop(x,`rgba(0,0,0,${o})`);u.globalCompositeOperation='destination-in';u.fillStyle=G;u.fillRect(0,0,960,2080);q.drawImage(t,0,0,480,1040);ex(q);return o};
 const X=352,Y=470,luz=(q,r,a,b)=>{const G=q.createRadialGradient(X,Y,6,X,Y,r);G.addColorStop(0,a);G.addColorStop(.35,b);G.addColorStop(1,'#ffdf8a00');q.fillStyle=G;q.fillRect(X-r,Y-r,2*r,2*r)};
 cE=faz(E,q=>{ // a lanterna fica sempre acesa
  q.save();q.beginPath();q.moveTo(300,437);q.bezierCurveTo(306,404,330,390,352,386);q.bezierCurveTo(374,390,398,404,404,437);q.rect(317,434,70,74);q.rect(283,505,138,30);q.clip();q.drawImage(Z,560,660,300,300,280,330,150,150);q.restore();luz(q,120,'#fff6c890','#ffdf8a38')});
 cZ=faz(Z,q=>luz(q,480,'#fff6c8c0','#ffefad50'))}
function cartaz(){preparaCartaz();tx=ty=0;if(!cE){c.save();c.setTransform(1,0,0,1,0,0);c.fillStyle='#0c2a33';c.fillRect(0,0,cv.width,cv.height);c.restore();return}
 cola(cE,0);const X=352,Y=470,a=Math.PI+.02+((beam?beam.a:-1.57)+Math.PI/2)*.62,h=.27,R=Math.max(560,X+cP.ox+60),q=caixa(X,Y,a,h,R),k=cP.k;
 c.save();c.setTransform(k,0,0,k,cP.x,cP.y);revela(cZ,[q[0]*k+cP.x,q[1]*k+cP.y,q[2]*k+cP.x,q[3]*k+cP.y],m=>cone1(m,X,Y,a,h,R,z=>{z.moveTo(X,Y);z.arc(X,Y,R,a-h,a+h);z.closePath()},.17),()=>poeira(X,Y,a,h,R*.8,clock));
 // a pessoa entra por cima do cartaz pronto, sempre acesa: trocar de protagonista não refaz cache nenhum
 const p=IM[naVaranda('luz')],e=3.52;if(p){const t=AT['varanda-nina'];c.drawImage(p,X-t[3]*e,Y-t[4]*e,t[1]*e,t[2]*e)}c.restore()}

/* ---------- efeitos com relógio próprio ---------- */
let efeitos=[];
function burst(x,y,col,n=16){const t=performance.now();if(col=='#eafff4')efeitos.push({k:'agua',x,y,t});else efeitos.push({k:'anel',x,y,t,col});
 for(let i=0;i<n;i++){const a=Math.random()*TAU,v=20+Math.random()*60;parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-30,l:1,r:1+Math.random()*2.4,c:col})}}
function desenhaEfeitos(){const t=performance.now();efeitos=efeitos.filter(e=>t-e.t<900);for(const e of efeitos){const u=(t-e.t)/1000;
  if(e.k=='agua'){const q=Math.floor(u*8);if(q<5)sp('respingo',q,e.x,e.y+6,1,1.35)}
  else if(u<.6){c.globalAlpha=1-u/.6;c.strokeStyle=e.col;c.lineWidth=3*(1-u);c.beginPath();c.ellipse(e.x,e.y+6,10+u*60,6+u*34,0,0,TAU);c.stroke();c.globalAlpha=1}}}
function desenhaMira(){c.lineCap='round';for(const[w,s]of[[4,'#0a232c90'],[1.8,'#fffbe0']]){c.lineWidth=w;c.strokeStyle=s;c.beginPath();for(let i=0;i<4;i++){const a=i*TAU/4+.35;c.moveTo(mira.x+Math.cos(a)*8,mira.y+Math.sin(a)*8);c.arc(mira.x,mira.y,8,a,a+.87)}c.stroke()}}
function perigo(){if(mode!='play'||over)return;for(const m of g.mons)for(const o of g.boats)if(!o.done&&!o.sunk){const d=Math.hypot(o.x-m.x,o.y-m.y);if(d>78)continue;const k=Math.min(1,(78-d)/42),x=o.x,y=o.y-44;
   c.globalAlpha=.35+.65*k;c.beginPath();c.moveTo(x,y-9);c.lineTo(x+10,y+8);c.lineTo(x-10,y+8);c.closePath();c.lineJoin='round';c.strokeStyle='#23142e';c.lineWidth=6;c.stroke();c.strokeStyle='#f0603a';c.lineWidth=2.6;c.stroke();c.fillStyle='#f0603a';c.fill();c.fillStyle='#fffbe0';c.fillRect(x-1.3,y-3.5,2.6,6);c.fillRect(x-1.3,y+4,2.6,2.4);c.globalAlpha=1;break}}
function despertar(){for(const m of g.mons)if(m.k=='s'&&m.alerta>0&&m.alerta<1){c.fillStyle='#ffe55a';c.strokeStyle='#23142e';c.lineWidth=3;c.lineJoin='round';for(const a of[-.8,0,.8]){const x=m.x+m.dir*22,y=m.y-20;c.save();c.translate(x,y);c.rotate(a);c.beginPath();c.moveTo(-1.2,-10);c.lineTo(1.2,-10);c.lineTo(2.2,-18);c.lineTo(-2.2,-18);c.closePath();c.stroke();c.fill();c.restore()}}}

/* ---------- qualidade adaptativa ----------
   0 cheia, 1 e 2 mais leves. Conta o tempo de draw() e o intervalo entre quadros (pega o custo de pintura
   que o navegador faz depois). Só desce, um nível por vez, e troca de preferência com a luz apagada. */
let qualidade=0;const med={a:0,fim:0,dur:0,int:16,ruim:0,n:0};
function regula(ini,fim){const iv=ini-med.a;med.a=ini;if(iv<=0||iv>250){med.ruim=0;med.n=0;return}
 med.n++;med.dur+=(fim-ini-med.dur)*.05;med.int+=(iv-med.int)*.05;if(med.n<40||qualidade>1)return;
 const lento=med.dur>10||med.int>24;med.ruim=lento?med.ruim+iv:Math.max(0,med.ruim-iv*(beam?2:.2));
 if(med.ruim>2500&&(!beam||mode=='home')||med.ruim>6000){qualidade++;med.ruim=0;med.n=0;med.dur=0;med.int=16;if(typeof ajustaResolucao=='function'){ajustaResolucao(qualidade);pinta()}}} // repinta na hora: mudar o canvas o apaga
function draw(){if(!cv.width||!cv.height){ // aba ou WebView que nasceu com tamanho zero
  if(!innerWidth||!innerHeight||typeof size!='function')return;size();if(!cv.width||!cv.height)return}
 const t=performance.now();pinta();vigia(t);regula(t,performance.now())}
function pinta(){
 if(mode=='home'){cartaz();return}
 preparaFundo();c.save();tx=ty=0;if(shake>0&&!calm){const k=cv.width/(x1-x0);tx=Math.round((Math.random()-.5)*shake*k);ty=Math.round((Math.random()-.5)*shake*k);c.translate(tx/k,ty/k)}
 const cheio=beam&&g.flash>0;if(!cheio&&dawn<1){mar(camE);world('escuro')}
 if(dawn||cheio){c.save();c.beginPath();if(dawn)c.arc(L.x,L.y,Math.max(1,dawn*(Math.hypot(Math.max(L.x-x0,x1-L.x),L.y-y0)+40)),0,TAU);else c.rect(x0-9,y0-9,x1-x0+18,640-y0);c.clip();mar(ultima()?pintaDia():camL);world('luz');
  if(cheio&&!dawn){const f=Math.max(0,Math.min(1,g.flash/.9)),x=70+((g.t*37)%1)*220;c.globalAlpha=f>.55?1:f/.55;sp('relampago',0,x,y0-10,1,Math.max(1.5,(150-y0)/62));c.globalAlpha=calm?.08:f*f*.42;c.fillStyle='#eafcff';c.fillRect(x0-9,y0-9,x1-x0+18,660-y0);c.globalAlpha=1}c.restore()}
 else if(beam)facho(beam);
 if(ultima()&&!$('trov').hidden){$('trov').hidden=true;trovDe=''}
 const terra=i=>cola(i,Math.round((TY-y0)*cv.width/(x1-x0)));
 terra(camT);const on=!!beam||dawn>0,q=on?1:0;sp('farol-escuro',q,L.x,L.y);
 if(cheio&&!dawn){c.globalAlpha=Math.min(.75,g.flash);terra(camTL);sp('farol-luz',1,L.x,L.y);c.globalAlpha=1}
 if(dawn){c.save();c.beginPath();c.arc(L.x,L.y,Math.max(1,dawn*760),0,TAU);c.clip();terra(camTL);sp('farol-luz',1,L.x,L.y);c.restore()}
 if(on){const G=c.createRadialGradient(L.x,L.y,3,L.x,L.y,74);G.addColorStop(0,'#fffbe0c0');G.addColorStop(.22,'#ffe69a66');G.addColorStop(1,'#ffdf8a00');c.fillStyle=G;c.fillRect(L.x-74,L.y-74,148,148)}
 sp(naVaranda(on?'luz':'escuro'),0,L.x,L.y); // depois do clarão, para a pessoa não sumir nele
 perigo();despertar();desenhaEfeitos();
 for(const p of parts){c.globalAlpha=Math.max(0,Math.min(1,p.l));c.fillStyle=p.c;c.beginPath();c.arc(p.x,p.y,p.r,0,TAU);c.fill()}c.globalAlpha=1;
 c.restore()}
