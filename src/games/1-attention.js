/* ---------- speed, attention and memory ---------- */
const PK='#ff4f9f',BL='#7f9bff',WH='#f4f2ff',YE='#ffd84a',NV='#0c0d1f';
const fishP='<path d="M8 50C24 24 56 24 74 50C56 76 24 76 8 50Z"/><path d="M70 50L94 30V70Z"/><circle cx="24" cy="44" r="6" fill="#0c0d1f"/>';
q('odd','Odd Spot',0,{rounds:10,text:'One fish is swimming the other way. Tap it as fast as you can.',make:l=>{
  const n=Math.min(36,12+l*3),a=rnd(n),dir=rnd(2);
  return{q:'Find the odd one out',cols:l<5?4:6,answer:a,limit:Math.max(3500,9000-l*550),why:'It was the highlighted one',
    options:[...Array(n)].map((_,i)=>`<svg viewBox="0 0 100 100" style="transform:scaleX(${(i===a)!==!!dir?-1:1}) rotate(${rnd(17)-8+(twist('odd')?180:0)}deg)" fill="${[PK,BL,WH][l>3?rnd(3):0]}">${fishP}</svg>`)}}});
reg('firefly','Firefly Trail',0,done=>{
  const N=6;let n=0,lvl=S.levels.firefly||1,score=0,right=0;
  intro('firefly','Some fireflies glow at the start. Keep your eyes on them while they all move, then tap the ones that glowed.','',round);
  function round(){
    if(n===N){S.levels.firefly=lvl;return done({g:'firefly',score,note:`${right} of ${N} rounds perfect. Level ${lvl}.`})}
    const k=Math.min(5,2+(lvl>2)+(lvl>5)),total=Math.min(12,7+(lvl>>1)),speed=12+lvl*3;
    const f=[...Array(total)].map((_,i)=>({x:12+(i%4)*25+rnd(6),y:14+(i/4|0)*30+rnd(8),a:Math.random()*7}));
    screen(`${bar('Quit',`${n+1} of ${N}`)}<main><h2 class="pad" id="q">Watch the glowing ones</h2><div class="stage" id="st">${f.map((_,i)=>`<button class="spot" data-f="${i}" aria-label="Firefly ${i+1}" disabled></button>`).join('')}</div></main>`);
    on('[data-leave]',leave);
    const els=[...app.querySelectorAll('[data-f]')];
    const place=()=>f.forEach((o,i)=>{els[i].style.left=o.x+'%';els[i].style.top=o.y+'%';els[i].style.width='13%'});
    els.forEach((e,i)=>{e.style.background=YE;if(i<k){e.style.background=PK;e.style.borderColor=WH}});place();
    let chosen=[],hit=0;const me=token;
    later(()=>{els.forEach(e=>{e.style.background=YE;e.style.borderColor=BL});$('#q').textContent='Follow them';
      let last,gone=0;
      /* keep the dots from sitting on top of each other */
      const apart=()=>{for(let n=0;n<4;n++)f.forEach((o,i)=>f.slice(i+1).forEach(q=>{let dx=q.x-o.x,dy=q.y-o.y,d=Math.hypot(dx,dy)||.1;if(d<15){const push=(15-d)/2;dx/=d;dy/=d;o.x-=dx*push;o.y-=dy*push;q.x+=dx*push;q.y+=dy*push;const a=o.a;o.a=q.a;q.a=a}[o,q].forEach(p=>{p.x=Math.max(8,Math.min(92,p.x));p.y=Math.max(8,Math.min(92,p.y))})}))};
      const step=t=>{if(token!==me)return;const dt=Math.min(.05,(t-(last??t))/1000);last=t;gone+=dt*1000;
        f.forEach(o=>{o.a+=(Math.random()-.5)*.5;o.x+=Math.cos(o.a)*speed*dt;o.y+=Math.sin(o.a)*speed*dt;if(o.x<8||o.x>92){o.a=Math.PI-o.a;o.x=Math.max(8,Math.min(92,o.x))}if(o.y<8||o.y>92){o.a=-o.a;o.y=Math.max(8,Math.min(92,o.y))}});apart();place();
        if(gone<5000+lvl*250)requestAnimationFrame(step);else{$('#q').textContent=`Tap the ${k} you followed`;els.forEach(e=>e.disabled=false)}};
      requestAnimationFrame(step)},2000);
    on('[data-f]',e=>{const i=+e.dataset.f;if(chosen.includes(i))return;chosen.push(i);e.style.background=i<k?PK:NV;if(i<k)hit++;else oops();
      if(chosen.length===k){els.forEach((x,j)=>{x.disabled=true;if(j<k)x.style.borderColor=WH});score+=hit*(40+lvl*10);
        if(hit===k){right++;score+=100;lvl=Math.min(10,lvl+1);$('#q').textContent='All of them'}else{lvl=Math.max(1,lvl-1);$('#q').textContent=`${hit} of ${k}`}n++;later(round,1500)}});
  }
});
reg('hold','Hold Fire',0,done=>{
  const N=30;let n=0,score=0,hits=0,slips=0,times=[];
  intro('hold',`Tap the big pad for every shape, as fast as you can.<br><br>But when you see the <b>${twist('hold')?'circle':'square'}</b>, hold back.`,'',()=>{
    screen(`${bar('Quit',`1 of ${N}`)}<main><p class="q">Tap, unless it is a ${twist('hold')?'circle':'square'}</p><div class="st" id="st" style="min-height:190px"></div><p class="fb" id="fb" style="text-align:center"></p><div class="pad" style="margin-top:auto"><button class="cta" id="tap" style="min-height:150px">Tap</button></div></main>`);
    on('[data-leave]',leave);let live=null;
    $('#tap').onpointerdown=()=>{if(!live||live.tapped)return;live.tapped=true;const ms=Date.now()-live.t;if(live.stop){slips++;oops();$('#fb').textContent=twist('hold')?'That was a circle':'That was a square'}else{times.push(ms);$('#fb').textContent=ms+' ms'}};
    later(show,900);
    function show(){
      if(n===N){const avg=times.length?Math.round(times.reduce((a,b)=>a+b,0)/times.length):0;return done({g:'hold',score:Math.max(0,score),note:`${hits} quick taps, ${slips} slips. Average ${avg} ms.`})}
      $('#hud').textContent=`${n+1} of ${N}`;const stop=Math.random()<.22,sq=`<rect x="15" y="15" width="70" height="70" fill="${WH}"/>`,ci=`<circle cx="50" cy="50" r="38" fill="${PK}"/>`,bad=twist('hold')?ci:sq,good=twist('hold')?sq:ci;
      live={t:Date.now(),stop,tapped:false};
      $('#st').innerHTML=svg(stop?bad:pickOne([good,`<path d="M50 10L90 85H10Z" fill="${BL}"/>`,`<path d="M50 8L92 50L50 92L8 50Z" fill="${YE}"/>`]),100,100,180);
      later(()=>{const r=live;live=null;if(r.stop){if(!r.tapped){score+=60;$('#fb').textContent='Well held'}else score-=80}else if(r.tapped){hits++;score+=Math.max(20,Math.round((900-times[times.length-1])/6))}else{oops();$('#fb').textContent='Too slow'}
        n++;$('#st').innerHTML='';later(show,250+rnd(400))},Math.max(500,900-n*10));
    }
  });
});
const SYM=['<circle cx="50" cy="50" r="30"/>','<rect x="22" y="22" width="56" height="56"/>','<path d="M50 16L86 80H14Z"/>','<path d="M50 12L88 50L50 88L12 50Z"/>','<path d="M36 14h28v22h22v28H64v22H36V64H14V36h22Z"/>','<path d="M50 10l10 28 30 2-23 19 8 30-25-17-25 17 8-30-23-19 30-2z"/>'];
let codeKey=[];
q('code','Code Match',0,{seconds:60,text:'A key shows which number goes with each shape. Match as many as you can in 60 seconds.',make:(l,i)=>{
  if(!i)codeKey=sample([1,2,3,4,5,6,7,8,9],6);
  const k=Math.min(6,4+(l>2)+(l>4)),s=rnd(k);
  return{q:'Which number?',cols:3,answer:s,stage:`<div class="tbl" style="grid-template-columns:repeat(${k},1fr)">${SYM.slice(0,k).map(x=>`<div>${svg(`<g fill="${WH}">${x}</g>`,100,100,34)}</div>`).join('')}${codeKey.slice(0,k).map(d=>`<div style="color:${YE}">${d}</div>`).join('')}</div><div style="margin-top:16px">${svg(`<g fill="${PK}">${SYM[s]}</g>`,100,100,96)}</div>`,options:codeKey.slice(0,k).map(String)}}});
/* memory */
let trail=[];
q('back','Step Back',1,{rounds:24,text:'Shapes appear one at a time. Say if each one matches the shape a few steps back. It starts at two steps.',make:(l,i)=>{
  if(!i)trail=[];
  const n=l<4?2:l<7?3:4;
  while(trail.length<n)trail.push(rnd(6));
  const match=Math.random()<.35,target=trail[trail.length-n];
  let s=match?target:rnd(6);if(!match&&s===target)s=(s+1)%6;
  const lead=i?null:trail.slice(0,n);trail.push(s);
  return{q:`Same as ${n} back?`,answer:match?0:1,options:['Same','Different'],why:match?'It was the same':'It was different',
    stage:svg(`<g fill="${PK}">${SYM[s]}</g>`,100,100,170),
    show:lead&&{q:'Remember these, in order',ms:n*1100+600,html:`<div class="lead">${lead.map((x,k)=>`<figure>${svg(`<g fill="${BL}">${SYM[x]}</g>`,100,100,72)}<figcaption>${k+1}</figcaption></figure>`).join('')}</div>`}}}});
const NAMES='Aroha Ben Chloe Dev Ella Finn Grace Hemi Isla Jack Kiri Liam Mia Nikau Olive Priya Quinn Ravi Sofia Tane Uma Vince Wiremu Zara Mason Leilani Oscar Ruby'.split(' ');
const face=f=>svg(`<circle cx="50" cy="54" r="36" fill="${f[0]}"/>${['<path d="M14 50C10 6 90 6 86 50C70 24 30 24 14 50Z"/>','<path d="M16 56V30Q50 -4 84 30V56L74 30H26Z"/>','<circle cx="28" cy="24" r="15"/><circle cx="50" cy="17" r="16"/><circle cx="72" cy="24" r="15"/>','<path d="M20 34Q50 -10 80 34Z"/><rect x="14" y="30" width="72" height="8"/>'][f[1]].replace(/\/>/g,` fill="${f[2]}"/>`)}<circle cx="38" cy="50" r="4" fill="${NV}"/><circle cx="62" cy="50" r="4" fill="${NV}"/>${f[3]?`<g fill="none" stroke="${NV}" stroke-width="3"><circle cx="38" cy="50" r="10"/><circle cx="62" cy="50" r="10"/><path d="M48 50h4"/></g>`:''}<path d="${['M36 68Q50 82 64 68','M38 72H62','M40 74Q50 66 60 74'][f[4]]}" fill="none" stroke="${NV}" stroke-width="4"/>`,100,100,120);
reg('face','Name That Face',1,done=>{
  let lvl=S.levels.face||1,score=0,right=0,n=0;
  const k=Math.min(8,3+(lvl>>1)),names=sample(NAMES,k);
  const looks=new Set();while(looks.size<k)looks.add([rnd(4),rnd(4),rnd(4),rnd(2),rnd(3)].join());
  const faces=[...looks].map(x=>{const[s,h,c,g,m]=x.split(',').map(Number);return[['#f2c9a0','#d99a6c','#a86d45','#f7dcc0'][s],h,[PK,BL,YE,WH][c],g,m]});
  const order=shuffle([...Array(k).keys()]);
  intro('face',`Meet ${k} people and learn their names. Then put a name to each face.`,'',learn);
  function learn(){
    let i=0;const next=()=>{if(i===k)return ask();screen(`${bar('Quit',`${i+1} of ${k}`)}<main><div class="center">${face(faces[i])}<h1 style="margin-top:14px">${names[i]}</h1></div></main>`);on('[data-leave]',leave);i++;later(next,2600)};next();
  }
  function ask(){
    if(n===k){S.levels.face=Math.max(1,Math.min(10,lvl+(right===k?1:right<k/2?-1:0)));return done({g:'face',score,note:`${right} of ${k} names.`})}
    const who=order[n],opts=shuffle([who,...sample([...Array(k).keys()].filter(x=>x!==who),Math.min(3,k-1))]);
    screen(`${bar('Quit',`${n+1} of ${k}`)}<main><p class="q">Who is this?</p><p class="fb" id="fb"></p><div class="st">${face(faces[who])}</div><div class="opts" style="grid-template-columns:1fr 1fr">${opts.map(o=>`<button data-o="${o}">${names[o]}</button>`).join('')}</div></main>`);
    on('[data-leave]',leave);
    on('[data-o]',e=>{app.querySelectorAll('[data-o]').forEach(b=>b.onclick=null);const ok=+e.dataset.o===who;app.querySelector(`[data-o="${who}"]`).classList.add('ok');if(!ok){oops();e.classList.add('no')}else{right++;score+=150+k*20}$('#fb').textContent=ok?'Right':'That is '+names[who];n++;later(ask,ok?700:1500)});
  }
});
const ITEMS='milk bread eggs apples rice cheese butter carrots onions coffee honey bananas yoghurt chicken pasta lemons soap flour tomatoes potatoes juice jam tuna beans oats pears garlic sugar salt peas'.split(' ');
reg('shop','Shopping Run',1,done=>{
  let lvl=S.levels.shop||1;const k=Math.min(12,4+lvl),all=sample(ITEMS,k*2),list=all.slice(0,k);
  intro('shop',`Memorise a shopping list of ${k} things. You will do a few sums, then pick the list out again.`,'',()=>{
    screen(`${bar('Quit')}<main><p class="q">Your list</p><ul class="pad" style="columns:2;list-style:none;margin-top:16px;font-size:22px;font-weight:700;line-height:2">${list.map(x=>`<li>${x}</li>`).join('')}</ul><div class="pad" style="margin-top:auto"><button class="cta" id="go">I’ve got it</button></div></main>`);
    on('[data-leave]',leave);let gone=false;const next=()=>{if(!gone){gone=true;sums(0)}};on('#go',next);later(next,k*3000);
  });
  function sums(i){
    if(i===4)return choose();
    const a=3+rnd(15),b=2+rnd(12),r=a+b,opts=shuffle([r,r+1+rnd(3),r-1-rnd(3),r+10]);
    screen(`${bar('Quit')}<main><p class="q">A quick detour</p><div class="st huge">${a} + ${b}</div><div class="opts" style="grid-template-columns:1fr 1fr">${opts.map(o=>`<button data-o>${o}</button>`).join('')}</div></main>`);
    on('[data-leave]',leave);on('[data-o]',()=>sums(i+1));
  }
  function choose(){
    const chosen=new Set();
    screen(`${bar('Quit')}<main><p class="q">What was on the list?</p><p class="fb" id="fb">Pick ${k}</p><div class="opts" style="grid-template-columns:repeat(3,1fr);gap:8px">${shuffle([...all]).map(x=>`<button data-i="${x}" style="font-size:16px;min-height:52px">${x}</button>`).join('')}</div></main>`);
    on('[data-leave]',leave);
    on('[data-i]',e=>{const x=e.dataset.i;if(chosen.has(x))chosen.delete(x);else if(chosen.size<k)chosen.add(x);e.classList.toggle('ok',chosen.has(x));$('#fb').textContent=chosen.size<k?`Pick ${k-chosen.size} more`:'';
      if(chosen.size===k){app.querySelectorAll('[data-i]').forEach(b=>{b.onclick=null;const on_=list.includes(b.dataset.i);if(chosen.has(b.dataset.i)&&!on_){b.classList.remove('ok');b.classList.add('no')}else if(on_&&!chosen.has(b.dataset.i))b.style.borderColor=PK});
        const hit=list.filter(x=>chosen.has(x)).length;S.levels.shop=Math.max(1,Math.min(8,lvl+(hit===k?1:hit<k*.6?-1:0)));$('#fb').textContent=`${hit} of ${k}`;if(hit<k)oops();later(()=>done({g:'shop',score:hit*100+(hit===k?200:0),note:`${hit} of ${k} items.`}),2200)}});
  }
});
let ac;
const tone=(f,ms=350)=>{try{ac??=new(self.AudioContext||self.webkitAudioContext)();ac.resume();const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=f;o.type='triangle';g.gain.setValueAtTime(.18,ac.currentTime);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+ms/1000);o.connect(g).connect(ac.destination);o.start();o.stop(ac.currentTime+ms/1000)}catch(e){}};
reg('sound','Sound Steps',1,done=>{
  const pads=[[PK,262],[BL,330],[YE,392],[WH,523]],seq=[rnd(4),rnd(4)];let k=0;
  intro('sound',()=>'Four pads play a tune that grows by one note each time. Play it '+(twist('sound')?'<b>backwards</b>, last note first':'back')+'. The pads light up, so it works on silent too.','',round);
  function round(){
    seq.push(rnd(4));k=0;
    screen(`${bar('Quit',`${seq.length} notes`)}<main><div class="banner watch" id="bn"><strong>Listen</strong><span>Watch the pads</span></div><div class="grid" style="grid-template-columns:1fr 1fr">${pads.map((p,i)=>`<button data-p="${i}" aria-label="Pad ${i+1}" style="background:${p[0]};opacity:.28" disabled></button>`).join('')}</div></main>`);
    on('[data-leave]',leave);
    const b=app.querySelectorAll('[data-p]'),flash=i=>{b[i].style.opacity=1;tone(pads[i][1]);later(()=>b[i].style.opacity=.28,300)};
    seq.forEach((n,j)=>later(()=>flash(n),800+j*550));
    later(()=>{$('#bn').className='banner turn';$('#bn').innerHTML=`<strong>Your turn</strong><span>${twist('sound')?'Play it backwards':'Play it back'}</span>`;b.forEach(x=>x.disabled=false)},800+seq.length*550);
    on('[data-p]',e=>{const i=+e.dataset.p;flash(i);
      if(i!==seq[twist('sound')?seq.length-1-k:k]){oops();b.forEach(x=>x.onclick=null);const best=seq.length-1;$('#bn').innerHTML='<strong>End of the tune</strong><span></span>';return later(()=>done({g:'sound',score:best<3?0:best*best*20,note:`You played back ${best<3?0:best} notes.`}),1400)}
      if(++k===seq.length){b.forEach(x=>x.disabled=true);if(seq.length===20)return done({g:'sound',score:8000,note:'All 20 notes.'});later(round,900)}});
  }
});
