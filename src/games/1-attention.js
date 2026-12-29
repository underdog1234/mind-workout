/* ---------- speed, attention and memory ---------- */
const PK='#ff4f9f',BL='#7f9bff',WH='#f4f2ff',YE='#ffd84a',NV='#0c0d1f';
const fishP='<path d="M8 50C24 24 56 24 74 50C56 76 24 76 8 50Z"/><path d="M70 50L94 30V70Z"/><circle cx="24" cy="44" r="6" fill="#0c0d1f"/>';
/* three ways to be odd: facing the other way, a different tail, or swimming at a slant */
const fish=tail=>`<path d="M8 50C24 24 56 24 74 50C56 76 24 76 8 50Z"/>${tail?'<circle cx="82" cy="50" r="15"/>':'<path d="M70 50L94 30V70Z"/>'}<circle cx="24" cy="44" r="6" fill="#0c0d1f"/>`;
q('odd','Odd Spot',0,{text:'One fish is different. It may face the other way, have a different tail or swim at a slant. Tap it as fast as you can.',make:l=>{
  const n=Math.min(30,12+l*3),a=rnd(n),dir=rnd(2),how=rnd(l<2?1:3),upside=twist('odd')?180:0;
  return{q:'Find the odd one out',cols:l<4?4:5,cls:'dense',answer:a,limit:Math.max(3500,9000-l*550),why:['It faced the other way','Its tail was different','It swam at a slant'][how],
    options:[...Array(n)].map((_,i)=>{const odd=i===a,turn=upside+(how===2&&odd?32:rnd(13)-6);
      return`<svg viewBox="0 0 100 100" style="transform:scaleX(${(how===0&&odd)!==!!dir?-1:1}) rotate(${turn}deg)" fill="${[PK,BL,WH][l>3&&how===0?rnd(3):0]}">${fish(how===1&&odd)}</svg>`})}}});
reg('firefly','Firefly Trail',0,done=>{
  let lvl=warm('firefly'),right=0,R;
  intro('firefly','Some fireflies glow at the start. Keep your eyes on them while they all move, then tap the ones that glowed.','',()=>{
    R=newRun(why=>{S.levels.firefly=lvl;done({g:'firefly',score:R.score,note:`${right} rounds perfect. Level ${lvl}. ${why}`})});round()});
  function round(){
    if(R.over())return;
    const k=Math.min(5,2+(lvl>2)+(lvl>5)),total=Math.min(12,7+(lvl>>1)),speed=12+lvl*3;
    const f=[...Array(total)].map((_,i)=>({x:12+(i%4)*25+rnd(6),y:14+(i/4|0)*30+rnd(8),a:Math.random()*7}));
    R.show(`<main><h2 class="pad" id="q">Watch the glowing ones</h2><div class="stage" id="st">${f.map((_,i)=>`<button class="spot" data-f="${i}" aria-label="Firefly ${i+1}" disabled></button>`).join('')}</div></main>`);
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
    on('[data-f]',e=>{const i=+e.dataset.f;if(chosen.includes(i))return;chosen.push(i);e.style.background=i<k?PK:NV;if(i<k)hit++;else e.style.borderStyle='dashed';
      if(chosen.length===k){els.forEach((x,j)=>{x.disabled=true;if(j<k)x.style.borderColor=WH});R.score+=hit*(40+lvl*10);
        if(hit===k){right++;R.score+=100;lvl=Math.min(10,lvl+1);R.hud();$('#q').textContent='All of them'}else{lvl=Math.max(1,lvl-1);R.lose($('#st'));$('#q').textContent=`${hit} of ${k}. The white rings were yours`}later(round,hit===k?1200:2400)}});
  }
});
reg('hold','Hold Fire',0,done=>{
  let n=0,hits=0,slips=0,times=[],R;
  intro('hold',()=>`Tap the big pad for every shape, as fast as you can.<br><br>But when you see the <b>${twist('hold')?'circle':'square'}</b>, hold back.`,'',()=>{
    R=newRun(why=>{const avg=times.length?Math.round(times.reduce((a,b)=>a+b,0)/times.length):0;done({g:'hold',score:R.score,note:`${hits} quick taps, ${slips} slips. Average ${avg} ms. ${why}`})});
    R.show(`<main><p class="q">Tap, unless it is a ${twist('hold')?'circle':'square'}</p><div class="st" id="st" style="min-height:190px"></div><p class="fb" id="fb" style="text-align:center"></p><div class="pad" style="margin-top:auto"><button class="cta" id="tap" style="min-height:150px">Tap</button></div></main>`);
    let live_=null;
    const miss=t=>{R.lose($('#st'));$('#fb').textContent=t};
    $('#tap').onpointerdown=()=>{if(!live_||live_.tapped)return;live_.tapped=true;const ms=Date.now()-live_.t;if(live_.stop){slips++;miss(twist('hold')?'That was a circle':'That was a square')}else{times.push(ms);$('#fb').textContent=ms+' ms'}};
    later(show,900);
    function show(){
      if(R.over())return;
      const stop=Math.random()<.22,sq=`<rect x="15" y="15" width="70" height="70" fill="${WH}"/>`,ci=`<circle cx="50" cy="50" r="38" fill="${PK}"/>`,bad=twist('hold')?ci:sq,good=twist('hold')?sq:ci;
      live_={t:Date.now(),stop,tapped:false};
      $('#st').innerHTML=svg(stop?bad:pickOne([good,`<path d="M50 10L90 85H10Z" fill="${BL}"/>`,`<path d="M50 8L92 50L50 92L8 50Z" fill="${YE}"/>`]),100,100,180);
      later(()=>{const r=live_;live_=null;if(r.stop){if(!r.tapped){R.score+=60;$('#fb').textContent='Well held'}}else if(r.tapped){hits++;R.score+=Math.max(20,Math.round((900-times[times.length-1])/6))}else miss('Too slow');
        R.hud();n++;$('#st').innerHTML='';later(show,250+rnd(400))},Math.max(420,900-n*7));
    }
  });
});
const SYM=['<circle cx="50" cy="50" r="30"/>','<rect x="22" y="22" width="56" height="56"/>','<path d="M50 16L86 80H14Z"/>','<path d="M50 12L88 50L50 88L12 50Z"/>','<path d="M36 14h28v22h22v28H64v22H36V64H14V36h22Z"/>','<path d="M50 10l10 28 30 2-23 19 8 30-25-17-25 17 8-30-23-19 30-2z"/>'];
let codeKey=[];
q('code','Code Match',0,{text:'A key shows which number goes with each shape. Find the shape in the key and tap its number before the bar runs out.',make:(l,i)=>{
  if(!i)codeKey=sample([1,2,3,4,5,6,7,8,9],6);
  const k=Math.min(6,4+(l>2)+(l>4)),s=rnd(k);
  return{recap:'',noRecap:1,q:'Which number?',cols:3,answer:s,limit:Math.max(2200,7000-l*450),stage:`<div class="tbl" style="grid-template-columns:repeat(${k},1fr)">${SYM.slice(0,k).map(x=>`<div>${svg(`<g fill="${WH}">${x}</g>`,100,100,34)}</div>`).join('')}${codeKey.slice(0,k).map(d=>`<div style="color:${YE}">${d}</div>`).join('')}</div><div style="margin-top:16px">${svg(`<g fill="${PK}">${SYM[s]}</g>`,100,100,96)}</div>`,options:codeKey.slice(0,k).map(String)}}});
/* memory */
let trail=[];
q('back','Step Back',1,{text:'Shapes appear one at a time. Is this one the same as the shape 2 before it? Tap Same or Different. As you improve, it looks further back.',make:(l,i)=>{
  if(!i)trail=[];
  const n=l<4?2:l<7?3:4;
  while(trail.length<n)trail.push(rnd(6));
  const match=Math.random()<.35,target=trail[trail.length-n];
  let s=match?target:rnd(6);if(!match&&s===target)s=(s+1)%6;
  const lead=i?null:trail.slice(0,n);trail.push(s);
  return{recap:'',noRecap:1,q:`Same as ${n} back?`,answer:match?0:1,options:['Same','Different'],why:match?'It was the same':'It was different',
    stage:svg(`<g fill="${PK}">${SYM[s]}</g>`,100,100,170),
    show:lead&&{q:'Remember these, in order',ms:n*1100+600,html:`<div class="lead">${lead.map((x,k)=>`<figure>${svg(`<g fill="${BL}">${SYM[x]}</g>`,100,100,72)}<figcaption>${k+1}</figcaption></figure>`).join('')}</div>`}}}});
const NAMES='Aroha Ben Chloe Dev Ella Finn Grace Hemi Isla Jack Kiri Liam Mia Nikau Olive Priya Quinn Ravi Sofia Tane Uma Vince Wiremu Zara Mason Leilani Oscar Ruby'.split(' ');
const face=f=>svg(`<circle cx="50" cy="54" r="36" fill="${f[0]}"/>${['<path d="M14 50C10 6 90 6 86 50C70 24 30 24 14 50Z"/>','<path d="M16 56V30Q50 -4 84 30V56L74 30H26Z"/>','<circle cx="28" cy="24" r="15"/><circle cx="50" cy="17" r="16"/><circle cx="72" cy="24" r="15"/>','<path d="M20 34Q50 -10 80 34Z"/><rect x="14" y="30" width="72" height="8"/>'][f[1]].replace(/\/>/g,` fill="${f[2]}"/>`)}<circle cx="38" cy="50" r="4" fill="${NV}"/><circle cx="62" cy="50" r="4" fill="${NV}"/>${f[3]?`<g fill="none" stroke="${NV}" stroke-width="3"><circle cx="38" cy="50" r="10"/><circle cx="62" cy="50" r="10"/><path d="M48 50h4"/></g>`:''}<path d="${['M36 68Q50 82 64 68','M38 72H62','M40 74Q50 66 60 74'][f[4]]}" fill="none" stroke="${NV}" stroke-width="4"/>`,100,100,120);
reg('face','Name That Face',1,done=>{
  let lvl=warm('face'),right=0,R;
  const HAIR=[PK,BL,YE,WH];
  intro('face','Meet some people and learn their names. Then put a name to each face. Each group is bigger than the last.','',()=>{
    R=newRun(why=>{S.levels.face=lvl;done({g:'face',score:R.score,note:`${right} names right. ${why}`})});group()});
  function group(){
    if(R.over())return;
    const k=Math.min(8,3+(lvl>>1)),names=sample(NAMES,k);
    /* no two share both hair style and colour, so every face differs at a glance */
    const looks=sample([...Array(16).keys()],k);
    const faces=looks.map((x,i)=>[['#f2c9a0','#d99a6c','#a86d45','#f7dcc0'][(i+rnd(2))%4],x%4,HAIR[x/4|0],i%3===0?1:0,rnd(3)]);
    const order=shuffle([...Array(k).keys()]);let i=0,n=0,clean=true;
    const meet=()=>{if(i===k)return ask();R.show(`<main><div class="center">${face(faces[i])}<h1 style="margin-top:14px">${names[i]}</h1><p class="msg">${i+1} of ${k}</p></div></main>`);i++;later(meet,2600)};
    function ask(){
      if(R.lives<=0)return R.over();
      if(n===k){lvl=Math.max(1,Math.min(10,lvl+(clean?2:0)));return group()}
      const who=order[n],opts=shuffle([who,...sample([...Array(k).keys()].filter(x=>x!==who),Math.min(3,k-1))]);
      R.show(`<div class="qz"><p class="q">Who is this?</p><p class="fb" id="fb"></p><div class="st">${face(faces[who])}</div><div class="opts" style="grid-template-columns:1fr 1fr">${opts.map(o=>`<button data-o="${o}">${names[o]}</button>`).join('')}</div></div>`);
      on('[data-o]',e=>{app.querySelectorAll('[data-o]').forEach(b=>b.onclick=null);const ok=+e.dataset.o===who;app.querySelector(`[data-o="${who}"]`).classList.add('ok');
        if(!ok){clean=false;e.classList.add('no');R.lose(e)}else{right++;R.score+=150+k*20;R.hud()}
        $('#fb').textContent=ok?'Right':'That is '+names[who];n++;later(ask,ok?700:1800)});
    }
    meet();
  }
});
const FOOD={milk:'🥛',bread:'🍞',eggs:'🥚',apples:'🍎',rice:'🍚',cheese:'🧀',butter:'🧈',carrots:'🥕',onions:'🧅',coffee:'☕',honey:'🍯',bananas:'🍌',yoghurt:'🍦',chicken:'🍗',pasta:'🍝',lemons:'🍋',soap:'🧼',flour:'🌾',tomatoes:'🍅',potatoes:'🥔',juice:'🧃',jam:'🍓',tuna:'🐟',beans:'🫘',oats:'🥣',pears:'🍐',garlic:'🧄',sugar:'🍬',salt:'🧂',peas:'🟢'};
const food=x=>`<i aria-hidden="true">${FOOD[x]}</i>`;
const ITEMS='milk bread eggs apples rice cheese butter carrots onions coffee honey bananas yoghurt chicken pasta lemons soap flour tomatoes potatoes juice jam tuna beans oats pears garlic sugar salt peas'.split(' ');
reg('shop','Shopping Run',1,done=>{
  let lvl=warm('shop'),right=0,R;
  intro('shop','Memorise a shopping list. Do a few sums, then pick the list out again. Each list is longer than the last, and every wrong pick costs a life.','',()=>{
    R=newRun(why=>{S.levels.shop=lvl;done({g:'shop',score:R.score,note:`${right} items remembered. ${why}`})});trip()});
  function trip(){
    if(R.over())return;
    const k=Math.min(12,4+lvl),all=sample(ITEMS,Math.min(ITEMS.length,k*2)),list=all.slice(0,k);let gone=false;
    R.show(`<main><p class="q">Your list: ${k} things</p><ul class="pad" style="columns:2;list-style:none;margin-top:16px;font-size:22px;font-weight:700;line-height:2">${list.map(x=>`<li data-item="${x}">${food(x)} ${x}</li>`).join('')}</ul><div class="pad" style="margin-top:auto"><button class="cta" id="go">I’ve got it</button></div></main>`);
    const next=()=>{if(!gone){gone=true;sums(0)}};on('#go',next);later(next,k*3000);
    function sums(i){
      if(i===3)return choose();
      const a=3+rnd(15),b=2+rnd(12),r=a+b,opts=shuffle([r,r+1+rnd(3),r-1-rnd(3),r+10]);
      R.show(`<div class="qz"><p class="q">A quick detour</p><div class="st huge">${a} + ${b}</div><div class="opts" style="grid-template-columns:1fr 1fr">${opts.map(o=>`<button data-o>${o}</button>`).join('')}</div></div>`);
      on('[data-o]',()=>sums(i+1));
    }
    function choose(){
      let picked=0,hit=0;
      R.show(`<div class="qz"><p class="q">What was on the list?</p><p class="fb" id="fb">Pick ${k}</p><div class="opts" style="grid-template-columns:repeat(3,1fr);gap:8px">${shuffle([...all]).map(x=>`<button data-i="${x}" class="food">${food(x)}<span>${x}</span></button>`).join('')}</div></div>`);
      const over=()=>{app.querySelectorAll('[data-i]').forEach(b=>{b.onclick=null;if(list.includes(b.dataset.i)&&!b.classList.contains('ok')){b.classList.add('missed');b.querySelector('span').textContent='+ '+b.dataset.i}});
        const clean=hit===k;if(clean){R.score+=200;lvl=Math.min(8,lvl+1);R.hud()}$('#fb').textContent=clean?'All of them':`${hit} of ${k}. The dashed ones were missed`;later(trip,clean?1400:3000)};
      on('[data-i]',e=>{const x=e.dataset.i;e.onclick=null;picked++;
        if(list.includes(x)){e.classList.add('ok');e.querySelector('span').textContent='✓ '+x;hit++;right++;R.score+=100;R.hud()}else{e.classList.add('no');e.querySelector('span').textContent='✕ '+x;R.lose(e)}
        $('#fb').textContent=picked<k?`Pick ${k-picked} more`:'';if(picked===k||R.lives<=0)over()});
    }
  }
});
let ac;
const tone=(f,ms=350)=>{try{ac??=new(self.AudioContext||self.webkitAudioContext)();ac.resume();const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=f;o.type='triangle';g.gain.setValueAtTime(.18,ac.currentTime);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+ms/1000);o.connect(g).connect(ac.destination);o.start();o.stop(ac.currentTime+ms/1000)}catch(e){}};
reg('sound','Sound Steps',1,done=>{
  const pads=[[PK,262],[BL,330],[YE,392],[WH,523]],seq=[rnd(4),rnd(4)];let k=0,best=0,R;
  intro('sound',()=>'Four pads play a tune that grows by one note each time. Play it '+(twist('sound')?'<b>backwards</b>, last note first':'back')+'. The pads light up, so it works on silent too. After a slip the same tune plays again.','',()=>{
    R=newRun(why=>done({g:'sound',score:R.score,note:`You played back ${best} notes. ${why}`}));round(true)});
  function round(grow){
    if(R.over())return;
    if(grow)seq.push(rnd(4));k=0;
    R.show(`<main><div class="banner watch" id="bn"><strong>Listen</strong><span>Watch the pads</span></div><div class="grid" style="grid-template-columns:1fr 1fr">${pads.map((p,i)=>`<button data-p="${i}" aria-label="Pad ${i+1}" style="background:${p[0]};opacity:.28" disabled></button>`).join('')}</div><p class="msg" style="text-align:center">${seq.length} notes</p></main>`);
    const b=app.querySelectorAll('[data-p]'),flash=i=>{b[i].style.opacity=1;tone(pads[i][1]);later(()=>b[i].style.opacity=.28,300)};
    seq.forEach((n,j)=>later(()=>flash(n),800+j*550));
    later(()=>{$('#bn').className='banner turn';$('#bn').innerHTML=`<strong>Your turn</strong><span>${twist('sound')?'Play it backwards':'Play it back'}</span>`;b.forEach(x=>x.disabled=false)},800+seq.length*550);
    on('[data-p]',e=>{const i=+e.dataset.p;flash(i);
      if(i!==seq[twist('sound')?seq.length-1-k:k]){R.lose(e);b.forEach(x=>x.onclick=null);$('#bn').className='banner wait';$('#bn').innerHTML=`<strong>Not quite</strong><span>${R.lives?'Listen again':''}</span>`;return later(()=>round(false),1500)}
      if(++k===seq.length){b.forEach(x=>x.disabled=true);best=seq.length;R.score+=seq.length*40;R.hud();if(seq.length===20)return R.end('All 20 notes.');later(()=>round(true),900)}});
  }
});
