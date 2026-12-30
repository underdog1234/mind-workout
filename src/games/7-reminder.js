/* ---------- daily reminder ---------- */
const PUSH='mindworkout1-push';
/* the free reminder server (server/cloud/worker.js) */
const PUSH_SERVER='https://mind-workout.jdcrescendo.workers.dev';
const pushState=()=>{try{return JSON.parse(localStorage.getItem(PUSH))}catch(e){return null}};
const api=(path,body)=>fetch(PUSH_SERVER+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),keepalive:true}).then(r=>{if(!r.ok)throw new Error(r.status)});
/* the background worker cannot read scores, so leave it, and the server, a note of the last day played */
function markPlayed(){
  if(!S.days.includes(today()))return;
  if(self.caches)caches.open('state').then(c=>c.put('played',new Response(today()))).catch(()=>{});
  const cur=pushState();if(cur&&cur.server===PUSH_SERVER)api('/played',{endpoint:cur.endpoint,day:today()}).catch(()=>{});
}
const b64=a=>btoa(String.fromCharCode(...new Uint8Array(a))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const hourName=h=>(h%12||12)+(h<12?' am':' pm');
const canPush=()=>isSecureContext&&!!document.querySelector('link[rel=manifest]')&&'serviceWorker' in navigator&&'PushManager' in self&&'Notification' in self;
/* sign this phone up with the server, or refresh what it knows */
async function signUp(hour){
  const got=await fetch(PUSH_SERVER+'/key');if(!got.ok)throw new Error(got.status);
  const{publicKey}=await got.json(),reg_=await navigator.serviceWorker.ready;
  let sub=await reg_.pushManager.getSubscription();
  /* a sign-up made with another key cannot be reused */
  if(sub&&sub.options&&sub.options.applicationServerKey&&b64(sub.options.applicationServerKey)!==publicKey){await sub.unsubscribe();sub=null}
  sub??=await reg_.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:Uint8Array.from(atob(publicKey.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0))});
  const tz=Intl.DateTimeFormat().resolvedOptions().timeZone,old=pushState();
  if(old&&old.server===PUSH_SERVER&&old.endpoint!==sub.endpoint)api('/unsubscribe',{endpoint:old.endpoint}).catch(()=>{});
  await api('/subscribe',{endpoint:sub.endpoint,hour,tz,played:S.days.includes(today())?today():undefined});
  localStorage.setItem(PUSH,JSON.stringify({server:PUSH_SERVER,hour,tz,endpoint:sub.endpoint}));
}
/* each time the app opens, make sure the server still has this phone */
function refreshReminder(){
  const cur=pushState();
  if(cur&&cur.server===PUSH_SERVER&&canPush()&&Notification.permission==='granted')signUp(cur.hour).catch(()=>{});
}
function reminderSection(note){
  const box=$('#rem');if(!box)return;
  const cur=pushState(),on_=cur&&cur.server===PUSH_SERVER,hour=on_?cur.hour:18;
  box.innerHTML=`<h2 style="margin-top:22px">Daily reminder</h2>`+(canPush()?`<p style="margin-top:12px">${on_?`On, at about ${hourName(hour)}. No reminder on days you have already done your workout.`:'A notification once a day. Your phone needs to be online at that time.'}</p>
    <label class="row" style="margin-top:14px;font-weight:700">Time<select id="hr" style="width:auto">${[...Array(24)].map((_,h)=>`<option value="${h}" ${h===hour?'selected':''}>${hourName(h)}</option>`).join('')}</select></label>
    <button class="cta" id="ron" style="margin-top:14px">${on_?'Save new time':'Turn on'}</button>${on_?'<button class="alt" id="rtest" style="margin-top:14px">Send a test now</button><button class="alt" id="roff" style="margin-top:12px">Turn off</button>':''}
    <p class="msg" style="margin:10px 0" id="rst" aria-live="polite">${note||''}</p>`
    :`<p class="msg" style="margin:12px 0 0">Reminders work in the installed app, opened from its web address.</p>`);
  if(!canPush())return;
  const say=t=>{const e=$('#rst');if(e)e.textContent=t};
  on('#ron',async()=>{
    try{
      if(await Notification.requestPermission()!=='granted')return say('Notifications are blocked. Allow them for this site in your browser settings.');
      say('Setting up…');await signUp(+$('#hr').value);reminderSection('Saved.');
    }catch(e){say('Could not reach the reminder service. Check you are online and try again.')}
  });
  on('#rtest',()=>{say('Sending…');api('/test',{endpoint:cur.endpoint}).then(()=>say('Sent. It should arrive in a few seconds.')).catch(()=>say('Could not send it. Wait half a minute and try again, or turn reminders off and on.'))});
  on('#roff',async()=>{
    try{await api('/unsubscribe',{endpoint:cur.endpoint});const sub=await(await navigator.serviceWorker.ready).pushManager.getSubscription();if(sub)await sub.unsubscribe()}
    catch(e){return say('Could not turn it off. Check you are online and try again.')}
    localStorage.removeItem(PUSH);reminderSection('Reminders are off.');
  });
}
