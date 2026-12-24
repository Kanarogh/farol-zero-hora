# Prólogo: aparece uma vez por jogo, avança, pula e entra na conversa da noite 1. python3 test/prologo.py
import asyncio,subprocess,os,sys
from playwright.async_api import async_playwright
async def main():
  s=subprocess.Popen([sys.executable,'-m','http.server','8951'],cwd=os.path.dirname(os.path.abspath(__file__))+'/..',stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);await asyncio.sleep(1);er=[]
  try:
   async with async_playwright() as p:
    b=await p.chromium.launch()
    for w,h in((390,760),(360,600)):
     cx=await b.new_context(viewport={'width':w,'height':h},has_touch=True);pg=await cx.new_page();pg.on('pageerror',lambda e:er.append(str(e)));await pg.route('**/*google*',lambda r:r.abort())
     await pg.goto('http://127.0.0.1:8951/');await pg.wait_for_timeout(2300);await pg.tap('#porta');await pg.wait_for_timeout(200);await pg.tap('#play');await pg.tap('#ncomeca')
     if await pg.is_visible('#cvai'):await pg.tap('#cvai')
     for i in range(4):
      await pg.wait_for_timeout(1300);await pg.tap('#ptxt');await pg.wait_for_timeout(150);await pg.screenshot(path=f'/tmp/p{w}{i}.png')
      if i==1:print('faixa',await pg.evaluate("trilhaAtual"))
      await pg.tap('#ptxt')
     await pg.wait_for_timeout(300);print(w,'depois vem a conversa',await pg.evaluate("[!!falaAtual,$('prologo').hidden,falando,$('hud').hidden]"))
     await pg.evaluate("falaAtual.acaba();home();start(0)");print('não repete',await pg.evaluate("$('prologo').hidden&&!prologando"))
     await pg.evaluate("home();criaJogo(1,true);start(0)");await pg.tap('#ppula');await pg.wait_for_timeout(100);print('pular',await pg.evaluate("$('prologo').hidden&&!!falaAtual"))
     await pg.evaluate("home();criaJogo(1,true);start(0);home()");print('sair no meio',await pg.evaluate("[$('prologo').hidden,prologando,mode]"))
    print('erros',er);await b.close()
  finally:s.kill()
asyncio.run(main())
