// Ferramentas de ilustração: cada forma recebe contorno a tinta, sombra em meia-lua, segunda sombra e brilho.
// Unidade: 8 por unidade do mundo do jogo. Origem (0,0) = âncora do objeto. Luz sempre de cima, à esquerda.
export const INK='#23142e';
let n=0;export const id=p=>p+(++n);
const BIG='x="-6000" y="-6000" width="12000" height="12000"';
export const circ=(x,y,r,ry=r)=>`M${x-r},${y}a${r},${ry} 0 1,1 ${2*r},0a${r},${ry} 0 1,1 ${-2*r},0Z`;
export const poly=(...p)=>{let s='';for(let i=0;i<p.length;i+=2)s+=(i?'L':'M')+p[i].toFixed(1)+','+p[i+1].toFixed(1);return s+'Z'};
/** Forma ilustrada. f=cor; s/h=[dx,dy,cor] sombra/brilho; s2 = sombra estreita; in = detalhes presos dentro da forma. */
export function P(d,o={}){
 if(Array.isArray(d))d=d.join('');
 const{f='#fff',ol=INK,ow=5,s=[-11,-13],s2=true,h=[5,7],sc='#2b0f45',so=.27,hc='#fffbe0',ho=.38,in:inn='',op=1}=o,a=id('c');
 const cres=(dx,dy,col,opa)=>{const m=id('m');return `<mask id="${m}" maskUnits="userSpaceOnUse" ${BIG}><rect ${BIG} fill="#fff"/><path d="${d}" transform="translate(${dx},${dy})" fill="#000"/></mask><path d="${d}" fill="${col}" opacity="${opa}" mask="url(#${m})"/>`};
 return `<g opacity="${op}"><clipPath id="${a}"><path d="${d}"/></clipPath>`+
  (ow?`<path d="${d}" fill="${ol}" stroke="${ol}" stroke-width="${ow*1.7}" stroke-linejoin="round"/><path d="${d}" transform="translate(${ow*.25},${ow*.4})" fill="${ol}" stroke="${ol}" stroke-width="${ow*1.4}" stroke-linejoin="round"/>`:'')+
  `<path d="${d}" fill="${f}"/><g clip-path="url(#${a})">${inn}${s?cres(s[0],s[1],sc,so):''}${s&&s2?cres(s[0]*.4,s[1]*.4,sc,so*.9):''}${h?cres(h[0],h[1],hc,ho):''}</g></g>`}
export const S=(d,col=INK,w=4,op=1,extra='')=>`<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="${op}" ${extra}/>`;
export const B=(d,col,op=1)=>`<path d="${d}" fill="${col}" opacity="${op}"/>`;
export const T=(x,y,s,c,r=0,sy=Math.abs(s))=>`<g transform="translate(${x},${y}) rotate(${r}) scale(${s},${sy})">${c}</g>`;
/** Marca algo como fonte de luz: na versão escura mantém a cor. */
export const GLOW=c=>`<g class="glow">${c}</g>`;
export const rnd=seed=>{let s=seed;return()=>{s=(s*16807)%2147483647;return s/2147483647}};
export const pts=a=>a.map((p,i)=>(i?'L':'M')+p[0].toFixed(1)+','+p[1].toFixed(1)).join('');
/** Curva suave (Catmull-Rom) por pontos */
export function curva(a,fecha){let d=`M${a[0][0].toFixed(1)},${a[0][1].toFixed(1)}`;const N=a.length,g=i=>fecha?a[(i+N)%N]:a[Math.max(0,Math.min(N-1,i))];
 for(let i=0;i<(fecha?N:N-1);i++){const p0=g(i-1),p1=g(i),p2=g(i+1),p3=g(i+2);d+=`C${(p1[0]+(p2[0]-p0[0])/6).toFixed(1)},${(p1[1]+(p2[1]-p0[1])/6).toFixed(1)} ${(p2[0]-(p3[0]-p1[0])/6).toFixed(1)},${(p2[1]-(p3[1]-p1[1])/6).toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`}return d+(fecha?'Z':'')}
/** Espuma na linha d'água, em conchas irregulares */
export function espuma(a,b,y,alt=20,seed=3,cor='#f1fff9'){const f=(m,ex,sd)=>{const r=rnd(sd);let x=a-ex,d=`M${x},${y+m}`;
  while(x<b+ex-6){const w=Math.min(b+ex-x,24+r()*30),h=alt*(.45+r()*.5);d+=`c${-w*.04},${-h*1.25} ${w*1.04},${-h*1.25} ${w},${(r()-.5)*3}`;x+=w}
  while(x>a-ex+6){const w=Math.min(x-(a-ex),40+r()*46),h=alt*(.3+r()*.35);d+=`c${w*.02},${h*1.2} ${-w*1.02},${h*1.2} ${-w},0`;x-=w}return d+'Z'};
 return B(f(10,14,seed+40),'#79d3c8',.95)+B(f(6,4,seed),cor)+S(`M${a+24},${y+alt*.42}q${(b-a)*.1},8 ${(b-a)*.2},0M${(a+b)/2+10},${y+alt*.38}q${(b-a)*.1},8 ${(b-a)*.22},-1`,'#93ddd1',4)}
export const vig=(x,y,w,h,luz='#ffd873')=>P(`M${x},${y}h${w}v${h}h${-w}Z`,{f:'#3b2a4a',ow:4,s:null,h:null})+GLOW(B(`M${x+2},${y+2}h${w-4}v${h-4}h${4-w}Z`,luz)+B(`M${x+2},${y+h*.55}h${w-4}v${h*.45-2}h${4-w}Z`,'#ff9d4d',.55))+S(`M${x+w/2},${y}v${h}M${x},${y+h/2}h${w}`,'#3b2a4a',3);
