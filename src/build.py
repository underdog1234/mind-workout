import glob,json,re,base64,hashlib,os,urllib.request,shutil
D='node_modules/'
we=json.load(open(D+'wordlist-english/american-words-10.json')) if False else None
def load(t):
    out=set()
    for v in ('english','british','australian'):
        p=f'{D}wordlist-english/{v}-words-{t}.json'
        if os.path.exists(p): out|=set(json.load(open(p)))
    return out
bad=set(json.load(open(D+'naughty-words/en.json')))|set('ass arse dick cock cum fag tit tits slut twat wank piss crap damn hell nude rape sex anal anus dyke homo jap spic coon wog poof porn turd butt dildo pubes semen penis vagina boob boobs bugger bollocks shag knob prick'.split())
ok=lambda w:re.fullmatch('[a-z]{3,7}',w) and w not in bad and not any(w==b+'s' for b in bad)
tier={t:{w for w in load(t) if ok(w)} for t in (10,20,35,40,50,55)}
common=tier[10]|tier[20]
alls=set().union(*tier.values())
def fits(w,l):
    l=list(l)
    for c in w:
        if c not in l: return False
        l.remove(c)
    return True
bylen=sorted(common)
bases=[]
for b in sorted(tier[10]|tier[20]):
    if len(b) not in (6,7) or (b.endswith('s') and b[:-1] in alls) or (b.endswith('ed') and (b[:-2] in alls or b[:-1] in alls)): continue
    n=sum(1 for w in bylen if w!=b and fits(w,b))
    if 10<=n<=60: bases.append(b)
print('words',len(alls),'common',len(common),'puzzles',len(bases))
clues=dict(l.split('|',1) for l in open('clues.txt').read().splitlines())
P=json.load(open('puzzles.json'))
missing=[w for p in P for w in p if w not in clues]; assert not missing,missing
data='const W='+json.dumps(dict(all=' '.join(sorted(alls)),puzzles=P,clues=clues,ladder=' '.join(sorted(w for w in tier[10] if len(w) in (3,4)))))+';'

UA={'User-Agent':'Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130 Mobile Safari/537.36'}
get=lambda u:urllib.request.urlopen(urllib.request.Request(u,headers=UA)).read()
fonts=''
for f,w in (('Dela+Gothic+One',None),('Work+Sans:wght@500',500),('Work+Sans:wght@700',700)):
    css=get(f'https://fonts.googleapis.com/css2?family={f}&display=swap').decode()
    blk=css.split('/* latin */')[1].split('}')[0]
    url=re.search(r'url\((\S+?)\)',blk).group(1)
    fam='Dela Gothic One' if 'Dela' in f else 'Work Sans'
    fonts+=f"@font-face{{font-family:'{fam}';font-weight:{w or 400};src:url(data:font/woff2;base64,{base64.b64encode(get(url)).decode()}) format('woff2');font-display:block}}\n"
art=open('art.svg').read().replace('width="390" height="392" ','preserveAspectRatio="xMidYMid slice" ')
js=data+'const ART='+json.dumps(art)+';\n'+open('app.js').read().replace('//GAMES',''.join(open(f).read() for f in sorted(glob.glob('games/*.js'))))
css=fonts+open('style.css').read()
js=js.replace('__VER__',hashlib.sha1((js+css).encode()).hexdigest()[:6])
desc='Short brain games for speed, memory and words, with daily streaks and score graphs.'
def page(head,body): return f'''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>Mind Workout</title>
<meta name="claude:search" content="{desc} A dark pink and blue puzzle app sample.">{head}</head><body><div id="app"></div>{body}</body></html>'''
safe=js.replace('</script','<\\/script')
open('preview.html','w').write(page(f'<style>{css}</style>',f'<script>{safe}</script>'))
P='../'
open(P+'index.html','w').write(page('<meta name="theme-color" content="#0c0d1f"><link rel="manifest" href="manifest.webmanifest"><link rel="icon" href="icon-192.png"><link rel="apple-touch-icon" href="icon-192.png"><link rel="stylesheet" href="style.css">',
  '<script src="app.js"></script><script>if("serviceWorker" in navigator){const had=navigator.serviceWorker.controller;navigator.serviceWorker.register("sw.js").then(r=>document.addEventListener("visibilitychange",()=>{if(!document.hidden)r.update().catch(()=>{})}));if(had)navigator.serviceWorker.addEventListener("controllerchange",()=>{if(!document.querySelector("[data-leave],textarea:focus"))location.reload()})}</script>'))
open(P+'app.js','w').write(js);open(P+'style.css','w').write(css)
json.dump(dict(name='Mind Workout',short_name='Mind Workout',description=desc,id='./',start_url='./',scope='./',display='standalone',orientation='portrait',background_color='#0c0d1f',theme_color='#0c0d1f',
  icons=[dict(src='icon-192.png',sizes='192x192',type='image/png'),dict(src='icon-512.png',sizes='512x512',type='image/png'),dict(src='icon-maskable.png',sizes='512x512',type='image/png',purpose='maskable')]),open(P+'manifest.webmanifest','w'))
files=['./','index.html','app.js','style.css','manifest.webmanifest','icon-192.png','icon-512.png','icon-maskable.png']
ver=hashlib.sha1((js+css).encode()).hexdigest()[:10]
open(P+'sw.js','w').write(f'''const V='mw-{ver}',F={json.dumps(files)};
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(F.map(f=>new Request(f,{{cache:'reload'}})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('mw-')&&n!==V).map(n=>caches.delete(n)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>{{if(e.request.method!=='GET')return;e.respondWith(caches.match(e.request,{{ignoreSearch:true}}).then(r=>r||fetch(e.request)))}});
self.addEventListener('push',e=>e.waitUntil((async()=>{{
  let test=false;try{{test=e.data.json().test}}catch(x){{}}
  const d=new Date(),k=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
  const r=await(await caches.open('state')).match('played'),done=r&&await r.text()===k;
  await self.registration.showNotification('Mind Workout',{{body:test?'Test reminder. It works.':done?'Today is done. Nice work.':'Your four games are ready. Keep your streak going.',icon:'icon-192.png',tag:'daily'}});
}})()));
self.addEventListener('notificationclick',e=>{{e.notification.close();e.waitUntil(clients.matchAll({{type:'window'}}).then(w=>w.length?w[0].focus():clients.openWindow('./')))}});
''')
