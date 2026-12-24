let _s=7;const rnd=()=>{_s=_s*16807%2147483647;return _s/2147483647};
const fs=require('fs');const rd=f=>fs.readFileSync(__dirname+'/../js/'+f,'utf8');const DF=process.env.DIF||1;const src=rd('sim.js').replace('mkGame(N,d=1)','mkGame(N,d='+DF+')')+';'+rd('niveis.js');
const {L,NIGHTS,mkGame,step,beamTo}=new Function(src+';return{L,NIGHTS,mkGame,step,beamTo}')();
const cl=g=>({...g,boats:g.boats.map(o=>({...o})),mons:g.mons.map(o=>({...o})),rocks:g.rocks.map(o=>({...o})),lens:g.lens.map(o=>({...o})),cans:g.cans.map(o=>({...o}))});
const rem=g=>{let s=0;for(const o of g.boats)if(!o.done){let x=o.x,y=o.y;for(let i=o.i;i<o.p.length;i++){s+=Math.hypot(o.p[i][0]-x,o.p[i][1]-y);[x,y]=o.p[i]}}return s};
function run(g,b,T){for(let t=0;t<T;t+=1/20){for(const e of step(g,b,1/20))if(e.e=='sink'||e.e=='dry')return false;if(g.saved==g.need)return true}return true}
const only=process.argv[2];
NIGHTS.forEach((N,i)=>{if(only&&i+1!=only)return;
 // jogador ingênuo: aponta sempre para o barco mais próximo do porto
 let g=mkGame(N),ok=true,why='';while(ok&&g.saved<g.need){const o=g.boats.filter(o=>!o.done).sort((a,b)=>b.y-a.y)[0];ok=run(g,beamTo(o.x,o.y),.1);if(g.t>200)break}
 const naive=ok&&g.saved==g.need?'vence '+(g.oil/g.max).toFixed(2):(g.lost?'afunda':'sem oleo')+' '+g.saved+'/'+g.need;
 let B=[mkGame(N)],win=null;for(let d=0;d<220&&!win&&B.length;d++){const C=[];
  for(const s of B){const T=[...s.boats.filter(o=>!o.done),...s.mons,...s.rocks,...s.lens,...s.cans.filter(o=>!o.got)];
   for(const o of T)for(const da of[0,-.12,.12,-.3,.3])for(const k of[1,1.25]){const dx=o.x-L.x,dy=o.y-L.y,a=da,x=L.x+(dx*Math.cos(a)-dy*Math.sin(a))*k,y=L.y+(dx*Math.sin(a)+dy*Math.cos(a))*k;
    const n=cl(s);if(!run(n,beamTo(x,y),.5))continue;if(n.saved==n.need){if(!win||n.oil>win.oil)win=n;continue}
    n.sc=rem(n)-n.cans.filter(q=>q.got).length*110-n.cans.reduce((a,q)=>a+(q.got?0:q.f*60),0)+rnd()*25;C.push(n)}}
  C.sort((a,b)=>a.sc-b.sc);const seen=new Set();B=[];for(const n of C){const k=n.boats.map(o=>(o.x/6|0)+','+(o.y/6|0)).join()+n.rocks.map(o=>o.x/10|0).join()+n.mons.map(o=>(o.x/10|0)+','+(o.y/10|0)).join();if(seen.has(k))continue;seen.add(k);B.push(n);if(B.length>=(+process.argv[3]||70))break}}
 console.log(i+1,N.n,'| ingênuo:',naive,'| solver:',win?`t=${win.t.toFixed(1)} sobra ${(win.oil/win.max).toFixed(2)}`:'SEM SOLUÇÃO');
});
