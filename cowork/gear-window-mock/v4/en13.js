const {chromium}=require('playwright');const S=process.argv[2];
(async()=>{const b=await chromium.launch();const ck=await(await fetch('http://localhost:8124/__ck')).json();
const job=async(name,W,lang,fix)=>{const c=await b.newContext({viewport:{width:W,height:900},extraHTTPHeaders:{cookie:ck.u}});const p=await c.newPage();await p.route(/^https?:\/\/(?!localhost)/,r=>r.abort());await p.addInitScript(()=>localStorage.setItem('poe2theme','gold'));
await p.goto('http://localhost:8124/poe2ExileSherpaBuilder/dist/index.html#'+lang);await p.waitForTimeout(4500);await p.click('#b-gear');await p.waitForTimeout(2500);await p.click('[data-gv=menu]');await p.waitForTimeout(300);await p.click('[data-gv=uni]');await p.waitForTimeout(1800);
console.log(name,await p.evaluate(()=>{const g=document.querySelector('.sm-g');return g?getComputedStyle(g).gridTemplateColumns+' '+g.className:'none'}));
if(fix)await p.evaluate(()=>{const st=document.createElement('style');st.textContent='@media (max-width:1400px){.sm-g{grid-template-columns:270px minmax(0,1fr) 310px!important}}.M .tr small,.M .tr b>div+*{display:-webkit-box;-webkit-line-clamp:4;-webkit-box-orient:vertical;overflow:hidden}';document.head.appendChild(st);
 const first=document.querySelector('.M .tr');if(first){first.style.outline='1px solid #e6c987';first.style.background='#2f2819'}});
await p.waitForTimeout(500);await p.screenshot({path:`${S}/lv/${name}.png`});await c.close()};
await Promise.all([job('b-en1350',1350,'en',0),job('a-en1350',1350,'en',1),job('b-ko1440',1440,'ko',0),job('a-ko1440',1440,'ko',1)]);await b.close()})()
