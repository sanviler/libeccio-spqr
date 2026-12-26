/* ==== AVVIO: sempre ultimo, dopo i file del gioco ==== */
(document.fonts?document.fonts.ready:Promise.resolve()).catch(()=>{}).then(()=>{const b=$('#boot');b&&b.remove();STAGE.classList.add('ready');window.__ok=true;render();requestAnimationFrame(loop);});
/* versione installabile: funziona senza rete */
if('serviceWorker'in navigator&&document.querySelector('link[rel=manifest]')&&(location.protocol==='https:'||location.hostname==='localhost'))navigator.serviceWorker.register('sw.js').catch(()=>{});
