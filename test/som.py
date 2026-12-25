# Trilha, barcos andando, vozes e abertura, medidos de verdade por http. python3 test/som.py  (precisa de numpy, scipy e ffmpeg)
import asyncio,subprocess,os,sys,json,re
import numpy as np
from playwright.async_api import async_playwright
RAIZ=os.path.abspath(os.path.dirname(os.path.abspath(__file__))+'/..');PORTA='8940';falhas=[]
def ok(nome,v,extra=''):
  print(('ok   ' if v else 'ERRO ')+nome,extra)
  if not v:falhas.append(nome)
db=lambda x:round(float(20*np.log10(max(x,1e-6))),1)
def banda(x,a,b,sr):
  X=np.abs(np.fft.rfft(x,2**int(np.ceil(np.log2(len(x))))))**2;f=np.fft.rfftfreq((len(X)-1)*2,1/sr);return float(np.sqrt(2*X[(f>=a)&(f<b)].sum()/((len(X)-1)*2)/len(x)))
# grava o que passa por vários nós ao mesmo tempo
GRAVA="""window.grava=(nos,seg)=>new Promise(fim=>{const R=nos.map(n=>{const p=ac.createScriptProcessor(4096,1,1),L=[];n.connect(p);p.connect(ac.destination);p.onaudioprocess=e=>L.push(e.inputBuffer.getChannelData(0).slice());return[n,p,L]});
 setTimeout(()=>{fim(R.map(([n,p,L])=>{n.disconnect(p);p.disconnect();const o=[];for(const b of L)for(const v of b)o.push(Math.round(v*1e5)/1e5);return o}))},seg*1000)});0"""
def arquivos():
  r=subprocess.run([sys.executable,'-B',RAIZ+'/arte-fonte/trilhas_noites.py','--confere'],capture_output=True,text=True);ok('melodia dentro dos acordes',r.returncode==0,r.stderr.strip())
  js=open(RAIZ+'/js/trilha.js').read();dur=dict(re.findall(r"(\w+):\{dur:([\d.]+)",js))
  for k,d in dur.items():
    a=f'{RAIZ}/audio/{k}.mp3';x=np.frombuffer(subprocess.run(['ffmpeg','-loglevel','error','-i',a,'-ac','1','-ar','44100','-f','f32le','-'],capture_output=True).stdout,'<f4');n=round(float(d)*44100)
    v=x[:n].copy();c=x[n:2*n];v[:len(c)]+=c;D=np.abs(np.diff(np.r_[v[-441:],v[:441]]));r=lambda s:db(np.sqrt((s**2).mean()))
    ok(f'arquivo {k}',len(x)>n+44100 and D[430:452].max()<=np.abs(np.diff(v)).max() and abs(x).max()<.9 and os.path.getsize(a)<1050000,
      f"{os.path.getsize(a)//1000} KB, pico {abs(x).max():.2f}, 300 a 4000 Hz: {100*(banda(v,300,4000,44100)/banda(v,0,22050,44100))**2:.0f}%, salto na emenda {D[430:452].max():.3f} (maior normal {np.abs(np.diff(v)).max():.3f}), fim {r(v[-22050:])} dB, começo {r(v[:22050])} dB")
async def main():
  arquivos()
  s=subprocess.Popen([sys.executable,'-m','http.server',PORTA],cwd=RAIZ,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);await asyncio.sleep(1)
  try:
   async with async_playwright() as p:
    b=await p.chromium.launch(args=['--autoplay-policy=user-gesture-required'])
    pg=await b.new_page(viewport={'width':390,'height':760},has_touch=True);E=pg.evaluate;er=[];pg.on('pageerror',lambda e:er.append(str(e)));pg.on('response',lambda r:r.status>=400 and er.append(r.url))
    await pg.route('**/*google*',lambda r:r.abort());await pg.goto(f'http://127.0.0.1:{PORTA}/');await pg.wait_for_function("typeof last!='undefined'&&last>0");await pg.wait_for_timeout(500)
    await pg.tap('#porta');await pg.wait_for_function("ac.state=='running'&&trilhaAtual=='tema'&&TRILHAS.tema.src.length",timeout=9000);await E(GRAVA);sr=await E("ac.sampleRate")
    x=np.array((await E("grava([mestre],2)"))[0]);ok('menu toca',db(x.std())>-40,f'{db(x.std())} dB')
    await E("vz=0;const _t=amostra;amostra=function(...a){vz++;return _t(...a)};0")
    await pg.tap('#play');await pg.tap('#ncomeca');await pg.tap('#cvai');await pg.wait_for_timeout(150);await pg.tap('#ppula');await pg.wait_for_timeout(1600);r=await E("[trilhaAtual,vz]");ok('conversa com vozes',r[0]=='conversa' and r[1]>5,r)
    await pg.tap('#pula');await pg.wait_for_function("trilhaAtual=='mar'&&TRILHAS.mar.src.length",timeout=9000)
    # o mesmo trecho da música, com a luz apagada e depois com a luz piscando, sem barco no mar
    trecho="(async luz=>{g.boats=[];g.oil=99;const m=TRILHAS.mar;for(const s of m.src)s.stop();m.src=[];m.prox=ac.currentTime+.05;await new Promise(r=>setTimeout(r,600));let k=0;const i=luz?setInterval(()=>{if(k++%2)apaga();else{aim={x:180,y:200};pid=99}},700):0;const r=await grava([mestre,TRILHAS.mar.vol],11.1);clearInterval(i);apaga();return[...r,m.vol.gain.value]})"
    await pg.wait_for_timeout(2500);A=await E(trecho+"(false)");B=await E(trecho+"(true)")
    B_=[(100,300),(300,1000),(1000,4000)]
    for i,n in enumerate(['saída completa','só a música']):
      a,c=np.array(A[i]),np.array(B[i]);d=[round(db(banda(c,l,h,sr))-db(banda(a,l,h,sr)),1) for l,h in B_];t=round(db(c.std())-db(a.std()),2);ok(f'luz não mexe no som ({n})',abs(t)<.5 and max(map(abs,d))<1,f'diferença total {t} dB, por faixa {d}')
    ok('volume da trilha igual',abs(A[2]-B[2])<.005,[A[2],B[2]])
    # um barco de cada tipo andando, comparado com a música no mesmo momento
    await E("""anda=(tipo,v)=>{start(-1);over=0;g=mkGame({oil:99,b:[[[60,200],[300,210],[60,220],[300,230]]],v:[v],tb:[tipo]});segue=setInterval(()=>{const o=g.boats[0];if(mode=='play'&&!pausado&&luzAcesa){aim={x:o.x,y:o.y};pid=99}},16)};luzAcesa=true;0""")
    for nome,tipo,v in(('barco',None,34),('cargueiro',None,26),('lancha',None,48),('bote','bote',30),('balsa','balsa',26)):
      await E(f"anda({json.dumps(tipo)},{v})");await pg.wait_for_timeout(1600)
      r=await E("(async()=>{const z=VOZES.get(g.boats[0]);if(!z)return null;const f=TRILHAS[trilhaAtual];const r=await grava([z.v,f.vol],5);return[tipoBarco(g.boats[0]),trilhaAtual,...r]})()")
      z,m=np.array(r[2]),np.array(r[3]);bz,bm=banda(z,300,4000,sr),banda(m,300,4000,sr);dif=round(db(bz)-db(bm),1)
      f=np.fft.rfftfreq(len(z),1/sr);Z=np.abs(np.fft.rfft(z))**2;ok(f'som do {nome}',r[0]==nome and -13<dif<-5,f'{dif} dB em relação à música ({r[1]}), pico {abs(z).max():.2f}, centro {int((f*Z).sum()/Z.sum())} Hz')
      if nome=='barco':
        g=await E("(async()=>{const z=[...VOZES.values()][0],o=[];const t=[];luzAcesa=false;apaga();const t0=ac.currentTime;for(let i=0;i<20;i++){await new Promise(r=>setTimeout(r,20));t.push([+(ac.currentTime-t0).toFixed(2),+z.v.gain.value.toFixed(3)])}return t})()");q=[v for t,v in g if t>.2];ok('some em ~0,15 s ao apagar',q and q[0]<.05,g[::4])
        await pg.wait_for_timeout(1700);ok('parado no escuro, silêncio',await E("VOZES.size==0"));await E("luzAcesa=true");await pg.wait_for_timeout(400);ok('volta ao acender',await E("[...VOZES.values()].some(z=>z.alvo>0)"))
        await E("pausa()");await pg.wait_for_timeout(150);ok('calado na pausa',await E("[...VOZES.values()].every(z=>z.alvo==0)"));await E("continua()");await pg.wait_for_timeout(150)
        await E("sv.mute=true");await pg.wait_for_timeout(250);r=await E("[[...VOZES.values()].every(z=>z.alvo==0),mestre.gain.value]");ok('calado no mudo',r[0] and r[1]<.01,r);await E("sv.mute=false")
      await E("clearInterval(segue);apaga()")
    r=await E("(async()=>{start(-1);over=0;g=mkGame({oil:99,b:[0,1,2,3].map(i=>[[150+i*16,300],[150+i*16,120]])});const i=setInterval(()=>{aim={x:175,y:280};pid=99},16);await new Promise(r=>setTimeout(r,500));const n=g.boats.filter(o=>o.lit).length,z=[...VOZES.values()].map(z=>+z.alvo.toFixed(2)).filter(Boolean);clearInterval(i);home();await new Promise(r=>setTimeout(r,200));return[n,z,[...VOZES.values()].every(z=>z.alvo==0)]})()");ok('no máximo 3 vozes, volume dividido',r[0]==4 and len(r[1])==3 and r[2],r)
    r=await E("Object.keys(FORCA).map(k=>{const b=cascoDe(k),d=b.getChannelData(0),R=b.sampleRate,a=.5*R|0,z=8.5*R|0;let m=0;for(let i=1;i<d.length;i++)m=Math.max(m,Math.abs(d[i]-d[i-1]));return[k,+Math.abs(d[a]-d[z]).toFixed(3),+m.toFixed(3)]})");ok('laço dos barcos sem estalo',all(x[1]<=x[2] for x in r),r);ok('todas as amostras chegaram',await E("CURTAS.every(k=>AMOSTRAS[k])"))
    r=await E('''(async()=>{const e=ms=>new Promise(r=>setTimeout(r,ms)),o={};jogo().visto.n1=jogo().visto[NIGHTS[5].id]=2;home();await e(200);o.menu=!!somDoMar;start(0);await e(300);o.noite1=somDoMar&&somDoMar.k;const v=somDoMar.g;await e(2500);const a=v.gain.value;aim={x:180,y:120};pid=9;await e(400);o.luz=Math.abs(v.gain.value-a)<.02;apaga();pausa();await e(100);o.pausa=!!somDoMar;continua();await e(100);o.volta=!!somDoMar;start(5);await e(200);o.noite6=somDoMar&&somDoMar.k;delete jogo().visto.n3;start(2);await e(200);o.conversa=[!!falaAtual,!!somDoMar];falaAtual.acaba();await e(150);o.depois=!!somDoMar;finish(false,'x','s');await e(100);o.fim=!!somDoMar;home();return o})()''')
    ok('mar só na fase',r=={'menu':False,'noite1':'onda-calma','luz':True,'pausa':False,'volta':True,'noite6':'onda-praia','conversa':[True,False],'depois':True,'fim':False},r)
    await pg.tap('#bsom');await pg.tap('#bsnd');await pg.wait_for_timeout(500);x=np.array((await E("grava([mestre],1)"))[0]);ok('botão de som cala tudo',abs(x).max()<.002);await pg.tap('#bsnd');await pg.tap('#vfecha')
    await pg.wait_for_timeout(500);await E("TRILHAS.tema.prox=ac.currentTime+.6");await pg.wait_for_timeout(1000);ok('volta agendada',await E("TRILHAS.tema.prox-ac.currentTime>50"));ok('sem erros',not er,er)
  finally:s.terminate()
  print('FALHAS:',falhas or 'nenhuma');sys.exit(1 if falhas else 0)
asyncio.run(main())
