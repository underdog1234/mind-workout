/* ---------- look and feel: icons, patterns, text size, milestones, cheers, backup files ---------- */
const ICON={flash:'⚡',grid:'🔲',word:'🧩',odd:'🐟',firefly:'✨',hold:'✋',code:'🔢',back:'↩️',face:'🙂',shop:'🛒',sound:'🎵',lane:'🚪',ink:'🖌️',opp:'↕️',two:'🧠',link:'🔗',sharp:'✏️',ladder:'🪜',cross:'📝',sums:'💰',more:'⚖️',balance:'➕',path:'👣',rule:'🔍',fit:'🔄',clear:'🚗',lineup:'👥'};
const icon=g=>`<i class="ic" aria-hidden="true">${ICON[g]||'⭐'}</i>`;
/* patterns sit on top of the colours, so nothing relies on telling two colours apart */
const patternDefs=()=>{if($('#pats'))return;document.body.insertAdjacentHTML('beforeend',`<svg id="pats" width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
<pattern id="p-pink" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="12" height="12" fill="#ff4f9f"/><rect width="4" height="12" fill="#7a1c49"/></pattern>
<pattern id="p-yellow" width="14" height="14" patternUnits="userSpaceOnUse"><rect width="14" height="14" fill="#ffd84a"/><circle cx="7" cy="7" r="3.5" fill="#6b5300"/></pattern></defs></svg>`)};
const paint=c=>{if(!S.pat)return c;patternDefs();return c===PK?'url(#p-pink)':c===YE?'url(#p-yellow)':c};
const looks=()=>{const c=document.documentElement.classList;c.toggle('pat',!!S.pat);c.toggle('lg',!!S.big)};
function cheer(){click(660,90);setTimeout(()=>click(990,120),90)}
function confetti(){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const box=document.createElement('div');box.className='confetti';
  box.innerHTML=[...Array(36)].map((_,i)=>`<i style="left:${rnd(100)}%;background:${[PK,BL,YE,WH][i%4]};animation-delay:${rnd(400)}ms"></i>`).join('');
  document.body.append(box);setTimeout(()=>box.remove(),2200);
}
const MILES={3:'Three days in a row. A habit is starting.',7:'A whole week in a row.',10:'Ten days in a row. That takes real effort.',30:'Thirty days in a row. Outstanding.',100:'One hundred days in a row!'};
/* today's score against the usual and the best */
function compare(score,prev){
  if(!prev.length)return'';
  const usual=Math.round(prev.slice(-5).reduce((a,b)=>a+b,0)/Math.min(5,prev.length)),best=Math.max(score,...prev),top=Math.max(best,1);
  return`<div class="cmp">${[['This go',score],['Usual',usual],['Best',best]].map(([t,v],i)=>`<div><span>${t}</span><u><i style="width:${Math.round(v/top*100)}%;background:${i?BL:PK}"></i></u><b>${v.toLocaleString()}</b></div>`).join('')}</div>`;
}
function backupFile(share){
  const name=`mind-workout-${today()}.json`,file=new File([JSON.stringify(S)],name,{type:'application/json'});
  const save_=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(file);a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),5000);$('#bm').textContent='Saved to your downloads as '+name};
  if(share&&navigator.canShare&&navigator.canShare({files:[file]}))return navigator.share({files:[file],title:'Mind Workout backup'}).catch(()=>{});
  save_();
}
