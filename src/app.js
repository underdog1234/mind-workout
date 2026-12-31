(()=>{
const $=s=>document.querySelector(s), app=$('#app');
const KEY='mindworkout1';
const blank=()=>({v:1,sessions:[],levels:{flash:400,grid:1},days:[],relaxed:false,seen:[]});
let S=blank(); try{S=Object.assign(blank(),JSON.parse(localStorage.getItem(KEY))||{})}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}
const SKILLS=['Speed and attention','Memory','Flexibility','Language','Maths','Problem solving'];
const G={},PLAY={};
const reg=(id,name,skill,play)=>{G[id]=[name,SKILLS[skill],skill];PLAY[id]=play};
const rnd=n=>Math.random()*n|0, shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
/* timers that die with the screen */
/* they also stop while the app is in the background, so nothing happens while you are away */
const timers=new Set();let token=0;
const run=t=>{t.at=Date.now();t.id=setTimeout(()=>{timers.delete(t);t.f()},t.left)};
const later=(f,ms)=>{const t={f,left:ms};timers.add(t);if(!document.hidden)run(t);return t};
const cancel=t=>{if(t){clearTimeout(t.id);timers.delete(t)}};
document.addEventListener('visibilitychange',()=>timers.forEach(t=>{clearTimeout(t.id);if(document.hidden){if(t.at)t.left=Math.max(0,t.left-(Date.now()-t.at));t.at=0}else{t.left+=800;run(t)}}));
const screen=html=>{token++;[...timers].forEach(cancel);app.classList.remove('word');document.onkeydown=null;app.innerHTML=html;scrollTo(0,0)};
const on=(sel,f)=>app.querySelectorAll(sel).forEach(e=>e.onclick=()=>f(e));
/* dates and streaks */
const dayKey=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const dayNum=k=>{const[y,m,d]=k.split('-').map(Number);return Date.UTC(y,m-1,d)/864e5};
const today=()=>dayKey(new Date());
/* one missed day is forgiven, at most once in any 7 days */
function streaks(){
  const days=[...new Set(S.days)].map(dayNum).sort((a,b)=>a-b);
  let run=0,best=0,last=null,freeze=-99;
  for(const d of days){
    const gap=last===null?99:d-last;
    if(gap===1)run++; else if(gap===2&&d-1-freeze>=7){run++;freeze=d-1} else{run=1;freeze=-99}
    last=d;best=Math.max(best,run);
  }
  const t=dayNum(today()),gap=last===null?99:t-last;
  const alive=gap<=1||(gap===2&&t-1-freeze>=7);
  return{now:alive?run:0,best,done:gap===0,gap,saving:alive&&gap===2};
}
function greeting(){
  const s=streaks();
  if(!S.sessions.length)return'Welcome. Four short games to set your starting point.';
  const left=plan().length-doneToday().length;
  if(!s.done&&left<plan().length)return left===1?'One game to go.':left+' games to go. Pick up where you left off.';
  if(s.done)return['Done for today. Nice work.','That’s today’s workout in the bag.','Your brain got its stretch today.'][dayNum(today())%3];
  if(s.saving)return'You missed yesterday. Play today and your streak is safe.';
  if(!s.now)return S.days.length?'Good to see you again. A new streak starts today.':'Four short games make your first day.';
  if(s.now>=7)return s.now+' days running. That is real commitment.';
  return'Keep it going. Today makes '+(s.now+1)+'.';
}
const playedToday=g=>S.sessions.some(x=>x.g===g&&x.d===today());
const doneToday=()=>plan().filter(playedToday);
/* navigation */
const nav=cur=>`<nav aria-label="Main">${[['home','Today'],['games','Games'],['progress','Progress'],['more','More']].map(([k,t])=>`<button data-go="${k}" ${k===cur?'aria-current="page"':''}>${t}</button>`).join('')}</nav>`;
let inGame=false,from=null,onTab=false,tab=null;
/* one history step for the other tabs, so the phone's Back button returns to Today */
const wireNav=()=>on('[data-go]',e=>{const k=e.dataset.go;
  if(k==='home'){if(onTab){history.back();return}return home()}
  tab={games,progress,more}[k];if(!onTab){onTab=true;try{history.pushState({t:1},'')}catch(x){}}tab()});
try{history.replaceState({h:1},'')}catch(e){}
addEventListener('popstate',e=>{inGame=false;if(e.state&&e.state.t&&tab){tab()}else{onTab=false;home()}});
const enter=()=>{if(!inGame){inGame=true;try{history.pushState({g:1},'')}catch(e){}}};
const leave=()=>{if(inGame){inGame=false;try{history.back();return}catch(e){}}(from||home)()};
const bar=(label,right)=>`<div class="row top"><button data-leave>${label}</button><span id="hud">${right||''}</span></div>`;
function home(){
  inGame=false;live=null;
  const s=streaks(),best=g=>S.sessions.filter(x=>x.g===g&&!x.replay&&x.m).reduce((m,x)=>Math.max(m,x.score),0);
  const list=plan(),done=doneToday(),todays=g=>{const x=S.sessions.find(x=>x.g===g&&x.d===today());return x?'<b class="badge">✓ '+x.score.toLocaleString()+'</b>':''};
  const label=s.done?'Play again':done.length&&done.length<list.length?`Carry on: ${list.length-done.length} to go`:'Start day '+(s.now+1);
  screen(`<main><div class="art">${ART}</div>
  <div class="row pad" style="margin-top:16px;align-items:flex-end"><h1>Mind Workout</h1><p class="badge" style="text-align:right">${s.now} day streak</p></div>
  <p class="msg">${greeting()}</p>
  <ul class="games">${list.map(g=>`<li><button data-g="${g}">${icon(g)}${G[g][0]}<span>${todays(g)||(best(g)?'Best '+best(g).toLocaleString():G[g][1])}</span></button></li>`).join('')}</ul>
  <div class="pad"><button class="cta" id="go">${label}</button></div>
  <p class="msg" style="margin-top:20px"><button data-g="${thisTwist()[0]}" style="text-align:left"><span class="badge">This week’s twist:</span> ${G[thisTwist()[0]][0]}. ${thisTwist()[1]}</button></p>
  ${checkDue()?'<div class="pad" style="margin-top:16px"><button class="alt" id="ck">Monthly check-up is ready</button></div>':''}</main>${nav('home')}`);
  wireNav();
  on('#ck',checkup);
  on('#go',()=>{from=home;const rest=list.filter(g=>!playedToday(g));workout(0,rest.length?rest:list)});
  on('[data-g]',e=>{enter();from=home;capped=false;PLAY[e.dataset.g](r=>result(r,null))});
}
function workout(i,list){
  enter();capped=true;step=`Game ${plan().indexOf(list[i])+1} of ${plan().length}`;
  PLAY[list[i]](r=>result(r,{i,list}));
}
function result(r,flow){
  r.replay=r.replay||playedToday(r.g);
  const prev=S.sessions.filter(x=>x.g===r.g&&!x.replay&&x.m).map(x=>x.score);
  if(twist(r.g))r.note='Twist week. '+r.note;
  S.sessions.push({g:r.g,d:today(),t:Date.now(),score:r.score,note:r.note,replay:!!r.replay,m:2});
  const lastOne=flow&&flow.i===flow.list.length-1;
  const finished=!S.days.includes(today())&&plan().every(playedToday);
  if(finished)S.days.push(today());
  save();markPlayed();
  const pb=!r.replay&&prev.length&&r.score>Math.max(...prev);
  const avg=prev.length?prev.slice(-5).reduce((a,b)=>a+b,0)/Math.min(5,prev.length):0;
  const line=r.replay?'Good practice. Your first go today is the one on the graph.':!prev.length?'That is your starting point.':pb?'A new personal best!':r.score>=avg?'Above your recent average.':'Some days are harder. Showing up counts.';
  screen(`<main><div class="center pad"><h2>${G[r.g][0]}</h2><p class="big">${r.score.toLocaleString()}</p><p style="font-weight:700">${line}</p>${r.replay?'':compare(r.score,prev)}${trend(r.g,r.score,!!r.replay)}<p class="msg">${r.note}</p>${r.missed&&r.missed.length?`<div class="missedlist"><b>What you missed</b><ul>${r.missed.map(m=>`<li>${m}</li>`).join('')}</ul></div>`:''}<p class="how" style="margin:18px 0 0"><b>Next time:</b> ${oneTip(r.g)}</p>
  ${(lastOne||finished)&&MILES[streaks().now]?`<p class="mile">🏅 ${MILES[streaks().now]}</p>`:''}
  ${lastOne||finished?`<p class="badge" style="margin-top:22px;font-size:20px">Workout done. ${streaks().now} day streak.</p><p class="msg">A short walk now is good for your brain too.</p>`:''}</div>
  <div class="pad" style="margin-top:auto">${flow&&!lastOne?`<button class="cta" id="next">Next: ${G[flow.list[flow.i+1]][0]}</button>`:''}<button class="${flow&&!lastOne?'alt':'cta'}" id="end" style="margin-top:18px">${flow&&!lastOne?'Stop for now':from===games?'Back to games':'Back to today'}</button></div></main>`);
  on('#next',()=>workout(flow.i+1,flow.list));
  if(pb||(finished&&MILES[streaks().now])){confetti();cheer();setTimeout(cheer,260)}
  countUp($('.big'),r.score);
  on('#end',leave);
}
function intro(g,text,extra,start,secs){
  live=null;gameId=g;$('.confetti')?.remove();
  if(typeof text==='function')text=text();
  /* the rules are shown the first time only; after that they fold away */
  S.read??=[];const known=S.read.includes(g);
  const rules=`<p style="margin-top:16px;font-size:18px">${text}</p>`;
  screen(`${bar('Back')}<main><div class="center pad"><p class="bigicon">${icon(g)}</p><h1>${G[g][0]}</h1>${known?'':rules}${twist(g)?`<p class="badge" style="margin-top:18px">This week’s twist: ${thisTwist()[1]}</p>`:''}</div>${known?`<details class="help pad"><summary>How to play</summary>${rules}${tipBox(g)}</details>`:`<details class="help pad"><summary>Tips to get better</summary>${tipBox(g)}</details>`}<div class="pad go">${extra||''}<button class="cta" id="start">Start</button></div></main>`);
  on('#start',()=>{if(!known){S.read.push(g);save()}start()});on('[data-leave]',leave);if(secs)auto('#start',secs);
}
function games(){
  inGame=false;live=null;
  const t={};S.sessions.filter(x=>x.d===today()&&!x.replay).forEach(x=>{t[x.g]=x.score});
  const row=g=>`<li><button data-g="${g}">${icon(g)}${G[g][0]}<span class="${g in t?'badge':''}">${g in t?'Today '+t[g].toLocaleString()+' · practice':'Play'}</span></button></li>`;
  screen(`<main><div class="pad" style="margin-top:20px"><h1>Games</h1><p class="msg" style="margin:8px 0 0">All ${Object.keys(G).length} are open any time.</p></div>
  <h2 class="pad sec">Today’s workout</h2><ul class="games">${plan().map(row).join('')}</ul>
  ${SKILLS.map((k,i)=>`<h2 class="pad sec">${k}</h2><ul class="games">${Object.keys(G).filter(g=>G[g][2]===i).map(row).join('')}</ul>`).join('')}</main>${nav('games')}`);
  wireNav();
  on('[data-g]',e=>{enter();from=games;capped=false;PLAY[e.dataset.g](r=>result(r,null))});
}
/* ---------- lives: every game runs until three mistakes, Finish, or two minutes in the workout ---------- */
const CAP=120;let capped=false,live=null,away=0,awayAt=0,gameId='',step='';
document.addEventListener('visibilitychange',()=>{if(document.hidden)awayAt=Date.now();else if(awayAt){away+=Date.now()-awayAt;awayAt=0}});
/* a warm-up: start two levels below where you last reached */
const warm=(id,low=1)=>Math.max(low,(S.levels[id]||low)-2);
function newRun(finish){
  const R={lives:3,score:0,done:false};const t0=Date.now(),a0=away;
  const secs=()=>(Date.now()-t0-(away-a0))/1000;
  R.end=why=>{if(R.done)return;R.done=true;clearInterval(iv);live=null;finish(why)};
  /* call between rounds: true once the run has ended */
  R.over=()=>{if(R.lives<=0)R.end('Out of lives.');else if(capped&&secs()>=CAP)R.end('That is your two minutes.');return R.done};
  R.left=()=>Math.max(0,Math.ceil(CAP-secs()));
  /* how far through: in the workout it is time used of the two minutes. Played on its own a game has
     no set end, so the bar is the score against your best */
  const top=S.sessions.filter(x=>x.g===gameId&&!x.replay&&x.m).reduce((m,x)=>Math.max(m,x.score),0);
  R.bar=()=>{const p=$('#prog');if(!p)return;let part,text;
    if(capped){const left=R.left();part=1-left/CAP;text=`${step} · ${left?(left/60|0)+':'+String(left%60).padStart(2,'0')+' left':'last round'}`}
    else{part=top?Math.min(1,R.score/top):0;text=!top?'No set end. 3 mistakes finishes it':R.score>top?'New best score!':R.score<top?`${(top-R.score).toLocaleString()} to reach your best`:'Level with your best'}
    p.firstChild.firstChild.style.width=part*100+'%';p.lastChild.textContent=text;p.setAttribute('aria-valuenow',Math.round(part*100));p.setAttribute('aria-valuetext',text)};
  R.lose=el=>{R.lives--;oops(el);R.hud()};
  let shown=0;R.hud=()=>{const h=$('#hud');if(h&&R.score>shown){shown=R.score;cheer();h.classList.remove('pop');void h.offsetWidth;h.classList.add('pop')}if(h)h.innerHTML=`<b>${R.score.toLocaleString()}</b><span class="lives" role="img" aria-label="${Math.max(0,R.lives)} lives left">${[0,1,2].map(i=>`<i class="${i<R.lives?'on':''}"></i>`).join('')}</span>`;R.bar()};
  R.show=html=>{screen(`<div class="row top"><button data-leave>Quit</button><span id="hud"></span><button data-fin>Finish</button></div><div class="prog" id="prog" role="progressbar" aria-label="Progress" aria-valuemin="0" aria-valuemax="100"><u><i></i></u><span></span></div>${html}`);
    on('[data-leave]',()=>{R.done=true;clearInterval(iv);live=null;leave()});on('[data-fin]',()=>R.end('You finished early.'));R.hud()};
  /* a long puzzle cannot hold the workout up for ever */
  const iv=setInterval(()=>{if(live!==R)return clearInterval(iv);if(!document.hidden)R.bar();if(capped&&!document.hidden&&secs()>=CAP+30)R.end('That is your two minutes.')},1000);
  live=R;return R;
}
/* ---------- Flash Field ---------- */
const SHAPE={circle:'<circle cx="50" cy="50" r="30" fill="#f4f2ff"/>',square:'<rect x="22" y="22" width="56" height="56" fill="#f4f2ff"/>'};
const STAR='<path d="M50 14l10 24 26 2-20 17 6 26-22-14-22 14 6-26-20-17 26-2z" fill="#ff4f9f" stroke="#f4f2ff" stroke-width="4"/>';
const TRI='<path d="M50 22L80 74H20Z" fill="none" stroke="#7f9bff" stroke-width="8"/>';
const POS=[...Array(8)].map((_,i)=>[50+38*Math.cos(i*Math.PI/4-Math.PI/2),50+38*Math.sin(i*Math.PI/4-Math.PI/2)]);
const at=(p,inner,size)=>`<svg viewBox="0 0 100 100" style="left:${p[0]-size/2}%;top:${p[1]-size/2}%;right:auto;bottom:auto;width:${size}%;height:${size}%">${inner}</svg>`;
function flashGame(done){
  let ms=Math.min(700,(S.levels.flash||400)*1.4),right=0,n=0,R;const tail=[];
  intro('flash','A shape flashes in the middle and a star flashes near the edge.<br><br>Say which shape you saw, then tap where the star was. It gets quicker as you get it right.','',()=>{
    R=newRun(why=>{const last=tail.slice(-4),t=Math.round(last.length?last.reduce((a,b)=>a+b,0)/last.length:ms);S.levels.flash=Math.round(ms);done({g:'flash',score:R.score,note:`${right} right. Flash time around ${t} ms. ${why}`})});round()});
  function round(){
    if(R.over())return;
    const shape=rnd(2)?'circle':'square',spot=rnd(8),used=ms;
    R.show(`<main><h2 class="pad" id="q">Watch the middle</h2><div class="stage" id="st"></div><div id="ans" class="bottom"></div></main>`);
    const st=$('#st');st.innerHTML=at([50,50],'<path d="M50 30V70M30 50H70" stroke="#b4b6dc" stroke-width="7"/>',20);
    later(()=>requestAnimationFrame(()=>{
      let h=at([50,50],SHAPE[shape],22)+at(POS[spot],STAR,17);
      if(used<250)shuffle([...Array(8).keys()].filter(i=>i!==spot)).slice(0,used<120?5:3).forEach(i=>h+=at(POS[i],TRI,14));
      st.innerHTML=h;
      later(()=>{ // mask
        let m='';for(let i=0;i<90;i++)m+=`<rect x="${rnd(96)}" y="${rnd(96)}" width="${3+rnd(6)}" height="${3+rnd(6)}" fill="${['#7f9bff','#ff4f9f','#f4f2ff'][rnd(3)]}"/>`;
        st.innerHTML=`<svg viewBox="0 0 100 100">${m}</svg>`;later(askShape,220);
      },used);
    }),800);
    function askShape(){
      if(!$('#st'))return;
      st.innerHTML='';$('#q').textContent='Which was in the middle?';
      $('#ans').innerHTML=`<div class="two">${['circle','square'].map(k=>`<button class="alt" data-s="${k}"><svg viewBox="0 0 100 100">${SHAPE[k]}</svg>${k[0].toUpperCase()+k.slice(1)}</button>`).join('')}</div>`;
      on('[data-s]',e=>askSpot(e.dataset.s));
    }
    function askSpot(pick){
      $('#ans').innerHTML='';$('#q').textContent='Where was the star?';
      st.innerHTML=POS.map((p,i)=>`<button class="spot" style="left:${p[0]}%;top:${p[1]}%" data-p="${i}" aria-label="Position ${['top','top right','right','bottom right','bottom','bottom left','left','top left'][i]}"></button>`).join('');
      on('[data-p]',e=>{
        const ok=pick===shape&&+e.dataset.p===spot;
        app.querySelectorAll('[data-p]').forEach(b=>b.onclick=null);
        app.querySelector(`[data-p="${spot}"]`).classList.add('ok');if(+e.dataset.p!==spot)e.classList.add('no');
        /* show both right answers: the shape back in the middle and the star's spot */
        if(!ok){st.insertAdjacentHTML('beforeend',at([50,50],SHAPE[shape],22));R.lose(st)}
        $('#q').textContent=ok?'Got it':pick!==shape?'It was a '+shape+', star at the pink spot':'The star was at the pink spot';
        if(ok){right++;R.score+=Math.round(100+(700-used)/2);R.hud()}
        tail.push(used);ms=Math.max(33,Math.min(700,ms*(ok?.84:1.15)));n++;later(round,ok?900:2000);
      });
    }
  }
}
/* ---------- Grid Echo ---------- */
function gridGame(done){
  let len=Math.max(3,(S.levels.grid||1)+1),n=0,right=0,longest=0,R;
  intro('grid',()=>'<b>Watch:</b> squares light up one at a time. Don’t tap yet.<br><br><b>Your turn:</b> when the banner turns pink, tap them back'+(twist('grid')?' <b>backwards</b>, last one first.':' in the order the banner asks. Every few rounds it switches between same order and <b>backwards</b>.'),'',()=>{
    R=newRun(why=>{S.levels.grid=Math.max(1,len-2);done({g:'grid',score:R.score,note:`${right} patterns. Longest was ${longest}. ${why}`})});round()});
  function round(){
    if(R.over())return;
    const back=twist('grid')||(n/4|0)%2===1,changed=n>0&&n%4===0&&!twist('grid'),seq=[];while(seq.length<len){const c=rnd(16);if(c!==seq[seq.length-1])seq.push(c)}
    const want=back?[...seq].reverse():seq;let k=0;
    R.show(`<main><div class="banner" id="bn" aria-live="assertive"><strong></strong><span></span></div><div class="grid wait" id="gr">${[...Array(16)].map((_,i)=>`<button data-c="${i}" aria-label="Square ${i+1}" disabled></button>`).join('')}</div><div class="dots" id="dots">${'<i></i>'.repeat(len)}</div></main>`);
    const c=app.querySelectorAll('[data-c]'),dots=app.querySelectorAll('#dots i');
    const banner=(cls,title,text)=>{const b=$('#bn');b.className='banner '+cls;b.firstChild.textContent=title;b.lastChild.textContent=text;$('#gr').className='grid '+cls};
    banner('wait',changed?'Now it changes':'Get ready',back?'Tap these backwards':'Tap these in the same order');
    const lead=changed?2800:1600;
    later(()=>banner('watch','Watch',back?'Then tap backwards':'Don’t tap yet'),lead-500);
    seq.forEach((s,i)=>{later(()=>{c[s].classList.add('lit');dots[i].className='seen'},lead+i*800);later(()=>c[s].classList.remove('lit'),lead+i*800+550)});
    later(()=>{banner('turn','Your turn',back?'Tap backwards: last one first':'Tap them in the same order');dots.forEach(d=>d.className='');c.forEach(b=>b.disabled=false)},lead+len*800+200);
    on('[data-c]',e=>{
      const i=+e.dataset.c,ok=i===want[k];
      e.classList.add('tap');later(()=>e.classList.remove('tap'),200);
      if(ok){dots[k].className='done';k++}
      if(!ok||k===len){
        c.forEach(b=>{b.onclick=null});
        if(ok){right++;longest=Math.max(longest,len);R.score+=Math.round(len*50*(back?1.5:1));R.hud();banner('turn','Correct',len<12?'Next one is a square longer':'Great memory');len=Math.min(12,len+1)}
        else{R.lose(e);c[want[k]].classList.add('lit');banner('wait','Not quite','The lit square was next');len=Math.max(3,len-1)}
        n++;later(round,1500);
      }
    });
  }
}
/* ---------- Word Weave ---------- */
const WORDS=new Set(W.all.split(' '));
const fits=(w,letters)=>{const p=[...letters];return[...w].every(ch=>{const i=p.indexOf(ch);if(i<0)return false;p.splice(i,1);return true})};
function wordGame(done){
  const day=today(),[base,...rest]=W.puzzles[dayNum(day)%W.puzzles.length];
  const targets=[...rest,base];targets.forEach(w=>WORDS.add(w));
  let letters=shuffle([...base]);while(letters.join('')===base)shuffle(letters);
  const found=[];let picks=[],over=false,wait=0,R;
  intro('word',()=>`Each sentence is missing a word. Make it from the letters given, and it is accepted by itself.<br><br>Using every letter on something that is not a word costs a life.${playedToday('word')?'<br><br>These are today’s words again, so this round is for practice.':''}`,'',play);
  function play(){
    R=newRun(why=>end(why));
    R.show(`<p class="msg" id="q" aria-live="polite">Fill in the missing words</p><ol class="clues" id="slots"></ol><p class="entry" id="en" aria-live="polite"></p><div class="tiles" id="tiles"></div>
    <div class="four"><button class="alt" id="sh">Shuffle</button><button class="alt" id="del">Delete</button><button class="alt" id="hint">Hint</button></div>`);
    app.classList.add('word');
    const hints={};
    const slots=()=>$('#slots').innerHTML=targets.map((w,n)=>{const got=found.includes(w);return`<li class="${got?'got':over?'missed':''}" data-w="${n}"><p>${W.clues[w].replace('___','<u></u>')}</p><div class="slot">${[...w].map((ch,i)=>`<i>${got||over||i<(hints[w]||0)?ch.toUpperCase():''}</i>`).join('')}</div></li>`}).join('');
    const say=t=>$('#q').textContent=t;
    const typed=()=>picks.map(i=>letters[i]).join('');
    const stop=()=>{cancel(wait);wait=0};
    const tiles=()=>{$('#tiles').innerHTML=letters.map((ch,i)=>`<button data-l="${i}" ${picks.includes(i)?'disabled':''}>${ch.toUpperCase()}</button>`).join('');on('[data-l]',e=>pick(+e.dataset.l));$('#en').textContent=typed().toUpperCase()};
    const pick=i=>{picks.push(i);tiles();check()};
    const clear=()=>{stop();picks=[];tiles()};
    /* hidden words are taken at once, unless a longer one starts the same way; other real words after a short pause */
    function check(){
      stop();const w=typed();if(w.length<3)return;
      const hidden=targets.includes(w),fresh=!found.includes(w);
      if(fresh&&(hidden||WORDS.has(w))){
        const longer=targets.some(t=>t!==w&&t.startsWith(w)&&!found.includes(t));
        wait=later(()=>accept(w),hidden?(longer?1200:250):1500);
      }else if(picks.length===letters.length)wait=later(()=>{say(fresh?w.toUpperCase()+' is not a word':'Already found');if(fresh){R.lose($('#en'));if(R.lives<=0)return R.over()}clear()},900);
    }
    function accept(w){
      if(over)return;clear();
      found.push(w);let pts=w.length*w.length*10;if(w===base)pts+=200;R.score+=pts;
      say((targets.includes(w)?'Yes! +':w.toUpperCase()+' is a bonus word +')+pts);slots();R.hud();
      const el=app.querySelector(`[data-w="${targets.indexOf(w)}"]`);if(el)el.scrollIntoView({block:'nearest'});
      if(targets.every(t=>found.includes(t)))R.end('All the words found.');
    }
    on('#sh',()=>{shuffle(letters);clear()});
    on('#del',()=>{picks.pop();tiles();check()});
    on('#hint',()=>{const w=targets.find(t=>!found.includes(t)&&(hints[t]||0)<t.length-1);if(!w)return say('No more hints');hints[w]=(hints[w]||0)+1;R.score=Math.max(0,R.score-20);say('A letter for 20 points');slots();R.hud();app.querySelector(`[data-w="${targets.indexOf(w)}"]`).scrollIntoView({block:'nearest'})});
    document.onkeydown=e=>{if(over)return;if(e.key==='Backspace'){picks.pop();tiles();check()}else{const i=letters.findIndex((c,j)=>c===e.key.toLowerCase()&&!picks.includes(j));if(i>=0)pick(i)}};
    slots();tiles();
    /* in the daily workout the puzzle gets two minutes */
    if(capped){const tick=()=>{if(over)return;const n=R.left();if(n<=30)say(n+' seconds left');n>0?later(tick,1000):R.end('That is your two minutes.')};later(tick,1000)}
  }
  function end(why){
    if(over)return;over=true;cancel(wait);live=null;
    const hit=targets.filter(t=>found.includes(t)).length,bonus=found.length-hit;
    $('#slots').innerHTML=targets.map(w=>`<li class="${found.includes(w)?'got':'missed'}"><p>${W.clues[w].replace('___','<u></u>')}</p><div class="slot">${[...w].map(ch=>`<i>${ch.toUpperCase()}</i>`).join('')}</div></li>`).join('');
    $('#q').textContent=hit===targets.length?'All found':'The missing words:';$('#tiles').remove();$('#en').remove();$('.four').remove();$('[data-fin]').remove();
    app.insertAdjacentHTML('beforeend','<div class="pad"><button class="cta" id="cont">Continue</button></div>');
    on('#cont',()=>done({g:'word',score:R.score,note:`${hit} of ${targets.length} words, ${bonus} bonus. ${why}`}));
    auto('#cont',12);
  }
}
reg('flash','Flash Field',0,flashGame);reg('grid','Grid Echo',1,gridGame);reg('word','Word Weave',3,wordGame);
//GAMES
/* ---------- today's workout: four skills, longest unplayed first ---------- */
function plan(){
  const d=today();
  if(S.plan&&S.plan.d===d&&S.plan.g.every(g=>G[g]))return S.plan.g;
  const last={},skillLast=Array(6).fill(0);
  S.sessions.forEach(x=>{if(!G[x.g])return;last[x.g]=Math.max(last[x.g]||0,x.t||1);skillLast[G[x.g][2]]=Math.max(skillLast[G[x.g][2]],x.t||1)});
  const n=dayNum(d),tie=id=>[...id].reduce((a,c)=>(a*31+c.charCodeAt(0)+n*7)%1009,7);
  const g=[0,1,2,3,4,5].sort((a,b)=>skillLast[a]-skillLast[b]||((a+n)%6)-((b+n)%6)).slice(0,4)
    .map(k=>Object.keys(G).filter(id=>G[id][2]===k).sort((a,b)=>(last[a]||0)-(last[b]||0)||tie(a)-tie(b))[0]);
  S.plan={d,g};save();return g;
}
/* ---------- progress ---------- */
let pg='',range=30,table=false;
function progress(){
  if(!G[pg]){const l=S.sessions[S.sessions.length-1];pg=l&&G[l.g]?l.g:'flash'}
  const s=streaks(),from=range?dayNum(today())-range+1:0;
  const all=S.sessions.filter(x=>x.g===pg&&!x.replay),data=all.filter(x=>dayNum(x.d)>=from);
  const first=all.filter(x=>x.m).slice(0,5),base=first.length?Math.round(first.reduce((a,x)=>a+x.score,0)/first.length):0;
  screen(`<main><h1 class="pad" style="margin-top:20px">Progress</h1>
  <div class="stats"><div><b>${s.now}</b><span>Day streak</span></div><div><b>${s.best}</b><span>Best streak</span></div><div><b>${new Set(S.days).size}</b><span>Workout days</span></div></div>
  <div class="pad"><select id="pg" aria-label="Game">${SKILLS.map((k,i)=>`<optgroup label="${k}">${Object.keys(G).filter(g=>G[g][2]===i).map(g=>`<option value="${g}" ${g===pg?'selected':''}>${G[g][0]}</option>`).join('')}</optgroup>`).join('')}</select></div>
  <div class="chips">${[[7,'7 days'],[30,'30 days'],[0,'All']].map(([v,t])=>`<button data-r="${v}" aria-pressed="${v===range}">${t}</button>`).join('')}</div>
  ${data.length?`<div class="chart" id="ch"></div><p class="tip" id="tip"></p><p class="msg" style="text-align:center">Score per game. ${data.some(x=>!x.m)?'Faded dots are from before lives, so do not compare them with the new ones. ':''}${base?'The dashed line is your starting level.':''}</p>
  <div class="pad" style="margin-top:12px"><button class="alt" id="tb">${table?'Hide':'Show'} the numbers</button></div>
  ${table?`<table><tr><th>Date</th><th>Score</th></tr>${[...data].reverse().map(x=>`<tr><td>${x.d}</td><td>${x.score.toLocaleString()}</td></tr>`).join('')}</table>`:''}`
  :`<p class="center pad">No ${G[pg][0]} scores ${range?'in this period':'yet'}. Play a round and your graph starts here.</p>`}${checkSection()}</main>${nav('progress')}`);
  wireNav();on('#ck',checkup);
  $('#pg').onchange=e=>{pg=e.target.value;progress()};on('[data-r]',e=>{range=+e.dataset.r;progress()});on('#tb',()=>{table=!table;progress()});
  if(data.length)chart($('#ch'),data,base);
}
const nice=d=>{const[y,m,dd]=d.split('-');return +dd+' '+'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')[m-1]};
function chart(el,data,base){
  const w=el.clientWidth,h=230,L=46,R=14,T=12,B=26;
  const raw=Math.max(base,...data.map(x=>x.score),10),step=Math.pow(10,Math.floor(Math.log10(raw/3)));
  const inc=[1,2,5,10].map(m=>m*step).find(v=>v*3>=raw),max=inc*3;
  const x=i=>data.length===1?(L+w-R)/2:L+i*(w-L-R)/(data.length-1),y=v=>T+(1-v/max)*(h-T-B);
  let o=`<svg viewBox="0 0 ${w} ${h}" height="${h}" role="img" aria-label="Line chart of ${G[pg][0]} scores">`;
  for(let i=0;i<=3;i++){const v=inc*i;o+=`<line x1="${L}" x2="${w-R}" y1="${y(v)}" y2="${y(v)}" stroke="#2b2a5c"/><text x="${L-8}" y="${y(v)+4}" text-anchor="end" font-size="12" fill="#b4b6dc">${v>=1000?v/1000+'k':v}</text>`}
  if(base)o+=`<line x1="${L}" x2="${w-R}" y1="${y(base)}" y2="${y(base)}" stroke="#b4b6dc" stroke-width="1.5" stroke-dasharray="5 5"/>`;
  const cut=data.findIndex(d=>d.m),line=(a,b,op)=>b-a>1?`<polyline fill="none" stroke="#ff4f9f" stroke-width="2" stroke-linejoin="round" opacity="${op}" points="${data.slice(a,b).map((d,i)=>x(i+a)+','+y(d.score)).join(' ')}"/>`:'';
  if(cut<0)o+=line(0,data.length,.35);else{o+=line(0,cut,.35)+line(cut,data.length,1);if(cut>0){const mid=(x(cut-1)+x(cut))/2;o+=`<line x1="${mid}" x2="${mid}" y1="${T}" y2="${h-B}" stroke="#7f9bff" stroke-width="2"/><text x="${mid}" y="${T+2}" text-anchor="middle" font-size="12" fill="#7f9bff">lives</text>`}}
  if(data.length<=40)o+=data.map((d,i)=>`<circle cx="${x(i)}" cy="${y(d.score)}" r="4" fill="#ff4f9f" opacity="${d.m?1:.4}" stroke="#0c0d1f" stroke-width="2"/>`).join('');
  o+=`<circle id="hl" r="7" fill="none" stroke="#f4f2ff" stroke-width="2"/><text x="${L}" y="${h-6}" font-size="12" fill="#b4b6dc">${nice(data[0].d)}</text>${data.length>1?`<text x="${w-R}" y="${h-6}" text-anchor="end" font-size="12" fill="#b4b6dc">${nice(data[data.length-1].d)}</text>`:''}</svg>`;
  el.innerHTML=o;
  const svg=el.firstChild,hl=svg.querySelector('#hl');
  const pick=i=>{const d=data[i];hl.setAttribute('cx',x(i));hl.setAttribute('cy',y(d.score));$('#tip').textContent=nice(d.d)+': '+d.score.toLocaleString()};
  const move=e=>{const r=svg.getBoundingClientRect(),px=(e.clientX-r.left)*w/r.width;pick(data.reduce((b,_,i)=>Math.abs(x(i)-px)<Math.abs(x(b)-px)?i:b,0))};
  svg.onpointerdown=move;svg.onpointermove=move;pick(data.length-1);
}
/* ---------- backup ---------- */
function more(){
  screen(`<main><div class="pad" style="margin-top:20px"><h1>More</h1><div id="rem"></div><h2 style="margin-top:30px">Vibration and sound</h2>
  <button class="alt" id="vib" style="margin-top:14px"></button><button class="alt" id="snd" style="margin-top:12px"></button><button class="alt" id="vt" style="margin-top:12px">Test vibration</button>
  <p class="msg" style="margin:10px 0 0" id="vm" aria-live="polite"></p><p class="msg" style="margin:6px 0 0">Version __VER__</p>
  <h2 style="margin-top:30px">Easier to see</h2><button class="alt" id="pat" style="margin-top:14px"></button><button class="alt" id="big" style="margin-top:12px"></button>
  <h2 style="margin-top:30px">Backup</h2><p style="margin-top:12px">Your scores stay on this phone. Save or share your backup somewhere safe, such as your Drive or an email to yourself.</p>
  <button class="cta" id="sh" style="margin-top:14px">Share backup</button><button class="alt" id="sf" style="margin-top:14px">Save backup file</button><p class="msg" style="margin:10px 0 0" id="bm" aria-live="polite"></p>
  <textarea id="bk" readonly aria-label="Your backup">${JSON.stringify(S)}</textarea><button class="alt" id="cp">Copy backup</button>
  <h2 style="margin-top:34px">Restore</h2><label class="alt file">Choose a backup file<input type="file" id="rf" accept=".json,application/json"></label><textarea id="rs" aria-label="Paste a backup here" placeholder="Paste a backup here"></textarea><button class="alt" id="do">Restore scores</button><p class="msg" style="margin:10px 0" id="st" aria-live="polite"></p>
  </div></main>${nav('more')}`);
  wireNav();reminderSection();
  const flags=()=>{looks();$('#pat').textContent='Colour patterns: '+(S.pat?'on':'off');$('#big').textContent='Larger text: '+(S.big?'on':'off');$('#vib').textContent='Vibration: '+(S.vib===false?'off':'on');$('#snd').textContent='Tap sounds: '+(S.snd===false?'off':'on')};flags();
  on('#pat',()=>{S.pat=!S.pat;save();flags()});on('#big',()=>{S.big=!S.big;save();flags()});
  on('#sh',()=>backupFile(true));on('#sf',()=>backupFile(false));
  $('#rf').onchange=async e=>{const f=e.target.files[0];if(f){$('#rs').value=await f.text();$('#st').textContent='File read. Now tap Restore scores.'}};
  on('#vib',()=>{S.vib=S.vib===false;save();flags()});on('#snd',()=>{S.snd=S.snd===false;save();flags()});
  on('#vt',()=>{let ok=false;try{ok=!!navigator.vibrate&&navigator.vibrate([400,150,400])}catch(e){}
    $('#vm').textContent=ok?'Two long buzzes were sent. If you felt nothing, turn on vibration and touch feedback in your phone settings, and turn off Battery Saver and Do Not Disturb.':'This browser refused to vibrate.'});
  on('#cp',()=>{const t=$('#bk');t.select();(navigator.clipboard?navigator.clipboard.writeText(t.value):Promise.reject()).then(()=>$('#cp').textContent='Copied').catch(()=>{$('#cp').textContent='Selected. Now copy it'})});
  let armed=false;
  on('#do',()=>{
    let d;try{d=JSON.parse($('#rs').value)}catch(e){}
    const ok=d&&d.v===1&&Array.isArray(d.days)&&Array.isArray(d.sessions)&&d.sessions.every(x=>G[x.g]&&Number.isFinite(x.score)&&/^\d{4}-\d\d-\d\d$/.test(x.d))&&d.days.every(x=>/^\d{4}-\d\d-\d\d$/.test(x));
    if(!ok){$('#st').textContent='That does not look like a backup.';return}
    if(!armed){armed=true;$('#do').textContent='Tap again to replace current scores';return}
    S=Object.assign(blank(),d);save();looks();home();
  });
}
looks();home();refreshReminder();
})();
