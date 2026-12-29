/* ---------- weekly twist ---------- */
const TWISTS=[
  ['grid','Every round of Grid Echo is backwards.'],
  ['opp','Colours swap: pink goes with the arrow, blue goes opposite.'],
  ['lane','The two doors have swapped sides.'],
  ['ink','Boxed words turn up from the very start.'],
  ['odd','The fish are swimming upside down.'],
  ['hold','Hold back on the circle this time, not the square.'],
  ['sound','Play each tune backwards.']];
const thisTwist=()=>TWISTS[Math.floor((dayNum(today())+3)/7)%TWISTS.length];
const twist=id=>thisTwist()[0]===id;
/* ---------- a new backdrop each month ---------- */
(()=>{const t=new Date(),k=(t.getFullYear()*12+t.getMonth()+2)%5;/* Dec 2026 is the original navy */
  const[n,panel,hue]=[['#0c0d1f','#17163a',0],['#061a1f','#0f2f36',25],['#1a0b1f','#2e1738',-20],['#0b1a12','#152e22',45],['#14141a','#24242e',-40]][k];
  const r=document.documentElement.style;r.setProperty('--n',n);r.setProperty('--panel',panel);r.setProperty('--hue',hue+'deg');
  const m=document.querySelector('meta[name=theme-color]');if(m)m.content=n})();
/* ---------- monthly check-up ---------- */
const month=()=>today().slice(0,7);
const CHECKS=[['rt','Reaction time','ms',-1],['span','Digits backwards','digits',1],['match','Symbol match','right',1]];
function checkup(){
  enter();from=progress;
  const res={m:month(),d:today()};
  const onward=(label,f)=>{app.querySelector('main').insertAdjacentHTML('beforeend',`<div class="pad" style="margin-top:14px"><button class="cta" id="onward">${label}</button></div>`);on('#onward',f);$('#onward').scrollIntoView({block:'nearest'})};
  const page=(title,text,go)=>{screen(`${bar('Quit')}<main><div class="center pad"><h1>${title}</h1><p style="margin-top:16px;font-size:18px">${text}</p></div><div class="pad" style="margin-top:auto"><button class="cta" id="start">Start</button></div></main>`);on('[data-leave]',leave);on('#start',go)};
  page('Monthly check-up','Three short tests, about three minutes. You only see them once a month, so practice cannot inflate them. Do them when you are fresh.',reaction);
  function reaction(){
    const times=[];
    const trial=()=>{
      screen(`${bar('Quit',`${times.length+1} of 5`)}<main><p class="q">Tap when it turns pink</p><p class="fb" id="fb"></p><div class="pad" style="margin-top:auto"><button id="pad" style="width:100%;height:55vh;background:var(--panel)" aria-label="Reaction pad"></button></div></main>`);
      on('[data-leave]',leave);let t0=0;
      later(()=>{$('#pad').style.background=PK;t0=performance.now()},1200+rnd(2500));
      $('#pad').onpointerdown=()=>{$('#pad').onpointerdown=null;if(!t0){oops();$('#fb').textContent='Too soon';return onward('Try again',trial)}
        times.push(Math.round(performance.now()-t0));$('#fb').textContent=times[times.length-1]+' ms';
        onward('Next',()=>{if(times.length<5)return trial();res.rt=[...times].sort((a,b)=>a-b)[2];page('Digits backwards','Digits appear one at a time. Type them in reverse order.',digits)})};
    };
    trial();
  }
  function digits(){
    let len=3,miss=0,best=0;
    const trial=()=>{
      const seq=[];while(seq.length<len){const d=rnd(10);if(d!==seq[seq.length-1])seq.push(d)}
      const want=[...seq].reverse().join('');let typed='';
      screen(`${bar('Quit',`${len} digits`)}<main><p class="q" id="q">Watch</p><p class="fb" id="fb"></p><div class="st huge" id="st"></div><div class="opts" id="opts" style="grid-template-columns:repeat(3,1fr)"></div></main>`);
      on('[data-leave]',leave);
      seq.forEach((d,i)=>{later(()=>$('#st').textContent=d,700+i*1000);later(()=>$('#st').textContent='',700+i*1000+750)});
      later(()=>{$('#q').textContent='Type them backwards';$('#opts').innerHTML=[1,2,3,4,5,6,7,8,9,'',0].map(d=>d===''?'<span></span>':`<button data-d="${d}">${d}</button>`).join('');
        on('[data-d]',e=>{typed+=e.dataset.d;$('#st').textContent=typed;if(typed.length<len)return;
          app.querySelectorAll('[data-d]').forEach(b=>b.onclick=null);const ok=typed===want;$('#fb').textContent=ok?'Right':'It was '+want;
          if(ok){best=len;len++;miss=0}else{miss++;oops()}
          onward('Next',()=>{if(miss<2&&len<=9)return trial();res.span=best;page('Symbol match','Tap Same if the two symbols match, or Different. As many as you can in 45 seconds.',match)})})},700+len*1000);
    };
    trial();
  }
  function match(){
    let right=0,wrong=0,left=45;
    screen(`${bar('Quit','45s')}<main><p class="q">Same or different?</p><p class="fb" id="fb"></p><div class="st" id="st"></div><div class="opts" style="grid-template-columns:1fr 1fr"><button data-a="1">Same</button><button data-a="0">Different</button></div></main>`);
    on('[data-leave]',leave);let same;
    const next=()=>{const a=rnd(6);same=Math.random()<.5;const b=same?a:(a+1+rnd(5))%6;$('#st').innerHTML=[a,b].map(x=>svg(`<g fill="${WH}">${SYM[x]}</g>`,100,100,110)).join('')};
    const tick=()=>{if(!document.hidden)left--;if(left<=0)return end();$('#hud').textContent=left+'s';later(tick,1000)};
    on('[data-a]',e=>{if(!!+e.dataset.a===same){right++;$('#fb').textContent='Right'}else{wrong++;oops();$('#fb').textContent='No'}next()});
    later(tick,1000);next();
    function end(){
      res.match=Math.max(0,right-wrong);
      S.checks=[...(S.checks||[]).filter(c=>c.m!==res.m),res];save();
      screen(`<main><div class="center pad"><h2>Check-up done</h2>${CHECKS.map(([k,t,u])=>`<p style="margin-top:20px">${t}</p><p class="big" style="font-size:36px">${res[k]} <small style="font-size:16px">${u}</small></p>`).join('')}</div><div class="pad" style="margin-top:auto"><button class="cta" id="end">See progress</button></div></main>`);
      on('#end',leave);
    }
  }
}
const checkDue=()=>S.sessions.length>0&&!(S.checks||[]).some(c=>c.m===month());
function checkSection(){
  const c=S.checks||[];
  return`<h2 class="pad sec" style="margin-top:30px">Monthly check-up</h2>
  ${c.length?`<table><tr><th>Month</th>${CHECKS.map(x=>`<th>${x[1]} (${x[2]})</th>`).join('')}</tr>${[...c].reverse().map(r=>`<tr><td>${r.m}</td>${CHECKS.map(x=>`<td>${r[x[0]]}</td>`).join('')}</tr>`).join('')}</table><p class="msg">${c.length>1?CHECKS.map(([k,t,,dir])=>{const d=(c[c.length-1][k]-c[0][k])*dir;return`${t}: ${d?(k==='rt'?(d>0?'faster':'slower'):(d>0?'better':'worse'))+' than':'the same as'} your first.`}).join(' '):'This is your starting point. Lower is better for reaction time.'}</p>`:'<p class="msg">Three short tests you only take once a month, to compare with yourself over time.</p>'}
  <div class="pad" style="margin-top:12px"><button class="alt" id="ck">${checkDue()||!c.length?'Take the check-up':'Redo this month'}</button></div>`;
}
