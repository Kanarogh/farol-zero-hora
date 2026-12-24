# Trilha, vozes e abertura, por http. python3 test/som.py
import asyncio,subprocess,os,sys
from playwright.async_api import async_playwright
async def main():
  s=subprocess.Popen([sys.executable,'-m','http.server','8124'],cwd=os.path.dirname(os.path.abspath(__file__))+'/..',stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);await asyncio.sleep(1)
  try:
   async with async_playwright() as p:
    b=await p.chromium.launch(args=['--autoplay-policy=user-gesture-required'])
    for w,h in((390,760),(360,600)):
     pg=await b.new_page(viewport={'width':w,'height':h},has_touch=True);er=[];pg.on('pageerror',lambda e:er.append(str(e)));pg.on('response',lambda r:r.status>=400 and er.append(r.url))
     await pg.route('**/*google*',lambda r:r.abort());await pg.goto('http://127.0.0.1:8124/');await pg.wait_for_timeout(2500);await pg.screenshot(path=f'/tmp/s{w}a.png')
     await pg.tap('#porta');await pg.wait_for_timeout(2500);await pg.screenshot(path=f'/tmp/s{w}b.png')
     await pg.evaluate("an=ac.createAnalyser();an.fftSize=32768;mestre.connect(an);nivel=()=>{const d=new Float32Array(an.fftSize);an.getFloatTimeDomainData(d);return [trilhaAtual,+Math.sqrt(d.reduce((s,x)=>s+x*x,0)/d.length).toFixed(3),+Math.max(...d.map(Math.abs)).toFixed(2)]};0")
     await pg.wait_for_timeout(1500);print('menu',await pg.evaluate("[ac.state,...nivel()]"))
     await pg.evaluate("vz=0;const _t=tone;tone=function(...a){vz++;return _t(...a)};0")
     await pg.tap('#play');await pg.tap('#ncomeca');await pg.tap('#cvai');await pg.wait_for_timeout(150);await pg.tap('#ppula');await pg.wait_for_timeout(1600);print('fala',await pg.evaluate("[...nivel(),'blips '+vz]"))
     await pg.tap('#pula');await pg.wait_for_timeout(2500);print('escuro',await pg.evaluate("nivel()"))
     await pg.evaluate("aim={x:180,y:200};pid=99");await pg.wait_for_timeout(1800);print('luz',await pg.evaluate("nivel()"));await pg.evaluate("apaga()")
     await pg.evaluate("home()");await pg.wait_for_timeout(300);await pg.tap('#bsom');await pg.wait_for_timeout(1500);print('mudo',await pg.evaluate("nivel()"),'erros',er)
     # emenda: adianta o relógio da faixa e confere que a volta é agendada
     await pg.evaluate("TRILHAS.tema.prox=ac.currentTime+.6");await pg.wait_for_timeout(1000);print('volta agendada',await pg.evaluate("TRILHAS.tema.prox-ac.currentTime>50"))
  finally:s.kill()
asyncio.run(main())
