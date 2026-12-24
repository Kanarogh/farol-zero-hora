import{P,S,B,T,GLOW,circ,poly,espuma,INK,curva,id,rnd}from'./base.mjs';
const AG=58; // linha d'água
const PELE='#8f3176',BAR='#f3b0a0',FIN='#f0654a';
function tubo(cp,{f=PELE,espinho=1,seed=1}={}){ // cp: [x,y,raio]
 const N=cp.length,no=cp.map((p,i)=>{const a=cp[Math.max(0,i-1)],b=cp[Math.min(N-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return[(b[1]-a[1])/l,-(b[0]-a[0])/l]});
 const of=(i,k)=>[cp[i][0]+no[i][0]*cp[i][2]*k,cp[i][1]+no[i][1]*cp[i][2]*k];
 const A=cp.map((_,i)=>of(i,1)),Z=cp.map((_,i)=>of(i,-1)).reverse();let d='M'+[...A,...Z].map(p=>p[0].toFixed(1)+','+p[1].toFixed(1)).join('L')+'Z';
 let fin='',esc='',bel='',ac=0,k=0;const lado=cp.map((_,i)=>of(i,-.42)),lb=[...lado,...Z];
 for(let i=1;i<N-1;i++){ac+=Math.hypot(cp[i][0]-cp[i-1][0],cp[i][1]-cp[i-1][1]);if(ac>=19){ac=0;k++;const R=cp[i][2];
   if(k%2==0){const j=Math.max(0,i-3),q=Math.min(N-1,i+2),a=of(j,.85),b=of(q,.85),t=of(i,1.95+.25*Math.sin(k));t[0]-=R*.55*-no[i][1];t[1]-=R*.55*no[i][0];
    fin+=P(`M${a}Q${(a[0]+t[0])/2+no[i][0]*4},${(a[1]+t[1])/2+no[i][1]*4} ${t}Q${(b[0]+t[0])/2-no[i][0]*3},${(b[1]+t[1])/2-no[i][1]*3} ${b}Z`,{f:FIN,ow:4,s:[-4,-3],h:null})}
   for(const o of k%2?[.62,.08]:[.36]){const p=of(i,o),w=R*.24;const an=Math.atan2(-no[i][0],-no[i][1]*-1);esc+=S(`M${(p[0]-w)},${p[1]-w*.3}q${w},${w*1.3} ${2*w},0`,'#5c1c58',3.2,.75)}
   const u=of(i,-.42),v=of(i,-1);bel+=S(`M${u}L${v}`,'#c56a78',3.5)}}
 let man='';const r=rnd(seed);for(let i=3;i<N-3;i+=7){const p=of(i,.45+r()*.3);man+=B(circ(p[0],p[1],3+r()*5),'#d45a96',.75)}
 return (espinho?fin:'')+P(d,{f,s:null,in:man+esc+B(curva(lb,true),BAR)+bel+S(curva(lado),'#5c1c58',3.5,.8)+S(curva(cp.map((_,i)=>of(i,.86))),'#e58ac0',5,.75)+S(curva(cp.map((_,i)=>of(i,-1))),'#4a1450',11,.35)})}
function cabeca(boca,olho){ // olhando para a direita; boca em graus
 const bab=(y,c)=>S(`M92,${y}C104,${y+20} 92,${y+36} 110,${y+c}`,INK,8)+S(`M92,${y}C104,${y+20} 92,${y+36} 110,${y+c}`,'#f3b0a0',4);
 return P('M-34,-20C-62,-40 -78,-74 -66,-100C-56,-78 -40,-62 -8,-54Z',{f:'#fdf0cf',ow:5,s:[-4,-3],in:S('M-60,-70l14,-8M-52,-56l16,-10','#c9a27a',4)})+
 P('M-30,-12C-66,-24 -92,-52 -104,-46C-98,-30 -92,-24 -84,-18C-98,-16 -106,-10 -112,0C-98,0 -88,4 -82,8C-92,16 -96,24 -96,34C-72,34 -44,30 -22,22Z',{f:FIN,ow:5,s:[-6,-8],in:S('M-28,-6L-96,-40M-30,4L-104,-2M-26,12L-90,30','#a82f3a',4,.8)})+
 `<g transform="rotate(${boca},-8,18)">`+P('M-26,14C10,24 60,20 104,16C112,26 100,42 70,46C30,52 -14,48 -30,34Z',{f:'#b04a86',ow:5,s:[-6,-10],in:B('M-26,38C20,50 80,46 112,30L110,70L-30,70Z',BAR)})+
  (boca>8?P('M8,20l7,-20l9,19ZM40,21l6,-16l9,15ZM74,19l6,-15l8,14Z',{f:'#fffbe8',ow:3,s:null,h:null}):'')+'</g>'+
 (boca>8?B(`M-14,14L96,10L${boca>20?88:94},${boca>20?52:30}L-8,30Z`,'#4a0f33')+S(`M0,24C30,30 50,${22+boca} 76,${20+boca*.9}`,'#f0654a',9):'')+
 P('M-40,22C-54,-22 -26,-58 16,-60C44,-60 52,-42 80,-38C112,-36 128,-16 120,8C96,20 40,14 8,22C-4,28 -28,30 -40,22Z',{f:PELE,ow:5,s:[-6,-12],in:
   S('M4,20C40,12 90,18 122,4','#5c1c58',4)+B(circ(-10,-40,6)+circ(-20,-26,4)+circ(4,-50,4),'#d45a96',.8)+S('M60,-30q10,8 20,2M58,-18q10,8 20,2M-24,-6q8,8 16,0M-30,6q8,8 16,0','#5c1c58',3.4,.8)})+
 (boca>8?P('M36,14l7,20l9,-20ZM66,14l6,16l8,-17ZM96,12l6,15l8,-17Z',{f:'#fffbe8',ow:3,s:null,h:null}):P('M70,13l6,13l7,-13ZM96,11l5,12l7,-14Z',{f:'#fffbe8',ow:2.5,s:null,h:null}))+
 B(circ(104,-18,4,3),'#3a0f3a')+bab(14,48)+
 (olho?P(circ(26,-24,16),{f:'#ffe55a',ow:4,s:[-3,-4],h:null})+B('M28,-38c6,8 6,20 0,28c-6,-8 -6,-20 0,-28Z',INK)+B(circ(22,-30,3.5),'#fff')+P('M2,-46C20,-50 40,-40 48,-26C36,-32 20,-36 2,-36Z',{f:'#5c1c58',ow:3,s:null,h:null}):S('M10,-26q15,13 32,1','#3a0f3a',6)+S('M14,-18l-4,7M26,-14v7M38,-18l5,6','#3a0f3a',3.4))}
const agua=(c)=>{const a=id('w');return`<clipPath id="${a}"><rect x="-900" y="-900" width="1800" height="${900+AG+8}"/></clipPath><g clip-path="url(#${a})">${c}</g>`};
function corcovas(fi,amp,R){ // ondas do corpo que correm para trás
 const cp=[];for(let i=0;i<=74;i++){const u=i/74,x=-330+u*350,r=R*(.3+.8*Math.min(1,u*1.5))*(1),y=AG+14-amp*(.55+.45*u)*Math.cos(x*.0262+fi)-6;cp.push([x,y,r])}
 let f='',ini=null;cp.forEach((p,i)=>{const fora=p[1]-p[2]<AG-4;if(fora&&ini==null)ini=p[0];if((!fora||i==cp.length-1)&&ini!=null){f+=espuma(ini-16,p[0]+16,AG+2,17,i+3);ini=null}});
 return agua(tubo(cp))+f}
export function serpente(q,n=6){const fi=q/n*Math.PI*2,b=Math.sin(fi)*9,k=Math.cos(fi)*6;
 return corcovas(fi,70,36)+agua(tubo(Array.from({length:26},(_,i)=>{const u=i/25;const p=[[54,140],[40+k,20],[62+k,-70+b],[132+k,-84+b]],m=1-u,f=j=>m*m*m*p[0][j]+3*m*m*u*p[1][j]+3*m*u*u*p[2][j]+u*u*u*p[3][j];return[f(0),f(1),38-u*8]})))+
 espuma(6,110,AG+4,22,4)+T(128+k,-94+b,1.12,cabeca(6+Math.max(0,b)*.9,1),b*.8)}
export function serpDorme(){return corcovas(.9,44,34)+agua(tubo(Array.from({length:16},(_,i)=>{const u=i/15;return[30+u*90,AG+30-Math.sin(u*2.1)*62,37]})))+T(142,14,1.1,cabeca(0,0),7)+espuma(24,268,AG+6,20,9)}
export function serpBote(){return corcovas(2.4,50,34)+agua(tubo(Array.from({length:26},(_,i)=>{const u=i/25,m=1-u,p=[[40,150],[20,-40],[90,-90],[186,-54]],f=j=>m*m*m*p[0][j]+3*m*m*u*p[1][j]+3*m*u*u*p[2][j]+u*u*u*p[3][j];return[f(0),f(1),39-u*7]})))+espuma(0,120,AG+4,30,4)+T(186,-60,1.22,cabeca(34,1),6)}
/* ---------------- baleia ---------------- */
const crac=(x,y,s)=>T(x,y,s,P([circ(0,0,8),circ(13,4,6),circ(4,12,6)],{f:'#f5e6c4',ow:2.5,s:[-2,-2],h:null})+B(circ(0,0,3)+circ(13,4,2.2)+circ(4,12,2.2),'#7a5a6a'));
export function baleia(q,dorme){const f=q/4*Math.PI*2,t=dorme?34:Math.sin(f)*26,n=dorme?16:Math.cos(f)*16,y=dorme?22:-Math.sin(f)*4;
 const corpo=`M326,${20+y}C330,${-50+y} 262,${-116+y} 128,${-120+y}C10,${-124+y} -110,${-86+y} -206,${-24+t*.4}C-242,${-4+t*.6} -262,${-16+t} -282,${-36+t}L-262,${20+t}C-220,${52+t*.3} -150,96 -40,104L238,104C300,96 322,70 326,${20+y}Z`;
 const cauda=`M-262,${2+t}C-290,${-8+t} -300,${-40+t} -330,${-64+t*1.3}C-360,${-88+t*1.4} -398,${-88+t*1.5} -412,${-74+t*1.5}C-384,${-62+t*1.4} -372,${-44+t*1.3} -350,${-24+t*1.1}C-372,${-20+t} -392,${-6+t} -396,${14+t}C-360,${4+t} -310,${20+t} -262,${22+t}Z`;
 return P(cauda,{f:'#2468a0',ow:6,in:S(`M-272,${4+t}C-310,${-20+t} -350,${-60+t*1.3} -400,${-76+t*1.4}M-280,${8+t}C-320,${0+t} -360,${0+t} -390,${8+t}`,'#164a7c',5)})+
 P(corpo,{f:'#2468a0',ow:6,s:[-14,-22],in:
  B(`M330,${26+y}C250,${46+y} 170,${40+y} 120,${22+y}C60,60 -40,90 -160,72L-160,130H330Z`,'#e9f3e4')+
  S(`M300,${46+y}C230,${62+y} 160,${58+y} 104,${48+y}M288,${64+y}C220,${78+y} 130,${78+y} 62,${70+y}M262,${82+y}C190,${92+y} 90,${94+y} 10,${88+y}`,'#8fc0c4',5)+
  S(`M330,${24+y}C250,${46+y} 170,${40+y} 122,${20+y}C112,${14+y} 112,${4+y} 120,${-2+y}`,'#0e3358',6)+
  B(`M-60,${-100+y}C0,${-112+y} 60,${-108+y} 90,${-96+y}C40,${-92+y} -10,${-86+y} -70,${-74+y}Z`,'#5fa6d0',.75)+
  B(circ(-60,-30+y,9)+circ(-84,-14+y,6)+circ(-30,-48+y,6)+circ(20,-64+y,5)+circ(-120,-6,6)+circ(212,-70+y,6)+circ(236,-54+y,4)+circ(190,-84+y,4),'#7fc0dc',.85)+
  S(`M-10,-10l34,-18M0,6l34,-18M10,20l30,-16`,'#7fc0dc',4,.8)})+
 P(`M-40,${-96+y}C-60,${-132+y} -96,${-134+y} -112,${-126+y}C-96,${-114+y} -98,${-92+y} -104,${-74+y}Z`,{f:'#1c5588',ow:5})+
 crac(262,-46+y,1.1)+crac(-176,-20+t*.3,1)+crac(84,-88+y,.9)+
 (dorme?S(`M150,${-10+y}q16,14 34,0`,'#071d2c',7)+S(`M156,${0+y}l-5,8M168,${4+y}v8M180,${0+y}l5,7`,'#071d2c',3.5):P(circ(168,-10+y,13),{f:'#fffbe8',ow:4,s:null,h:null})+B(circ(171,-9+y,8),'#0a2030')+B(circ(168,-13+y,3),'#fff')+S(`M148,${-28+y}q18,-10 36,0`,'#0e3358',6))+
 P(`M96,${50+y}C70,${70+n} 20,${96+n} -30,${88+n}C-8,${72+n} 10,${40+y} 44,${30+y}Z`,{f:'#1c5588',ow:5,in:S(`M80,${54+y}C50,${74+n} 10,${86+n} -20,${86+n}`,'#5fa6d0',4)})+
 espuma(-230,318,86,30,21+q)}
export function esguicho(q){const h=[60,110,140,120][q],w=[14,34,52,64][q],a=[1,1,.95,.6][q];
 return `<g opacity="${a}">`+P(`M-9,0C-10,${-h*.5} -${w*.6},${-h*.9} -${w},${-h*.7}C-${w*1.1},${-h*1.05} -${w*.4},${-h*1.2} 0,${-h*.9}C${w*.4},${-h*1.2} ${w*1.1},${-h*1.05} ${w},${-h*.7}C${w*.6},${-h*.9} 10,${-h*.5} 9,0Z`,{f:'#e6fff8',ol:'#5fb9c4',ow:4,s:[-6,-7],sc:'#2a8fa8',h:null})+
 P([circ(-w-14,-h*.55,6),circ(w+12,-h*.5,7),circ(-w*.5,-h*1.22,5),circ(w*.6,-h*1.2,6),...(q>1?[circ(-w-6,-h*.2,5),circ(w+20,-h*.15,6)]:[])],{f:'#e6fff8',ol:'#5fb9c4',ow:3,s:null,h:null})+'</g>'}
/* ---------------- navio fantasma ---------------- */
export function fantasma(q){const f=q/4*Math.PI*2,k=Math.sin(f)*9,j=Math.cos(f)*7,O='#24504e',VE='#d9f3e2',RO='#7fb5a4';
 const pano=(x,y,w,h,kk,s)=>{const r=rnd(s),b=[];for(let i=0;i<=8;i++)b.push([x+w-(w*1.05)*i/8+kk*(.4+.6*Math.sin(i)),y+h*(i%2?.72+r()*.1:.96+r()*.14)+j*(i%3-1)*.6]);
  return P(`M${x},${y}Q${x+w/2},${y+10} ${x+w},${y}C${x+w+16+kk},${y+h*.3} ${x+w+10+kk},${y+h*.6} ${b[0]}`+b.slice(1).map(p=>'L'+p.map(v=>v.toFixed(1))).join('')+`C${x+8+kk*.4},${y+h*.6} ${x+10},${y+h*.3} ${x},${y}Z`,{f:VE,ol:O,ow:4,sc:'#0f4a55',s:[-12,-8],in:
   S(`M${x+w*.3},${y}Q${x+w*.34+kk*.6},${y+h*.5} ${x+w*.28},${y+h}M${x+w*.65},${y}Q${x+w*.72+kk*.6},${y+h*.5} ${x+w*.62},${y+h}`,'#8fc4b4',4)+B(`M${x+w*.45},${y+h*.34}l${w*.16},${h*.06}l${-w*.03},${h*.2}l${-w*.12},${-h*.08}Z`,O)})};
 const mast=(x,y,b)=>P(`M${x-6},${b}L${x-4},${y}h8L${x+7},${b}Z`,{f:'#5f8a80',ol:O,ow:4,s:[-4,0],h:null});
 const verga=(x,y,w)=>S(`M${x},${y}h${w}`,O,12)+S(`M${x+2},${y-1}h${w-4}`,'#7fa598',5);
 return S(`M-70,-244L-190,-60M-70,-244L46,-232M56,-228L232,-62`,O,3,.8)+mast(-70,-262,10)+mast(56,-236,10)+
 pano(-122,-228,100,72,k,3)+pano(-134,-146,122,96,k*1.2,8)+pano(12,-204,86,66,k,5)+pano(2,-128,106,84,k*1.2,13)+verga(-128,-230,112)+verga(-140,-148,134)+verga(6,-206,98)+verga(-4,-130,118)+
 P(`M112,-28L226,-92L118,-24Z`,{f:'#5f8a80',ol:O,ow:4,s:null,h:null})+
 P(`M-68,-262C-88,${-276+k} -106,${-262-k} -130,${-272+k}L-116,-258L-128,-246C-104,-242 -88,${-250+k} -68,-244Z`,{f:'#7fb5a4',ol:O,ow:4,s:[-3,-4]})+
 P('M-216,-86L-200,-92L-112,-78L-108,-34L98,-30L150,-46L166,-52C160,4 138,54 108,88L-160,88C-196,44 -210,-20 -216,-86Z',{f:RO,ol:O,ow:6,s:[-14,-20],sc:'#0d3f4c',in:
  S('M-214,-50L-108,-34M-206,-14C-100,2 60,2 156,-14M-196,16C-100,30 60,30 142,14M-180,46C-100,56 60,56 126,42','#4d8478',4.5)+S('M-150,-44v30M-60,-30v28M30,-30v30M-100,2v26M-10,4v26M70,2v26M-140,32v20M40,32v22','#4d8478',4)+
  B('M-46,14L-20,4L14,18L26,46L-4,62L-40,54Z','#123a40')+S('M-30,8C-34,30 -30,48 -26,58M0,10C-2,30 2,48 4,60','#6fa595',7)+B('M-232,-90L-108,-74V-64L-230,-80Z','#a9d8c4')})+
 S('M-160,-34C-162,-10 -156,6 -164,24M84,-28C90,-8 80,10 86,28','#3f7f62',6)+S('M-164,24l-6,14M86,28l6,12','#3f7f62',5)+
 [[-186,-52],[-146,-46],[-70,-10],[62,-12],[104,-16]].map(([x,y],i)=>B(circ(x,y,11),O)+GLOW(B(circ(x,y,16),'#b6ffd9',.25+.12*((i+q)%2))+B(circ(x,y,7.5),(i+q)%4==0?'#8ff0c8':'#e6fff0'))).join('')+
 `<g>${GLOW(B(`M-190,${92}C-150,${64+k} -120,${100-k} -80,${76+k}C-40,${100+j} 0,${70-k} 40,${88+k}C80,${66+j} 110,${92-j} 140,${74+k}C130,104 90,112 0,112C-90,112 -160,110 -190,92Z`,'#a8f5d2',.62))}</g>`+S(`M-150,${92+k*.4}q30,-12 60,0t60,0t60,0t60,0`,'#e8fff2',5,.8)}
