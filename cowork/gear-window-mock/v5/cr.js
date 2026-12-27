const {chromium}=require('playwright');const S=process.argv[2];
(async()=>{const b=await chromium.launch();const ck=await(await fetch('http://localhost:8125/__ck')).json();
const job=async(name,W,lang,fix)=>{const c=await b.newContext({viewport:{width:W,height:900},extraHTTPHeaders:{cookie:ck.u}});const p=await c.newPage();await p.route(/^https?:\/\/(?!localhost)/,r=>r.abort());await p.addInitScript(()=>localStorage.setItem('poe2theme','gold'));
await p.goto('http://localhost:8125/poe2ExileSherpaBuilder/dist/index.html#'+lang);await p.waitForTimeout(4500);await p.click('#b-gear');await p.waitForTimeout(2500);await p.click('[data-gv=menu]');await p.waitForTimeout(300);await p.click('[data-gv=new]');await p.waitForTimeout(1800);
console.log(name,await p.evaluate(()=>getComputedStyle(document.querySelector('.sm-g')).gridTemplateColumns));
if(fix)await p.evaluate(()=>{const st=document.createElement('style');st.textContent='@media (max-width:1400px){.sm-g{grid-template-columns:270px minmax(0,1fr) 310px!important}}';document.head.appendChild(st)});
await p.waitForTimeout(500);await p.screenshot({path:`${S}/v5/${name}.png`});await c.close()};
await Promise.all([job('cr-b',1350,'en',0),job('cr-a',1350,'en',1),job('cr-b-ko',1350,'ko',0),job('cr-a-ko',1350,'ko',1)]);await b.close()})()
