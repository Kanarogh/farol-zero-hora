// node arte-fonte/icones.mjs  -> ícones do aplicativo e imagem de compartilhamento, recortados do cartaz
import{createRequire}from'module';import{readFileSync}from'fs';import{dirname,join}from'path';import{fileURLToPath}from'url';
const rq=createRequire(import.meta.url),sharp=rq('sharp'),{chromium}=rq('playwright');
const AQ=dirname(fileURLToPath(import.meta.url)),OUT=join(AQ,'../icones');
const cartaz='data:image/svg+xml;base64,'+readFileSync(join(AQ,'svg/cartaz-luz.svg')).toString('base64');
const b=await chromium.launch();
// recorte do cartaz (480 x 1040 unidades; a lente fica em 352,470)
async function recorte(x,y,w,h,px){const k=px/w,p=await b.newPage({viewport:{width:px,height:Math.round(h*k)}});
 await p.setContent(`<body style="margin:0;overflow:hidden"><img src="${cartaz}" style="position:absolute;width:${480*k}px;height:${1040*k}px;left:${-x*k}px;top:${-y*k}px">`);
 await p.waitForFunction(()=>document.images[0].complete);const r=await p.screenshot();await p.close();return r}
const salva=(s,n)=>s.png({palette:true,quality:92,effort:9}).toFile(join(OUT,n));
const perto=await recorte(248,380,208,208,1024),longe=await recorte(222,358,258,258,1024);
const canto=Buffer.from('<svg width="1024" height="1024"><rect width="1024" height="1024" rx="210"/></svg>');
const arred=await sharp(perto).composite([{input:canto,blend:'dest-in'}]).png().toBuffer();
await salva(sharp(arred).resize(192),'icone-192.png');await salva(sharp(arred).resize(512),'icone-512.png');
await salva(sharp(longe).resize(512),'icone-512-maskable.png');await salva(sharp(perto).resize(180),'apple-touch-icon.png');
const logo=await sharp(join(AQ,'../assets/logo.webp')).resize({width:640}).toBuffer();
await sharp(await recorte(0,362,480,252,1200)).composite([{input:logo,left:44,top:110}]).jpeg({quality:86}).toFile(join(OUT,'compartilhar.jpg'));
await b.close();
