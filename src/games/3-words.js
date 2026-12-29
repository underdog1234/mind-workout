/* ---------- language ---------- */
const LINKS='sun:flower,light,burn|book:case,worm,mark|fire:work,place,man|foot:ball,print,step|rain:bow,coat,drop|snow:man,flake,board|hand:shake,writing,some|tooth:brush,paste,pick|water:fall,melon,proof|moon:light,walk,beam|horse:shoe,power,back|key:board,hole,ring|bed:room,time,rock|butter:fly,milk,scotch|cup:cake,board,hook|door:step,bell,mat|eye:lid,brow,sight|grass:hopper,land,roots|head:ache,line,light|jelly:fish,bean,roll|life:boat,guard,style|news:paper,letter,room|pan:cake,handle,fried|sea:shell,side,weed|star:fish,dust,board|tea:pot,spoon,cup|air:port,line,craft|back:yard,pack,bone|black:bird,board,mail|birth:day,place,mark|class:room,mate,work|day:dream,light,break|earth:quake,worm,bound|pine:apple,cone,wood|hair:brush,cut,pin|home:work,sick,town|ink:well,blot,stain|land:mark,slide,lord|night:fall,mare,gown|play:ground,mate,time|road:side,block,work|sand:paper,castle,box|ship:wreck,yard,mate|side:walk,line,show|some:one,thing,where|sweet:heart,corn,bread|time:table,less,line|wind:mill,screen,pipe|wheel:chair,barrow,house|pass:port,word,age|over:coat,board,look|out:side,fit,line|under:ground,water,stand|arm:chair,pit,band|ball:room,park,point|court:yard,room,ship|hot:dog,house,bed|lip:stick,balm,read|master:piece,mind,class|finger:print,nail,tip|after:noon,math,taste|any:one,thing,where|every:one,body,day|boat:house,yard,man|bath:room,tub,robe|blue:berry,print,bell|brain:storm,wave,wash|break:fast,down,through|camp:fire,site,ground|car:pet,go,ton|check:list,point,mate|corn:flakes,field,flour|country:side,man,woman|cross:road,word,bow|dish:cloth,washer,water|down:hill,stairs,pour|draw:back,bridge,string|drive:way,shaft,thru|drum:stick,beat,roll|farm:house,yard,land|feed:back,bag,lot|flag:pole,ship,stone|flash:light,back,card|fore:cast,head,ground|frame:work,up,less|gate:way,post,crash|gold:fish,mine,smith|grand:son,stand,parent|green:house,grocer,stone|guide:book,line,post|gun:powder,shot,fire|half:way,time,back|hall:mark,way,stand|heart:beat,break,felt|high:way,light,land|honey:comb,moon,dew|ice:berg,cap,breaker|jack:pot,knife,daw|jaw:bone,line,breaker|king:dom,fisher,pin|lady:bird,like,finger|lamp:shade,post,light|light:house,weight,ning|long:boat,hand,bow|main:land,stream,sail|milk:man,shake,maid|motor:bike,way,boat|neck:lace,tie,line|note:book,pad,worthy|nut:shell,meg,cracker|off:spring,shore,side|pad:lock,dock,dle|pay:roll,day,ment|pea:nut,cock,pod|pop:corn,gun,over|port:hole,folio,able|post:card,man,code|rail:way,road,line|red:wood,head,breast|sail:boat,cloth,fish|salt:water,bush,cellar|scare:crow,monger,dy|shoe:lace,horn,string|shop:keeper,lifter,front|sky:line,light,diver|slow:down,coach,poke|space:ship,craft,suit|stock:pile,room,market|sweat:shirt,band,shop|sword:fish,play,sman|table:spoon,cloth,ware|tail:gate,light,spin|team:mate,work,ster|thunder:storm,bolt,clap|tide:mark,way,line|tip:toe,off,top|toe:nail,hold,cap|tool:box,kit,bar|top:coat,soil,most|town:ship,house,hall|tree:house,top,line|turn:over,table,stile|up:hill,stairs,set|wall:paper,flower,nut|war:ship,fare,den|wash:room,stand,board|watch:dog,man,tower|week:end,day,night|wild:life,fire,cat|wood:land,pecker,work|work:shop,man,out|bag:pipe,ful,gage|bare:foot,back,ly|bee:hive,line,keeper|bull:dog,frog,dozer|bus:load,man,boy|candle:stick,light,wick|clock:wise,work,maker|cow:boy,shed,hide|dead:line,lock,pan|dust:bin,pan,man|ear:ring,drum,phone|egg:shell,plant,cup|fish:hook,net,monger|fox:glove,hole,hound|fruit:cake,less,ful|hay:stack,loft,fever|house:hold,boat,keeper|lime:stone,light,ade|lock:smith,down,jaw|love:bird,sick,ly|man:hole,kind,power|net:work,ball,ting|oat:meal,cake,en|paint:brush,work,ball|pig:tail,sty,let|quick:sand,silver,step|rose:mary,bud,wood|run:way,off,down|sheep:dog,skin,fold|sign:post,board,age|silver:ware,smith,fish|skate:board,park,r|soap:box,stone,suds|spear:mint,head,fish|sports:man,wear,car|steam:boat,ship,roller|sugar:cane,loaf,plum|summer:time,house,sault|swim:suit,wear,mer|take:off,over,away|tight:rope,wad,fisted|wheat:meal,germ,field|white:wash,board,bait|yard:stick,arm,age'.split('|').map(x=>{const[a,b]=x.split(':');return[a,b.split(',')]});
let deck=[];
q('link','Missing Link',3,{text:'One word goes in front of all three words to make new words. Find it.',make:(l,i)=>{
  if(!i)deck=sample(LINKS,LINKS.length);
  const[a,ws]=deck[i%deck.length],known=new Set(LINKS.flatMap(([h,t])=>t.map(w=>h+w))),
    /* a wrong choice must not also make words with these three */
    opts=shuffle([a,...sample(LINKS.map(x=>x[0]).filter(x=>x!==a&&ws.filter(w=>known.has(x+w)).length<2),3)]);
  return{q:'Which word joins these?',answer:opts.indexOf(a),why:`It was ${a}: ${ws.map(w=>a+w).join(', ')}`,recap:`<b>${a}</b>: ${ws.map(w=>a+w).join(', ')}`,stage:`<div class="huge" style="font-size:30px;line-height:1.6">${ws.map(w=>'___'+w).join('<br>')}</div>`,options:opts}}});
q('sharp','Sharp Sentence',3,{text:'Pick the clearest sentence, the right word or the right spelling.',make:(l,i)=>{
  if(!i)deck=sample(SHARP,SHARP.length);
  const[body,a,why]=deck[i%deck.length].split('#'),[title,...opts]=body.split('|'),mix=shuffle([...opts]);
  return{q:title,cols:1,answer:mix.indexOf(opts[+a]),why,recap:`<b>${opts[+a]}</b> ${why}`,options:mix}}});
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
