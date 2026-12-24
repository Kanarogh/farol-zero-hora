// Efeitos visuais por cima da cena, em coordenadas do mundo. fx(evento) cria, efeitosTopo(dt) move e desenha.
let brilhos=[],eraLuz=false,vermelho=0,quasePor=new WeakMap();
const br=(k,o)=>{if(brilhos.length<90)brilhos.push({k,t:0,d:1,...o})};
const OURO=['#ffe9a3','#ffb84d','#f0603a','#fff6dc','#7fe0c8'];
function fogos(x,y,n=26,cor){cor=cor||OURO[Math.random()*OURO.length|0];const P=[];for(let i=0;i<n;i++){const a=TAU*i/n+Math.random()*.2,v=48+Math.random()*52;P.push([Math.cos(a)*v,Math.sin(a)*v])}br('fogos',{x,y,P,cor,d:1.25});br('clarao',{x,y,r:46,d:.35,cor})}
const escreve=(x,y,txt,cor='#fff3bd',tam=21)=>br('texto',{x:Math.max(70,Math.min(290,x)),y,txt,cor,tam,d:1.3});
function racha(x,y,X,Y){const p=[[x,y]];for(let i=1;i<11;i++){const u=i/11;p.push([x+(X-x)*u+(Math.random()-.5)*34,y+(Y-y)*u+(Math.random()-.5)*12])}p.push([X,Y]);return p}
function tituloNoite(a,b){br('titulo',{a,b,d:2.3})}
function fx(e){const m=calm?.4:1;
 if(e.e=='dock'){br('raios',{x:e.x,y:e.y-6,d:1.2});br('onda',{x:e.x,y:e.y,r:92,cor:'#fff3bd',d:.8});const s=e.x<180?1:-1;
  br('foguete',{x:e.x+s*18,y:e.y,X:e.x+s*46,Y:e.y-150,d:.55});if(!calm)br('foguete',{x:e.x+s*8,y:e.y,X:e.x+s*96,Y:e.y-205,d:.75});escreve(e.x+s*40,e.y-52,'Salvo!')}
 if(e.e=='sink'){vermelho=1;for(const[r,d]of[[60,.6],[118,.95],[170,1.3]])br('onda',{x:e.x,y:e.y,r:r*m,cor:'#ff8a66',d});const P=[];for(let i=0;i<22*m;i++)P.push([(Math.random()-.5)*120,-60-Math.random()*150,2+Math.random()*4]);br('coluna',{x:e.x,y:e.y,P,d:1.25})}
 if(e.e=='can'){br('raios',{x:e.x,y:e.y,d:.8});br('onda',{x:e.x,y:e.y,r:58,cor:'#ffb84d',d:.6});escreve(e.x,e.y-22,'+ óleo','#ffd37a')}
 if(e.e=='wake'){const cor=e.k=='w'?'#9fe0ff':'#ff6ab0';for(const q of g.mons)if(q.k==e.k&&q.lit)for(let i=0;i<3;i++)br('onda',{x:q.x,y:q.y,r:52+i*22,cor,l:2.4,d:.6+i*.18})}
 if(e.e=='bolt')for(let i=0;i<(calm?1:3);i++){const x=50+Math.random()*260;br('corisco',{p:racha(x,y0,x+(Math.random()-.5)*90,190+Math.random()*180),d:.42+i*.12})}
 if(e.e=='dry')vermelho=1}
function anelao(x,y,r,cor,a,l){c.globalAlpha=a;c.strokeStyle=cor;c.lineWidth=l;c.beginPath();c.ellipse(x,y,r,r*.55,0,0,TAU);c.stroke()}
function letreiro(txt,x,y,tam,cor){c.font=`900 ${tam}px "Londrina Solid",Impact,sans-serif`;c.textAlign='center';c.lineJoin='round';c.lineWidth=tam*.24;c.strokeStyle='#071d24';c.strokeText(txt,x,y);c.fillStyle=cor;c.fillText(txt,x,y)}
const DES={
 onda(b,u){anelao(b.x,b.y,b.r*(1-(1-u)**3),b.cor,(1-u)*(b.l?.6:.9),(b.l||5)*(1-u)+.6)},
 clarao(b,u){const G=c.createRadialGradient(b.x,b.y,1,b.x,b.y,b.r);G.addColorStop(0,'#fffbe6');G.addColorStop(1,'#fffbe600');c.globalAlpha=(1-u)*.8;c.fillStyle=G;c.fillRect(b.x-b.r,b.y-b.r,b.r*2,b.r*2)},
 raios(b,u){c.globalAlpha=(1-u)*.55;c.fillStyle='#fff0b0';const R=30+70*u;c.beginPath();for(let i=0;i<10;i++){const a=i*TAU/10+(calm?0:b.t*.9);c.moveTo(b.x,b.y);c.lineTo(b.x+Math.cos(a-.11)*R,b.y+Math.sin(a-.11)*R);c.lineTo(b.x+Math.cos(a+.11)*R,b.y+Math.sin(a+.11)*R)}c.fill()},
 foguete(b,u){const q=v=>[b.x+(b.X-b.x)*v,b.y+(b.Y-b.y)*(1-(1-v)**2)],A=q(u),B=q(Math.max(0,u-.22));c.globalAlpha=.95;c.strokeStyle='#ffe9a3';c.lineWidth=2.6;c.lineCap='round';c.beginPath();c.moveTo(...B);c.lineTo(...A);c.stroke()},
 fogos(b,u){const f=1-Math.exp(-u*3.4),f0=1-Math.exp(-Math.max(0,u-.13)*3.4),q=26*u*u;c.globalAlpha=Math.min(1,(1-u)*1.7);for(const[l,cor]of[[3.4,b.cor],[1.3,'#ffffff']]){c.strokeStyle=cor;c.lineWidth=l*(1-u*.5);c.lineCap='round';c.beginPath();for(const[X,Y]of b.P){c.moveTo(b.x+X*f0,b.y+Y*f0+q*.7);c.lineTo(b.x+X*f,b.y+Y*f+q)}c.stroke()}},
 coluna(b,u){c.globalAlpha=1-u*u;c.fillStyle='#d9fff4';c.beginPath();for(const[X,Y,r]of b.P){const x=b.x+X*b.t,y=b.y+Y*b.t+190*b.t*b.t;if(y<b.y+8){c.moveTo(x+r,y);c.arc(x,y,r*(1-u*.5),0,TAU)}}c.fill()},
 corisco(b,u){const a=u<.25?1:u<.4?.25:u<.6?.9:(1-u)*2;c.globalAlpha=calm?.5*(1-u):Math.max(0,a);for(const[l,cor]of[[9,'#bff4ff55'],[4,'#d8fbff'],[1.6,'#ffffff']]){c.lineWidth=l;c.strokeStyle=cor;c.lineJoin='round';c.beginPath();b.p.forEach((q,i)=>i?c.lineTo(...q):c.moveTo(...q));const k=b.p[5];c.moveTo(...k);c.lineTo(k[0]+26,k[1]+30);c.lineTo(k[0]+20,k[1]+58);c.stroke()}},
 texto(b,u){const e=u<.15?.5+u/.15*.65:u<.25?1.15-(u-.15)*1.5:1;c.globalAlpha=Math.min(1,(1-u)*2.6);letreiro(b.txt,b.x,b.y-26*u,b.tam*(calm?1:e),b.cor)},
 titulo(b,u){const a=Math.min(1,u*9,(1-u)*4.5),e=calm?1:1+.5*Math.max(0,1-u*8)**2;c.globalAlpha=a;const w=x1-x0;c.fillStyle='#071d24b8';c.fillRect(x0,238-34*a,w,82*a);c.fillStyle='#ffd37a';c.fillRect(180-w/2*a,238-34*a,w*a,2);c.fillRect(180-w/2*a,238+48*a,w*a,2);
  letreiro(b.a,180,240,34*e,'#fdf3d3');c.font='700 16px "Alegreya Sans",system-ui,sans-serif';c.fillStyle='#ffd37a';c.fillText(b.b,180,266)},
 acende(b,u){if(!beam)return;const R=beam.R*(1-(1-u)**3);c.globalAlpha=(1-u)*.8;c.strokeStyle='#fffbe0';c.lineCap='round';c.lineWidth=12*(1-u)+1;c.beginPath();c.arc(L.x,L.y,R,beam.a-beam.h,beam.a+beam.h);c.stroke();DES.clarao({x:L.x,y:L.y,r:95},u)}};
let borda=null,bordaDe='';
function vinheta(cor,a){const k=cv.width+'x'+cv.height;if(bordaDe!=k){bordaDe=k;borda=document.createElement('canvas');borda.width=90;borda.height=160;const q=borda.getContext('2d'),G=q.createRadialGradient(45,80,38,45,80,96);G.addColorStop(0,cor+'00');G.addColorStop(1,cor+'e6');q.fillStyle=G;q.fillRect(0,0,90,160)}c.globalAlpha=a;c.drawImage(borda,x0,y0,x1-x0,620-y0)}
let proxFogos=0;
function efeitosTopo(dt){if(mode!='play'){brilhos=[];eraLuz=false;vermelho=0;return}
 const on=!!beam&&!over;if(on&&!eraLuz){brilhos=brilhos.filter(b=>b.k!='titulo');br('acende',{d:.45});if(typeof baque=='function')baque()}eraLuz=on;
 // escapou por um triz
 for(const o of g.boats)if(!o.done&&!o.sunk&&!over){let d=1e9;for(const m of g.mons)d=Math.min(d,Math.hypot(o.x-m.x,o.y-m.y));const q=quasePor.get(o);if(d<37)quasePor.set(o,1);else if(q&&d>58){quasePor.delete(o);escreve(o.x,o.y-26,'Por pouco!','#ff9d7a')}}
 // vitória: queima de fogos
 if(over==1&&dawn>.25&&$('end').hidden&&!falaAtual&&(proxFogos-=dt)<=0){proxFogos=calm?.9:.26;fogos(40+Math.random()*280,Math.max(y0+60,90)+Math.random()*230)}
 c.save();
 if(on&&!g.flash&&qualidade<2){const p=typeof batida=='function'?batida():0;if(p>.03){const G=c.createRadialGradient(L.x,L.y,8,L.x,L.y,beam.R);G.addColorStop(0,'#fff6c8');G.addColorStop(1,'#fff6c800');c.globalAlpha=p*(calm?.1:.24);c.fillStyle=G;c.beginPath();c.moveTo(L.x,L.y);c.arc(L.x,L.y,beam.R,beam.a-beam.h,beam.a+beam.h);c.fill();c.globalAlpha=p*.55;c.strokeStyle='#fffbe0';c.lineWidth=2.5;c.beginPath();c.arc(L.x,L.y,16+20*(1-p),0,TAU);c.stroke()}}
 for(const b of brilhos){b.t+=dt;const u=Math.min(1,b.t/b.d);DES[b.k](b,u);if(u>=1){b.fim=true;if(b.k=='foguete')b.boom=true}}
 for(const b of brilhos)if(b.boom)fogos(b.X,b.Y);brilhos=brilhos.filter(b=>!b.fim);
 let r=vermelho*.75;vermelho=Math.max(0,vermelho-dt*1.1);const f=g.oil/g.max;if(!over&&f<.2)r=Math.max(r,(calm?.3:.26+.22*Math.sin(performance.now()/170))*(1-f/.3));if(r>.02)vinheta('#c8321e',Math.min(1,r));
 c.globalAlpha=1;c.restore()}
