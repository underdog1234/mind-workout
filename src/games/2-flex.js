/* ---------- flexibility ---------- */
const SHP={circle:c=>`<circle cx="50" cy="50" r="36" fill="${c}"/>`,square:c=>`<rect x="16" y="16" width="68" height="68" fill="${c}"/>`,triangle:c=>`<path d="M50 10L92 84H8Z" fill="${c}"/>`};
let rule=0;
q('lane','Switch Lane',2,{text:'Each card belongs behind one of two doors. The heading says whether to match the <b>shape</b> or the <b>colour</b>, and it keeps changing.',make:(l,i)=>{
  if(!i)rule=0;else if(Math.random()<.15+l*.04)rule^=1;
  const shape=rnd(2),col=rnd(2),sw=twist('lane'),ans=(rule?col:shape)^sw;
  return{recap:'',noRecap:1,q:rule?'Sort by COLOUR':'Sort by SHAPE',answer:ans,limit:Math.max(1600,4200-l*260),why:rule?'This one was about colour':'This one was about shape',
    stage:svg(SHP[shape?'circle':'triangle'](paint(col?PK:BL)),100,100,160)+(S.pat?`<p class="name">${col?'Pink':'Blue'} ${shape?'circle':'triangle'}</p>`:''),
    cls:'doors',options:(o=>sw?o.reverse():o)([svg(SHP.triangle(BL),100,100,70)+'<small>Blue triangle</small>',svg(SHP.circle(paint(PK)),100,100,70)+'<small>Pink circle</small>'])}}});
const INK=[['BLUE',BL],['PINK',PK],['YELLOW',YE],['WHITE',WH]];
let inkWord=false;
q('ink','Ink Clash',2,{text:'Tap the <b>colour of the letters</b>, not the word. Later, if the word has a box around it, tap what the word says.',make:(l,i)=>{
  const w=rnd(4),c=Math.random()<.25?w:(w+1+rnd(3))%4,box=(l>2||twist('ink'))&&Math.random()<.3;
  return{recap:'',noRecap:1,q:box?'Boxed: name the WORD':'Name the INK',answer:box?w:c,limit:Math.max(1700,5000-l*320),stage:`<div class="huge" style="${box?`border:4px solid ${WH}`:''}"><span class="ink${c}" style="color:${INK[c][1]}">${INK[w][0]}</span></div>`,options:INK.map((x,k)=>`<span><i class="sw sw${k}"></i>${x[0][0]+x[0].slice(1).toLowerCase()}</span>`)}}});
const arrow=(d,c)=>svg(`<path d="M50 6L90 50H66V94H34V50H10Z" fill="${paint(c)}" transform="rotate(${d*90} 50 50)"/>`,100,100,150);
q('opp','Opposite Day',2,{cross:true,text:()=>'Tap the way the arrow points.<br><br>But when the arrow is <b>'+(twist('opp')?'blue':'pink')+'</b>, tap the opposite way.',make:l=>{
  const d=rnd(4),flip=Math.random()<Math.min(.5,.25+l*.04);
  const sw=twist('opp');return{recap:'',noRecap:1,q:flip?(sw?'Blue':'Pink')+': go opposite':(sw?'Pink':'Blue')+': go with it',cols:3,limit:Math.max(1300,4000-l*260),answer:flip?(d+2)%4:d,stage:arrow(d,flip!==sw?PK:BL),options:['Up','Right','Down','Left']}}});
q('two','Two Minds',2,{text:'A card with a letter and a number lands in one of two places. In the <b>top</b> place, ask: is the letter a vowel? In the <b>bottom</b> place, ask: is the number even? Tap Yes or No.',make:l=>{
  const top=rnd(2),L=pickOne([...'AEIUBDGKMR']),N=2+rnd(8),vowel='AEIOU'.includes(L),even=N%2===0;
  const slot=(on,label)=>`<div class="slot2${on?' on':''}"><small>${label}</small><b>${on?L+N:''}</b></div>`;
  return{recap:'',noRecap:1,q:'Yes or no?',why:top?`Top card: ${L} is ${vowel?'':'not '}a vowel`:`Bottom card: ${N} is ${even?'even':'odd'}`,answer:(top?vowel:even)?0:1,limit:Math.max(1600,5000-l*300),stage:slot(top,'Vowel?')+slot(!top,'Even?'),options:['Yes','No']}}});
