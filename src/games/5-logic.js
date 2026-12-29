/* ---------- problem solving ---------- */
const COL=[PK,BL,YE],KIND=['circle','square','triangle'];
const tile=(k,c,count,size=84)=>svg([...Array(count)].map((_,i)=>`<g transform="translate(${count===1?20:count===2?6+i*46:2+i*33} ${count===1?20:count===2?30:35}) scale(${count===1?.6:count===2?.42:.3})">${SHP[KIND[k]](paint(COL[c]))}</g>`).join(''),100,100,size);
q('rule','Rule Finder',5,{text:'Each row follows the same rules. Pick the piece that finishes the grid.',make:l=>{
  /* every feature either runs along the row, shifts each row, or stays put within a row */
  const mode=()=>{const t=rnd(l<2?2:3),o=rnd(3),s=rnd(2)+1;return t===0?(r,c)=>(o+c)%3:t===1?(r,c)=>(o+r)%3:(r,c)=>(o+c+r*s)%3};
  let fk=mode(),fc=mode();const fn=l>2?mode():()=>0;
  const f=(r,c)=>[fk(r,c),fc(r,c),fn(r,c)+1];
  const ans=f(2,2),seen=new Set([ans.join()]),opts=[ans];
  while(opts.length<4){const o=[...ans],j=rnd(l>2?3:2);o[j]=j===2?1+rnd(3):rnd(3);if(!seen.has(o.join())){seen.add(o.join());opts.push(o)}}
  shuffle(opts);
  const say=[0,1,2].slice(0,l>2?3:2).map(k=>{const g=[0,1,2].map(r=>[0,1,2].map(c=>f(r,c)[k])),name=['Shape','Colour','Number'][k];
    return g.every(r=>r[0]===r[1]&&r[1]===r[2])?`${name} stays the same along each row.`:g[0].join()===g[1].join()&&g[1].join()===g[2].join()?`${name} is the same down each column.`:`${name} takes turns: every row has one of each.`});
  const tip=`<b>Check one thing at a time.</b> ${say.join(' ')}`;
  return{tip,q:'What comes last?',answer:opts.indexOf(ans),stage:`<div class="tbl" style="grid-template-columns:repeat(3,1fr);max-width:264px">${[...Array(9)].map((_,i)=>i<8?`<div>${tile(...f(i/3|0,i%3),76)}</div>`:'<div style="color:var(--b)">?</div>').join('')}</div>`,options:opts.map(o=>tile(...o,70))}}});
const piece=(cells,fill=BL)=>{const mx=Math.min(...cells.map(c=>c[0])),my=Math.min(...cells.map(c=>c[1])),w=Math.max(...cells.map(c=>c[0]))-mx+1,h=Math.max(...cells.map(c=>c[1]))-my+1,d=Math.max(w,h);
  return svg(cells.map(([x,y])=>`<rect x="${(x-mx+(d-w)/2)*100/d+1}" y="${(y-my+(d-h)/2)*100/d+1}" width="${100/d-2}" height="${100/d-2}" fill="${fill}"/>`).join(''),100,100,84)};
const norm=c=>{const mx=Math.min(...c.map(p=>p[0])),my=Math.min(...c.map(p=>p[1]));return c.map(([x,y])=>(x-mx)+':'+(y-my)).sort().join()};
const rot=(c,t)=>{for(let i=0;i<t;i++)c=c.map(([x,y])=>[-y,x]);return c},flip=c=>c.map(([x,y])=>[-x,y]);
q('fit','Turn and Fit',5,{text:'Which piece is the same as the one on top, only turned? Watch out for mirror images.',make:l=>{
  const size=Math.min(7,4+(l>>1));let base,turns;
  do{base=[[0,0]];while(base.length<size){const[x,y]=pickOne(base),n=pickOne([[x+1,y],[x-1,y],[x,y+1],[x,y-1]]);if(!base.some(p=>p[0]===n[0]&&p[1]===n[1]))base.push(n)}
    turns=new Set([0,1,2,3].map(t=>norm(rot(base,t))))}while(turns.has(norm(flip(base)))||turns.size<4);
  const by=1+rnd(3),right=rot(base,by),wrong=sample([0,1,2,3],3).map(t=>rot(flip(base),t)),opts=shuffle([right,...wrong]);
  return{q:'Which one fits?',answer:opts.indexOf(right),stage:piece(base,PK),options:opts.map(o=>piece(o)),why:'The others are mirror images',
    tip:`<b>Turn it in your head.</b> Turn the pink piece ${['a quarter turn to the right','half way round','a quarter turn to the left'][by-1]} and it matches. The other three are mirror images.<div class="spin" style="--t:${[90,180,-90][by-1]}deg">${piece(base,PK)}</div>`}}});
/* sliding blocks on a 6x6 board; the pink one must reach the right edge */
function solve(cars){
  const cells=(c,p)=>[...Array(c.n)].map((_,i)=>c.h?c.row*6+p+i:(p+i)*6+c.row);
  const start=cars.map(c=>c.p),seen=new Map([[start.join(''),0]]),queue=[start];
  for(let q_=0;q_<queue.length&&queue.length<15000;q_++){
    const s=queue[q_],d=seen.get(s.join(''));
    if(s[0]===4)return d;
    const full=new Set();cars.forEach((c,i)=>cells(c,s[i]).forEach(x=>full.add(x)));
    cars.forEach((c,i)=>{for(const dir of[-1,1])for(let p=s[i]+dir;p>=0&&p+c.n<=6;p+=dir){const lead=dir<0?p:p+c.n-1;if(full.has(c.h?c.row*6+lead:lead*6+c.row))break;const t=[...s];t[i]=p;const k=t.join('');if(!seen.has(k)){seen.set(k,d+1);queue.push(t)}}});
  }
  return-1;
}
function jam(min){
  let best=null,bd=-1;
  for(let t=0;t<120;t++){
    const cars=[{h:1,row:2,n:2,p:0}],full=new Set([12,13]);
    for(let k=0;k<40&&cars.length<5+min;k++){const c={h:rnd(2),row:rnd(6),n:Math.random()<.3?3:2};c.p=rnd(7-c.n);if(c.h&&c.row===2)continue;
      const cs=[...Array(c.n)].map((_,i)=>c.h?c.row*6+c.p+i:(c.p+i)*6+c.row);if(cs.some(x=>full.has(x)))continue;cs.forEach(x=>full.add(x));cars.push(c)}
    const d=solve(cars);if(d>bd){bd=d;best=cars}if(d>=min)break;
  }
  return{cars:best,par:bd};
}
reg('clear','Clear the Way',5,done=>{
  let right=0,lvl=warm('clear'),R;
  intro('clear','Slide the blocks out of the way so the pink one can reach the gap on the right. Drag a block, or tap it and use the arrows. A slide of any length is one move. Using twice the best number costs a life.','',()=>{
    R=newRun(why=>{S.levels.clear=lvl;done({g:'clear',score:R.score,note:`${right} boards cleared. Level ${lvl}. ${why}`})});round()});
  function round(){
    if(R.over())return;
    const{cars,par}=jam(Math.min(9,2+lvl));const start=cars.map(c=>c.p),max=Math.max(4,par*2);let moves=0,sel=0,slid=-1,was=0;
    const draw=msg=>{
      const c=cars[sel];
      R.show(`<div class="qz"><p class="q">Free the pink block</p><p class="fb">${msg||`${moves} of ${max} moves. Best is ${par}.`}</p><div class="stage" style="border-right:6px solid var(--n);box-shadow:0 0 0 3px var(--b)">${cars.map((c,i)=>{const x=c.h?c.p:c.row,y=c.h?c.row:c.p;return`<button data-b="${i}" aria-label="Block ${i+1}" style="position:absolute;left:${x*100/6+.8}%;top:${y*100/6+.8}%;width:${(c.h?c.n:1)*100/6-1.6}%;height:${(c.h?1:c.n)*100/6-1.6}%;background:${i?BL:PK};touch-action:none;${i===sel?`box-shadow:inset 0 0 0 5px ${WH}`:''}"></button>`}).join('')}<span style="position:absolute;right:-8px;top:${2*100/6}%;height:${100/6}%;width:8px;background:${PK}"></span></div>
        <div class="two" style="margin-top:auto"><button class="alt" data-m="-1">${c.h?'← Left':'↑ Up'}</button><button class="alt" data-m="1">${c.h?'Right →':'↓ Down'}</button></div><div class="pad" style="margin:14px 0"><button class="alt" id="skip">Skip</button></div></div>`);
      let dragged=false;
      app.querySelectorAll('[data-b]').forEach(b=>b.onpointerdown=ev=>{
        const i=+b.dataset.b,k=cars[i],size=b.parentElement.clientWidth/6,at=k.h?ev.clientX:ev.clientY;let px=0;dragged=false;
        const lo=-room(i,-1)*size,hi=room(i,1)*size;
        const move=m=>{px=(k.h?m.clientX:m.clientY)-at;if(Math.abs(px)>8)dragged=true;if(dragged)b.style.transform=`translate${k.h?'X':'Y'}(${Math.max(lo,Math.min(hi,px))}px)`};
        const up=m=>{removeEventListener('pointermove',move);removeEventListener('pointerup',up);removeEventListener('pointercancel',up);if(!dragged||!b.isConnected)return;
          b.style.transform='';sel=i;const n=m.type==='pointercancel'?0:Math.round(Math.max(lo,Math.min(hi,px))/size),p=k.p+n;
          while(k.p!==p){step(Math.sign(n));if(cars[0].p===4||!moves)return}draw()};
        addEventListener('pointermove',move);addEventListener('pointerup',up);addEventListener('pointercancel',up)});
      on('[data-b]',e=>{if(dragged){dragged=false;return}sel=+e.dataset.b;draw()});
      on('[data-m]',e=>{if(!step(+e.dataset.m))oops(e)});
      on('#skip',()=>{lvl=Math.max(1,lvl-1);R.lose();if(!R.over())round()});
    };
    const free=(d)=>{const c=cars[sel],p=c.p+d,lead=d<0?p:p+c.n-1;if(p<0||p+c.n>6)return false;
      return!cars.some((o,i)=>i!==sel&&[...Array(o.n)].some((_,j)=>(o.h?o.row*6+o.p+j:(o.p+j)*6+o.row)===(c.h?c.row*6+lead:lead*6+c.row)))};
    function room(i,d){const keep=sel,c=cars[i],was_=c.p;sel=i;let n=0;while(free(d)){c.p+=d;n++}c.p=was_;sel=keep;return n}
    function step(d){
      const c=cars[sel];if(!free(d))return false;const p=c.p+d;
      /* further steps by the same block belong to the same move; going back to where it started cancels it */
      if(slid!==sel){slid=sel;was=c.p;moves++}else if(c.p===was)moves++;
      c.p=p;if(p===was)moves--;
      if(cars[0].p===4){right++;R.score+=Math.max(100,300+par*40-Math.max(0,moves-par)*20);lvl=Math.min(7,lvl+1);draw('Clear!');R.hud();app.querySelectorAll('[data-m],[data-b],#skip').forEach(b=>b.onclick=null);later(round,1100);return true}
      if(moves>max){lvl=Math.max(1,lvl-1);cars.forEach((c,i)=>c.p=start[i]);moves=0;slid=-1;draw('Too many moves. The board is reset');R.lose($('.stage'));if(R.lives<=0)later(()=>R.over(),1200);return true}
      draw();return true;
    }
    draw();
  }
});
const PEOPLE='Aroha Ben Chloe Dev Ella'.split(' ');
const perms=a=>a.length<2?[a]:a.flatMap((x,i)=>perms([...a.slice(0,i),...a.slice(i+1)]).map(r=>[x,...r]));
function lineup(k){
  const names=sample(PEOPLE,k),order=shuffle([...names]),all=perms(names),at=(p,x)=>p.indexOf(x);
  const clues=[];
  names.forEach(a=>names.forEach(b=>{if(a===b)return;
    clues.push([`${a} is somewhere left of ${b}`,p=>at(p,a)<at(p,b),2]);
    clues.push([`${a} is just left of ${b}`,p=>at(p,b)-at(p,a)===1,3]);
    if(a<b){clues.push([`${a} sits next to ${b}`,p=>Math.abs(at(p,a)-at(p,b))===1,2]);clues.push([`${a} is not next to ${b}`,p=>Math.abs(at(p,a)-at(p,b))!==1,1])}}));
  names.forEach(a=>{clues.push([`${a} is at one end`,p=>at(p,a)===0||at(p,a)===k-1,2]);clues.push([`${a} is not at an end`,p=>at(p,a)>0&&at(p,a)<k-1,1])});
  let left=all,use=[];
  for(const c of shuffle(clues.filter(c=>c[1](order)))){const f=left.filter(c[1]);if(f.length<left.length){use.push(c);left=f}if(left.length===1)break}
  /* drop any clue the others already cover */
  for(const c of[...use]){const rest=use.filter(x=>x!==c);if(all.filter(p=>rest.every(x=>x[1](p))).length===1)use=rest}
  return{names,order,clues:use.map(c=>c[0]),ok:p=>use.every(c=>c[1](p))};
}
reg('lineup','Logic Lineup',5,done=>{
  let right=0,lvl=warm('lineup'),R;
  intro('lineup','Use the clues to seat everyone in a row. Tap the names in order from left to right. Tap a seat to take a name back. A lineup that breaks a clue costs a life.','',()=>{
    R=newRun(why=>{S.levels.lineup=lvl;done({g:'lineup',score:R.score,note:`${right} lineups solved. Level ${lvl}. ${why}`})});round()});
  function round(){
    if(R.over())return;
    const k=lvl<5?4:5,L=lineup(k);let seats=[];const t0=Date.now();
    const draw=(msg,show)=>{
      const s=show||seats;
      R.show(`<div class="qz"><p class="q">Who sits where?</p><ul class="pad" style="list-style:none;margin-top:8px;font-size:17px;line-height:1.5">${L.clues.map(c=>`<li style="padding:7px 0;border-top:1px solid #2b2a5c">${c}</li>`).join('')}</ul><p class="fb">${msg||''}</p><div class="tbl seats" style="grid-template-columns:repeat(${k},1fr);margin-top:8px;width:calc(100% - 48px)">${[...Array(k)].map((_,i)=>`<button data-seat="${i}" style="font:700 15px 'Work Sans',sans-serif">${s[i]||i+1}</button>`).join('')}</div><div class="opts" style="grid-template-columns:repeat(3,1fr)">${L.names.map(x=>`<button data-n="${x}" ${s.includes(x)?'style="opacity:.3"':''}>${x}</button>`).join('')}</div><div class="two" style="margin-bottom:14px"><button class="alt" id="clr">Clear</button><button class="alt" id="skip">Skip</button></div></div>`);
      if(show)return;
      on('[data-seat]',e=>{const i=+e.dataset.seat;if(seats[i]){seats[i]=undefined;draw()}});
      on('[data-n]',e=>{const x=e.dataset.n;if(seats.includes(x))return;let i=0;while(seats[i])i++;seats[i]=x;
        if([...Array(k)].some((_,j)=>!seats[j]))return draw();
        if(L.ok(seats)){right++;R.score+=k*80+Math.max(0,120-Math.round((Date.now()-t0)/1000));lvl=Math.min(8,lvl+1);draw('Solved',seats);R.hud();return later(round,1100)}
        seats=[];draw('That breaks a clue. Try again');R.lose($('.seats'));if(R.lives<=0)later(()=>R.over(),1200)});
      on('#clr',()=>{seats=[];draw()});
      on('#skip',()=>{lvl=Math.max(1,lvl-1);draw('The answer',L.order);R.lose();later(round,2400)});
    };
    draw();
  }
});
