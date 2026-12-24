# Subcaminho, modo offline, fontes e troca de versão. python3 test/offline.py (rode node ferramentas/versao.mjs antes)
import asyncio,os,re,shutil,subprocess,sys,tempfile
from playwright.async_api import async_playwright
RAIZ=os.path.abspath(os.path.join(os.path.dirname(__file__),'..'));U='http://127.0.0.1:8127/farol-zero-hora/'
async def main():
  T=tempfile.mkdtemp();D=T+'/farol-zero-hora';shutil.copytree(RAIZ,D,ignore=shutil.ignore_patterns('.git','node_modules','arte-fonte'));mau=[]
  s=subprocess.Popen([sys.executable,'-m','http.server','8127','-d',T],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);await asyncio.sleep(1)
  def ok(n,v,x=''):
    print('ok   ' if v else 'FALHA',n,'' if v else x);v or mau.append(n)
  try:
   async with async_playwright() as p:
    b=await p.chromium.launch();cx=await b.new_context(viewport={'width':390,'height':760},has_touch=True);er=[];fora=[]
    def vigia(pg):
      pg.on('pageerror',lambda e:er.append(str(e)));pg.on('console',lambda m:er.append(m.text) if m.type=='error' else None);pg.on('response',lambda r:r.status>=400 and er.append(f'{r.status} {r.url}'))
      pg.on('request',lambda r:None if r.url.startswith(('http://127.0.0.1:8127/farol-zero-hora/','data:','blob:')) else fora.append(r.url));pg.nav=0
      def nav(f):pg.nav+=f==pg.main_frame
      pg.on('framenavigated',nav);return pg
    async def pronta(pg):await pg.wait_for_function("typeof last!='undefined'&&last>0&&!document.getElementById('carrega')",timeout=20000)
    async def joga(pg,q):
      await pg.tap('#porta');await pg.tap('#play')
      if await pg.locator('#ncomeca').is_visible():
       await pg.tap('#ncomeca');await pg.tap('#cvai');await pg.wait_for_timeout(200);await pg.tap('#ppula')
      await pg.wait_for_timeout(300)
      if await pg.locator('#pula').is_visible():await pg.tap('#pula')
      await pg.wait_for_timeout(300);t=await pg.evaluate('g.t');await pg.mouse.move(120,300);await pg.mouse.down();await pg.wait_for_timeout(1500);await pg.mouse.up()
      r=await pg.evaluate('[mode,g.t]');ok(q+': joga, o tempo anda na luz',r[0]=='play' and r[1]>t+.5,r)
    async def musica(pg,q):
      try:await pg.wait_for_function("ac&&ac.state=='running'&&TRILHAS.mar.buf&&TRILHAS.mar.src.length>0",timeout=10000);ok(q+': música da noite tocando',True)
      except Exception as e:ok(q+': música da noite tocando',False,e)
    VER="caches.keys().then(l=>l.filter(k=>k.startsWith('farol-zero-hora-')))"
    N="caches.keys().then(async l=>(await(await caches.open(l[0])).keys()).length)"
    pg=vigia(await cx.new_page());await pg.goto(U);await pronta(pg);await joga(pg,'online');await musica(pg,'online')
    await pg.evaluate("document.fonts.load('italic 500 16px \"Alegreya Sans\"')")
    f=await pg.evaluate("[...document.fonts].filter(f=>f.status=='loaded').map(f=>f.family.replace(/\"/g,'')+' '+f.weight+' '+f.style)");ok('fontes do projeto',{'Londrina Solid 400 normal','Londrina Solid 900 normal','Alegreya Sans 700 normal','Alegreya Sans 500 italic'}<=set(f),f)
    await pg.evaluate('navigator.serviceWorker.ready');total=len(re.findall(r'^ "',open(D+'/sw.js').read(),re.M));ok(f'{total} arquivos guardados',await pg.evaluate(N)==total,await pg.evaluate(N))
    await pg.evaluate("guardaMeio()");t0=await pg.evaluate("jogo().meio.g.t");await pg.reload();await pronta(pg);ok('recarregar mantém o save',await pg.evaluate("jogo().meio.g.t")>=t0 and 'Continuar' in await pg.text_content('#play'))
    await cx.set_offline(True);s.terminate();s.wait() # sem rede e sem servidor
    await pg.reload();await pronta(pg);ok('offline: recarrega e mantém o save','Continuar' in await pg.text_content('#play'));await joga(pg,'offline');await musica(pg,'offline')
    ok('offline: as 9 faixas',await pg.evaluate("Promise.all(Object.keys(TRILHAS).map(k=>fetch(`audio/${k}.mp3`).then(r=>r.arrayBuffer()).then(b=>ac.decodeAudioData(b)).then(a=>a.duration>TRILHAS[k].dur)))")==[True]*9)
    ok('offline: imagens',await pg.evaluate("Object.keys(AT).every(n=>AT[n][5]==2?IM[n+'-luz']&&IM[n+'-escuro']:IM[n])"))
    ok('áudio em pedaços',await pg.evaluate("fetch('audio/mar.mp3',{headers:{Range:'bytes=10-19'}}).then(async r=>[r.status,(await r.arrayBuffer()).byteLength,/^bytes 10-19\\//.test(r.headers.get('content-range'))])")==[206,10,True])
    p2=vigia(await cx.new_page());await p2.goto(U);await pronta(p2);ok('offline: abre em aba nova',True);await p2.screenshot(path=T+'/x.png')
    ok('offline: fontes',await p2.evaluate("document.fonts.load('900 20px \"Londrina Solid\"').then(l=>l.length==1&&l[0].status=='loaded')"));await p2.goto('about:blank');await p2.close()
    # versão nova no ar
    s=subprocess.Popen([sys.executable,'-m','http.server','8127','-d',T],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);await asyncio.sleep(1);await cx.set_offline(False)
    def nova(n):
      c=D+'/js/sim.js';x=open(c,encoding='utf8').read();x=re.sub(r'\n//v\d+.*','',x)+f'\n//v{n}\nglobalThis.VTESTE={n};';open(c,'w',encoding='utf8').write(x);subprocess.run(['node',D+'/ferramentas/versao.mjs'],check=True,stdout=subprocess.DEVNULL)
    nova(2);v1=(await pg.evaluate(VER))[0];nav=pg.nav
    await pg.evaluate("navigator.serviceWorker.getRegistration().then(r=>r.update())");await pg.wait_for_function("navigator.serviceWorker.getRegistration().then(r=>!!r.waiting)",timeout=15000);await pg.wait_for_timeout(1000)
    ok('versão nova não recarrega a partida',pg.nav==nav and await pg.evaluate("mode")=='play')
    ok('a partida segue com os arquivos antigos',await pg.evaluate("fetch('js/sim.js').then(r=>r.text()).then(t=>!t.includes('VTESTE'))"))
    p2=vigia(await cx.new_page());await p2.goto(U);await pronta(p2);await p2.wait_for_timeout(800)
    ok('com outra aba jogando, espera',await p2.evaluate("globalThis.VTESTE")is None and pg.nav==nav);await p2.close()
    await pg.reload();await pg.wait_for_function("globalThis.VTESTE==2",timeout=15000);await pronta(pg);l=await pg.evaluate(VER);ok('entra na abertura seguinte e apaga o cache antigo',len(l)==1 and l[0]!=v1,l)
    ok('save continua depois da troca','Continuar' in await pg.text_content('#play'));nav=pg.nav;await joga(pg,'depois da troca');ok('sem recarga repetida',pg.nav==nav)
    ok('sem erros nem 404',not er,er);ok('nenhum pedido a outro site',not fora,fora)
    await b.close()
  finally:s.kill();shutil.rmtree(T,ignore_errors=True)
  print('FALHAS:',mau) if mau else print('tudo certo');sys.exit(bool(mau))
asyncio.run(main())
