# mede draw() em 390x760 DPR 2: tempo de JS e tempo com a pintura forçada (leitura de 1 pixel)
import asyncio,os,subprocess
RAIZ=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')
from playwright.async_api import async_playwright
CENA="mode='play';over=0;dawn=0;g=mkGame({oil:60,storm:9,v:[34,26,48],b:[[[110,150],[60,300],DL],[[215,120],[270,250],DR],[[70,330],[60,420],DL]],s:[[180,200],[285,330]],w:[[80,240,250,260]],g:[[270,190,8]],r:[[150,380,20,190,360]],c:[[225,300]],l:[[120,300]]});g.lens[0].on=true;"
async def main():
  srv=subprocess.Popen(['python3','-m','http.server','8765','-d',RAIZ],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
  try:
   async with async_playwright() as p:
    b=await p.chromium.launch();pg=await b.new_page(viewport={'width':390,'height':760},device_scale_factor=2);er=[];pg.on('pageerror',lambda e:er.append(str(e)));await pg.route('**/*google*',lambda r:r.abort())
    await asyncio.sleep(.5);await pg.goto('http://localhost:8765/');await pg.wait_for_timeout(1800)
    await pg.evaluate("window.requestAnimationFrame=()=>0;show('')")
    for n,js in [('abertura',"home();beam={a:-1.6,R:235,h:.3}"),('sem luz',CENA+"beam=null"),('noite 3, facho',"mode='play';over=dawn=0;g=mkGame(NIGHTS[2]);beam={a:-1.5,R:300,h:.31}"),('noite 5, facho largo',"mode='play';over=dawn=0;g=mkGame(NIGHTS[4]);beam={a:-1.6,R:200,h:.7}"),('facho fino+lente',CENA+"beam={a:-1.7,R:320,h:.27}"),('facho largo+lente',CENA+"beam={a:-1.6,R:172,h:.95}"),('raio (tela toda)',CENA+"beam={a:-1.6,R:320,h:.27};g.flash=.8"),('amanhecer',CENA+"dawn=1")]:
      r=await pg.evaluate("(js)=>{(0,eval)(js);const med=f=>{const v=[];for(let i=0;i<150;i++){const t=performance.now();f();v.push(performance.now()-t)}v.sort((a,b)=>a-b);return[v[75],v.reduce((a,b)=>a+b)/150]};return[...med(()=>draw()),...med(()=>{draw();c.getImageData(5,5,1,1)})]}",js)
      print(n.ljust(20),'so draw(): mediana %.2f media %.2f | com pintura forçada: mediana %.2f media %.2f ms'%tuple(r))
    print(er);await b.close()
  finally: srv.terminate()
asyncio.run(main())
