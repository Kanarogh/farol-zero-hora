# Toque real (CDP), sons e progresso. python3 test/toque.py
import asyncio,json,os,sys
from playwright.async_api import async_playwright
URL='file://'+os.path.abspath(os.path.dirname(__file__)+'/../index.html')
falhas=[]
def ok(nome,v,extra=''):
  print(('ok   ' if v else 'ERRO ')+nome,extra);
  if not v:falhas.append(nome)
async def abre(b,sv=None,espera=700,**k):
  cx=await b.new_context(viewport={'width':390,'height':760},has_touch=True,is_mobile=True,device_scale_factor=2,**k);pg=await cx.new_page();pg.er=[]
  pg.on('pageerror',lambda e:pg.er.append(str(e)));await pg.route('**/*google*',lambda r:r.abort())
  await pg.add_init_script("navigator.vibrate=m=>{(window.vib=window.vib||[]).push(m);return true};"+(f"if(!localStorage.farol0h)localStorage.farol0h={json.dumps(json.dumps(sv))}" if sv is not None else ''))
  await pg.goto(URL);await pg.wait_for_function("typeof last!='undefined'&&last>0");await pg.wait_for_timeout(espera);pg.cdp=await cx.new_cdp_session(pg);return pg
async def t(pg,tipo,*pts):await pg.cdp.send('Input.dispatchTouchEvent',{'type':tipo,'touchPoints':[{'x':x,'y':y,'id':i} for x,y,i in pts]})
VISTOS={'visto':{f'n{i}':2 for i in range(1,21)}}
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--allow-file-access-from-files'])
    # progresso antigo por índice vira progresso por id
    pg=await abre(b,{'st':[3,2,1],'rec':9});r=await pg.evaluate("[jogo().est,sv.rec,JSON.parse(localStorage.farol0h).jogos[0].est]");ok('migra progresso antigo',r==[{'n1':3,'n2':2,'n3':1},9,{'n1':3,'n2':2,'n3':1}],r)
    pg2=await abre(b,{'st':'x','est':None,'visto':3});ok('progresso corrompido não derruba',not pg2.er,pg2.er)
    pg=await abre(b,VISTOS);E=pg.evaluate
    await E("start(0)")
    await t(pg,'touchStart',(200,300,0));a=await E("[!!beam,pid]");await pg.wait_for_timeout(400);t1=await E("g.t");ok('segurar acende e o tempo anda',a[0] and t1>.25,t1)
    # segundo dedo
    ang=await E("beam.a");await t(pg,'touchStart',(200,300,0),(60,500,1));await t(pg,'touchMove',(200,300,0),(330,600,1));await pg.wait_for_timeout(150);ok('segundo dedo ignorado',abs(await E("beam.a")-ang)<.01)
    # segue o dedo
    await t(pg,'touchEnd',(200,300,0));await t(pg,'touchMove',(200,300,0))
    lag=[]
    for i in range(30):
      await t(pg,'touchMove',(200-5*i,300,0));await pg.wait_for_timeout(16);lag.append(await E("Math.hypot(aim.x-fil.x,aim.y-fil.y)*S"))
    await pg.wait_for_timeout(120);fim=await E("Math.hypot(aim.x-fil.x,aim.y-fil.y)*S");ok('facho acompanha o dedo',max(lag[4:])<14 and fim<.5,f'atraso máx {max(lag):.1f}px, parado {fim:.2f}px')
    await t(pg,'touchEnd');await pg.wait_for_timeout(60);r=await E("[beam,aim,pid,g.t]");await pg.wait_for_timeout(300);ok('soltar congela',r[:3]==[None]*3 and await E("g.t")==r[3])
    # tremor
    await t(pg,'touchStart',(100,300,0));v=[]
    for i in range(40):
      await t(pg,'touchMove',(100+(i%2)*2,300+(i%3),0));await pg.wait_for_timeout(16)
      if i>8:v.append(await E("beam.a"))
    ok('tremor de 2px filtrado',max(v)-min(v)<.012,f'{(max(v)-min(v))*57.3:.2f} graus');await t(pg,'touchEnd');await pg.wait_for_timeout(150)
    # toque curto
    t0=await E("g.t");await t(pg,'touchStart',(200,300,0));await t(pg,'touchEnd');await pg.wait_for_timeout(300);d=await E("g.t")-t0;ok('toque curto dá um pulso',.04<d<.2 and await E("beam===null"),f'{d:.3f}s')
    # cancelamento, foco, segundo plano
    for nome,js in [('ligação (touchcancel)',None),('perder o foco',"dispatchEvent(new Event('blur'))"),('segundo plano',"Object.defineProperty(document,'hidden',{value:true,configurable:true});document.dispatchEvent(new Event('visibilitychange'));delete document.hidden")]:
      await t(pg,'touchStart',(200,300,0));await pg.wait_for_timeout(120)
      if js:await E(js)
      else:await t(pg,'touchCancel')
      ok(nome+' solta a luz',await E("beam===null&&aim===null&&pid===null"))
      if js:await t(pg,'touchEnd')
      await pg.wait_for_timeout(60)
    await t(pg,'touchStart',(200,300,0));await pg.wait_for_timeout(120);ok('volta a acender depois disso',await E("!!beam"))
    # pausa
    await E("pausado=true");await pg.wait_for_timeout(80);t0=await E("g.t");await pg.wait_for_timeout(200);ok('pausado congela e solta',await E("g.t")==t0 and await E("beam===null"));await t(pg,'touchEnd');await E("pausado=false")
    # passo fixo com quadros lentos: mesmo tempo de mundo que tempo real
    r=await E("""new Promise(f=>{start(0);aim={x:180,y:200};pid=99;const a=performance.now();const pesa=()=>{const q=performance.now();while(performance.now()-q<45);if(performance.now()-a<1500)requestAnimationFrame(pesa);else f([(performance.now()-a)/1000,g.t])};requestAnimationFrame(pesa)})""");ok('celular lento anda no mesmo ritmo',abs(r[0]-r[1])<.15,r);await E("apaga()")
    # naufrágio, vibração, tentar de novo
    await E("vib=[];start(NIGHTS.findIndex(N=>N.id=='n3'));g.boats[0].x=g.mons[0].x+10;g.boats[0].y=g.mons[0].y");await t(pg,'touchStart',(200,300,0));await pg.wait_for_timeout(120);r=await E("[over,lento>0,vib.length,!!beam]");ok('naufrágio: câmera lenta e vibração',r[0]==2 and r[1] and r[2]>0 and r[3],r);await t(pg,'touchEnd')
    await E("start(night)");r=await E("[over,lento,g.t,falando,$('end').hidden]");ok('tentar de novo é na hora',r==[0,0,0,False,True],r);await pg.wait_for_timeout(1400);ok('fim antigo não invade a nova tentativa',await E("$('end').hidden"))
    await E("sv.semVib=true;vib=[];vibra(10)");ok('semVib respeitado',await E("vib.length")==0)
    # vitória grava por id
    await E("start(1);g.boats.forEach(o=>o.done=true);g.boats[0].done=false;g.boats[0].i=9;g.saved=g.need-1;[g.boats[0].x,g.boats[0].y]=[180,250]");await t(pg,'touchStart',(200,280,0));await pg.wait_for_timeout(1900);await t(pg,'touchEnd');r=await E("[over,jogo().est[NIGHTS[1].id],$('end').hidden]");ok('vitória grava estrelas por id e abre o fim',r==[1,3,False],r)
    # sem fim com dedo de verdade
    await E("start(-1)");await t(pg,'touchStart',(200,250,0))
    for i in range(50):
      q=await E("(()=>{const o=vivos(g).sort((a,b)=>b.y-a.y)[0];return o&&[o.x*S+OX,o.y*S+OY]})()")
      if q:await t(pg,'touchMove',(q[0],q[1],0))
      await pg.wait_for_timeout(100)
    await t(pg,'touchEnd');r=await E("[g.t,g.boats.length,mode]");ok('sem fim roda',r[0]>3 and r[1]>0,r);ok('nenhum erro na página',not pg.er,pg.er[:3])
    # diálogos na primeira vez
    pg=await abre(b,{});E=pg.evaluate;r=await E("""(()=>{const F=[];window.__f=F;const tem=typeof dialogo=='function';start(0);return[tem,!!(NIGHTS[0].antes||[]).length,falando,jogo().visto.n1||0]})()""")
    ok('diálogo antes (se telas e história já oferecem)',r[2]==(r[0] and r[1]) and r[3]==(0 if r[2] else 1),r)
    # save antigo completo: vai para a primeira noite nova, a 20 fica fechada, estrelas intactas
    pg=await abre(b,{'st':[3]*12});E=pg.evaluate;r=await E("[NIGHTS[nextNight()].id,liberada(19),estrelas(19),liberada(5),proximaNoite(17)==nextNight()]");ok('save antigo leva à primeira noite nova e fecha a 20',r==['n13',False,3,True,True],r)
    r=await E("(NIGHTS.slice(0,19).forEach(N=>jogo().est[N.id]=1),[liberada(19)])");ok('a 20 abre com as 19 vencidas',r==[True],r)
    # final: mar vivo sem facho
    await E("jogo().visto.n12=2;start(19);g.boats.forEach((o,i)=>{o.done=true;o.ordem=i+1;[o.x,o.y]=o.p.at(-1)});g.saved=g.need;finish(true)");await pg.wait_for_timeout(400);a=await E("[g.mons.map(m=>m.x),waves[0].t]");await pg.wait_for_timeout(1800);d=await E("[g.mons.map(m=>m.x),waves[0].t,beam,g.lost,ambOn,g.boats.map(o=>[o.cais,o.x])]");ok('final: tudo se move sem facho',all(abs(x-y)>1 for x,y in zip(a[0],d[0])) and d[1]>a[1] and d[2] is None and d[3]==0,d)
    await pg.screenshot(path='/tmp/final.png')
    # chuva espalhada dentro do facho
    r=await E("(()=>{start(NIGHTS.findIndex(N=>N.id=='n10'));beam=beamTo(180,150);size();const n0=rain.filter(r=>lit(g,beam,r.x,r.y)).length;for(let i=0;i<600;i++)chove(1/60,false);const D=rain.filter(r=>lit(g,beam,r.x,r.y)),v={};D.forEach(r=>v[Math.round(r.y/6)]=(v[Math.round(r.y/6)]||0)+1);beam=null;return[n0,D.length,Math.max(...Object.values(v))]})()");ok('chuva não se junta em linhas',r[1]>=r[0]-2 and r[2]<=6,r)
    r=await E("(()=>{const w=cv.width,q=waves[0];ajustaResolucao(1);const a=cv.width;ajustaResolucao(2);const b2=cv.width;size();const m=cv.width;ajustaResolucao(0);return[w,a,b2,m]})()");ok('resolução em degraus',r[0]>r[1]>r[2]==r[3],r)
    ok('sem erros no final',not pg.er,pg.er[:2])
    # sons: pico e estouro, renderizados fora do tempo real
    r=await E("""(async()=>{const out={},ambR=amb;const Real=window.AudioContext,velho=ac;for(const nome of['dock','can','wakes','wakew','sink','bolt','dry','bonus','win','mar','tudo']){let o;window.AudioContext=function(){return o=new OfflineAudioContext(1,44100*3,44100)};ac=null;ambOn=false;amb=ambR;for(const k in quando)delete quando[k];
      audio();Object.defineProperty(ac,'state',{value:'running'});if(nome=='mar'||nome=='tudo'){amb(true);for(let i=0;i<3;i++)tone(440,2,'triangle',.045,0,i*.6,tempo)}amb=()=>{};
      const f={wakes:()=>sfx.wake('s'),wakew:()=>sfx.wake('w'),mar(){},tudo(){sfx.bolt();sfx.sink();sfx.dock();sfx.wake('s');sfx.wake('w')}}[nome]||(()=>sfx[nome]());f();const d=(await o.startRendering()).getChannelData(0);let p=0,e=0;for(const v of d){p=Math.max(p,Math.abs(v));e+=v*v}out[nome]=[+p.toFixed(2),+Math.sqrt(e/d.length).toFixed(3)]}window.AudioContext=Real;ac=velho;amb=ambR;return out})()""")
    print('     pico e volume médio:',r);ok('nenhum som estoura',all(0.02<v[0]<.95 for v in r.values()))
    await b.close();print('FALHAS:',falhas or 'nenhuma');sys.exit(1 if falhas else 0)
asyncio.run(main())
