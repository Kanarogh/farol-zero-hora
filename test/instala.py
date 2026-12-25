# Botão Instalar: aparelhos, pedido do navegador, já instalado. python3 test/instala.py
import asyncio,subprocess,os,sys
from playwright.async_api import async_playwright
IP='Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) '
UA={'ios':IP+'Version/18.0 Mobile/15E148 Safari/604.1','ios-outro':IP+'CriOS/140.0 Mobile/15E148 Safari/604.1','ios-dentro':IP+'Mobile/15E148 Instagram 300.0','ios-google':IP+'GSA/400.0 Mobile/15E148 Safari/604.1','android':'Mozilla/5.0 (Linux; Android 15) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Mobile Safari/537.36','android-dentro':'Mozilla/5.0 (Linux; Android 15; wv) AppleWebKit/537.36 Version/4.0 Chrome/140.0 Mobile Safari/537.36 Instagram 300','pc':'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/140.0 Safari/537.36'}
async def main():
  s=subprocess.Popen([sys.executable,'-m','http.server','8984'],cwd=os.path.dirname(os.path.abspath(__file__))+'/..',stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);await asyncio.sleep(1);mau=[];er=[]
  def ok(n,v,x=''):
    print('ok  ' if v else 'FALHA',n,'' if v else x);v or mau.append(n)
  try:
   async with async_playwright() as p:
    b=await p.chromium.launch()
    for k,ua in UA.items():
     cx=await b.new_context(viewport={'width':360 if k=='ios-dentro' else 390,'height':600 if k=='ios-dentro' else 760},has_touch=True,user_agent=ua,service_workers='block');pg=await cx.new_page();pg.on('pageerror',lambda e:er.append(str(e)))
     await pg.goto('http://127.0.0.1:8984/');await pg.wait_for_timeout(2300);await pg.tap('#porta');await pg.wait_for_timeout(500);await pg.evaluate("pedido=null")
     if k=='ios':await pg.screenshot(path='/tmp/i0.png')
     await pg.tap('#binst');await pg.wait_for_timeout(500);ok(k,await pg.evaluate("aparelho()")==k and await pg.is_visible('#ifecha') and await pg.locator('#ipassos li').count()==3);await pg.screenshot(path=f'/tmp/i-{k}.png');await pg.tap('#ifecha');ok(k+' fecha',not await pg.is_visible('#instalar'))
     if k=='android':
      await pg.evaluate("window.instalaEv={prompt(){window.pediu=1},userChoice:Promise.resolve({outcome:'accepted'})};dispatchEvent(new Event('podeinstalar'))");await pg.tap('#binst');await pg.wait_for_timeout(200);ok('usa o pedido do navegador e some',await pg.evaluate("window.pediu==1&&$('binst').hidden&&$('instalar').hidden"))
    cx=await b.new_context(service_workers='block');pg=await cx.new_page();await pg.add_init_script("Object.defineProperty(navigator,'standalone',{get:()=>true})");await pg.goto('http://127.0.0.1:8984/');await pg.wait_for_timeout(1500);ok('já instalado: sem botão',await pg.evaluate("$('binst').hidden"))
    ok('sem erros',not er,er);await b.close()
  finally:s.kill()
  print('FALHAS:',mau or 'nenhuma')
asyncio.run(main())
