import{P,S,B,T,GLOW,circ,INK}from'./base.mjs';
/* letras desenhadas à mão: hastes côncavas e terminais em cunha, altura 100 */
const furo=(x,y,r,ry=r)=>`M${x-r},${y}a${r},${ry} 0 1,0 ${2*r},0a${r},${ry} 0 1,0 ${-2*r},0Z`;
const h=(x,w=24)=>`M${x-6},0H${x+w+6}Q${x+w-2},50 ${x+w+6},100H${x-6}Q${x+2},50 ${x-6},0Z`;
const bt=(x,l)=>`M${x},0H${x+l+4}L${x+l},36Q${x+l-8},21 ${x+l-26},20H${x}Z`,bb=(x,l)=>`M${x},80H${x+l-26}Q${x+l-8},79 ${x+l+2},62L${x+l+6},100H${x}Z`,bm=(x,l)=>`M${x},40H${x+l-14}L${x+l},33V67L${x+l-14},59H${x}Z`;
const L={F:[[h(6),bt(18,48),bm(18,36)],72],E:[[h(6),bt(18,46),bm(18,34),bb(18,46)],72],L:[[h(6),bb(18,46)],70],
 R:[['M0,0H46C74,0 82,14 82,31C82,46 74,56 62,60L88,100H54L36,64H31Q30,84 36,100H0Q8,50 0,0ZM31,20V46H44C52,46 56,41 56,33C56,24 52,20 44,20Z'],88],
 O:[[circ(48,50,49,52)+furo(48,50,23,30)],96],H:[[h(6),h(60),'M18,40H72V60H18Z'],92],
 A:[['M34,-4H60L90,100H58L53,80H36L31,100H0ZM45,34L39,61H51Z'],90],Z:[['M4,0H80V18L38,80H60Q72,78 80,60L84,100H0V84L42,20H26Q14,21 6,38Z'],86]};
const linha=(t,x0,y,s,esp,o)=>{let x=x0,g='';for(const ch of t){if(ch==' '){x+=40*s;continue}const[d,w]=L[ch];g+=T(x,y,s,P(d,o));x+=(w+esp)*s}return g};
export function logo(){
 const c={f:'#ffe7a3',ol:'#1c1029',ow:9,s:[-7,-10],sc:'#d9582e',so:.75,s2:false,h:[4,5],hc:'#fffef2',ho:.9};
 const raios=[-64,-40,-16,8,32,56].map((a,i)=>`<g transform="translate(330,92) rotate(${a})">${B('M-5,-66L5,-66L15,-112L-15,-112Z','#ffd76a',i%2?.55:.8)}</g>`).join('');
 // A = farol
 const A=T(96,42,1,P('M33,14H63L88,112H62L58,86H38L34,112H8Z',{...c,in:B('M0,36H100V52H0ZM0,72H100V88H0Z','#ee5a34')})+P('M24,2H72V16H24Z',{f:'#2a9c93',ol:'#1c1029',ow:6,s:null})+P('M34,-24H62V2H34Z',{f:'#fff6c4',ol:'#1c1029',ow:6,s:null,h:null})+P('M26,-22C30,-42 44,-48 48,-52C52,-48 66,-42 70,-22Z',{f:'#ee5a34',ol:'#1c1029',ow:6,s:[-5,-5]})+S('M48,-22V2','#1c1029',4));
 // O = relógio parado na meia-noite
 const O=P(circ(330,98,56),{...c})+P(circ(330,98,38),{f:'#12343f',ol:'#1c1029',ow:4,s:[8,8],sc:'#000',h:null})+Array.from({length:12},(_,i)=>`<g transform="translate(330,98) rotate(${i*30})">${S('M0,-32v5','#ffe7a3',i%3?3:5)}</g>`).join('')+S('M330,100V72M330,100V80','#f0603a',8)+B(circ(330,98,6),'#ffe7a3');
 return raios+T(0,0,1,linha('F',18,42,1.12,6,c)+A+linha('R',184,42,1.12,4,c)+O+T(0,0,1,linha('L',0,0,1,0,c)).replace('scale(1,1)','translate(376,42) scale(.62,1.12)').replace('translate(0,0)','translate(0,0)'))+
  linha('ZERO',14,182,.52,8,{...c,f:'#ffb48f',ow:12,sc:'#c23a1c'})+linha('HORA',232,182,.52,8,{...c,f:'#ffb48f',ow:12,sc:'#c23a1c'})}
