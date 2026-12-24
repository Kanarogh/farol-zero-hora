# Personagem e nome: escolha, falas, nome vazio, nome malicioso, jogos antigos. python3 test/heroi.py
import asyncio,subprocess,os,sys,json
from playwright.async_api import async_playwright
async def main():
  s=subprocess.Popen([sys.executable,'-m','http.server','8952'],cwd=os.path.dirname(os.path.abspath(__file__))+'/..',stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);await asyncio.sleep(1);er=[];mau=[]
  def ok(n,v,x=''):
    print('ok  ' if v else 'FALHA',n,'' if v else x);v or mau.append(n)
  try:
   async with async_playwright() as p:
    b=await p.chromium.launch()
    async def abre(sv=None,w=390,h=760):
     cx=await b.new_context(viewport={'width':w,'height':h},has_touch=True);pg=await cx.new_page();pg.on('pageerror',lambda e:er.append(str(e)));pg.on('response',lambda r:r.status>=400 and er.append(r.url));await pg.route('**/*google*',lambda r:r.abort())
     if sv:await pg.add_init_script(f"if(!localStorage.farol0h)localStorage.farol0h={json.dumps(json.dumps(sv))}")
     await pg.goto('http://127.0.0.1:8952/');await pg.wait_for_timeout(2300);await pg.tap('#porta');await pg.wait_for_timeout(200);return pg
    pg=await abre();E=pg.evaluate
    for k,(h,nome,esp) in enumerate((('caio','Jhonatas','Jhonatas'),('lia','','Lia'),('tito','<b>Zé</b> {nome}','bZé/b nom'))):
     await E("home()")
     if k==0:await pg.tap('#play')
     else:await E("novoJogo()")
     await pg.tap('#ncomeca');await pg.wait_for_timeout(350);await pg.tap(f'[data-h={h}]');await pg.fill('#pnome',nome);await pg.wait_for_timeout(300)
     if k==0:await pg.screenshot(path='/tmp/h0.png')
     await pg.tap('#cvai');await pg.wait_for_timeout(700);
     if k==0:await pg.tap('#ptxt');await pg.wait_for_timeout(400);await pg.screenshot(path='/tmp/h1.png');await pg.tap('#ptxt');await pg.wait_for_timeout(100);await pg.tap('#ptxt');await pg.tap('#ptxt');await pg.tap('#ptxt');await pg.wait_for_timeout(900);await pg.screenshot(path='/tmp/h2.png')
     await pg.tap('#ppula');await pg.wait_for_timeout(300);await pg.tap('#balao');t=await pg.inner_text('#ftxt');ok(h+' na 1ª fala',('o neto' in t and 'Bem-vindo!' in t) if h!='lia' else 'a neta' in t,t)
     await pg.tap('#balao');await pg.wait_for_timeout(250);ok('nome de '+h,await pg.inner_text('#fnome')==esp,await pg.inner_text('#fnome'));ok('retrato de '+h,f'ret-{h}' in await pg.get_attribute('#fret','src'))
     if k==0:
      await pg.tap('#balao');await pg.screenshot(path='/tmp/h3.png')
      await E("falaAtual.acaba();aim={x:180,y:300};pid=9");await pg.wait_for_timeout(600);await pg.screenshot(path='/tmp/h4.png');await E("apaga()")
      ok('página do diário',await E("ajustaFala(NIGHTS.find(n=>n.id=='n18').depois[1].t)")=='0h00. A onda está em cima da balsa. O Jhonatas está a bordo. Apaguei o farol.')
      await E("jogo().est.n1=2;home()");await pg.wait_for_timeout(400);await pg.screenshot(path='/tmp/h5.png')
     await E("falaAtual&&falaAtual.acaba();jogo().est.n1=2;save()")
    sobra=await E("(()=>{const r=[];for(const h of HEROIS){jogo().h=h.id;for(const n of NIGHTS)for(const f of[...(n.antes||[]),...(n.depois||[])]){const t=ajustaFala(f.t);if(/[{}|]/.test(t)||t.length>110)r.push(t)}}return r})()");ok('nenhuma marca sobrando nas falas',not sobra,sobra)
    await E("home();salvos()");await pg.wait_for_timeout(300);await pg.screenshot(path='/tmp/h6.png');ok('sem html injetado',await pg.locator('#lista b b').count()==0)
    pg=await abre({'est':{'n1':3},'visto':{'n1':2},'rec':0,'dif':1});ok('jogo antigo segue com a Nina',await pg.evaluate("[heroi(),nomeDoJogo()]")==['nina','Nina'])
    pg=await abre(None,360,600);await pg.tap('#play');await pg.tap('#ncomeca');await pg.wait_for_timeout(500);await pg.screenshot(path='/tmp/h7.png')
    ok('sem erros',not er,er);await b.close()
  finally:s.kill()
  print('FALHAS:',mau or 'nenhuma')
asyncio.run(main())
