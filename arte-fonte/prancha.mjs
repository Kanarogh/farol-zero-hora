// node prancha.mjs saida.png escala nome nome ...  (prancha de revisão)
import{createRequire}from'module';const rq=createRequire(import.meta.url);const{chromium}=rq('playwright');import{readFileSync}from'fs';
const[,,out,esc,...n]=process.argv,b=await chromium.launch(),p=await b.newPage({viewport:{width:1500,height:900}});
await p.setContent('<body style="margin:0;background:linear-gradient(#2fa79a 50%,#2fa79a);font:12px sans-serif;display:flex;flex-wrap:wrap;gap:8px;align-items:flex-end;width:1500px">'+n.map(f=>`<div style="background:${/escuro/.test(f)?'#0f323c':'#35a99c'}"><img style="zoom:${esc}" src="data:image/webp;base64,${readFileSync('../assets/'+f+'.webp').toString('base64')}"><br>${f}</div>`).join(''));
await p.screenshot({path:out,fullPage:true});await b.close();
