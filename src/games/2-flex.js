/* ---------- flexibility ---------- */
const SHP={circle:c=>`<circle cx="50" cy="50" r="36" fill="${c}"/>`,square:c=>`<rect x="16" y="16" width="68" height="68" fill="${c}"/>`,triangle:c=>`<path d="M50 10L92 84H8Z" fill="${c}"/>`};
let rule=0;
q('lane','Switch Lane',2,{rounds:20,text:'Send each card left or right. The banner says whether to sort by <b>shape</b> or by <b>colour</b>, and it keeps changing.',make:(l,i)=>{
  if(!i)rule=0;else if(Math.random()<.15+l*.04)rule^=1;
  const shape=rnd(2),col=rnd(2),sw=twist('lane'),ans=(rule?col:shape)^sw;
  return{q:rule?'Sort by COLOUR':'Sort by SHAPE',answer:ans,limit:Math.max(1600,4200-l*260),why:rule?'This one was about colour':'This one was about shape',
    stage:svg(SHP[shape?'circle':'triangle'](col?PK:BL),100,100,160),
    options:(o=>sw?o.reverse():o)([svg(SHP.triangle(BL),100,100,70),svg(SHP.circle(PK),100,100,70)])}}});
const INK=[['BLUE',BL],['PINK',PK],['YELLOW',YE],['WHITE',WH]];
let inkWord=false;
q('ink','Ink Clash',2,{seconds:60,text:'Name the <b>ink colour</b>, not the word. Later the rule flips when the word sits in a box: then name the word.',make:(l,i)=>{
  const w=rnd(4),c=Math.random()<.25?w:(w+1+rnd(3))%4,box=(l>2||twist('ink'))&&Math.random()<.3;
  return{q:box?'Boxed: name the WORD':'Name the INK',answer:box?w:c,stage:`<div class="huge" style="color:${INK[c][1]};${box?`border:4px solid ${WH}`:''}">${INK[w][0]}</div>`,options:INK.map(x=>x[0][0]+x[0].slice(1).toLowerCase())}}});
const arrow=(d,c)=>svg(`<path d="M50 6L90 50H66V94H34V50H10Z" fill="${c}" transform="rotate(${d*90} 50 50)"/>`,100,100,150);
q('opp','Opposite Day',2,{seconds:60,text:()=>'Tap the way the arrow points.<br><br>But when the arrow is <b>'+(twist('opp')?'blue':'pink')+'</b>, tap the opposite way.',make:l=>{
  const d=rnd(4),flip=Math.random()<Math.min(.5,.25+l*.04);
  const sw=twist('opp');return{q:flip?(sw?'Blue':'Pink')+': go opposite':(sw?'Pink':'Blue')+': go with it',cols:2,answer:flip?(d+2)%4:d,stage:arrow(d,flip!==sw?PK:BL),options:['Up','Right','Down','Left']}}});
q('two','Two Minds',2,{rounds:20,text:'Each card has a letter and a number. When it is at the <b>top</b>, judge the letter. When it is at the <b>bottom</b>, judge the number.',make:l=>{
  const top=rnd(2),L=pickOne([...'AEIUBDGKMR']),N=2+rnd(8),vowel='AEIOU'.includes(L),even=N%2===0;
  const card=`<div class="huge" style="background:var(--panel)">${L}${N}</div>`,gap='<div style="height:100px"></div>';
  return{q:top?'Is the letter a vowel?':'Is the number even?',answer:(top?vowel:even)?0:1,limit:Math.max(1800,5000-l*300),stage:top?card+gap:gap+card,options:['Yes','No']}}});
