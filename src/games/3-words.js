/* ---------- language ---------- */
const LINKS='sun:flower,light,burn|book:case,worm,mark|fire:work,place,man|foot:ball,print,step|rain:bow,coat,drop|snow:man,flake,board|hand:shake,writing,some|tooth:brush,paste,pick|water:fall,melon,proof|moon:light,walk,beam|horse:shoe,power,back|key:board,hole,ring|bed:room,time,rock|butter:fly,milk,scotch|cup:cake,board,hook|door:step,bell,mat|eye:lid,brow,sight|grass:hopper,land,roots|head:ache,line,light|jelly:fish,bean,roll|life:boat,guard,style|news:paper,letter,room|pan:cake,handle,fried|sea:shell,side,weed|star:fish,dust,board|tea:pot,spoon,cup|air:port,line,craft|back:yard,pack,bone|black:bird,board,mail|birth:day,place,mark|class:room,mate,work|day:dream,light,break|earth:quake,worm,bound|pine:apple,cone,wood|hair:brush,cut,pin|home:work,sick,town|ink:well,blot,stain|land:mark,slide,lord|night:fall,mare,gown|play:ground,mate,time|road:side,block,work|sand:paper,castle,box|ship:wreck,yard,mate|side:walk,line,show|some:one,thing,where|sweet:heart,corn,bread|time:table,less,line|wind:mill,screen,pipe|wheel:chair,barrow,house|pass:port,word,age|over:coat,board,look|out:side,fit,line|under:ground,water,stand|arm:chair,pit,band|ball:room,park,point|court:yard,room,ship|hot:dog,house,bed|lip:stick,balm,read|master:piece,mind,class|finger:print,nail,tip'.split('|').map(x=>{const[a,b]=x.split(':');return[a,b.split(',')]});
let deck=[];
q('link','Missing Link',3,{text:'One word goes in front of all three words to make new words. Find it.',make:(l,i)=>{
  if(!i)deck=sample(LINKS,LINKS.length);
  const[a,ws]=deck[i%deck.length],opts=shuffle([a,...sample(LINKS.map(x=>x[0]).filter(x=>x!==a),3)]);
  return{q:'Which word joins these?',answer:opts.indexOf(a),why:`It was ${a}: ${ws.map(w=>a+w).join(', ')}`,stage:`<div class="huge" style="font-size:30px;line-height:1.6">${ws.map(w=>'___'+w).join('<br>')}</div>`,options:opts}}});
const SHARP=[
'Which is correct?|Their going to love it.|They’re going to love it.|There going to love it.#1',
'Which is correct?|The dog wagged its tail.|The dog wagged it’s tail.#0',
'Which is correct?|I could of gone.|I could have gone.#1',
'Which is correct?|Fewer people came.|Less people came.#0',
'Which is correct?|She and I went home.|Her and me went home.#0',
'Which is correct?|You’re jacket is here.|Your jacket is here.#1',
'Which is correct?|The rain will effect the game.|The rain will affect the game.#1',
'Which is correct?|He is taller than me.|He is taller then me.#0',
'Which is correct?|I seen it yesterday.|I saw it yesterday.#1',
'Which is correct?|Each of the boys has a hat.|Each of the boys have a hat.#0',
'Which is correct?|Who’s bag is this?|Whose bag is this?#1',
'Which is correct?|Lie down and rest.|Lay down and rest.#0',
'Which is clearest?|Due to the fact that it rained, we left.|Because it rained, we left.|It being the case of rain, we left.#1',
'Which is clearest?|We will meet at noon.|We will proceed to have a meeting at noon.|A meeting will be met at noon.#0',
'Which is clearest?|At this point in time, we are full.|We are currently at present full.|We are full now.#2',
'Which is clearest?|Please reply by Friday.|It would be appreciated if a reply was made by Friday.|Replying, do it by Friday please if.#0',
'Which is clearest?|She made a decision to go.|She decided to go.|A decision to go was made by her.#1',
'Which is clearest?|The reason why is because he left.|He left, which is the reason as to why.|It happened because he left.#2',
'Which word means brief?|Concise|Lengthy|Vague|Ornate#0',
'Which word means careful with money?|Lavish|Frugal|Careless|Generous#1',
'Which word means very tired?|Exhausted|Elated|Alert|Serene#0',
'Which word means to make better?|Impair|Improve|Impose|Imply#1',
'Which word is the opposite of scarce?|Rare|Plentiful|Meagre|Thin#1',
'Which word means stubborn?|Obstinate|Flexible|Timid|Humble#0',
'Which word means honest and direct?|Sly|Candid|Coy|Evasive#1',
'Which word means to delay?|Hasten|Postpone|Cancel|Arrange#1',
'Which is spelt correctly?|Definately|Definitely|Definitly#1',
'Which is spelt correctly?|Seperate|Separate|Seperete#1',
'Which is spelt correctly?|Necessary|Neccessary|Necesary#0',
'Which is spelt correctly?|Occured|Ocurred|Occurred#2',
'Which is spelt correctly?|Accommodate|Accomodate|Acommodate#0',
'Which is spelt correctly?|Recieve|Receive|Receeve#1',
'Which is spelt correctly?|Rhythm|Rythm|Rhythym#0',
'Which is spelt correctly?|Embarass|Embarrass|Embaras#1',
'Which is spelt correctly?|Calender|Calendar|Calandar#1',
'Which is spelt correctly?|Privilege|Priviledge|Privelege#0'];
q('sharp','Sharp Sentence',3,{text:'Pick the clearest sentence, the right word or the right spelling.',make:(l,i)=>{
  if(!i)deck=sample(SHARP,SHARP.length);
  const[body,a]=deck[i%deck.length].split('#'),[title,...opts]=body.split('|'),mix=shuffle([...opts]);
  return{q:title,cols:1,answer:mix.indexOf(opts[+a]),why:'The highlighted one is best',options:mix}}});
reg('ladder','Word Ladder',3,done=>{
  const words=[...new Set(Object.keys(W.clues).concat(W.ladder.split(' ')))];
  const near=w=>words.filter(x=>x.length===w.length&&[...x].filter((c,i)=>c!==w[i]).length===1);
  let right=0,lvl=warm('ladder'),R;
  intro('ladder','Turn the first word into the last, changing one letter at a time. Take too many steps and it costs a life.','',()=>{
    R=newRun(why=>{S.levels.ladder=lvl;done({g:'ladder',score:R.score,note:`${right} ladders solved. ${why}`})});round()});
  function build(steps){
    for(let t=0;t<300;t++){const path=[pickOne(W.ladder.split(' '))];while(path.length<=steps){const nx=near(path[path.length-1]).filter(x=>!path.some(p=>p===x)&&!path.slice(0,-1).some(p=>near(p).includes(x)));if(!nx.length)break;path.push(pickOne(nx))}if(path.length===steps+1)return path}
    return['cold','cord','word','ward','warm'].slice(0,steps+1);
  }
  function round(){
    if(R.over())return;
    const path=build(Math.min(5,2+(lvl>>1))),goal=path[path.length-1];let cur=[path[0]],moves=0;const len=goal.length,max=path.length-1+3;
    const draw=msg=>{
      const w=cur[cur.length-1];
      const opts=near(w).filter(x=>!cur.includes(x));
      /* always offer one word that gets closer to the goal */
      const dist={[goal]:0},queue=[goal];for(let i=0;i<queue.length;i++)near(queue[i]).forEach(x=>{if(!(x in dist)&&!cur.includes(x)){dist[x]=dist[queue[i]]+1;queue.push(x)}});
      const next=opts.filter(x=>x in dist).sort((a,b)=>dist[a]-dist[b])[0];
      const show=shuffle([...new Set([...(next?[next]:[]),...sample(opts,6)])].slice(0,6));
      R.show(`<div class="qz"><p class="q">Reach ${goal.toUpperCase()}</p><p class="fb">${msg}</p><div class="st huge" style="font-size:28px">${cur.map(c=>c.toUpperCase()).join('<br>')}<br><span style="color:var(--dim)">…${goal.toUpperCase()}</span></div><p class="msg" style="margin-top:auto;text-align:center">${max-moves} steps left</p><div class="opts" style="grid-template-columns:repeat(3,1fr);margin-top:8px">${show.map(o=>`<button data-o="${o}">${o.toUpperCase()}</button>`).join('')}</div><div class="two" style="margin-bottom:14px"><button class="alt" id="undo">Step back</button><button class="alt" id="skip">Skip</button></div></div>`);
      on('[data-o]',e=>{const o=e.dataset.o;cur.push(o);moves++;
        if(o===goal){right++;R.score+=Math.max(100,len*120-(moves-path.length+1)*40);lvl=Math.min(6,lvl+1);draw2('Solved');R.hud();return}
        if(moves>=max){R.lose();cur=path;lvl=Math.max(1,lvl-1);return draw2('Too many steps. One way to do it')}draw('')});
      on('#undo',()=>{if(cur.length>1){cur.pop();moves++}if(moves>=max){R.lose();cur=path;return draw2('Too many steps. One way to do it')}draw('')});
      on('#skip',()=>{R.lose();cur=path;draw2('One way to do it')});
    };
    const draw2=msg=>{R.show(`<main><p class="q">${msg}</p><div class="st huge" style="font-size:32px">${cur.map(c=>c.toUpperCase()).join('<br>')}</div></main>`);later(round,msg==='Solved'?1200:2600)};
    draw('Change one letter');
  }
});
reg('cross','Mini Cross',3,done=>{
  const list=Object.keys(W.clues).filter(w=>w.length>=3&&w.length<=7);
  /* cross words into each other on a small grid */
  function make(){
    const S9=8,g={},put=[];
    const at=(x,y)=>g[x+','+y];
    const fits=(w,x,y,dx,dy)=>{
      if(x<0||y<0||x+dx*(w.length-1)>=S9||y+dy*(w.length-1)>=S9||at(x-dx,y-dy)||at(x+dx*w.length,y+dy*w.length))return false;
      let cross=0;
      for(let i=0;i<w.length;i++){const cx=x+dx*i,cy=y+dy*i,c=at(cx,cy);if(c){if(c!==w[i])return false;cross++}else if(at(cx+dy,cy+dx)||at(cx-dy,cy-dx))return false}
      return cross>0&&cross<w.length;
    };
    const add=(w,x,y,dx,dy)=>{for(let i=0;i<w.length;i++)g[(x+dx*i)+','+(y+dy*i)]=w[i];put.push({w,x,y,dx,dy})};
    const first=pickOne(list.filter(w=>w.length>=5));add(first,(S9-first.length)>>1,4,1,0);
    for(const w of shuffle([...list])){
      if(put.length===6)break;if(put.some(p=>p.w===w||p.w.startsWith(w)||w.startsWith(p.w)))continue;
      const spots=[];for(const p of put){const dx=1-p.dx,dy=1-p.dy;for(let i=0;i<p.w.length;i++)for(let j=0;j<w.length;j++)if(p.w[i]===w[j]){const x=p.x+p.dx*i-dx*j,y=p.y+p.dy*i-dy*j;if(fits(w,x,y,dx,dy))spots.push([x,y,dx,dy])}}
      if(spots.length)add(w,...pickOne(spots));
    }
    return put;
  }
  let put,cells,xs,ys,x0,y0,cols,rows,cur,pos,help,t0,solvedGrids=0,words=0,R;
  function fresh(){
    do put=make();while(put.length<5);
    xs=[];ys=[];put.forEach(p=>{xs.push(p.x,p.x+p.dx*(p.w.length-1));ys.push(p.y,p.y+p.dy*(p.w.length-1))});
    x0=Math.min(...xs);y0=Math.min(...ys);cols=Math.max(...xs)-x0+1;rows=Math.max(...ys)-y0+1;
    put.sort((a,b)=>a.y-b.y||a.x-b.x);
    cells={};put.forEach((p,n)=>[...p.w].forEach((c,i)=>{const k=(p.x+p.dx*i)+','+(p.y+p.dy*i);(cells[k]??={c,v:'',w:[]}).w.push(n);if(!i)cells[k].num??=n+1;p.k??=[];p.k.push(k)}));
    put.forEach(p=>p.num=cells[p.k[0]].num);
    cur=0;pos=0;help=0;t0=Date.now();draw();
  }
  intro('cross','Fill the small crossword. Tap a square or a clue, then type. Right words lock in. A wrong finished word costs a life.','',()=>{
    R=newRun(why=>done({g:'cross',score:R.score,note:`${words} words, ${solvedGrids} full grids. ${why}`}));fresh();
    if(capped){const me=R,tick=()=>{if(me.done)return;if(me.left()<=0)return me.end('That is your two minutes.');setTimeout(tick,1000)};tick()}});
  const solved=p=>p.k.every(k=>cells[k].v===cells[k].c);
  const clue=p=>`${p.num} ${p.dx?'across':'down'}: ${W.clues[p.w].replace('___','_____')} (${p.w.length})`;
  function draw(){
    const p=put[cur];
    R.show(`<div class="scroll"><div class="tbl xw" style="grid-template-columns:repeat(${cols},1fr);width:min(94vw,${cols*48}px,${cols*5.6}vh)">${[...Array(rows*cols)].map((_,i)=>{const k=(x0+i%cols)+','+(y0+(i/cols|0)),c=cells[k];return c?`<button data-k="${k}" class="${p.k.indexOf(k)===pos?'sel':p.k.includes(k)?'hot':''}">${c.v.toUpperCase()}${c.num?`<small>${c.num}</small>`:''}</button>`:'<span style="background:transparent"></span>'}).join('')}</div>
      <p class="pad cur">${clue(p)}</p><ul class="cl">${put.map((q,n)=>n===cur?'':`<li><button data-n="${n}" class="${solved(q)?'got':''}">${clue(q)}</button></li>`).join('')}</ul></div>
      <div class="kb">${['qwertyuiop','asdfghjkl','zxcvbnm<'].map(r=>`<div>${[...r].map(c=>`<button data-c="${c}" aria-label="${c==='<'?'Delete':c}">${c==='<'?'⌫':c.toUpperCase()}</button>`).join('')}</div>`).join('')}</div>
      <div class="two" style="margin:10px 16px 0"><button class="alt" id="nx">Next clue</button><button class="alt" id="hint">Hint</button></div>`);
    app.classList.add('word');
    on('[data-k]',e=>{const c=cells[e.dataset.k];cur=c.w.includes(cur)&&put[cur].k[pos]!==e.dataset.k?cur:c.w[(c.w.indexOf(cur)+1)%c.w.length];pos=put[cur].k.indexOf(e.dataset.k);draw()});
    on('[data-n]',e=>{cur=+e.dataset.n;pos=Math.max(0,put[cur].k.findIndex(k=>!cells[k].v));draw()});
    on('[data-c]',e=>type(e.dataset.c));
    on('#nx',advance);
    on('#hint',()=>{const k=p.k.find(k=>cells[k].v!==cells[k].c);if(k){help++;R.score=Math.max(0,R.score-30);cells[k].v=cells[k].c}after()});
    document.onkeydown=e=>{if(e.key==='Backspace')type('<');else if(/^[a-z]$/i.test(e.key))type(e.key.toLowerCase())};
  }
  const locked=k=>cells[k].w.some(n=>solved(put[n]));
  function type(c){
    const p=put[cur];
    if(c==='<'){if(!cells[p.k[pos]].v&&pos)pos--;if(!locked(p.k[pos]))cells[p.k[pos]].v='';return draw()}
    if(!locked(p.k[pos]))cells[p.k[pos]].v=c;
    if(pos<p.k.length-1)pos++;after();
  }
  function advance(){for(let i=1;i<=put.length;i++){const n=(cur+i)%put.length;if(!solved(put[n])){cur=n;break}}pos=Math.max(0,put[cur].k.findIndex(k=>!cells[k].v));draw()}
  function after(){
    put.forEach(q=>{if(!q.scored&&solved(q)){q.scored=true;words++;R.score+=150}});
    if(put.every(solved)){solvedGrids++;R.score+=Math.max(0,300-Math.round((Date.now()-t0)/1000));draw();if(!R.over())later(fresh,1200);return}
    const p=put[cur];if(solved(p))return advance();
    draw();
    /* a life for a wrong word, not one for every letter typed after it */
    const full=p.k.every(k=>cells[k].v);if(full&&!p.told){R.lose($('.cur'));if(R.lives<=0)return R.over()}p.told=full;
  }
});
