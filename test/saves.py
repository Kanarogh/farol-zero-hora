# Jogos salvos: novo jogo, voltar ao antigo, meio da noite, recarregar, migração. python3 test/saves.py
import asyncio,subprocess,os,sys,json
from playwright.async_api import async_playwright
async def main():
  s=subprocess.Popen([sys.executable,'-m','http.server','8126'],cwd=os.path.dirname(os.path.abspath(__file__))+'/..',stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);await asyncio.sleep(1);mau=[]
  def ok(n,v,x=''):
    print('ok  ' if v else 'FALHA',n,'' if v else x);v or mau.append(n)
  try:
   async with async_playwright() as p:
    b=await p.chromium.launch();er=[]
    async def abre(sv,w=390,h=760,extra=''):
      cx=await b.new_context(viewport={'width':w,'height':h},has_touch=True);pg=await cx.new_page();pg.on('pageerror',lambda e:er.append(str(e)));await pg.route('**/*google*',lambda r:r.abort())
      await pg.add_init_script(extra+(f";if(!localStorage.farol0h)localStorage.farol0h={json.dumps(json.dumps(sv))}" if sv else ''));await pg.goto('http://127.0.0.1:8126/');await pg.wait_for_timeout(2200);await pg.tap('#porta');await pg.wait_for_timeout(200);return pg
    async def rec(pg):await pg.reload();await pg.wait_for_timeout(2200);await pg.tap('#porta');await pg.wait_for_timeout(200)
    velho={'est':{f'n{i}':2 for i in(1,2,3,13,4,)},'estD':{'n1':3},'estF':{},'visto':{'n1':2,'n2':2,'n3':2,'n13':2,'n4':2,'n6':2},'rec':9,'dif':1}
    pg=await abre(velho);E=pg.evaluate
    ok('migra médio e difícil',await E("sv.jogos.map(j=>[j.dif,Object.keys(j.est).length])")==[[1,5],[2,1]])
    prox=await E("nextNight()");ok('continua na mesma noite',(await pg.inner_text('#play')).split('\n')[0]==f'Continuar: noite {prox+1}',(await pg.inner_text('#play')).split('\n')[0]);await pg.screenshot(path='/tmp/w1.png')
    # meio da noite
    await pg.tap('#play');await pg.wait_for_timeout(300)
    if await pg.is_visible('#pula'):await pg.tap('#pula')
    await pg.mouse.move(60,300);await pg.mouse.down();await pg.wait_for_timeout(700);await pg.mouse.up();await pg.wait_for_timeout(100)
    est="JSON.stringify([night,+g.t.toFixed(3),+g.oil.toFixed(3),g.boats.map(o=>[o.x,o.y]),g.mons.map(m=>[m.x,m.y,m.alerta])])";a=await E(est);await rec(pg)
    ok('menu aponta a noite parada',(await pg.inner_text('#play')).split('\n')[0]==f'Continuar: noite {prox+1}')
    await pg.tap('#play');await pg.wait_for_timeout(300);d=await E(est);ok('volta ao meio da noite igual',a==d and json.loads(a)[1]>0,(a,d))
    await E("aim={x:180,y:300};pid=99");await pg.wait_for_timeout(400);ok('noite retomada anda',await E("g.t")>json.loads(a)[1]);await E("apaga();home()")
    # novo jogo na mesma dificuldade
    await pg.tap('#bnovo');await pg.wait_for_timeout(300);await pg.screenshot(path='/tmp/w2.png');await pg.tap('#ncomeca');await pg.tap('#cvai');await pg.wait_for_timeout(150);await pg.tap('#ppula');await pg.wait_for_timeout(300)
    ok('novo jogo começa na 1 com a fala',await E("[night,!!falaAtual,jogo().novo,Object.keys(jogo().est).length]")==[0,True,True,0])
    ok('no novo só a noite 1 está aberta',await E("[liberada(0),liberada(1)]")==[True,False])
    await pg.tap('#pula');await E("aim={x:180,y:200};pid=99");await pg.wait_for_timeout(500);await E("apaga();g.boats.forEach(o=>o.done=true);g.saved=g.need;finish(true)");await pg.wait_for_timeout(300);await E("home()")
    ok('novo jogo avança sozinho',(await pg.inner_text('#play')).split('\n')[0]=='Continuar: noite 2',(await pg.inner_text('#play')).split('\n')[0])
    await rec(pg);await pg.tap('#bsalvos');await pg.wait_for_timeout(300);await pg.screenshot(path='/tmp/w3.png');ok('três jogos na lista',await pg.locator('.jogo').count()==3)
    await pg.locator('.abre',has_text='parado').tap();await pg.wait_for_timeout(300);ok('volta ao jogo antigo onde parou',await E("[night,Object.keys(jogo().est).length,g.t>0]")==[prox,5,True],await E("[night,Object.keys(jogo().est).length,g.t]"))
    await E("home()");ok('jogo novo intacto',await E("sv.jogos.filter(j=>j.novo).map(j=>Object.keys(j.est).length)")==[1])
    # derrota apaga só o meio; recomeçar zera a noite
    await E("start(prox=nextNight(),true);finish(false,'x','s')".replace('prox=',''));ok('derrota limpa o meio',await E("!jogo().meio&&Object.keys(jogo().est).length==5"));await E("home()")
    # apagar
    await pg.tap('#bsalvos');await pg.locator('.lixo').first.tap();await pg.wait_for_timeout(150);await pg.screenshot(path='/tmp/w4.png');await pg.tap('[data-nao]');ok('manter não apaga',await pg.locator('.jogo').count()==3)
    await pg.locator('.lixo').first.tap();await pg.tap('[data-sim]');ok('apagar tira um',await pg.locator('.jogo').count()==2)
    ok('recorde do sem fim preservado',await E("sv.rec")==9)
    pg=await abre(None);ok('primeira vez sem Novo jogo',not await pg.is_visible('#bnovo') and (await pg.inner_text('#play')).split('\n')[0]=='Jogar')
    await pg.tap('#play');await pg.wait_for_timeout(350);await pg.screenshot(path='/tmp/w4.png');await pg.locator('#ndif button').nth(2).tap();await pg.tap('#ncomeca');await pg.tap('#cvai');await pg.wait_for_timeout(150);await pg.tap('#ppula');await pg.wait_for_timeout(200);ok('primeira vez escolhe o nível',await pg.evaluate("[night,sv.dif,g.al,jogo().dif]")==[0,2,.2,2])
    await pg.evaluate("home()");ok('nível aparece no menu','difícil' in await pg.inner_text('#play'));ok('nível só no Novo jogo',await pg.locator('.dif').count()==1)
    pg=await abre({**velho,'dif':0});ok('nível sem partida cai na última jogada','Continuar' in await pg.inner_text('#play'));await pg.tap('#tonights');await pg.wait_for_timeout(300);await pg.screenshot(path='/tmp/w3.png')
    pg=await abre(velho,360,600);await pg.screenshot(path='/tmp/w5.png')
    pg=await abre(None,390,760,"Object.defineProperty(window,'localStorage',{get(){throw new Error('x')}})");ok('sem localStorage ainda joga',await pg.evaluate("(start(0),mode)")=='play');await pg.evaluate("home();salvos()");ok('avisa que não salva','bloqueando' in await pg.inner_text('#lista'))
    ok('sem erros de página',not er,er);await b.close()
  finally:s.kill()
  print('FALHAS:',mau or 'nenhuma')
asyncio.run(main())
