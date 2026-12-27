/* ---------- maths ---------- */
const money=c=>'$'+(c/100).toFixed(2);
const near4=(r,step,fmt)=>{const s=new Set([r]);while(s.size<4){const v=r+(1+rnd(4))*step*(rnd(2)?1:-1);if(v>0)s.add(v)}const a=shuffle([...s]);return{answer:a.indexOf(r),options:a.map(fmt)}};
q('sums','Quick Sums',4,{rounds:10,text:'Everyday money sums: change, discounts, splitting a bill and totals.',make:l=>{
  const t=rnd(4);let text,r,step=100;
  if(t===0){const note=l<4?2000:10000,c=(l<4?rnd(36)*50+100:rnd(900)*10+500);r=note-c;text=`It costs ${money(c)}. You pay with ${money(note)}. What change?`;step=50}
  else if(t===1){const p=(1+rnd(l<5?10:30))*1000,off=pickOne(l<3?[10,50]:[10,20,25,30,40]);r=p*(100-off)/100;text=`${off}% off ${money(p)}. What do you pay?`}
  else if(t===2){const n=2+rnd(l<4?3:5),each=(8+rnd(l<5?20:40))*(l<4?100:50);r=each;text=`A ${money(each*n)} bill, split between ${n}. Each pays?`;step=50}
  else{const items=[...Array(l<4?3:4)].map(()=>(1+rnd(12))*50+(l>5?rnd(5)*10:0));r=items.reduce((a,b)=>a+b,0);text=`Total these: ${items.map(money).join(', ')}`;step=50}
  return{q:'Work it out',stage:`<p style="font-size:24px;font-weight:700;line-height:1.5">${text}</p>`,...near4(r,step,money),why:'It was '+money(r)}}});
const frac=(n,d)=>({v:n/d,t:`${n}/${d}`});
q('more','Which Is More',4,{seconds:60,text:'Tap the bigger one. Or for prices, the better deal. As many as you can in 60 seconds.',make:l=>{
  const t=rnd(l<3?2:4);let a,b,title='Which is more?';
  const one=()=>{if(t===0){const x=2+rnd(9+l*2),y=2+rnd(9+l*2);return rnd(2)?{v:x*y,t:`${x} × ${y}`}:{v:x+y*3,t:`${x} + ${y*3}`}}
    if(t===1){const p=pickOne([10,20,25,50,75]),n=(1+rnd(20))*20;return{v:p*n/100,t:`${p}% of ${n}`}}
    if(t===2){const d=2+rnd(8);return frac(1+rnd(d-1),d)}
    const n=pickOne([2,3,4,5,6,8,10,12]),each=(40+rnd(60))/100;const price=Math.round(n*each*100);return{v:-price/n,t:`${n} for ${money(price)}`}};
  do{a=one();b=one()}while(Math.abs(a.v-b.v)<1e-6);if(t===3)title='Which is the better deal?';
  return{q:title,answer:a.v>b.v?0:1,options:[a.t,b.t],cols:1}}});
reg('balance','Balance',4,done=>{
  const N=4;let n=0,score=0,right=0,lvl=S.levels.balance||1;
  intro('balance','Fill the empty squares so every row and column adds up to the number at its end. Tap a square, then a number.','',round);
  function round(){
    if(n===N){S.levels.balance=lvl;return done({g:'balance',score,note:`${right} of ${N} grids solved. Level ${lvl}.`})}
    const z=lvl<6?3:4,v=[...Array(z*z)].map(()=>1+rnd(9)),holes=sample([...Array(z*z).keys()],Math.min(z*z-z,2+lvl)),have={};let sel=holes[0];const t0=Date.now();
    const sum=(idx,get)=>idx.reduce((a,i)=>a+(get(i)||0),0);
    const rows=[...Array(z)].map((_,r)=>[...Array(z)].map((_,c)=>r*z+c)),colsI=[...Array(z)].map((_,c)=>[...Array(z)].map((_,r)=>r*z+c));
    const val=i=>holes.includes(i)?have[i]:v[i];
    const draw=msg=>{
      const cell=i=>holes.includes(i)?`<button data-h="${i}" class="${i===sel?'sel':'hot'}">${have[i]||''}</button>`:`<div>${v[i]}</div>`;
      const tot=l=>`<div class="dim">${sum(l,i=>v[i])}</div>`;
      screen(`${bar('Quit',`${n+1} of ${N}`)}<main><p class="q">Make it balance</p><p class="fb">${msg||''}</p><div class="st"><div class="tbl" style="grid-template-columns:repeat(${z+1},1fr)">${rows.map(r=>r.map(cell).join('')+tot(r)).join('')}${colsI.map(tot).join('')}<span style="background:none"></span></div></div><div class="opts" style="grid-template-columns:repeat(5,1fr);gap:8px">${[1,2,3,4,5,6,7,8,9].map(d=>`<button data-d="${d}">${d}</button>`).join('')}<button data-d="0" aria-label="Clear">⌫</button></div><div class="pad" style="margin-top:18px"><button class="alt" id="skip">Skip</button></div></main>`);
      on('[data-leave]',leave);
      on('[data-h]',e=>{sel=+e.dataset.h;draw()});
      on('[data-d]',e=>{const d=+e.dataset.d;if(d)have[sel]=d;else delete have[sel];if(d){const nx=holes.find(h=>!have[h]);if(nx!==undefined)sel=nx}
        if(holes.every(h=>have[h])){if([...rows,...colsI].every(l=>sum(l,val)===sum(l,i=>v[i]))){right++;score+=200+holes.length*40+Math.max(0,90-Math.round((Date.now()-t0)/1000));lvl=Math.min(10,lvl+1);n++;draw('Solved');app.querySelectorAll('[data-h],[data-d]').forEach(b=>b.onclick=null);return later(round,1000)}return draw('Not balanced yet')}draw()});
      on('#skip',()=>{holes.forEach(h=>have[h]=v[h]);lvl=Math.max(1,lvl-1);n++;draw('One answer');app.querySelectorAll('[data-h],[data-d],#skip').forEach(b=>b.onclick=null);later(round,1800)});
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
    const draw=(msg,show)=>{
      const tot=mine.reduce((a,i)=>a+v[i],0);
      screen(`${bar('Quit',`${n+1} of ${N}`)}<main><p class="q">Make ${target}</p><p class="fb">${msg||'So far: '+tot}</p><div class="st"><div class="tbl" style="grid-template-columns:repeat(4,1fr)">${v.map((x,i)=>`<button data-c="${i}" class="${(show||mine).includes(i)?'sel':''}">${x}</button>`).join('')}</div></div><div class="two"><button class="alt" id="clr">Clear</button><button class="alt" id="skip">Skip</button></div></main>`);
      on('[data-leave]',leave);
      if(show)return;
      on('[data-c]',e=>{const i=+e.dataset.c,last=mine[mine.length-1];
        if(i===last)mine.pop();else if(!mine.includes(i)&&(last===undefined||nb(last).includes(i)))mine.push(i);else return;
        if(mine.reduce((a,i)=>a+v[i],0)===target){right++;score+=150+mine.length*20+Math.max(0,90-Math.round((Date.now()-t0)/1000));lvl=Math.min(10,lvl+1);n++;draw('Got it',mine);return later(round,900)}draw()});
      on('#clr',()=>{mine=[];draw()});
      on('#skip',()=>{lvl=Math.max(1,lvl-1);n++;draw('One way to do it',p);later(round,1800)});
    };
    draw();
  }
});
