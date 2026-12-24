# telas de conferência: python3 fotos.py largura altura pasta
import asyncio,os,sys,json
from playwright.async_api import async_playwright
W,H,D=int(sys.argv[1]),int(sys.argv[2]),sys.argv[3]
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--allow-file-access-from-files']);pg=await b.new_page(viewport={'width':W,'height':H},device_scale_factor=2)
    er=[];pg.on('pageerror',lambda e:er.append(str(e)));pg.on('console',lambda m:er.append(m.text) if m.type=='error' and 'ERR_FAILED' not in m.text else None);await pg.route('**/*google*',lambda r:r.abort())
    await pg.add_init_script("if(!localStorage.farol0h)localStorage.farol0h=JSON.stringify({st:[],est:{n1:3,n2:2,n3:1,n13:3,n7:2,n4:3},visto:{},rec:7,mute:true})")
    await pg.goto('file://'+os.path.abspath(os.path.join(os.path.dirname(__file__),'..','index.html')));await pg.wait_for_timeout(1800);s=lambda n:pg.screenshot(path=f'{D}/{n}.png')
    await s('home');await pg.click('#tonights');await pg.wait_for_timeout(300);await s('mapa');await pg.evaluate("$('rolo').scrollTop=0");await s('mapa0')
    ev=pg.evaluate
    async def cena(js,n,x,y,ms=900):
      await ev(js);await pg.wait_for_timeout(100);r=await ev('({S,OX,OY})');await pg.mouse.move(x*r['S']+r['OX'],y*r['S']+r['OY']);await pg.mouse.down();await pg.wait_for_timeout(ms);await s(n);await pg.mouse.up()
    await ev("start(0)");await pg.wait_for_timeout(1900);await s('fala')
    await ev("$('pula').click();NIGHTS.forEach((n,i)=>sv.visto[n.id]=2);start(0)");await pg.wait_for_timeout(200);await s('n1')
    await cena("start(-1);g=mkGame({oil:60,storm:9,v:[34,26,48],b:[[[110,150],[60,300],DL],[[215,120],[270,250],DR],[[70,330],[60,420],DL]],s:[[180,200],[285,330]],w:[[80,240,250,260]],g:[[270,190,8]],r:[[150,380,20,190,360]],c:[[225,300]],l:[[120,300]]});night=4;g.need=3;hud()",'facho',160,190,700)
    await cena("0",'perto',215,410,600)
    await cena("0",'lente',118,290,600)
    await ev("g.flash=.8;beam={a:-1.5,R:300,h:.2};over=0;draw()");await s('raio')
    await ev("start(4);pausa()");await pg.wait_for_timeout(400);await s('pausa')
    await ev("continua();dawn=1;g.oil=g.max*.6;over=1;telaFim({win:1,s:3})");await pg.wait_for_timeout(2200);await s('vitoria')
    await ev("dawn=0;over=2;telaFim({win:0,why:'A serpente alcançou um barco.',k:'s'})");await pg.wait_for_timeout(500);await s('derrota')
    await ev("night=NIGHTS.length-1;dawn=1;over=1;telaFim({win:1,s:3})");await pg.wait_for_timeout(500);await s('fim')
    print(er);await b.close()
asyncio.run(main())
