# Painel de volume: menu e pausa, cada controle mexe só no seu som, salva e volta. python3 test/volume.py
import asyncio,subprocess,os,sys
from playwright.async_api import async_playwright
async def main():
  s=subprocess.Popen([sys.executable,'-m','http.server','8974'],cwd=os.path.dirname(os.path.abspath(__file__))+'/..',stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);await asyncio.sleep(1);er=[];mau=[]
  def ok(n,v,x=''):
    print('ok  ' if v else 'FALHA',n,'' if v else x);v or mau.append(n)
  try:
   async with async_playwright() as p:
    b=await p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
    for w,h in((390,760),(360,600)):
     cx=await b.new_context(viewport={'width':w,'height':h},has_touch=True);pg=await cx.new_page();pg.on('pageerror',lambda e:er.append(str(e)));await pg.route('**/*google*',lambda r:r.abort());E=pg.evaluate
     await pg.goto('http://127.0.0.1:8974/');await pg.wait_for_timeout(2300);await pg.tap('#porta');await pg.wait_for_timeout(1500);await pg.tap('#bsom');await pg.wait_for_timeout(400);await pg.screenshot(path=f'/tmp/vol{w}.png')
     G="[busMus,busMar,busBar,efx].map(b=>+b.gain.value.toFixed(2))";ok('padrão',await E(G)==[1,1,1,1],await E(G))
     for i,k in enumerate(('mus','mar','bar','efe')):
      await pg.evaluate("k=>{const i=$('v'+k);i.value=0;i.dispatchEvent(new Event('input'));i.dispatchEvent(new Event('change'))}",k);await pg.wait_for_timeout(350);g=await E(G);ok(f'{k} zera só o seu',g==[0 if j<=i else 1 for j in range(4)],g)
     bx=await pg.locator('#vmus').bounding_box();await pg.touchscreen.tap(bx['x']+bx['width']*.5,bx['y']+bx['height']/2);await pg.wait_for_timeout(300);ok('toque na barra muda',40<=await E("sv.vol.mus")<=60,await E("sv.vol.mus"))
     await pg.tap('#vfecha');ok('fecha e volta ao menu',await E("$('somp').hidden&&!$('home').hidden"))
     v=await E("sv.vol.mus");await pg.reload();await pg.wait_for_timeout(2300);await pg.tap('#porta');await pg.wait_for_timeout(500);ok('volume salvo',await E("[sv.vol.mus,sv.vol.mar]")==[v,0]);ok('volume aplicado ao abrir',(await E(G))[1]==0)
     await E("jogo().visto.n1=1;start(0)");await pg.tap('#bpausa');await pg.tap('#bvol');await pg.wait_for_timeout(200);await pg.tap('#vpadrao');await pg.wait_for_timeout(300);ok('padrão volta tudo',await E(G)==[1,1,1,1],await E(G))
     await pg.tap('#bsnd');await pg.wait_for_timeout(300);ok('desligar tudo',await E("sv.mute&&mestre.gain.value<.01"));await pg.screenshot(path=f'/tmp/volm{w}.png');await pg.tap('#bsnd')
     await pg.keyboard.press('Escape');ok('volta para a pausa',await E("$('somp').hidden&&!$('pausa').hidden&&pausado"));await pg.screenshot(path=f'/tmp/volp{w}.png')
    pg=await (await b.new_context()).new_page();pg.on('pageerror',lambda e:er.append(str(e)));await pg.route('**/*google*',lambda r:r.abort());await pg.add_init_script("localStorage.farol0h='{\"vol\":{\"mus\":\"x\",\"mar\":-5,\"bar\":900}}'");await pg.goto('http://127.0.0.1:8974/');await pg.wait_for_timeout(1500);ok('valor estranho não quebra',await pg.evaluate("[sv.vol.mus,sv.vol.mar,sv.vol.bar,sv.vol.efe]")==[70,0,100,70])
    ok('sem erros',not er,er);await b.close()
  finally:s.kill()
  print('FALHAS:',mau or 'nenhuma')
asyncio.run(main())
