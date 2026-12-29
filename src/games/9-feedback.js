/* ---------- feel: every tap is acknowledged, mistakes are unmistakable ---------- */
const buzz=p=>{try{navigator.vibrate&&navigator.vibrate(p)}catch(e){}};
function oops(){
  buzz([70,50,70]);
  app.classList.remove('shake');void app.offsetWidth;app.classList.add('shake');
  setTimeout(()=>app.classList.remove('shake'),450);
  const f=document.createElement('div');f.className='redflash';f.innerHTML='<b>✕</b>';document.body.append(f);setTimeout(()=>f.remove(),550);
}
function ripple(e){
  const b=e.target.closest&&e.target.closest('button');if(!b||b.disabled||!e.isTrusted)return;
  buzz(15);
  const r=b.getBoundingClientRect(),d=document.createElement('i');d.className='ripple';
  d.style.left=(e.clientX||r.left+r.width/2)+'px';d.style.top=(e.clientY||r.top+r.height/2)+'px';
  document.body.append(d);setTimeout(()=>d.remove(),400);
}
/* in a game react the instant a finger lands; in menus wait for a real tap, so scrolling stays quiet */
addEventListener('pointerdown',e=>{if(inGame)ripple(e)},true);
addEventListener('click',e=>{if(!inGame)ripple(e)},true);
/* press a button by itself after a few seconds; tapping it sooner still works */
function auto(sel,secs){
  const b=$(sel);if(!b)return;const label=b.textContent;
  const tick=()=>{if(!b.isConnected)return;if(secs<=0)return b.click();b.textContent=`${label} · ${secs}`;if(!document.hidden)secs--;later(tick,1000)};
  tick();
}
