// node arte-fonte/gera.mjs [filtro]  -> SVG em arte-fonte/svg e WebP/PNG em assets/
import{createRequire}from'module';import{writeFileSync,mkdirSync,readFileSync,statSync}from'fs';import{dirname,join}from'path';import{fileURLToPath}from'url';
const rq=createRequire(import.meta.url);const sharp=rq('sharp'),{chromium}=rq('playwright');
import{barco,cargueiro,lancha,bote,balsa}from'./barcos.mjs';import*as BI from'./bichos.mjs';import*as CO from'./coisas.mjs';import*as CS from'./costa.mjs';import*as RT from'./retratos.mjs';import{cartaz}from'./cartaz.mjs';import{logo}from'./logo.mjs';
const AQ=dirname(fileURLToPath(import.meta.url)),OUT=join(AQ,'../assets');mkdirSync(join(AQ,'svg'),{recursive:true});mkdirSync(OUT,{recursive:true});
const U=8,seq=(n,f)=>Array.from({length:n},(_,i)=>f(i));
// nome, quadros, [w,h] em mundo, âncora [ax,ay] em mundo, modo, escala
const LISTA=[
 ['barco',[barco()],56,48,25.5,34],['cargueiro',[cargueiro()],68,48,33,34],['lancha',[lancha()],66,38,36,24],
 ['bote',[bote()],62,30,30,16],['balsa',[balsa()],66,44,31,30],
 ['serpente',seq(6,i=>BI.serpente(i)),84,50,44,34,{esc:'serpe'}],['serpente-dorme',[BI.serpDorme()],84,36,42,20,{esc:'serpe'}],['serpente-bote',[BI.serpBote()],90,54,44,36,{esc:'serpe'}],
 ['baleia',seq(4,i=>BI.baleia(i)),100,48,54,30],['baleia-dorme',[BI.baleia(0,true)],100,44,54,26],['esguicho',seq(4,i=>CO.vazio||BI.esguicho(i)),28,26,14,24,{q:'luz'}],
 ['fantasma',seq(4,i=>BI.fantasma(i)),70,56,34,39,{esc:'espectro',claro:'palido'}],
 ['gelo-a',[CO.gelo(0)],50,42,25,24],['gelo-b',[CO.gelo(1)],50,42,25,24],['barril',[CO.barril()],28,30,14,16.5],
 ['boia-lente',[CO.boiaLente(0),CO.boiaLente(1)],28,42,14,28],
 ['raio',[CO.raio()],16,34,8,17,{q:'luz'}],['relampago',[CO.relampago()],30,62,16,0,{q:'luz',w:0}],
 ['espuma',seq(4,CO.espumaQ),72,14,36,4,{w:0}],['respingo',seq(5,CO.respingo),52,40,26,31,{q:'luz'}],
 ['onda',seq(3,CO.onda),26,7,13,3.5,{w:0,g:0}],
 ['lua',[CO.lua()],34,34,17,17,{q:'luz'}],['nuvem',[CO.nuvem(0),CO.nuvem(1)],72,22,36,13,{q:'luz',g:0}],
 ['sol',[CO.sol()],54,54,27,27,{q:'luz'}],['nuvem-dia',[CO.nuvemDia(0),CO.nuvemDia(1)],72,22,36,13,{q:'luz',g:0}],['fundo-dia',[CS.fundo('dia')],400,830,0,0,{k:2,q:'luz',topo:1,g:0,w:0,ql:70}],
 ...['nina','lia','tito','caio'].map(i=>['varanda-'+i,[CS.varanda(i)],20,23,26,10,{esc:'pessoa',k:6}]),
 ['farol',[CS.farol(false),CS.farol(true)],50,136,26,34,{esc:'farol'}],['vila-e',[CS.vilaE()],96,84,78,30,{esc:'costa'}],['vila-d',[CS.vilaD()],96,84,18,30,{esc:'costa'}],
 ['costa',[CS.costa()],720,165,360,30,{esc:'costa',k:2,ql:76}],
 ['fundo',[CS.fundo(false),CS.fundo(true)],400,830,0,0,{k:2,par:1,g:0,w:0,ql:70}],
 ['cartaz',[cartaz(false),cartaz(true)],480,1040,0,0,{u:1,k:2,par:1,w:0,g:.6,ql:72}],
 ['ret-nina',[RT.nina()],400,386,0,0,{u:1,k:1,q:'luz'}],['ret-nina-seria',[RT.nina(1)],400,386,0,0,{u:1,k:1,q:'luz'}],...['lia','tito','caio'].flatMap(i=>[0,1].map(s=>['ret-'+i+(s?'-seria':''),[RT[i](s)],400,386,0,0,{u:1,k:1,q:'luz'}])),['ret-bento',[RT.bento()],400,386,0,0,{u:1,k:1,q:'luz'}],['ret-dalva',[RT.dalva()],400,386,0,0,{u:1,k:1,q:'luz'}],['ret-mare',[RT.mare()],400,386,0,0,{u:1,k:1,q:'luz'}],
 ['logo',[logo()],446,262,0,14,{u:1,k:2.2,q:'luz',w:0,g:.5}]];
const filtro=process.argv[2],br=await chromium.launch(),pg=await br.newPage();
const lerp=(a,b,t)=>a+(b-a)*t,MAPAS={ // tons da noite: do mais fundo ao luar
 noite:{c:[[5,20,28],[30,74,86],[78,136,144],[150,200,198]],s:.10},costa:{c:[[6,20,32],[22,58,72],[58,104,114],[132,168,164]],s:.38},serpe:{c:[[26,48,66],[92,130,152],[148,190,204],[206,236,236]],s:.08},cartaz:{c:[[6,18,32],[22,56,72],[58,104,114],[132,168,164]],s:.55},farol:{c:[[10,20,40],[34,62,82],[84,124,138],[186,206,196]],s:.72},pessoa:{c:[[24,44,66],[44,80,100],[92,136,150],[190,212,204]],s:.7},espectro:{c:[[8,44,48],[40,120,112],[112,196,172],[196,246,222]],s:0}};
async function png(svg,w,h,k,glow){await pg.setViewportSize({width:Math.max(1,Math.ceil(w)),height:Math.max(1,Math.ceil(h))});
 await pg.setContent(`<style>*{margin:0}html,body{background:transparent}svg{display:block}${glow===1?'path:not(mask *):not([fill=none]),rect:not(mask *):not(defs *){fill:#000}path[stroke]:not(mask *){stroke:#000}.glow path:not(mask *):not([fill=none]){fill:#fff}.glow path[stroke]:not(mask *){stroke:#fff}':''}</style>${svg}`);return pg.screenshot({omitBackground:true,clip:{x:0,y:0,width:Math.ceil(w),height:Math.ceil(h)}})}
const raw=async b=>{const{data,info}=await sharp(b).ensureAlpha().raw().toBuffer({resolveWithObject:true});return{d:data,w:info.width,h:info.height}};
async function escura(b,gl,mapa,k,fw){const{d,w,h}=await raw(b),g=await raw(gl),o=Buffer.alloc(d.length),{c,s}=MAPAS[mapa],off=Math.round(k*1.1);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4,a=d[i+3];if(!a)continue;let l=(d[i]*.3+d[i+1]*.55+d[i+2]*.15)/255;l=Math.pow(l,.95)*2.999;const q=Math.min(2,Math.floor(l)),t=l-q;
  const j=y>=off&&x%fw>=off?((y-off)*w+x-Math.round(off*.6))*4+3:-1,lua=mapa=='costa'||mapa=='cartaz'||mapa=='farol'?0:(1-(j<0?0:d[j])/255)*.55*(a/255);
  for(let z=0;z<3;z++){let v=lerp(c[q][z],c[q+1][z],t);v=lerp(v,d[i+z]*(mapa=='farol'?.74:mapa=='pessoa'?.86:.62),s);v=lerp(v,[156,214,214][z],lua);v=lerp(v,d[i+z],g.d[i+3]?Math.max(0,g.d[i]/255*1.1-.1):0);o[i+z]=v}o[i+3]=a}
 return sharp(o,{raw:{width:w,height:h,channels:4}})}
async function palida(b,gl){const{d,w,h}=await raw(b),o=Buffer.from(d);for(let i=0;i<d.length;i+=4){const l=d[i]*.3+d[i+1]*.6+d[i+2]*.1;o[i]=lerp(d[i],l*1.04+8,.6);o[i+1]=lerp(d[i+1],l*.98,.5);o[i+2]=lerp(d[i+2],l*1.02+14,.6);o[i+3]=d[i+3]}return sharp(o,{raw:{width:w,height:h,channels:4}})}
let tot=0;const ATLAS={};
for(const[nome,qs,mw,mh,ax,ay,o={}]of LISTA){if(filtro&&!new RegExp(filtro).test(nome))continue;ATLAS[nome]={quadros:o.par?1:qs.length,mundo:[mw,mh],ancora:[ax,ay],px:o.k||3,versoes:o.q?['']:['-escuro','-luz']};const u=o.u||U,k=o.k||3,w=mw*k,h=mh*k,vb=u==1&&o.par|u==1?`${-ax} ${-ay} ${mw} ${mh}`:`${o.par||o.topo?0:-ax*u} ${o.par?0:-ay*u} ${mw*u} ${mh*u}`;
 const filt=(o.w===0&&o.g===0)?'':`<filter id="tinta" x="-5%" y="-5%" width="110%" height="110%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency="${.022*(u==1?1.6:1)}" numOctaves="2" seed="7" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="${o.w??(u==1?3:6)}" xChannelSelector="R" yChannelSelector="G" result="d"/><feTurbulence type="fractalNoise" baseFrequency="${u==1?.5:.09}" numOctaves="3" seed="3" result="g"/><feColorMatrix in="g" type="matrix" values="0 0 0 0 .12  0 0 0 0 .05  0 0 0 0 .22  ${(o.g??1)*(u==1?.6:.42)} 0 0 0 ${-.2*(o.g??1)}" result="gr"/><feComposite in="gr" in2="d" operator="in" result="gg"/><feMerge><feMergeNode in="d"/><feMergeNode in="gg"/></feMerge></filter>`;
 const um=(q,i,n)=>`<svg xmlns="http://www.w3.org/2000/svg" x="${i*w}" y="0" width="${w}" height="${h}" viewBox="${vb}">${q}</svg>`,
  faz=a=>`<svg xmlns="http://www.w3.org/2000/svg" width="${w*a.length}" height="${h}"><defs>${filt}</defs>${a.map((q,i)=>um(filt?`<g filter="url(#tinta)">${q}</g>`:q,i)).join('')}</svg>`;
 const grava=async(img,suf)=>{const f=join(OUT,nome+suf+'.webp');const inf=await img.webp({quality:o.ql||84,alphaQuality:90,effort:6,smartSubsample:true}).toFile(f);tot+=inf.size;console.log((nome+suf).padEnd(22),inf.width+'x'+inf.height,(inf.size/1024).toFixed(1)+'K')};
 if(o.par){for(let i=0;i<2;i++){const s=faz([qs[i]]);writeFileSync(join(AQ,'svg',nome+(i?'-luz':'-escuro')+'.svg'),s);let b=await png(s,w,h,k);
   if(!i&&nome=='cartaz')await grava(await escura(b,await png(s,w,h,k,1),'cartaz',k,w),'-escuro');else await grava(sharp(b),i?'-luz':'-escuro')}continue}
 const s=faz(qs);writeFileSync(join(AQ,'svg',nome+'.svg'),s);const b=await png(s,w*qs.length,h,k);
 if(o.q=='luz'){await grava(sharp(b),'');continue}
 await grava(o.claro=='palido'?await palida(b):sharp(b),'-luz');await grava(await escura(b,await png(s,w*qs.length,h,k,1),o.esc||'noite',k,w),'-escuro')}
if(!filtro)writeFileSync(join(OUT,'atlas.json'),JSON.stringify(ATLAS).replaceAll('},"','},\n"'));console.log('total',(tot/1024).toFixed(0)+'K');await br.close();
