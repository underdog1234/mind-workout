/* ---------- shared question engine ---------- */
const pickOne=a=>a[rnd(a.length)];
const sample=(a,n)=>shuffle([...a]).slice(0,n);
const svg=(inner,w=100,h=100,px)=>`<svg viewBox="0 0 ${w} ${h}" width="${px||w}" aria-hidden="true">${inner}</svg>`;
/* make(level,i) -> {q, stage, options:[html], answer:index, cols, show:{html,ms,q}, limit} */
function quiz(id,done,cfg){
  const N=cfg.rounds||10;let n=0,lvl=S.levels[id]||1,score=0,right=0,streak=0,clock=cfg.seconds||0,over=false;
  /* the clock has its own timer so a new question does not cancel it */
  let ct=0,paused=false;
  const tick=()=>{if(over||!$('.qz[data-id="'+id+'"]'))return;if(!document.hidden&&!paused)clock--;if(clock<=0)return finish();hud();ct=setTimeout(tick,1000)};
  const start=()=>{if(clock)ct=setTimeout(tick,1000);next()};
  const hud=()=>{const h=$('#hud');if(h)h.textContent=cfg.seconds?`${clock}s  ·  ${score}`:`${n+1} of ${N}`};
  function finish(){if(over)return;over=true;clearTimeout(ct);S.levels[id]=lvl;done({g:id,score,note:`${right} of ${n} right. Level ${lvl}.`})}
  function next(){
    if(over)return;if(!cfg.seconds&&n===N)return finish();
    const r=cfg.make(lvl,n);
    screen(`<div class="qz" data-id="${id}">${bar('Quit')}<p class="q" id="q"></p><p class="fb" id="fb" aria-live="polite"></p><div class="st" id="st"></div><div class="opts" id="opts"></div></div>`);
    on('[data-leave]',()=>{over=true;clearTimeout(ct);leave()});hud();
    if(r.show){$('#q').textContent=r.show.q||'Remember this';$('#st').innerHTML=r.show.html;later(ask,r.show.ms)}else ask();
    function ask(){
      $('#q').innerHTML=r.q;$('#st').innerHTML=r.stage||'';
      const o=$('#opts');o.style.gridTemplateColumns=`repeat(${r.cols||2},minmax(0,1fr))`;
      o.innerHTML=r.options.map((h,i)=>`<button data-o="${i}">${h}</button>`).join('');
      const t0=Date.now();let answered=false;
      const answer=i=>{
        if(answered)return;answered=true;
        const ok=i===r.answer;
        const b=o.children;if(b[r.answer])b[r.answer].classList.add('ok');if(!ok&&b[i])b[i].classList.add('no');
        if(ok){right++;streak++;score+=100+lvl*20+Math.max(0,Math.round(60-(Date.now()-t0)/100));if(streak>=2){lvl=Math.min(10,lvl+1);streak=0}}
        else{oops();streak=0;lvl=Math.max(1,lvl-1)}
        $('#fb').textContent=ok?'Right':r.why||'Not this time';n++;
        if(!ok&&r.tip){ /* wait while they read; the clock stops too */
          paused=true;o.insertAdjacentHTML('afterend',`<div class="how">${r.tip}<button class="cta" id="nxt">Got it</button></div>`);
          on('#nxt',()=>{paused=false;next()});auto('#nxt',12);$('#nxt').scrollIntoView({block:'nearest'});return}
        later(next,ok?(cfg.seconds?300:700):(cfg.seconds?900:1500));
      };
      on('[data-o]',e=>answer(+e.dataset.o));
      if(r.limit)later(()=>answer(r.auto??-1),r.limit);
    }
  }
  intro(id,cfg.text,'',start);
}
const q=(id,name,skill,cfg)=>reg(id,name,skill,done=>quiz(id,done,cfg));
