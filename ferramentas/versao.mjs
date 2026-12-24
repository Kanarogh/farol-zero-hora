// node ferramentas/versao.mjs  -> refaz a lista de arquivos e a versão do cache dentro de sw.js
import{readFileSync,writeFileSync,readdirSync}from'fs';import{createHash}from'crypto';import{dirname,join}from'path';import{fileURLToPath}from'url';
const RAIZ=join(dirname(fileURLToPath(import.meta.url)),'..'),TIPOS=/\.(html|css|js|json|webp|mp3|woff2|png|webmanifest)$/;
const lista=['index.html','manifest.webmanifest'];
for(const p of['css','js','assets','audio','fontes','icones'])for(const f of readdirSync(join(RAIZ,p),{recursive:true}))if(TIPOS.test(f))lista.push(p+'/'+f.replaceAll('\\','/'));
const arq={};for(const n of lista.sort())arq[n]=createHash('sha256').update(readFileSync(join(RAIZ,n))).digest('base64');
const alvo=join(RAIZ,'sw.js'),sw=readFileSync(alvo,'utf8'),PARTE=/(\/\*<gerado>\*\/)[\s\S]*?(\/\*<\/gerado>\*\/)/;
const versao=createHash('sha256').update(JSON.stringify(arq)+sw.replace(PARTE,'')).digest('hex').slice(0,10);
writeFileSync(alvo,sw.replace(PARTE,(_,a,b)=>`${a}\nconst VERSAO='${versao}',ARQUIVOS=${JSON.stringify(arq,null,1)};\n${b}`));
console.log('versão',versao,'com',lista.length,'arquivos');
