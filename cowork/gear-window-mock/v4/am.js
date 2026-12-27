const {chromium}=require('playwright');const S=process.argv[2];
(async()=>{const b=await chromium.launch();const ck=await(await fetch('http://localhost:8124/__ck')).json();
const c=await b.newContext({viewport:{width:1440,height:900},extraHTTPHeaders:{cookie:ck.u}});const p=await c.newPage();await p.route(/^https?:\/\/(?!localhost)/,r=>r.abort());await p.addInitScript(()=>localStorage.setItem('poe2theme','gold'));
await p.goto('http://localhost:8124/poe2ExileSherpaBuilder/dist/index.html#ko');await p.waitForTimeout(4500);await p.click('#b-gear');await p.waitForTimeout(2500);
await p.click('.gv-c.a-am');await p.waitForTimeout(1200);
const r=await p.evaluate(()=>{{const d=document.querySelector('.gv-det .gv-card dl div');if(d){d.querySelector('dt').textContent='생명력 퀄리티';d.querySelector('dd').textContent='+20%'}}
 const card=document.querySelector('.gv-det .gv-card');if(!card)return 'nocard';
 const dot=(c)=>`<i style="display:inline-block;width:18px;height:18px;border-radius:50%;background:${c};border:1px solid #0008;flex:none"></i>`;
 const cols=['#6bd36b','#7a6bd3','#d36b6b'];
 const names=['액체 선망','농축된 액체 고통','희석된 액체 진노'];
 const node=`<div class="gv-ln"><span class="gv-tt"></span><span class="gv-mt" style="text-decoration:underline">타쇄하는 평결 할당</span><span></span></div>`;
 const before=node+`<div style="display:flex;flex-direction:column;gap:3px;padding:2px 0 6px 30px;font-size:12px;color:#d1c4ad;align-items:flex-start">${names.map((n,i)=>`<span style="display:flex;gap:6px;align-items:center">${dot(cols[i])}${n}</span>`).join('')}</div>`;
 const sec=card.querySelector('section.gn-s.r')||card.querySelector('section');
 const host=document.createElement('section');host.className='gn-s';host.innerHTML=before;card.querySelector('.rq').after(host);
 document.querySelector('.gv-det').scrollTop=0;
 return 'ok';});
console.log(r);
const el=await p.$('.gv-det .gv-card');await el.screenshot({path:S+'/am/before.png'});
await p.evaluate(()=>{const card=document.querySelector('.gv-det .gv-card');const hs=card.querySelector('header');
 const cols=['#6bd36b','#7a6bd3','#d36b6b'],names=['액체 선망','농축된 액체 고통','희석된 액체 진노'];
 hs.style.position='relative';{const d=card.querySelector('dl div');d.querySelector('dt').textContent='기폭제 : 육체(생명력)';d.querySelector('dd').textContent='20%'}
 const w=document.createElement('span');w.style.cssText='position:absolute;right:10px;top:50%;transform:translateY(-50%);display:flex;gap:5px';
 w.style.gap='3px';w.innerHTML=cols.map((c,i)=>`<i title="장착한 액체 : ${names[i]}" style="width:30px;height:30px;border-radius:4px;background:#1b1813;border:1px solid #b8944f;display:flex;align-items:center;justify-content:center"><b style="width:18px;height:18px;border-radius:50%;background:${c};display:block"></b></i>`).join('');hs.appendChild(w);
 const tip=document.createElement('div');tip.textContent='장착한 액체 : 액체 선망';tip.style.cssText='position:absolute;right:8px;top:50px;background:#14120e;border:1px solid #b8944f;border-radius:4px;padding:3px 8px;font-size:12px;color:#faf8f5;white-space:nowrap;z-index:5';hs.appendChild(tip);
 const host=[...card.querySelectorAll('section.gn-s')].find(s=>s.textContent.includes('타쇄하는'));host.querySelector('div[style*="flex-direction"]').remove();
 const m=host.querySelector('.gv-mt');m.textContent='패시브 : 타쇄하는 평결 할당';m.style.textDecoration='none'});
await el.screenshot({path:S+'/am/after.png'});await b.close()})()
