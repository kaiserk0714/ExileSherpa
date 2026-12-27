const fs=require('fs');const {chromium}=require('playwright');const S=process.argv[2];
const d=f=>'data:image/svg+xml;base64,'+fs.readFileSync('/home/user/ExileSherpa/cowork/gear-window-mock/v5/flags/'+f).toString('base64');
(async()=>{const b=await chromium.launch();const ck=await(await fetch('http://localhost:8125/__ck')).json();
const job=async(W,lang)=>{const c=await b.newContext({viewport:{width:W,height:900},extraHTTPHeaders:{cookie:ck.u}});const p=await c.newPage();await p.route(/^https?:\/\/(?!localhost)/,r=>r.abort());await p.addInitScript(()=>localStorage.setItem('poe2theme','gold'));
await p.goto('http://localhost:8125/poe2ExileSherpaBuilder/dist/index.html#'+lang);await p.waitForTimeout(4500);
for(const st of ['B','C']){
await p.evaluate(([st,lang,kr,gb])=>{document.querySelectorAll('.lgm').forEach(e=>e.remove());const sel=document.getElementById('lang');sel.style.display='';const xt=sel.closest('.xt');const cs=getComputedStyle(sel);const r=sel.getBoundingClientRect();sel.style.display='none';
const lab=xt.querySelector('label');lab.textContent=lang==='ko'?'언어':'Language';lab.style.cssText+=';display:block;width:68px;text-align:center;overflow:visible;white-space:nowrap';
const cur=lang==='ko'?['한국어',kr]:['English',gb];
const w=document.createElement('div');w.className='lgm';w.style.cssText='position:relative;width:'+68+'px;height:'+r.height+'px;';
const btn=document.createElement('div');btn.style.cssText=`box-sizing:border-box;width:100%;height:100%;display:flex;align-items:center;gap:7px;padding:0 8px;border:1px solid #e6c987;border-radius:${cs.borderRadius};background:${cs.backgroundColor};color:${cs.color};font:${cs.font};cursor:pointer`;
btn.innerHTML=`<img src="${cur[1]}" style="width:24px;height:16px;border-radius:2px;box-shadow:0 0 0 1px rgba(0,0,0,.5)">`+''+`<span style="margin-left:auto;font-size:10px;opacity:.8">▾</span>`;
w.appendChild(btn);
if(st==='C'){const m=document.createElement('div');m.style.cssText='position:absolute;top:100%;left:0;margin-top:3px;width:100%;z-index:99;background:#1b1710;border:1px solid #e6c987;border-radius:4px;overflow-y:auto;max-height:170px;box-shadow:0 6px 16px #000a';
const row=(n,im,on)=>`<div style="display:flex;align-items:center;gap:8px;height:34px;box-sizing:border-box;padding:0 10px;white-space:nowrap;font:${cs.font};color:${on?'#f3d58b':'#d8cdb4'};background:${on?'#3a2f18':'transparent'};${on?'':'opacity:.9'}"><img src="${im}" style="width:24px;height:16px;border-radius:2px;box-shadow:0 0 0 1px rgba(0,0,0,.5)">${on?'<span style="margin-left:auto;color:#e6c987">✓</span>':''}</div>`;
m.innerHTML=row('한국어',kr,lang==='ko')+row('English',gb,lang==='en');w.appendChild(m)}
xt.appendChild(w)},[st,lang,d('kr.svg'),d('gb.svg')]);
await p.waitForTimeout(300);await p.screenshot({path:`${S}/v5/lang-${lang}${W}-${st}.png`,clip:{x:W-520,y:0,width:520,height:st==='C'?170:100}})}
await c.close()};
await Promise.all([job(1440,'ko'),job(1350,'en')]);await b.close()})()
