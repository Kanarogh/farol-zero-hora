# Abre, joga a primeira noite passando pelos diálogos e confere que nada quebrou. python3 test/smoke.py
import asyncio,os,sys
from playwright.async_api import async_playwright
URL='file://'+os.path.abspath(os.path.dirname(__file__)+'/../index.html')
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--allow-file-access-from-files']);pg=await b.new_page(viewport={'width':390,'height':760});er=[]
    pg.on('pageerror',lambda e:er.append(str(e)));await pg.route('**/*google*',lambda r:r.abort())
    await pg.goto(URL);await pg.wait_for_function("typeof last!='undefined'&&last>0",timeout=12000);await pg.wait_for_timeout(300);await pg.click('#porta');await pg.click('#play');await pg.click('#ncomeca');await pg.click('#cvai');await pg.wait_for_timeout(150);await pg.click('#ppula')
    n=0
    while await pg.evaluate("falando") and n<20:n+=1;await pg.mouse.click(195,600);await pg.wait_for_timeout(500)
    await pg.wait_for_timeout(200);await pg.mouse.move(200,300);await pg.mouse.down();await pg.wait_for_timeout(1500)
    r=await pg.evaluate("[mode,g.t>0.5,g.oil,falando]");await pg.screenshot(path='/tmp/smoke.png');await pg.mouse.up();print(r,'toques no diálogo:',n,'erros:',er);await b.close()
    sys.exit(0 if r[0]=='play' and r[1] and not er else 1)
asyncio.run(main())
