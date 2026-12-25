// Liga o modo offline (sw.js). Roda no <head>, antes do jogo.
// Versão nova baixa em segundo plano e fica esperando. Ela só entra na abertura da página, com a tela "toque para
// acender" ainda de pé: aí a página recarrega uma vez, já inteira na versão nova. Depois do toque nada recarrega.
// o navegador avisa cedo que dá para instalar; o botão do menu (instala.js) usa este aviso
addEventListener('beforeinstallprompt',e=>{e.preventDefault();window.instalaEv=e;dispatchEvent(new Event('podeinstalar'))});
(()=>{
 if(!('serviceWorker' in navigator)||!/^https?:$/.test(location.protocol))return;
 const sw=navigator.serviceWorker,naAbertura=()=>!document.body||!!document.getElementById('carrega')||document.body.classList.contains('porta');
 const registra=()=>sw.register('sw.js',{updateViaCache:'none'}).catch(()=>{});
 if(!sw.controller){ // primeira visita: deixa o jogo carregar antes de guardar a cópia
  if(document.readyState=='complete')registra();else addEventListener('load',registra);return}
 let pediu=false;
 sw.addEventListener('controllerchange',()=>{if(pediu&&naAbertura()){pediu=false;location.reload()}});
 sw.getRegistration().then(r=>{if(r&&r.waiting&&naAbertura()){pediu=true;r.waiting.postMessage('assumir')}}).catch(()=>{}).then(registra);
})();
