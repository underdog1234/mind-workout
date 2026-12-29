/* ---------- the graph on every results screen ---------- */
/* first go of each day under the lives rules, as on the Progress tab; a practice go is drawn hollow at the end */
function trend(g,score,practice){
  const past=S.sessions.filter(x=>x.g===g&&!x.replay&&x.m).map(x=>x.score),all=(practice?[...past,score]:past).slice(-10);
  const W_=320,H=132,n=all.length,max=Math.max(...all,1),min=Math.min(...all),low=Math.max(0,min-(max-min||max)*.35);
  const x=i=>n===1?W_/2:16+i*(W_-32)/(n-1),y=v=>18+(1-(v-low)/(max-low||1))*(H-40);
  const real=practice?n-1:n,pts=all.slice(0,real).map((v,i)=>x(i)+','+y(v)).join(' ');
  const before=past.slice(practice?-5:-6,practice?past.length:-1),usual=before.length?before.reduce((a,b)=>a+b,0)/before.length:0;
  const diff=Math.round(score-usual),say=!usual?'Play on another day to draw your line.':diff>0?`▲ ${diff.toLocaleString()} above your usual`:diff<0?`▼ ${(-diff).toLocaleString()} below your usual`:'Right on your usual';
  const label=(i,t)=>`<text x="${Math.max(22,Math.min(W_-22,x(i)))}" y="${y(all[i])-9}" text-anchor="middle">${t}</text>`,hi=all.indexOf(max);
  return`<div class="trend${usual&&diff>0?' up':''}"><svg viewBox="0 0 ${W_} ${H}" role="img" aria-label="Your last ${n} ${G[g][0]} scores. ${say}">
  <line x1="0" x2="${W_}" y1="${H-14}" y2="${H-14}" class="axis"/>${usual?`<line x1="0" x2="${W_}" y1="${y(usual)}" y2="${y(usual)}" class="usual"/>`:''}
  ${real>1?`<polyline class="path" pathLength="1" points="${pts}"/>`:''}${practice&&n>1?`<line class="hop" x1="${x(n-2)}" y1="${y(all[n-2])}" x2="${x(n-1)}" y2="${y(all[n-1])}"/>`:''}
  ${all.map((v,i)=>`<circle cx="${x(i)}" cy="${y(v)}" r="${i===n-1?7:4}" class="${i===n-1?'now':''}${practice&&i===n-1?' hollow':''}" style="animation-delay:${(n>1?i/(n-1):0)*900}ms"/>`).join('')}
  ${label(n-1,score.toLocaleString())}${hi!==n-1&&n-1-hi>1?label(hi,max.toLocaleString()):''}
  <text x="0" y="${H-1}" class="end">${n>1?'Older':''}</text><text x="${W_}" y="${H-1}" text-anchor="end" class="end">Now</text></svg><p>${say}</p></div>`;
}
/* the score counts up to its value */
function countUp(el,to){
  if(!el||matchMedia('(prefers-reduced-motion: reduce)').matches||!to)return;
  const t0=performance.now();
  const step=t=>{if(!el.isConnected)return;const k=Math.min(1,(t-t0)/800);el.textContent=Math.round(to*(1-Math.pow(1-k,3))).toLocaleString();if(k<1)requestAnimationFrame(step)};
  el.textContent='0';requestAnimationFrame(step);
}
