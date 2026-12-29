/* ---------- shared question engine ---------- */
const pickOne=a=>a[rnd(a.length)];
const sample=(a,n)=>shuffle([...a]).slice(0,n);
const svg=(inner,w=100,h=100,px)=>`<svg viewBox="0 0 ${w} ${h}" width="${px||w}" aria-hidden="true">${inner}</svg>`;
/* make(level,i) -> {q, stage, options:[html], answer:index, cols, show:{html,ms,q}, limit, why, tip}
   A level goes up after two right in a row. Past level 10, time limits keep shrinking, so a run always ends. */
function quiz(id,done,cfg){
  let n=0,lvl=warm(id),right=0,streak=0,R;const missed=[];
  const finish=why=>{S.levels[id]=lvl;done({g:id,score:R.score,missed:missed.slice(-3),note:`${right} right. Level ${lvl}. ${why}`})};
  function next(){
    if(R.over())return;
    const r=cfg.make(lvl,n);
    R.show(`<div class="qz${cfg.cross?' cross':''}"><p class="q" id="q"></p><p class="fb" id="fb" aria-live="polite"></p><div class="st" id="st"></div><div id="how"></div><div class="opts" id="opts"></div></div>`);
    if(r.show){$('#q').textContent=r.show.q||'Remember this';$('#st').innerHTML=r.show.html;later(ask,r.show.ms)}else ask();
    function ask(){
      $('#q').innerHTML=r.q;$('#st').innerHTML=r.stage||'';
      const o=$('#opts');o.style.gridTemplateColumns=`repeat(${r.cols||2},minmax(0,1fr))`;
      o.className='opts'+(r.cls?' '+r.cls:'');
      o.innerHTML=r.options.map((h,i)=>`<button data-o="${i}">${h}</button>`).join('');
      const limit=r.limit&&Math.max(900,r.limit*Math.pow(.97,Math.max(0,right-18)));
      if(limit)$('#q').insertAdjacentHTML('beforebegin',`<div class="clock"><i style="animation-duration:${limit}ms"></i></div>`);
      const t0=Date.now();let answered=false,timer;
      const answer=i=>{
        if(answered)return;answered=true;cancel(timer);
        const ok=i===r.answer,b=o.children,clock=$('.clock i');if(clock)clock.style.animationPlayState='paused';
        if(b[r.answer])b[r.answer].classList.add('ok');
        n++;
        if(ok){right++;streak++;R.score+=100+lvl*20+Math.max(0,Math.round(60-(Date.now()-t0)/100));R.hud();if(streak>=2){lvl=Math.min(10,lvl+1);streak=0}
          $('#fb').textContent='Right';return later(next,limit?350:600)}
        streak=0;lvl=Math.max(1,lvl-1);
        if(b[i])b[i].classList.add('no');
        const said=b[r.answer]?.textContent.trim(),asked=$('#st').textContent.replace(/\s+/g,' ').trim();
        if(!r.noRecap&&(r.recap||said))missed.push(r.recap||`${asked&&asked.length<90&&asked.length>2?asked:r.q}: <b>${said}</b>`);
        R.lose(b[i]||b[r.answer]);$('#fb').classList.add('bad');
        $('#fb').textContent=(i<0?'Out of time. ':'')+(r.why||'The right one is highlighted');
        if(r.tip){ /* wait while they read */
          $('#how').innerHTML=`<div class="how">${r.tip}<button class="cta" id="nxt">${R.lives?'Got it':'See score'}</button></div>`;
          on('#nxt',next);auto('#nxt',15);$('#nxt').scrollIntoView({block:'nearest'});return}
        later(next,1800);
      };
      on('[data-o]',e=>answer(+e.dataset.o));
      if(limit)timer=later(()=>answer(r.auto??-1),limit);
    }
  }
  intro(id,cfg.text,'',()=>{R=newRun(finish);next()});
}
const q=(id,name,skill,cfg)=>reg(id,name,skill,done=>quiz(id,done,cfg));
