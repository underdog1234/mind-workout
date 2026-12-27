const {chromium}=require(require('child_process').execSync('readlink -f /opt/node22/lib/node_modules/playwright').toString().trim());const fs=require('fs');
(async()=>{const b=await chromium.launch(),p=await b.newPage();
const art=fs.readFileSync('art.svg','utf8');
for(const [n,s,vb] of [['icon-192',192,'60 60 280 280'],['icon-512',512,'60 60 280 280'],['icon-maskable',512,'20 20 360 360']]){
await p.setViewportSize({width:s,height:s});await p.setContent('<body style="margin:0">'+art.replace('width="390" height="392"',`width="${s}" height="${s}" viewBox="${vb}"`).replace(/viewBox="0 0 390 392"/,''));
await p.screenshot({path:`../${n}.png`})}await b.close()})()
