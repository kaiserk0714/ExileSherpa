const {chromium}=require('playwright');const S=process.argv[2];
const V={
edit:{t:'장비 수정하기'},
forge:{t:'룬벼림',left:`<section class="p st"><div class="h"><b>착용 후 스탯</b></div><div id="rbh"><span><small>DPS</small><b>2.8만</b> <b class="dn">−58%</b></span><span><small>생명력</small><b>2,050</b></span><span><small>착용 레벨</small><b>79</b></span></div></section><section class="p rr sel"><button class="h"><b class="rrx">벼림 칸</b><span>0 / 1</span></button><button class="rn no"><span>+ 룬벼림 추가</span></button></section>`,
 head:['룬벼림','붙을 수 있는 옵션 12개','DPS가 많이 오르는 순'],cols:['옵션','','DPS',''],rows:[['번개 피해 +(9~12)%','+3.1%','추가'],['화염 피해 +(9~12)%','+2.4%','추가'],['공격 속도 +(4~5)%','+4.2%','추가'],['치명타 확률 +(12~15)%','+1.9%','추가'],['정확도 +(80~100)','+0.8%','추가']]},
uni:{t:'고유 아이템으로 변경',left:`<section class="p st"><div class="h"><b>착용 후 스탯</b></div><div id="rbh"><span><small>DPS</small><b>2.8만</b> <b class="dn">−58%</b></span><span><small>생명력</small><b>2,050</b></span><span><small>착용 레벨</small><b>79</b></span></div></section><section class="p"><div class="h"><b>종류</b><span>활</span></div></section>`,
 head:['고유 활','고유 119개 · 20개만 보여요','DPS가 많이 오르는 순'],cols:['아이템','','DPS',''],rows:[['라이온아이의 섬광<br><small>무거운 활 · 징표 스킬 제한 +1</small>','−34%','착용'],['과부우박<br><small>조잡한 활 · 화살통 보너스 (150~250)% 증가</small>','−81%','착용'],['가학자의 자비<br><small>한손 철퇴 · 스킬 부여: 광기의 선구자</small>','+12%','착용']],uq:1},
box:{t:'추천 장비함',left:'',head:['추천 장비함','저장한 장비 4개','DPS가 많이 오르는 순'],cols:['장비','','DPS',''],rows:[['광신도 활 (착용 중)<br><small>번개 피해 6~165 추가 · 물리 피해 83% 증가</small>','+12%','착용'],['광신도 활<br><small>공격 속도 14% 증가 · 치명타 명중 확률 45% 증가</small>','+8%','착용'],['광신도 활<br><small>치명타 피해 보너스 +19%</small>','+4%','착용'],['쌍둥이자리 활<br><small>물리 피해 83% 증가</small>','+0%','착용']],del:1}};
(async()=>{const b=await chromium.launch();const ck=await(await fetch('http://localhost:8124/__ck')).json();
const run=async(k,W,H)=>{const c=await b.newContext({viewport:{width:W,height:H},extraHTTPHeaders:{cookie:ck.u}});const p=await c.newPage();await p.route(/^https?:\/\/(?!localhost)/,r=>r.abort());await p.addInitScript(()=>localStorage.setItem('poe2theme','gold'));
await p.goto('http://localhost:8124/poe2ExileSherpaBuilder/dist/index.html#ko');await p.waitForTimeout(4500);
await p.click('#b-gear');await p.waitForTimeout(2500);await p.click('[data-gv=menu]');await p.waitForTimeout(300);await p.click('[data-gv=new]');await p.waitForTimeout(1800);
await p.evaluate(v=>{const q=s=>document.querySelector(s);const t=q('.sm-t');
 q('.sm-k').textContent=v.t;q('.sm-k').className='sm-k n';
 // 종류·베이스 칸: 수정/룬벼림 등에서는 아이템 이름만
 if(v.head||v.t!=='장비 수정하기'){q('.sm-n').textContent='광신도 활';[...t.querySelectorAll('label')].forEach(l=>l.style.display='none')}
 if(v.t==='장비 수정하기'){[...t.querySelectorAll('label')].forEach(l=>l.style.display='none');q('.sm-n').textContent='광신도 활'}
 const btns=[...t.querySelectorAll('button')];
 if(v.head){btns.forEach(x=>{const s=x.textContent.trim();if(s==='저장'&&!v.rows.some(r=>0))x.style.display=(v.t==='룬벼림'||v.t==='고유 아이템으로 변경'||v.t==='추천 장비함')?'none':'';if(s==='취소')x.textContent='닫기';if(v.t==='룬벼림'&&s==='거래소')x.style.display='none';if(v.t==='추천 장비함'&&s==='거래소')x.style.display='none'});
  if(v.del){const w=btns.find(x=>x.textContent.trim()==='착용');const d=w.cloneNode(true);d.textContent='삭제';d.classList.remove('on');w.after(d)}}
 if(v.left!==undefined){const L=q('.sm-g .L');if(v.left)L.innerHTML=v.left;else{L.style.display='none';q('.sm-g').style.gridTemplateColumns='minmax(0,1fr) 340px'}}
 if(v.head){const M=q('.sm-g .M');M.querySelector('.mh').innerHTML=`<b class="${v.uq?'ppx':'ppx'}">${v.head[0]}</b><b>${v.head[1]}</b><i>${v.head[2]}</i>`;M.querySelector('.th').innerHTML=`<span>${v.cols[0]}</span><span></span><span class="r">${v.cols[2]}</span><span></span>`;
  M.querySelector('.ls').innerHTML=v.rows.map(r=>`<div class="tr"><b><div${v.uq?' style="color:var(--uq)"':''}>${r[0]}</div></b><span></span><span class="${r[1][0]==`−`?`dn`:`u`}">${r[1]}</span><button class="btn">${r[2]}</button></div>`).join('')}
},V[k]);
await p.waitForTimeout(400);await p.screenshot({path:`${S}/v/${k}-${W}.png`});await c.close()};
await Promise.all([run('edit',1440,900),run('forge',1440,900),run('uni',1440,900),run('box',1440,900),run('edit',1350,800),run('uni',390,800)]);await b.close()})()
