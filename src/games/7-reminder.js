/* ---------- daily reminder ---------- */
const PUSH='mindworkout1-push';
/* the background worker cannot read scores, so leave it a note of the last day played */
const markPlayed=()=>{if(self.caches&&S.days.includes(today()))caches.open('state').then(c=>c.put('played',new Response(today()))).catch(()=>{})};
const b64=a=>btoa(String.fromCharCode(...new Uint8Array(a))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const hourName=h=>(h%12||12)+(h<12?' am':' pm');
const SECRET='https://github.com/underdog1234/mind-workout/settings/secrets/actions';
function reminderSection(){
  const box=$('#rem');if(!box)return;
  const can=isSecureContext&&!!document.querySelector('link[rel=manifest]')&&'serviceWorker' in navigator&&'PushManager' in self&&'Notification' in self;
  let cur=null;try{cur=JSON.parse(localStorage.getItem(PUSH))}catch(e){}
  const hour=cur?cur.hour:18;
  box.innerHTML=`<h2 style="margin-top:22px">Daily reminder</h2>`+(can?`<p style="margin-top:12px">A notification once a day. Your phone needs to be online at that time.</p>
    <label class="row" style="margin-top:14px;font-weight:700">Time<select id="hr" style="width:auto">${[...Array(24)].map((_,h)=>`<option value="${h}" ${h===hour?'selected':''}>${hourName(h)}</option>`).join('')}</select></label>
    <button class="cta" id="ron" style="margin-top:14px">${cur?'Save new time':'Turn on'}</button><p class="msg" style="margin:10px 0" id="rst" aria-live="polite"></p>
    ${cur?`<p><b>Last step, for the app’s owner.</b> Reminders are only sent once this code is saved on the server, which only the person who set up the app can do. If that is you, copy this code, open <a href="${SECRET}/${cur.saved?'':'new'}" target="_blank" rel="noopener" style="color:var(--b)">your GitHub secrets</a> and save it in a secret named <b>REMINDER</b>. Do this again each time the code changes. Keep it private.</p>
    <textarea id="code" readonly aria-label="Reminder code">${JSON.stringify(cur)}</textarea><button class="alt" id="rcp">Copy code</button><button class="alt" id="roff" style="margin-top:14px">Turn off</button>`:''}`
    :`<p class="msg" style="margin:12px 0 0">Reminders work in the installed app, opened from its web address.</p>`);
  if(!can)return;
  const say=t=>{const e=$('#rst');if(e)e.textContent=t};
  on('#ron',async()=>{
    const h=+$('#hr').value,tz=Intl.DateTimeFormat().resolvedOptions().timeZone;
    try{
      if(await Notification.requestPermission()!=='granted')return say('Notifications are blocked. Allow them for this site in your browser settings.');
      say('Setting up…');
      const reg_=await navigator.serviceWorker.ready;
      let sub=await reg_.pushManager.getSubscription(),next;
      if(cur&&sub&&sub.endpoint===cur.subscription.endpoint)next={...cur,hour:h,tz,saved:true};
      else{
        if(sub)await sub.unsubscribe();
        const k=await crypto.subtle.generateKey({name:'ECDSA',namedCurve:'P-256'},true,['sign']);
        const pub=await crypto.subtle.exportKey('raw',k.publicKey),jwk=await crypto.subtle.exportKey('jwk',k.privateKey);
        sub=await reg_.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:pub});
        next={hour:h,tz,publicKey:b64(pub),privateKey:jwk.d,subscription:sub.toJSON()};
      }
      localStorage.setItem(PUSH,JSON.stringify(next));markPlayed();reminderSection();
    }catch(e){say('Could not turn reminders on. Check you are online and try again.')}
  });
  on('#rcp',()=>{const t=$('#code');t.select();(navigator.clipboard?navigator.clipboard.writeText(t.value):Promise.reject()).then(()=>$('#rcp').textContent='Copied').catch(()=>{$('#rcp').textContent='Selected. Now copy it'})});
  on('#roff',async()=>{try{const sub=await(await navigator.serviceWorker.ready).pushManager.getSubscription();if(sub)await sub.unsubscribe()}catch(e){}localStorage.removeItem(PUSH);reminderSection()});
}
