/* ---------- maths ---------- */
const money=c=>'$'+(c/100).toFixed(2);
const near4=(r,step,fmt)=>{const s=new Set([r]);while(s.size<4){const v=r+(1+rnd(4))*step*(rnd(2)?1:-1);if(v>0)s.add(v)}const a=shuffle([...s]);return{answer:a.indexOf(r),options:a.map(fmt)}};
/* the easier way to do the exact sum that was missed */
const short=c=>c%100?money(c):'$'+c/100;
function changeTip(c,note){
  const steps=[];let at=c;
  for(const stop of[Math.ceil(c/100)*100,Math.ceil(c/1000)*1000,note])if(stop>at&&stop<=note){steps.push([stop-at,stop]);at=stop}
  return`<b>Count up from the price.</b> Start at ${short(c)}. ${steps.map(([d,to])=>`Add ${short(d)} to reach ${short(to)}.`).join(' ')} ${steps.length>1?`Then add the jumps: ${steps.map(x=>short(x[0])).join(' + ')} = `:'The change is '}${short(note-c)}.`;
}
function offTip(p,off){
  const ten=p/10,cut=p*off/100;
  const how=off===50?`50% is half. Half of ${short(p)} is ${short(cut)}.`
    :off===25?`25% is a quarter. Halve ${short(p)} to get ${short(p/2)}, then halve again: ${short(cut)}.`
    :`10% of ${short(p)} is ${short(ten)}.${off>10?` ${off}% is ${off/10} lots of that: ${short(cut)}.`:''}`;
  return`<b>Find the discount first.</b> ${how} Then ${short(p)} − ${short(cut)} = ${short(p-cut)}.`;
}
function splitTip(total,n,each){
  const unit=each>=1000?1000:500,base=Math.floor(each/unit)*unit,rest=total-base*n;
  if(!base)return`<b>Guess a round number, then adjust.</b> ${n} × $5 = ${short(n*500)}, which is ${short(n*500-total)} too much. ${short(n*500-total)} shared by ${n} is ${short(500-each)}, so each pays $5 − ${short(500-each)} = ${short(each)}.`;
  return`<b>Take out the easy chunk.</b> ${n} × ${short(base)} = ${short(base*n)}. ${rest?`That leaves ${short(rest)}, and ${short(rest)} shared by ${n} is ${short(rest/n)}. So each pays ${short(base)} + ${short(rest/n)} = ${short(each)}.`:`That is the whole bill, so each pays ${short(each)}.`}`;
}
function totalTip(items){
  const round=items.map(x=>Math.round(x/100)*100),rs=round.reduce((a,b)=>a+b,0),r=items.reduce((a,b)=>a+b,0),d=r-rs;
  return`<b>Round, add, then fix.</b> In whole dollars: ${round.map(short).join(' + ')} = ${short(rs)}. ${d?`The real prices are ${short(Math.abs(d))} ${d>0?'more':'less'} altogether, so ${short(rs)} ${d>0?'+':'−'} ${short(Math.abs(d))} = ${short(r)}.`:`The rounding cancels out, so the total is ${short(r)}.`}`;
}
q('sums','Quick Sums',4,{rounds:10,text:'Everyday money sums: change, discounts, splitting a bill and totals. If you miss one, you will see an easier way to do it.',make:l=>{
  const t=rnd(4);let text,r,step=100,tip;
  if(t===0){const note=l<4?2000:10000,c=(l<4?rnd(36)*50+100:rnd(900)*10+500);r=note-c;text=`It costs ${money(c)}. You pay with ${money(note)}. What change?`;step=50;tip=changeTip(c,note)}
  else if(t===1){const p=(1+rnd(l<5?10:30))*1000,off=pickOne(l<3?[10,50]:[10,20,25,30,40]);r=p*(100-off)/100;text=`${off}% off ${money(p)}. What do you pay?`;tip=offTip(p,off)}
  else if(t===2){const n=2+rnd(l<4?3:5),each=(8+rnd(l<5?20:40))*(l<4?100:50);r=each;text=`A ${money(each*n)} bill, split between ${n}. Each pays?`;step=50;tip=splitTip(each*n,n,each)}
  else{const items=[...Array(l<4?3:4)].map(()=>(1+rnd(12))*50+(l>5?rnd(5)*10:0));r=items.reduce((a,b)=>a+b,0);text=`Total these: ${items.map(money).join(', ')}`;step=50;tip=totalTip(items)}
  return{q:'Work it out',stage:`<p style="font-size:24px;font-weight:700;line-height:1.5">${text}</p>`,...near4(r,step,money),why:'It was '+money(r),tip}}});
const times=(x,y)=>{const[s,b]=x<y?[x,y]:[y,x];return b>10&&b%10?`${s} × ${b} is ${s} × ${b-b%10} = ${s*(b-b%10)}, plus ${s} × ${b%10} = ${s*(b%10)}, making ${x*y}.`:`${x} × ${y} = ${x*y}.`};
const plus=(x,y)=>y%10?`${x} + ${y}: add ${y-y%10} to get ${x+y-y%10}, then ${y%10} to get ${x+y}.`:`${x} + ${y} = ${x+y}.`;
const percent=(p,n)=>{const v=p*n/100;return p===50?`50% of ${n} is half: ${v}.`:p===25?`25% of ${n} is half of half: ${v}.`:p===75?`75% of ${n} is ${n} less a quarter (${n/4}): ${v}.`:p===10?`10% of ${n} is ${n} ÷ 10: ${v}.`:`20% of ${n} is 10% (${n/10}) doubled: ${v}.`};
q('more','Which Is More',4,{seconds:60,text:'Tap the bigger one. Or for prices, the better deal. As many as you can in 60 seconds. The clock stops while you read how to solve a miss.',make:l=>{
  const t=rnd(l<3?2:4);let a,b,title='Which is more?';
  const one=()=>{if(t===0){const x=2+rnd(9+l*2),y=2+rnd(9+l*2);return rnd(2)?{v:x*y,t:`${x} × ${y}`,how:times(x,y)}:{v:x+y*3,t:`${x} + ${y*3}`,how:plus(x,y*3)}}
    if(t===1){const p=pickOne([10,20,25,50,75]),n=(1+rnd(20))*20;return{v:p*n/100,t:`${p}% of ${n}`,how:percent(p,n)}}
    if(t===2){const d=2+rnd(8),n=1+rnd(d-1);return{v:n/d,t:`${n}/${d}`,n,d}}
    const n=pickOne([2,3,4,5,6,8,10,12]),price=Math.round(n*(40+rnd(60)));const c=price/n,each=Number.isInteger(c)?c+'c':'about '+c.toFixed(1)+'c';return{v:-price/n,t:`${n} for ${money(price)}`,how:`${n} for ${money(price)}: ${price}c ÷ ${n} is ${each} each.`}};
  do{a=one();b=one()}while(Math.abs(a.v-b.v)<1e-6);if(t===3)title='Which is the better deal?';
  const win=a.v>b.v?a:b;
  const tip=t===2?`<b>Multiply across.</b> For ${a.t} and ${b.t}: ${a.n} × ${b.d} = ${a.n*b.d} goes with ${a.t}, and ${b.n} × ${a.d} = ${b.n*a.d} goes with ${b.t}. The bigger result wins, so it is ${win.t}.`
    :`<b>${t===3?'Find the price of one.':'Break each side down.'}</b> ${a.how} ${b.how} So ${win.t} ${t===3?'is cheaper each':'is more'}.`;
  return{q:title,answer:a.v>b.v?0:1,options:[a.t,b.t],cols:1,tip}}});
reg('balance','Balance',4,done=>{
  const N=4;let n=0,score=0,right=0,lvl=S.levels.balance||1;
  intro('balance','Fill the empty squares so every row and column adds up to the number at its end. Tap a square, then a number.','',round);
  function round(){
    if(n===N){S.levels.balance=lvl;return done({g:'balance',score,note:`${right} of ${N} grids solved. Level ${lvl}.`})}
    const z=lvl<6?3:4,v=[...Array(z*z)].map(()=>1+rnd(9)),holes=sample([...Array(z*z).keys()],Math.min(z*z-z,2+lvl)),have={};let sel=holes[0];const t0=Date.now();
    const sum=(idx,get)=>idx.reduce((a,i)=>a+(get(i)||0),0);
    const rows=[...Array(z)].map((_,r)=>[...Array(z)].map((_,c)=>r*z+c)),colsI=[...Array(z)].map((_,c)=>[...Array(z)].map((_,r)=>r*z+c));
    const val=i=>holes.includes(i)?have[i]:v[i];
    const lines=[...rows.map((l,i)=>[l,'Row '+(i+1)]),...colsI.map((l,i)=>[l,'Column '+(i+1)])];
    const firstStep=()=>{
      const gaps=l=>l.filter(i=>holes.includes(i)),[l,name]=lines.filter(x=>gaps(x[0]).length).sort((a,b)=>gaps(a[0]).length-gaps(b[0]).length)[0];
      const total=sum(l,i=>v[i]),known=l.filter(i=>!holes.includes(i)).map(i=>v[i]),left=total-known.reduce((a,b)=>a+b,0);
      return gaps(l).length===1?`<b>Start where there is one gap.</b> ${name} adds to ${total} and already has ${known.join(' + ')}. So its gap is ${total} − ${total-left} = ${left}.`
        :`<b>Start with the fewest gaps.</b> ${name} needs ${left} from its ${gaps(l).length} empty squares. List what could make ${left}, then test each against the other lines.`;
    };
    const draw=(msg,help,solved)=>{
      const cell=i=>holes.includes(i)?`<button data-h="${i}" class="${i===sel?'sel':'hot'}">${have[i]||''}</button>`:`<div>${v[i]}</div>`;
      const tot=l=>`<div class="dim">${sum(l,i=>v[i])}</div>`;
      screen(`${bar('Quit',`${n+1} of ${N}`)}<main><p class="q">Make it balance</p><p class="fb">${msg||''}</p><div class="st"><div class="tbl" style="grid-template-columns:repeat(${z+1},1fr)">${rows.map(r=>r.map(cell).join('')+tot(r)).join('')}${colsI.map(tot).join('')}<span style="background:none"></span></div></div><div class="opts" style="grid-template-columns:repeat(5,1fr);gap:8px">${[1,2,3,4,5,6,7,8,9].map(d=>`<button data-d="${d}">${d}</button>`).join('')}<button data-d="0" aria-label="Clear">⌫</button></div><div class="pad" style="margin-top:18px">${solved?'':'<button class="alt" id="skip">Skip</button>'}</div>${help?`<div class="how">${help}${solved?'<button class="cta" id="nxt">Got it</button>':''}</div>`:''}</main>`);
      on('[data-leave]',leave);
      on('[data-h]',e=>{sel=+e.dataset.h;draw()});
      on('[data-d]',e=>{const d=+e.dataset.d;if(d)have[sel]=d;else delete have[sel];if(d){const nx=holes.find(h=>!have[h]);if(nx!==undefined)sel=nx}
        if(holes.every(h=>have[h])){if([...rows,...colsI].every(l=>sum(l,val)===sum(l,i=>v[i]))){right++;score+=200+holes.length*40+Math.max(0,90-Math.round((Date.now()-t0)/1000));lvl=Math.min(10,lvl+1);n++;draw('Solved',null,true);app.querySelectorAll('[data-h],[data-d]').forEach(b=>b.onclick=null);return later(round,1000)}oops();return draw('Not balanced yet',firstStep())}draw()});
      on('#skip',()=>{const help=firstStep();holes.forEach(h=>have[h]=v[h]);sel=-1;lvl=Math.max(1,lvl-1);n++;draw('One answer',help,true);app.querySelectorAll('[data-h],[data-d]').forEach(b=>b.onclick=null);on('#nxt',round);auto('#nxt',12)});
    };
    draw();
  }
});
reg('path','Number Path',4,done=>{
  const N=5;let n=0,score=0,right=0,lvl=S.levels.path||1;
  intro('path','Draw a path of touching squares that adds up exactly to the target. Start anywhere. Tap the last square again to undo it.','',round);
  function round(){
    if(n===N){S.levels.path=lvl;return done({g:'path',score,note:`${right} of ${N} targets hit. Level ${lvl}.`})}
    const z=4,v=[...Array(16)].map(()=>1+rnd(lvl<4?9:15)),len=Math.min(7,3+(lvl>>1));
    const nb=i=>[i-4,i+4,i%4?i-1:-1,i%4<3?i+1:-1].filter(x=>x>=0&&x<16);
    let p;do{p=[rnd(16)];while(p.length<len){const o=nb(p[p.length-1]).filter(x=>!p.includes(x));if(!o.length)break;p.push(pickOne(o))}}while(p.length<len);
    const target=p.reduce((a,i)=>a+v[i],0);let mine=[];const t0=Date.now();
    const draw=(msg,show,help)=>{
      const tot=mine.reduce((a,i)=>a+v[i],0);
      screen(`${bar('Quit',`${n+1} of ${N}`)}<main><p class="q">Make ${target}</p><p class="fb">${msg||(tot>target?`Over by ${tot-target}. Tap the last square to undo it`:`So far: ${tot}. ${target-tot} to go`)}</p><div class="st"><div class="tbl" style="grid-template-columns:repeat(4,1fr)">${v.map((x,i)=>`<button data-c="${i}" class="${(show||mine).includes(i)?'sel':''}">${x}</button>`).join('')}</div></div>${help?`<div class="how">${help}<button class="cta" id="nxt">Got it</button></div>`:'<div class="two"><button class="alt" id="clr">Clear</button><button class="alt" id="skip">Skip</button></div>'}</main>`);
      on('[data-leave]',leave);
      if(show)return;
      on('[data-c]',e=>{const i=+e.dataset.c,last=mine[mine.length-1];
        if(i===last)mine.pop();else if(!mine.includes(i)&&(last===undefined||nb(last).includes(i)))mine.push(i);else return oops();
        if(mine.reduce((a,i)=>a+v[i],0)===target){right++;score+=150+mine.length*20+Math.max(0,90-Math.round((Date.now()-t0)/1000));lvl=Math.min(10,lvl+1);n++;draw('Got it',mine);return later(round,900)}draw();if(mine.reduce((a,i)=>a+v[i],0)>target)oops()});
      on('#clr',()=>{mine=[];draw()});
      on('#skip',()=>{lvl=Math.max(1,lvl-1);n++;let run=v[p[0]];const steps=p.slice(1).map(i=>`${run} + ${v[i]} = ${run+=v[i]}`);
        draw('One way to do it',p,`<b>Keep a running total.</b> Start at ${v[p[0]]}. ${steps.join(', then ')}. Tip: aim close with big squares, then finish with a small one.`);on('#nxt',round);auto('#nxt',12)});
    };
    draw();
  }
});
