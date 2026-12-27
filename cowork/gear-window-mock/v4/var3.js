const {chromium}=require('playwright');const S=process.argv[2];const only=process.argv[3];
const ST=`<section class="p st"><div class="h"><b>착용 후 스탯</b></div><div id="rbh"><span><small>DPS</small><b>2.8만</b> <b class="dn">−58%</b></span><span><small>생명력</small><b>2,050</b></span><span><small>착용 레벨</small><b>79</b></span></div></section>`;
const SEARCH=`<input class="q" placeholder="이름·효과 검색" style="margin:0 0 6px;width:100%;padding:7px 10px;background:#1b1813;border:1px solid #493f2d;border-radius:5px;color:#ebe5db;font:inherit">`;
const ln=(t,k,cb)=>`<div class="gv-ln"><span class="gv-tt ${k}"></span><span class="gv-mt">${t}</span><span>${cb?'<input type="checkbox" checked title="거래소 필수">':''}</span></div>`;
const CARD=(nm,sub,P,Sx,R,must)=>`<article class="gv-card gn-k g-ra"><header class="gv-ct"><span class="gv-im"><span class="gv-nm"></span></span><div><b>${nm}</b><b>${sub}</b></div></header><dl><div><dt>퀄리티</dt><dd class="bl">+20%</dd></div><div><dt>아이템 레벨</dt><dd>79 이상</dd></div></dl><p class="rq"><span class="dim">요구 사항:</span> 레벨 <b>79</b></p>${R?`<section class="gn-s r">${R.map(x=>ln(x,'')).join('')}</section>`:''}<section class="gn-s p">${P.map(x=>ln(x,'tp1',must)).join('')}</section><section class="gn-s s">${Sx.map(x=>ln(x,'tp0',must)).join('')}</section></article>`;
const row=(a,s,d,btns,uq)=>`<div class="tr" style="grid-template-columns:minmax(0,1fr) 62px auto;gap:8px"><b><div${uq?' style="color:var(--uq)"':''}>${a}</div>${s?`<small>${s}</small>`:''}</b><span class="${d&&d[0]=='−'?'dn':'u'}">${d||''}</span><span style="display:flex;gap:4px">${btns.map(b=>`<button class="btn${b[0]=='*'?' on':''}">${b.replace('*','')}</button>`).join('')}</span></div>`;
const hd=(c,a,b)=>`<div class="mh"><b class="ppx">${c}</b><b>${a}</b><i>${b}</i></div>`;
const M=(h,body,search)=>`<section class="p M">${h}<div class="ls" style="padding:8px">${search?SEARCH:''}${body}</div></section>`;
const V={
edit:{t:'장비 수정하기',c:'ed'},
forge:{t:'장비 룬벼림',c:'bl',btn:['닫기'],left:ST+`<section class="p"><div class="h"><b>룬벼림 상태</b><span>가능</span></div></section>`,
 mid:M(hd('룬벼림','결과 3개 중 고르기','DPS 변화'),row('기본 방어도 496 → 466','룬 수호 +103 · 에너지 보호막 −12%','−1.2%',['*룬벼림하기'])+row('기본 방어도 496 → 520','회피 −40','+0.4%',['룬벼림하기'])+row('룬 수호 +180','기본 방어도 −496','−6.3%',['룬벼림하기'])+`<p class="dim" style="padding:8px">이미 룬벼림했으면 [룬벼림 취소]가 나와요. 타락한 장비·희귀 무기는 "룬벼림 불가"만 보여요.</p>`),
 card:CARD('개척자의 갑옷','일반 갑옷',['최대 생명 +90','화염 저항 +30%'],['룬 수호 +103'],['룬 소켓 1'],0)},
uni:{t:'고유 아이템으로 변경',c:'bl',btn:['닫기'],left:ST+`<section class="p"><div class="h"><b>종류</b><span>활</span></div></section>`,
 mid:M(hd('고유 활','119개 중 20개','DPS 많이 오르는 순'),row('라이온아이의 섬광','무거운 활<br>징표 스킬 제한 +1<br>최근 4초 이내 회피 구르기를 사용하지 않은 경우 회피 구르기 거리 +2미터','−34%',['*착용','거래소'],1)+row('과부우박','조잡한 활<br>장착 중인 화살통으로 받는 보너스 (150~250)% 증가','−81%',['*착용','거래소'],1)+row('가학자의 자비','한손 철퇴<br>스킬 부여: 광기의 선구자<br>명중 시 가혹한 광기 (2-5) 유발','+12%',['*착용','거래소'],1),1),
 card:CARD('광신도 활','일반 활',['최대 생명 +90'],['공격 속도 12%'],['룬 소켓 1'],0)},
charm:{t:'고유 호신부로 변경',c:'bl',btn:['닫기'],left:ST+`<section class="p"><div class="h"><b>종류</b><span>호신부 1</span></div></section>`,
 mid:M(hd('고유 호신부','23개','DPS 칸 없음'),row('이글의 둥지','동결되었을 때 사용<br>동결 해제, 이동 속도 증가','',['*착용','거래소'],1)+row('무자비한 응시','감전되었을 때 사용<br>충격 면역 4초','',['*착용','거래소'],1),1),
 card:CARD('이글의 둥지','고유 호신부',[],[],null,0)},
set2:{t:'고유 아이템으로 변경',c:'bl',btn:['닫기'],left:ST+`<section class="p"><div class="h"><b>세트 2 무기</b><span>활 ▾</span></div></section>`,
 mid:M(hd('고유 활','세트 2','DPS 많이 오르는 순'),row('라이온아이의 섬광','무거운 활<br>징표 스킬 제한 +1','−34%',['*착용','거래소'],1),1),
 card:CARD('광신도 활','일반 활',['최대 생명 +90'],['공격 속도 12%'],['룬 소켓 1'],1)},
box:{t:'추천 장비함',c:'bl',btn:['삭제'],left:'',
 mid:M(hd('추천 장비함','저장한 순서 4개','번호순'),row('1  광신도 활 <small style="display:inline">착용 중</small>','번개 피해 6~165 추가를 우선, 물리 피해 83% 증가는 타협 가능. 거래소 검색은 필수 옵션만.','',['삭제'])+row('2  쌍둥이자리 활','레벨 78 이후 교체. 설명은 가이드 작성자가 써요.','',['*착용','삭제'])+row('3  절멸자 활','','',['*착용','삭제'])+`<p class="dim" style="padding:8px">비었으면: "아직 담은 장비가 없어요."</p>`),
 card:CARD('광신도 활','일반 활',['번개 피해 6~165 추가','물리 피해 83% 증가'],['공격 속도 14% 증가'],['룬 소켓 1'],1)},
rune:{t:'룬 넣기',c:'bl',btn:['닫기'],left:ST+`<section class="p rr sel"><button class="h"><b class="rrx">룬 소켓</b><span>0 / 2</span></button><button class="rn no"><span>빈 소켓 1</span></button><button class="rn no"><span>빈 소켓 2</span></button></section>`,
 mid:M(hd('룬','룬 18개','DPS 많이 오르는 순'),row('화염의 룬','화염 피해 +12%','+2.0%',['*넣기'])+row('번개의 룬','번개 피해 +10%','+3.1%',['넣기'])+row('속도의 룬','공격 속도 +5%','+4.2%',['넣기']),1),
 card:CARD('광신도 활','일반 활',[],[],['빈 룬 소켓','빈 룬 소켓'],0)},
instil:{t:'장비 수정하기',c:'ed',amulet:1,left:ST+`<section class="p"><div class="h"><b>액체 감정 주입</b><span>노드 1개</span></div><div class="sl"><button class="em">+ 노드 고르기</button></div></section>`,
 mid:M(hd('주입','넣을 수 있는 노드 38개','DPS 많이 오르는 순'),(()=>{const e=['분노','죄책감','탐욕'].map(x=>`<div>◆ ${x}</div>`).join('');const r=(n,d,v)=>`<div class="tr" style="grid-template-columns:minmax(0,1fr) 90px 56px auto;gap:8px"><b><div>${n}</div><small>${d}</small></b><span class="dim" style="font-size:12px;line-height:1.3">${e}</span><span class="u">${v}</span><button class="btn">추가</button></div>`;return r('폭풍의 길','번개 피해 +20%','+8.1%')+r('날카로운 시선','치명타 확률 +30%','+6.4%')+r('피의 갈증','생명력 흡수 3%','+1.2%')})(),1),
 card:CARD('명상의 목걸이','일반 목걸이',['최대 생명 +90'],['저항 +12%'],['주입: 폭풍의 길'],1)}};

V.fnew={t:'플라스크 새로만들기',kind:'Flask 1',real:1};V.fedit={t:'플라스크 수정하기',c:'ed',kind:'Flask 1',real:1};
V.cnew={t:'호신부 새로만들기',kind:'Charm 1',real:1};V.cedit={t:'호신부 수정하기',c:'ed',kind:'Charm 1',real:1};
V.jnew={t:'주얼 새로만들기',kind:'Jewel',real:1};V.jedit={t:'주얼 수정하기',c:'ed',kind:'Jewel',real:1};
V.new={t:'장비 새로만들기',real:1};
V.charm.t='고유 호신부로 변경';V.charm.nm='해동 호신부';
V.flask={...V.charm,nm:'극한의 생명',t:'고유 플라스크로 변경',left:ST+`<section class="p"><div class="h"><b>종류</b><span>생명력 플라스크</span></div></section>`,mid:M(hd('고유 플라스크','12개','DPS 칸 없음'),row('아트지리의 약속','사용 시 지속 시간 동안 원소 피해의 일부를 추가 혼돈 피해로 획득<br>충전 소모 25','',['*착용','거래소'],1)+row('연금술사의 천직','생명력 회복 속도 증가<br>사용 중 화염 저항 +30%','',['*착용','거래소'],1),1),card:CARD('아트지리의 약속','고유 생명력 플라스크',[],[],null,0)};
V.jewel={...V.charm,nm:'에메랄드 주얼',t:'고유 주얼로 변경',left:ST+`<section class="p"><div class="h"><b>성구함 칸</b><span>주얼 1칸</span></div></section>`,mid:M(hd('고유 주얼','18개','DPS 많이 오르는 순'),row('폭풍의 눈','번개 피해 +12%<br>치명타 확률 +20%','+1.4%',['*착용','거래소'],1)+row('우물의 심장','옵션을 고른 뒤 넣어요','',['*옵션 고르기','거래소'],1),1),card:CARD('폭풍의 눈','고유 주얼',[],[],null,0)};
V.jlib={...V.charm,nm:'에메랄드 주얼',t:'주얼 보관함에서 넣기',left:ST+`<section class="p"><div class="h"><b>보관함</b><span>이 컴퓨터에 저장</span></div></section>`,mid:M(hd('내 주얼 보관함','저장한 주얼 3개','DPS 많이 오르는 순'),row('희귀 주얼 (보석 같은 눈)','번개 피해 +12% · 치명타 확률 +20%','+1.1%',['*넣기','수정','삭제'])+row('희귀 주얼','공격 속도 +5%','+0.6%',['*넣기','수정','삭제'])+row('고유 주얼 · 폭풍의 눈','','+1.4%',['*넣기','삭제'],1),0),card:CARD('희귀 주얼','희귀 주얼',['번개 피해 +12%'],['치명타 확률 +20%'],null,1)};
V.jcfg={t:'고유 주얼 옵션 고르기',c:'bl',btn:['닫기'],wear:1,nm:'우물의 심장',img:0,
 left:ST+`<section class="p pp sel"><button class="h"><b class="ppx">고른 옵션</b><span>1 / 3</span></button><div class="sl"><button class="em" style="color:#faf8f5">번개 피해 (10~14)% 증가</button></div><div class="sl em0"><button class="em">+ 옵션 고르기</button></div><div class="sl em0"><button class="em">+ 옵션 고르기</button></div></section>`,
 mid:M(hd('옵션','고를 수 있는 옵션 12개','DPS 많이 오르는 순'),row('번개 피해 (10~14)% 증가','','+3.1%',['*고르기'])+row('화염 피해 (10~14)% 증가','','+2.4%',['고르기'])+row('공격 속도 (3~4)% 증가','','+4.2%',['고르기'])+row('치명타 확률 (15~20)% 증가','','+1.9%',['고르기'])+`<p class="dim" style="padding:8px">믿음의 분광기는 스킬 하나를, 창백한 군주의 요구는 스킬 레벨을 같은 방식으로 골라요. 옵션을 다 고르면 [착용]이 켜져요.</p>`,1),
 card:CARD('우물의 심장','고유 주얼',['번개 피해 (10~14)% 증가'],[],null,1)};
for(const k of ['box','uni','charm','flask','jewel','jlib','set2'])V[k].img=1;V.jcfg.img=0;
(async()=>{const b=await chromium.launch();const ck=await(await fetch('http://localhost:8124/__ck')).json();
const run=async(k,W,H)=>{const c=await b.newContext({viewport:{width:W,height:H},extraHTTPHeaders:{cookie:ck.u}});const p=await c.newPage();await p.route(/^https?:\/\/(?!localhost)/,r=>r.abort());await p.addInitScript(()=>localStorage.setItem('poe2theme','gold'));
await p.goto('http://localhost:8124/poe2ExileSherpaBuilder/dist/index.html#ko');await p.waitForTimeout(4500);
await p.click('#b-gear');await p.waitForTimeout(2500);await p.click('[data-gv=menu]');await p.waitForTimeout(300);

await p.click('[data-gv=new]');await p.waitForTimeout(1800);
if(V[k].kind){await p.selectOption('#nk-s',V[k].kind);await p.waitForTimeout(1500)}
await p.evaluate(v=>{const q=s=>document.querySelector(s),t=q('.sm-t');const K=q('.sm-k');K.textContent=v.t;if(v.real){K.className='sm-k '+(v.c=='ed'?'':'n');if(v.c=='ed'){K.style.background='#e6c987';K.style.color='#14120e'}return}
 K.className='sm-k '+(v.c=='ed'?'':'n');if(v.c=='bl'){K.style.background='#8fb3ff';K.style.color='#14120e'}
 if(v.c=='ed'){K.style.background='#e6c987';K.style.color='#14120e'}
 q('.sm-n').textContent=v.amulet?'명상의 목걸이':(v.nm||'광신도 활');
 if(v.c!='ed'||v.amulet){t.querySelectorAll('a.btn').forEach(a=>{if(v.c!='ed')a.style.display='none'})}
 if(v.c!='ed'||v.amulet)[...t.querySelectorAll('label')].forEach(l=>l.style.display='none');
 const bt=[...t.querySelectorAll('button')];
 if(v.btn){bt.forEach(x=>x.style.display='none');if(v.wear){const w0=bt.find(x=>x.textContent.trim()=='착용');w0.style.display='';w0.disabled=true;w0.style.opacity='.45'}const w=bt.find(x=>x.textContent.trim()=='취소');w.style.display='';w.textContent='닫기';if(v.btn.includes('삭제')){const d=w.cloneNode(true);d.textContent='삭제';w.before(d)}}
 const IMG=q('#gvpv img')?.src;
 if(v.mid){const g=q('.sm-g');if(v.left)q('.L').innerHTML=v.left;else{q('.L').style.display='none';g.style.gridTemplateColumns='minmax(0,1fr) 340px'}q('.M').outerHTML=v.mid;q('#gvpv').innerHTML=v.card;if(IMG&&v.img)document.querySelectorAll('.M .tr > b').forEach(b=>{const o=b.innerHTML;b.innerHTML=`<img src="${IMG}" style="width:44px;height:44px;object-fit:contain;flex:none;border:1px solid #493f2d;background:#1b1813;border-radius:4px"><span>${o}</span>`;b.style.cssText='display:flex;gap:10px;align-items:center'})}
 else{}
 if(v.amulet){q('.L').innerHTML=v.left;q('.M').outerHTML=v.mid;q('#gvpv').innerHTML=v.card}
},V[k]);
await p.evaluate((ed)=>{const q=s=>document.querySelector(s),n=q('.sm-n');if(ed){const sel=q('#nk-s');if(sel){sel.disabled=true;sel.style.opacity='.45';sel.style.cursor='not-allowed';sel.title='수정 중에는 종류를 바꿀 수 없어요'}}if(!n)return;let txt=n.textContent;if(txt==='주얼')txt='에메랄드 주얼';n.remove();
 const L=q('.sm-g .L');const hasL=L&&getComputedStyle(L).display!=='none';
 const sec=document.createElement('section');sec.className='p';sec.style.cssText='margin-top:auto;text-align:center;padding:9px 10px;color:var(--uq,#f29d5c);font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;flex:none';sec.textContent=txt;
 if(hasL){const st=document.createElement('style');st.textContent='.sm-g .L{gap:4px!important}.sm-g .L .sl{margin:0!important;padding-top:0!important;padding-bottom:0!important}.sm-g .L .sl .em{min-height:0!important;padding:2px 8px!important;height:auto!important}.sm-g .L .h,.sm-g .L .hd{padding-top:4px!important;padding-bottom:4px!important;min-height:0!important}.sm-g .L .rn{padding-top:2px!important;padding-bottom:2px!important;min-height:0!important}';document.head.appendChild(st);L.style.display='flex';L.style.flexDirection='column';L.style.gap=L.style.gap||'8px';L.appendChild(sec)}
 else{const M=q('.sm-g .M');M.style.display='flex';M.style.flexDirection='column';sec.style.borderTop='1px solid #493f2d';M.appendChild(sec)}},V[k].c=='ed');
await p.waitForTimeout(300);await p.screenshot({path:`${S}/v3/${k}-${W}.png`});await c.close()};
const js=[];for(const k of Object.keys(V)){if(only&&!only.split(',').includes(k))continue;js.push(run(k,1440,900))}
await Promise.all(js);await b.close()})()
