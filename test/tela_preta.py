# O Android apaga a memória de vídeo em segundo plano: o cenário tem de voltar sozinho. python3 test/tela_preta.py
import asyncio,subprocess,os,sys,io
from PIL import Image
from playwright.async_api import async_playwright
async def main():
  s=subprocess.Popen([sys.executable,'-m','http.server','8983'],cwd=os.path.dirname(os.path.abspath(__file__))+'/..',stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);await asyncio.sleep(1);mau=[];er=[]
  def ok(n,v,x=''):
    print('ok  ' if v else 'FALHA',n,'' if v else x);v or mau.append(n)
  try:
   async with async_playwright() as p:
    b=await p.chromium.launch();pg=await b.new_page(viewport={'width':390,'height':760},device_scale_factor=2);pg.on('pageerror',lambda e:er.append(str(e)));await pg.route('**/*google*',lambda r:r.abort());E=pg.evaluate
    await pg.goto('http://127.0.0.1:8983/');await pg.wait_for_timeout(2500);await pg.click('#porta');await pg.wait_for_timeout(400)
    async def preto():
      im=Image.open(io.BytesIO(await pg.screenshot())).convert('RGB').resize((39,76));d=list(im.getdata());return sum(1 for x in d if sum(x)<8)/len(d)
    apaga="for(const o of [cE,cZ,camE,camL,camT,camTL,...PR.values()])if(o)o.width=o.width"
    ok('menu normal',await preto()<.02,await preto());await E(apaga);await pg.wait_for_timeout(60);print('     logo depois de apagar:',round(await preto(),2));await pg.wait_for_timeout(1700);ok('menu volta sozinho',await preto()<.02,await preto())
    await E("jogo().visto.n1=1;start(0)");await pg.wait_for_timeout(2800);ok('fase normal',await preto()<.02,await preto());await E(apaga);await pg.wait_for_timeout(1700);ok('fase volta sozinha',await preto()<.02,await preto())
    await E("aim={x:180,y:250};pid=9");await pg.wait_for_timeout(400);await E(apaga);await pg.wait_for_timeout(1700);ok('com a luz acesa também',await preto()<.02);await E("apaga()")
    ok('memória: só a cena em uso',await E("!cE&&!cZ&&!!camE"));await E("home()");await pg.wait_for_timeout(300);ok('e no menu, o contrário',await E("!!cE&&!camE"))
    await E(apaga);await E("dispatchEvent(new Event('pageshow'))");await pg.wait_for_timeout(120);ok('volta na hora ao reabrir',await preto()<.02,await preto())
    # vídeo que some toda vez: cai para a memória comum
    await E("window.__v=vazia;let n=0;vazia=o=>n++<4||__v(o);0");await pg.wait_for_timeout(2500);ok('último recurso',await E("naCPU")and await preto()<.02)
    r=await E("new Promise(f=>{let n=0,s=0;const d=draw;draw=()=>{const a=performance.now();d();s+=performance.now()-a;if(++n==90){draw=d;f(+(s/n).toFixed(1))}}})");print('     draw médio:',r,'ms');ok('sem erros',not er,er);await b.close()
  finally:s.kill()
  print('FALHAS:',mau or 'nenhuma')
asyncio.run(main())
