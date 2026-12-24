import{P,S,B,T,GLOW,circ,espuma,INK,curva,rnd}from'./base.mjs';
import{barco}from'./barcos.mjs';import{serpente,serpBote,baleia}from'./bichos.mjs';import{farol,mato,pedra,casa}from'./costa.mjs';import{lua,nuvem,gelo}from'./coisas.mjs';
/* cartaz da abertura, 480x1040. Lente do farol em (352,470) */
export function cartaz(luz){const r=rnd(41);let s='';const W=480,H=1040,HZ=520;
 const ceu=luz?['#157f92','#4fc0b4','#ffdf94']:['#051720','#0b2c38','#22606a'],mar=luz?['#9fe8c8','#36b3a6','#157f88']:['#1f525e','#0f3540','#07202a'];
 s+=`<defs><linearGradient id="c1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${ceu[0]}"/><stop offset=".62" stop-color="${ceu[1]}"/><stop offset="1" stop-color="${ceu[2]}"/></linearGradient><linearGradient id="c2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${mar[0]}"/><stop offset=".3" stop-color="${mar[1]}"/><stop offset="1" stop-color="${mar[2]}"/></linearGradient></defs><rect width="${W}" height="${HZ+4}" fill="url(#c1)"/>`;
 for(let i=0;i<150;i++){const x=r()*W,y=r()*HZ*.9,q=.5+r()*1.3;s+=B(r()>.84?`M${x},${y-q*4}L${x+q*.7},${y-q*.7}L${x+q*4},${y}L${x+q*.7},${y+q*.7}L${x},${y+q*4}L${x-q*.7},${y+q*.7}L${x-q*4},${y}L${x-q*.7},${y-q*.7}Z`:circ(x,y,q),luz?'#fff6cf':'#cfe9e2',.4+r()*.6)}
 s+=T(92,318,.42,lua())+T(120,366,.42,nuvem(1))+T(26,300,.3,nuvem(0))+T(420,250,.4,nuvem(1))+T(300,392,.26,nuvem(0));
 const serra=(h,cor,sd)=>{const q=rnd(sd),a=[];for(let x=-20;x<=W+20;x+=34)a.push([x,HZ-h*(.3+q()*.8)]);return B(curva(a)+`L${W+20},${HZ+4}L-20,${HZ+4}Z`,cor)};
 s+=serra(56,luz?'#6cbcae':'#17424d',5)+serra(30,luz?'#3f9c96':'#10343f',8)+`<rect y="${HZ}" width="${W}" height="${H-HZ}" fill="url(#c2)"/>`+S(`M0,${HZ}H${W}`,luz?'#fff3c4':'#5b9a9c',2,.8);
 for(let k=0;k<15;k++){const u=k/15,y=HZ+8+Math.pow(u,1.5)*480,am=3+u*16,a=[],b=[],f=r()*9;for(let x=-40;x<=W+40;x+=32){const z=y+Math.sin(x*.035*(1.5-u)+f)*am;a.push([x,z]);b.unshift([x,z+8+am*1.6+r()*am])}s+=B(curva(a)+'L'+curva(b).slice(1)+'Z',k%2?(luz?'#c9f7e2':'#2f6d78'):(luz?'#0d6a76':'#051a22'),.2)+S(curva(a),luz?'#e2fff2':'#5f9fa4',1+u*1.4,.35)}
 for(let i=0;i<190;i++){const u=r(),y=HZ+8+u*460,x=r()*W,w=(4+r()*12)*(.4+u);s+=S(`M${x-w},${y}q${w*.5},${-w*.3} ${w},0t${w},0`,luz?'#e2fff2':'#5b9a9f',.8+u*1.2,.25+r()*.35)}
 s+=T(158,527,.085,gelo(0))+T(62,560,.17,baleia(1))+T(222,596,.25,barco())+T(134,728,.5,serpente(1));
 // rochedo e farol
 s+=P('M196,1060L214,900L238,842L262,800L272,740L300,700L330,676L388,670L430,684L500,700V1060Z',{f:'#6f5878',ow:4,s:[-14,-16],in:B('M300,700L330,676L388,670L430,684L500,700V730L440,724L400,744L350,726L312,752L272,770Z','#a78da5')+B('M312,752L350,726L346,820L300,900L262,860Z','#8a7090')+S('M312,752L262,860M350,726L346,820L300,900M400,744L412,840L390,940M440,724L470,820','#3f2852',3.4,.65)+B('M268,742C300,672 420,646 500,690V712C470,696 452,712 430,702C410,716 384,694 360,706C330,696 300,722 268,742Z','#4fa070')});
 s+=T(352,470,.44,farol(true))+mato(300,716,.42,'#3f8f62')+mato(408,704,.46,'#3f8f62')+T(0,0,1,casa(414,716,62,40,'#6fb8c0','#a8432e',{j:[[14,32]]}).replaceAll('width="26"',''))+mato(268,790,.4)+pedra(250,868,.5,'#5d4c70',1)+
  P('M-20,1060V868C40,836 90,852 150,880C230,912 330,890 500,846V1060Z',{f:'#123f45',ow:3,s:[0,-8],h:[0,3]})+[20,74,130,196,280,352,420,470].map((x,i)=>i%3==1?pedra(x,884+(i%2)*16,.34,'#4a3d60',i%2):mato(x,880+(i%3)*14,.5,'#1f6656')).join('');
 return s}
