// Botão Instalar do menu. Só aparece onde o jogo pode ser instalado (a página tem manifesto) e some quando já está instalado.
// No Android o navegador entrega o evento beforeinstallprompt (guardado em offline.js); sem ele, o painel ensina o caminho.
let pedido=window.instalaEv||null;
const instalado=()=>matchMedia('(display-mode: standalone)').matches||matchMedia('(display-mode: fullscreen)').matches||navigator.standalone===true;
function aparelho(ua=navigator.userAgent){
 const ios=/iPhone|iPad|iPod/.test(ua)||/Macintosh/.test(ua)&&navigator.maxTouchPoints>1,dentro=/Instagram|FBAN|FBAV|FB_IAB|WhatsApp|Line\/|; wv\)|TikTok|musical_ly/i.test(ua);
 // app do Google (GSA) e páginas abertas dentro de outros apps: o Safari de verdade sempre se apresenta com Version/ e Safari/
 if(ios)return/GSA\//.test(ua)?'ios-google':dentro||!/Safari\//.test(ua)?'ios-dentro':/CriOS|FxiOS|EdgiOS|OPiOS|OPT\//.test(ua)?'ios-outro':'ios';
 return/Android/.test(ua)?dentro?'android-dentro':'android':'pc'}
const ICO={mais:'<svg viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8v8M8 12h8"/></svg>',comp:'<svg viewBox="0 0 24 24"><path d="M12 15V3M8 7l4-4 4 4M7 11H5v10h14V11h-2"/></svg>',tres:'<svg viewBox="0 0 24 24"><path d="M12 5v.01M12 12v.01M12 19v.01"/></svg>',ok:'<svg viewBox="0 0 24 24"><path d="M5 13l5 5 9-11"/></svg>',fora:'<svg viewBox="0 0 24 24"><path d="M13 4h7v7M20 4l-9 9M10 6H4v14h14v-6"/></svg>',baixa:'<svg viewBox="0 0 24 24"><path d="M12 3v12M7 10l5 5 5-5M4 20h16"/></svg>'};
const FIM=['ok','Confirme em <b>Adicionar</b>. O ícone aparece junto dos outros apps.'];
const PASSOS={
 ios:[['comp','Toque em <b>Compartilhar</b>, o quadrado com a seta para cima. Se não aparecer, procure nos três pontinhos.'],['mais','Role a lista e toque em <b>Adicionar à Tela de Início</b>.'],FIM],
 'ios-outro':[['comp','Toque em <b>Compartilhar</b>, no alto ou embaixo da tela.'],['mais','Toque em <b>Adicionar à Tela de Início</b>. Se não aparecer, copie o link abaixo e abra no <b>Safari</b>.'],FIM],
 'ios-google':[['comp','Você está no app do Google. Toque em <b>Compartilhar</b> e depois em <b>Abrir no Safari</b>.'],['comp','Já no Safari, toque em <b>Compartilhar</b> de novo.'],['mais','Role a lista, toque em <b>Adicionar à Tela de Início</b> e confirme.']],
 'ios-dentro':[['fora','Aqui dentro não dá para instalar. Copie o link abaixo e abra no <b>Safari</b>.'],['comp','No Safari, toque em <b>Compartilhar</b>.'],['mais','Toque em <b>Adicionar à Tela de Início</b> e confirme.']],
 android:[['tres','Toque nos <b>três pontinhos</b> do navegador.'],['mais','Escolha <b>Instalar app</b> ou <b>Adicionar à tela inicial</b>.'],FIM],
 'android-dentro':[['fora','Aqui dentro não dá para instalar. Copie o link abaixo e abra no <b>Chrome</b> ou no seu navegador.'],['tres','Lá, toque nos <b>três pontinhos</b>.'],['mais','Escolha <b>Instalar app</b> ou <b>Adicionar à tela inicial</b>.']],
 pc:[['baixa','No Chrome ou no Edge, clique no ícone de instalar, no fim da barra de endereço.'],['ok','Confirme em <b>Instalar</b>.'],['fora','No celular é mais gostoso de jogar: copie o link e mande para você.']]};
function painelInstalar(qual=aparelho()){$('ipassos').innerHTML=PASSOS[qual].map(([i,t])=>`<li><span>${ICO[i]}</span><p>${t}</p></li>`).join('');
 $('inota').textContent=qual.startsWith('ios')?'No iPhone, o jogo instalado tem o próprio salvamento e começa do zero.':'Depois de instalado, funciona até sem internet.';$('icopia').textContent='Copiar o link';$('icopia').hidden=qual=='ios'||qual=='android';$('instalar').hidden=false}
const temInstalar=()=>{$('binst').hidden=instalado()||!document.querySelector('link[rel=manifest]')};
$('binst').addEventListener('click',async()=>{if(!pedido)return painelInstalar();const p=pedido;pedido=window.instalaEv=null; // cada pedido só vale uma vez
 try{p.prompt();const r=await p.userChoice;if(r.outcome=='accepted')$('binst').hidden=true}catch(e){painelInstalar()}});
$('ifecha').addEventListener('click',()=>{$('instalar').hidden=true});
$('icopia').addEventListener('click',async()=>{const u=location.origin+location.pathname;try{await navigator.clipboard.writeText(u);$('icopia').textContent='Link copiado'}catch(e){$('icopia').textContent=u.replace('https://','')}});
addEventListener('podeinstalar',()=>{pedido=window.instalaEv});
addEventListener('appinstalled',()=>{pedido=null;$('binst').hidden=true;$('instalar').hidden=true});
addEventListener('keydown',e=>{if(e.key=='Escape'&&!$('instalar').hidden){e.stopImmediatePropagation();$('instalar').hidden=true}},true);
temInstalar();
