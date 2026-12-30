# 모든 스킬(스킬젬, 장비가 주는 스킬, 전직이 주는 스킬)의 효과 자료 skill-fx.json: 게임 문구를 효과 종류별로 나눈 것(fx),
# 다른 스킬을 돕는 역할(h: [역할, 닿는 스킬]), 만드는 조건(m), 피해 속성으로 걸 수도 있는 조건(p), 쓰는 조건(u)을 정리한다: python3 skill-fx.py <PoB 저장소> (pip: lupa)
# PoB 스킬 수치와 조건 태그, 스킬 설명을 합치고, 설명을 잘못 읽는 것은 FIX에서 바로잡는다
import json,sys
try:
    from lupa.luajit21 import LuaRuntime
except ImportError:
    from lupa.luajit20 import LuaRuntime
import re
import os
P=sys.argv[1]+'/src/'
SRC=os.path.dirname(os.path.abspath(__file__))+'/../../'
L=LuaRuntime(unpack_returned_tuples=True,encoding='latin-1')
L.execute('''
bit=bit or require("bit")
function OR64(...) return 0 end AND64=OR64 XOR64=OR64 NOT64=OR64
auto=function() return setmetatable({},{__index=function(t,k) return k end}) end
num=function() return setmetatable({},{__index=function(t,k) return 0 end}) end
SkillType=auto(); ModFlag=num(); KeywordFlag=num(); skills={}
data=setmetatable({},{__index=function() return num() end})
function mk(n,t,v,f,k,...) return {name=n,type=t,value=v,tags={...}} end
function fl(n,...) return mk(n,"FLAG",true,0,0,...) end
function sk(k,v,...) return mk("SkillData","LIST",{key=k},0,0,...) end
''')
rd=lambda f:open(P+f,encoding='latin-1').read()
def load(f): return L.eval('function(s) local f,e=loadstring(s) if not f then error(e) end return f end')(rd(f))
g=L.globals()
SM=load('Data/SkillStatMap.lua')()(g.mk,g.fl,g.sk)
for f in ['act_str','act_dex','act_int','other']: load(f'Data/Skills/{f}.lua')()(g.skills,g.mk,g.fl,g.sk)
def py(o,d=0):
    if hasattr(o,'items') and d<9:
        r={str(k):py(v,d+1) for k,v in o.items()};return r
    return o if isinstance(o,(str,int,float,bool,type(None))) else str(o)
D=json.load(open(SRC+'../dist/data.json'))[0]

import glob
KS=json.load(open(SRC+'data/skills.json'))['G'];ES=json.load(open(SRC+'data/skills.en.json'))['G']
nz=lambda n:re.sub(r"[^a-z0-9]","",n.lower())
AL={'skeletalwarriorminion':'skeletalwarrior','composerequiem':'requiem','spiritsofngamahu':'spiritofngamahu'}
KN={nz(k):k for k in ES}; tx=lambda n:KN.get(AL.get(nz(n),nz(n)))
R=re.compile(r"Grants Skill: (?:Level \(?[\d-]+\)? )?(.+)$")
FROM={};KOG={}
def frm(n,k,v):
    L=FROM.setdefault(n,{}).setdefault(k,[]); v in L or L.append(v)
def frs(i,k,v):
    m=R.match(D['S'][i][0])
    if m:
        frm(m[1],k,v); t=re.sub(r'^스킬 부여: (?:레벨 \(?[\d-]+\)? |\(?[\d-]+\)?레벨 )?','',D['S'][i][1] or ''); t and KOG.setdefault(m[1],t)
for u in D['U']:
    for i in u['m']: frs(i,'unique',u['n'])
for a,L in D['A'].items():
    for n in L:
        for i in [*n[6],*[i for o in ((n[9] if len(n)>9 and isinstance(n[9],dict) else {}).get('o') or []) for i in o[1]]]: frs(i,'asc',a)
for f in glob.glob(P+'Data/Bases/*.lua'):
    t=open(f,encoding='latin-1').read()
    for b in re.finditer(r'itemBases\["([^"]+)"\] = \{(.*?)\n\}',t,re.S):
        for m in re.finditer(r'Grants Skill: (?:Level \(?[\d-]+\)? )?([^"\\\n]+)',b[2]): frm(m[1].strip(),'base',b[1])
for f in glob.glob(P+'Data/Mod*.lua'):
    if 'ModCache' in f: continue
    for m in re.finditer(r'Grants Skill: (?:Level \(?[\d-]+\)? )?([^"\\\n]+)',open(f,encoding='latin-1').read()): frm(m[1].strip(),'mod',os.path.basename(f)[3:-4])
BY={}
for sid,s in g.skills.items():
    if not s.support and s.name: BY.setdefault(nz(s.name),[]).append(sid)
ALL=[{**q,'o':'gem'} for q in D['G']]+[{**q,'o':'grant'} for q in D['GR']]
hv={nz(q['n']) for q in ALL}
for n in [*FROM,*[k for k in ES if tx(k)==k and nz(k) not in {AL.get(nz(x),nz(x)) for x in FROM}]]:
    if nz(n) in hv: continue
    hv.add(nz(n)); ids=BY.get(nz(n)) or BY.get(AL.get(nz(n),'')) or []
    e=g.skills[ids[0]] if ids else None; t=tx(n)
    ALL.append({'n':n,'k':KOG.get(n) or (KS[t]['n'] if t and t in KS else n),'e':ids[0] if ids else None,'st':[k for k in (e.skillTypes or {})] if e else [],'d':(e.description if e and e.description else '') or (' '.join([*(ES[t].get('d') or []),*[y for x in ES[t].get('tb') or [] for y in (x.get('d') or [])]]) if t else ''),'w':'','o':'grant'})
out={};miss=[]
for q in ALL:
    s=g.skills[q['e']] if q['e'] else None
    if s is None: miss.append(q['n'])
    st={};mods=[];nv=[]
    for _,ss in (s.statSets.items() if s and s.statSets else []):
        names=[]
        for _,c in (ss.constantStats.items() if ss.constantStats else []): st[c[1]]=c[2];names.append(c[1])
        for _,c in (ss.stats.items() if ss.stats else []): st.setdefault(c,1);names.append(c)
        nv.append({n for n in names if re.match(r'never_|cannot_cause_',n)})
        for n in names:
            m=(ss.statMap[n] if ss.statMap else None) or SM[n]
            if m: 
                for k,v in m.items():
                    if isinstance(k,int): mods.append([n,py(v)])
        if ss.baseMods:
            for _,v in ss.baseMods.items(): mods.append(['base',py(v)])
    out[q['n']]={'k':q['k'],'st':q['st'],'d':q['d'],'stats':st,'mods':mods,'never':sorted(set.intersection(*nv)) if nv else []}
# 상태 이름: 설명에서 찾는 꼴
O={'bleed':r'bleed(?:ing|s)?|lacerat\w+','bloodloss':r'blood loss','ignite':r'ignit(?:e|es|ed|ing)(?! ground)','shock':r'shock(?:s|ed|ing)?(?!\w| ground)','freeze':r'fr(?:ee|o)z(?:e|es|en|ing)','chill':r'chill(?:s|ed|ing)?(?! ground)','electrocute':r'electrocut\w+','hstun':r'heav(?:y|ily) stun(?:s|ned|ning)?','pin':r'pin(?:s|ned|ning)\b','daze':r'daz(?:e|ed|ing)\b','poison':r'poison\w*','blind':r'blind(?:s|ed|ing)?\b','maim':r'maim\w*','hinder':r'hinder\w*','parried':r'parried','armbreak':r'(?:fully )?brok(?:en|ing) (?:an enemy\'s )?armour|break(?:ing)?(?: enem\w+| their)? armour|fully breaking an enemy\'s armour','endurance':r'endurance charges?','frenzy':r'frenzy charges?','power':r'power charges?','rage':r'rage\b','glory':r'glory','combo':r'combo\b','inf_fire':r'fire[- ]infus\w+','inf_cold':r'cold[- ]infus\w+','inf_light':r'lightning[- ]infus\w+','corpse':r'corpses?\b','jagged':r'jagged ground','curse':r'curses?\b|cursed','mark':r'marks?\b|marked','exposure':r'exposure','wither':r'withers?\b'}
PR=re.compile(r'primed(?: for (?:heavy )?(stun|freeze))?',re.I)
VU=r'(?:consum(?:e|es|ing)|expend(?:ing|ed)?|spend(?:s|ing)?|detonate|using glory)'
ACT=out;out={}
def add(z,side,k,src): z[side].setdefault(k,[]); (src in z[side][k]) or z[side][k].append(src)
for q in ALL:
    z={'m':{},'p':{},'u':{}}
    for s in re.split(r'(?<=[.])\s+',q['d']):
        low=s.lower()
        for m in PR.finditer(low): add(z,'u','primed_'+(m[1] or 'stun'),s)
        for k,p in O.items():
            for m in re.finditer(r'\b(?:'+p+')',low):
                a=low[:m.start()];b=low[m.end():];w=m[0]
                # 앞쪽 가까운 동사(소모)와 뒤쪽 꼴로 '쓰는 것'을 가른다
                near=re.split(r'\bto (?!explode)|\bcausing\b|, creating|\band grant|\bgrant|\bif an? ',a)[-1]
                u=bool(re.search(VU+r'(?! bolts)[^.]*$',near))
                adj=w.endswith(('ed','en')) or k in('parried',)
                if adj and re.match(r' (?:enem|target|or \w+ (?:enem|target))|,',b): u=1
                if re.search(r'(?:to|if the target is|when|against|currently|when the marked target is|from an?|a|when they are|next) $',a) and adj: u=1
                if re.search(r'enem(?:y|ies) (?:with|affected by) $',a): u=1
                if re.search(r'(?:when you|by|if you) (?:[a-z]+, |[a-z]+ or |inflicting )*$',a) and k in('ignite','shock','freeze','electrocute','pin','hstun'): u=1;
                if k=='bloodloss' or (k=='rage' and re.search(r'based on their $|offer your ',a)): u=1
                if k in('glory','combo'):
                    u=0 if re.search(r'(?:build|builds) $',a) else 1
                if re.search(r'cannot (?:create )?$|can be(?:come)? $|remove (?:curses and )?$|if you already have .*',a) or (k=='hstun' and 'being hit' in a): continue
                add(z,'u' if u else 'm',k,s)
    st=set(q['st'])
    for t,k in {'Shapeshift':'shapeshift','SummonsTotem':'totem','Warcry':'warcry','Companion':'companion','CreatesCompanion':'companion','Banner':'banner','Channel':'channel'}.items():
        if t in st: add(z,'m',k,'태그 '+t)
    if re.search(r'empower(?:s|ing)? ',q['d'].lower()): add(z,'m','empower','설명')
    if 'AppliesCurse' in st : add(z,'m','curse','태그')
    if 'Mark' in st: add(z,'m','mark','태그 Mark')
    if 'Hit' in st:
        for t,L in {'Fire':['ignite'],'Cold':['chill','freeze'],'Lightning':['shock']}.items():
            if t in st: 
                for k in L: add(z,'p',k,'피해 속성 '+t)
    out[q['n']]=z

# 설명 대신 바로잡은 것: '-m:x' 빼기, '+u:x' 넣기
FIX={'Detonate Dead':'-m:corpse +u:corpse','Raise Zombie':'-m:power','Contagion':'-m:curse -m:poison -m:corpse +u:poison +u:curse','Ball Lightning':'-m:ignite','Cast on Elemental Ailment':'-m:ignite +u:ignite','Glacial Cascade':'-m:freeze +u:freeze','Fragmentation Rounds':'-m:freeze','Frost Darts':'-m:freeze +u:freeze','Oil Grenade':'-m:ignite','Molten Forge':'-m:ignite','Cross Slash':'-m:mark','Rhoa Mount':'-m:mark','Profane Ritual':'-m:corpse -m:mark -u:power +m:power +u:corpse',"Wind Serpent's Fury":'-m:frenzy','Arctic Howl':'-u:primed_stun +u:primed_freeze +u:freeze','Hexblast':'-m:curse','Sand Scour':'-m:frenzy','Unearth':'-m:corpse +u:corpse','Devour':'-m:corpse +u:corpse','Lunar Blessing':'-m:mark','Primal Strikes':'-m:shock','Explosive Spear':'-u:ignite','Echoing Strikes':'-m:frenzy','Shroud':'-u:blind','Concussive Trap':'-m:ignite -m:freeze +u:ignite +u:freeze','Duplicity':'-m:hstun','Haemorrhage':'-m:bleed +u:bleed',"Gladiator's Prowess":'-u:hstun','Skewer':'-m:hstun','Herald of Blood':'-m:bleed +u:bleed','Icestorm':'-m:freeze -m:chill +u:freeze +u:chill','Starborn Onslaught':'-m:chill +u:chill','Shock and Awe':'-m:shock +u:shock','Shred':'-m:freeze +u:freeze','Bunkerbuster':'-m:freeze',"Chayula's Grasp":'-m:curse +u:curse','Infernal Step':'-m:mark','Moment of Vulnerability':'-m:freeze -m:electrocute +u:primed_freeze +u:primed_electrocute','Electrocuting Arrow':'-u:electrocute','Shockchain Arrow':'-u:electrocute','Berserk':'-m:rage +u:rage','Engage':'-m:parried +u:parried','Combat Frenzy':'+u:pin','Mana Remnants':'+u:ignite +u:shock +u:freeze +u:chill','Spear of Solaris':'-m:ignite','Voltaic Mark':'-m:electrocute','Freezing Mark':'-m:freeze',"Bloodhound's Mark":'-m:hstun','Thunderstorm':'-m:shock -m:freeze','Pestilent Volley':'-m:poison','Cobra Lash':'-m:poison','Plague Bearer':'+u:poison',"Tasalio's Charge":'-m:freeze','Spell Totem':'+u:power','Charge Regulation':'+u:power +u:frenzy +u:endurance',
# 장비·전직 스킬
'Raise Shield':'-m:hstun','Parry':'-m:hstun +m:parried','Curtain Call':'-m:mark +u:mark','Eternal Screams':'-m:pin +u:pin','Feast of Flesh':'-m:corpse','Sanguine Revelry':'-m:bleed +u:bleed','Anchor Drop':'-m:hstun +u:hstun','Geyser':'-u:freeze','Herald of the Royal Queen':'-m:corpse','Frostflame':'-m:ignite +u:ignite','Azmerian Swarms':'+u:ignite +u:shock +u:chill','Pinnacle of Power':'-m:power','Burning Effigy':'-m:ignite +u:ignite',"Kelari's Malediction":'-m:corpse','Ritual Sacrifice':'-m:corpse +u:corpse',"Queen's Procession":'-m:hstun','Kalguuran Standard':'-m:mark','Bitter Dead':'-u:chill +m:chill','Frostflame Nova':'-m:ignite +u:ignite','Refutation':'-m:hstun','Runic Reprieve':'-m:hstun','Kinetic Overload':'-m:hstun','Blades of the Blackguard':'-m:shock','Blood of the Arena':'-u:bloodloss +m:bloodloss','Covenant of Ghorr':'+m:wither','Thunderous Impact':'+m:shock','Bloodmoon Crystals':'+u:bleed'}
# PoB 수치 이름으로 확정하는 것
SM_=[(r'(attacks_inflict|chance_to_inflict)_bleeding','bleed'),(r'^always_ignite','ignite'),(r'chance_to_daze','daze'),(r'^global_maim_on_hit','maim'),(r'^global_poison_on_hit|poisons_without_hit|fake_attack_hit_gas_poison','poison'),(r'chance_to_blind_on_hit','blind'),(r'gain_x_rage_on','rage'),(r'grant_X_endurance_charges','endurance'),(r'grant_X_frenzy_charges|to_gain_X_frenzy','frenzy'),(r'grant_X_power_charges','power'),(r'apply_X_armour_break_on|break_X_armour_on_hit','armbreak'),(r'all_elemental_exposure_magnitude','exposure'),(r'lightning_damage_can_electrocute','electrocute'),(r'^can_create_jagged','jagged')]
SU_=[(r'consumes_a_fire_infusion','inf_fire'),(r'consumes_a_cold_infusion','inf_cold'),(r'consumes_a_lightning_infusion','inf_light'),(r'consume_parr(y|ied)','parried'),(r'consume_enemy_shock','shock'),(r'consume_enemy_freeze','freeze'),(r'consume_enemy_fully_broken_armour','armbreak'),(r'requires_X_frenzy','frenzy'),(r'requires_X_(power_or_)?endurance','endurance'),(r'requires_X_glory','glory'),(r'required_number_of_combo','combo'),(r'against_heavy_stunned','hstun')]
TG={'enemy:ArmourFullyBroken':'armbreak','enemy:Immobilised':'immobile','enemy:ShockEffect':'shock','enemy:HeavyStunned':'hstun','enemy:Frozen':'freeze','enemy:Poisoned':'poison','enemy:RareOrUnique':'rare',':RemovableFrenzyCharge':'frenzy',':RemovablePowerCharge':'power',':Rage':'rage',':RageEffect':'rage',':UsingTwoHandedWeapon':'twohand',':WhirlwindStages':'whirlwind',':OnLeyline':'leyline'}
NV={'never_ignite':'ignite','never_shock':'shock','never_freeze':'freeze','cannot_cause_bleeding':'bleed'}
def tags(o):
    if isinstance(o,dict):
        if o.get('type') in('Condition','ActorCondition','Multiplier','MultiplierThreshold') and not o.get('neg'): yield o.get('actor','')+':'+str(o.get('var'))
        for v in o.values(): yield from tags(v)

# 다른 스킬을 돕는 역할. buff 버프, emp 강화, trig 추가 발동, weak 적 약화. 닿는 스킬은 태그(+는 모두, |는 하나라도, !는 제외, w:는 무기, *는 전부)
HELP={}
for role,t in {
 'buff':{'Pinnacle of Power':'Hit','Blood Sacrifice':'Attack','Sigil of Power':'Spell','Holyflame Link':'Minion','Transience':'*','Blessing of Lunaris':'*','Oaksworn Flame':'Fire','Feasting Blade':'Attack','Covenant of Beidat':'Spell','Covenant of Ghorr':'DamageOverTime',"Covenant of K'Tash":'Minion','Demon Form':'Spell','Pyromantic Pact':'Spell+!Channel','Unbound Avatar':'Hit','Archon of Chayula':'*','Empower Medallion':'*','Forge of the Molten One':'Strike',"Cadigan's Masterwork":'*','Dancing Mirages':'*','Batwing Brume':None,'Time Snap':'Cooldown','Galvanic Field':'Hit',"Izaro's Prototype":'Hazard',
'War Banner':'Attack','Charged Staff':'Attack+w:Quarterstaff','Slicing Winds':'Attack+w:Sword','Elemental Conflux':'Hit','Trinity':'Hit','Archmage':'Spell+!Channel','Berserk':'Attack','Charge Regulation':'*','Attrition':'Hit','Molten Forge':'Slam','Flame Wall':'Projectile','Freezing Mark':'*','Voltaic Mark':'*','Rend':'*','Lunar Blessing':'*','Shock and Awe':'Attack','Soul Offering':'Spell','Pain Offering':'Minion','Leylines':'*','Contingency Plan':'ThrowsTrap','Shard Scavenger':'CrossbowSkill|Grenade','Scavenged Plating':'*','Jagged Edge':'Attack+Melee','Herald of Blood':'*'},
 'emp':{'Unleash':'Unleashable','Primal Bounty':'Projectile','Temper Weapon':'Attack','Align Fate':'Spell','Triskelion Cascade':'Cascadable','Barrage':'Barrageable','Infernal Cry':'Attack+Melee','Seismic Cry':'Slam','Mana Tempest':'Spell','Viper Strike':'Attack+Melee','Ferocious Roar':'Attack','Mantra of Destruction':'Attack+w:Quarterstaff','Emergency Reload':'CrossbowSkill','Echoing Strikes':'Strike','Whispers of the Damned':'Attack','Arctic Howl':'Attack','Intimidate':'Attack+Melee','Ice-Tipped Arrows':'Barrageable+!Sustained'},
 'trig':{'Fulmination':'Hit','Anchor Drop':'Hit','Hollow Form':'Attack+Melee','Hollow Focus':'Hit','Hollow Resonance':'Hit','Mirage Deadeye':'Attack+Projectile','Herald of Chayula':'Attack','Elemental Surge':'Attack+Projectile+!Melee','Chaotic Surge':'Attack+Projectile+!Melee','Gemini Surge':'Attack+Projectile+!Melee','Crackling Palm':'Attack+Melee+w:Unarmed','Midnight Zenith':'Hit','Harbinger of Madness':'Hit','Mirror of Refraction':'Spell+Projectile','Suspend in Time':'Spell','Idle Hands':'Spell','Spirits of Ngamahu':'Spell+Fire','Blades of the Blackguard':'Slam','Sand of the Dunes':'Hit','Cast on Block':'Spell+Triggerable','Cast on Charm Use':'Spell+Triggerable',"Thundergod's Wrath":'Spell+Lightning+Triggerable','Fire Spell on Hit':'Spell+Fire+Triggerable','Sanguine Revelry':None,'Tempest of the Snowy Peaks':'Attack+Projectile','Conduit of the Stormy Seas':'Attack','Blazing Vortex':'Attack+Projectile','Herald of Ash':'Attack','Herald of Ice':'Attack','Herald of Thunder':'Attack','Herald of Plague':'*','Raging Spirits':'Spell+Fire','Spirits of Solerai':'Spell+Fire','Staggering Palm':'Attack+w:Quarterstaff','Fortifying Cry':'ShieldSkill','Toxic Domain':'Attack+Projectile','Briarpatch':'Attack','Savage Fury':'Attack','Ancestral Cry':'Attack+Melee','Verisium Manifestations':'Attack','Cast on Critical':'Spell+Triggerable','Cast on Elemental Ailment':'Spell+Triggerable','Cast on Dodge':'Spell+Triggerable','Cast on Minion Death':'Spell+Triggerable','Barrier Invocation':'Spell+Triggerable','Elemental Invocation':'Spell+Triggerable',"Reaper's Invocation":'Spell+Triggerable','Feral Invocation':'Shapeshift+Attack','Projected Mirage':'Attack+Projectile','Tempest Bell':'Hit','Spell Totem':'Spell+Totemable','Siege Cascade':None,'Seething Metal':None},
 'weak':{"Assassin's Mark":'Hit','Malice':'Hit','Inevitable Agony':'Hit','Blood of the Arena':'*','Elemental Weakness':'Hit','Vulnerability':'Hit','Despair':'*',"Sniper's Mark":'Hit','Frost Bomb':'*','Primal Strikes':'*','Oil Grenade':'*','Oil Barrage':'*','Shattering Concoction':'*',"Candlemaker's Incinerate":'*','Thunderstorm':'Hit','Overwhelming Presence':'Hit','Withering Presence':'*','Plague Bearer':None,'High Velocity Rounds':'Hit','Sunder':'Hit','Vaulting Impact':'Hit','Electrocuting Arrow':'Hit+Lightning','Voltaic Grenade':'Hit+Lightning'},
}.items():
    for n,to in t.items():
        if to: assert n in ACT,n; HELP.setdefault(n,[]).append([role,to])
TAGS={t for z in ACT.values() for t in z['st']}
for L in HELP.values():
    for _,to in L:
        for t in re.split(r'[+|]',to):
            t=t.lstrip('!'); assert t=='*' or t[:2]=='w:' or t in TAGS,t

# 효과 문구의 종류. 위에서부터 먼저 맞는 것
CAT=[('need',r'requires? |to use$|consum|expend|spend|cannot be used|only (?:be )?use|costs? '),('trig',r'trigger|energy(?! shield)'),('conv',r'convert|as extra|gain .*% of .* as'),('minion',r'minion|skeleton|spectre|reviv|companion|command'),
('ail',r'bleed|ignit|shock|freez|chill|poison|electrocut|stun|pin\b|pinn|daz|blind|maim|hinder|slow|exposure|curse|mark|break|broken|wither|sunder|riven|knock|immobil|flammab|magnitude|ailment|taunt|intimidat|impal|parried|debuff|decay'),
('gain',r'charge|rage\b|glory|infusion|remnant|combo|darkness|mana|spirit|flask'),('def',r'life|energy shield|armour|evasion|block|guard|resist|ward|recover|regenerat|damage taken|leech'),
('buff',r'buff|you (?:have|gain|deal)|grants? |allies|your |aura|presence|empower'),('dmg',r'damage|critical|penetrat|hits?\b'),('geo',r'radius|metre|area|projectile|chain|pierc|fork|arrow|fissure|aftershock|wave|split|spread|number|angle|bolt|additional|maximum'),('time',r'duration|second|cooldown|speed|delay|time|interval|stage')]
def cat(t):
    t=t.lower()
    return next((k for k,p in CAT if re.search(p,t)),'etc')
def fxs(n):
    t=tx(n)
    if not t: return None
    a,b=KS.get(t,{}),ES[t];r=[]
    if a.get('m') is None and a.get('tb') is None: a=b
    parts=[(a,b)]+list(zip(a.get('tb') or [],b.get('tb') or []))
    for x,y in parts:
        km,em=x.get('m') or [],y.get('m') or []
        L=[[cat(e),(km[i] if len(km)==len(em) else ''),e] for i,e in enumerate(em)]
        p=[' '.join(q) if isinstance(q,list) else q for q in (x.get('p') or [])]
        if L or p: r.append({'t':x.get('t') if isinstance(x.get('t'),str) else '','p':p,'fx':L})
    return {'dk':' '.join(a.get('d') or []),'parts':r,'q':a.get('q') or [],'mis':sum(len(x.get('m') or [])!=len(y.get('m') or []) for x,y in parts)+abs(len(a.get('tb') or [])-len(b.get('tb') or []))}
KO={q['n']:q for q in ALL}
gems={};only=[]
for n,z in out.items():
    s={'m':dict(z['m']),'p':dict(z['p']),'u':dict(z['u'])}
    for f in FIX.get(n,'').split():
        side,k=f[1:].split(':')
        if f[0]=='-':
            if k not in s[side]: print('FIX 확인',n,f)
            s[side].pop(k,None)
        else: s[side][k]=['설명']
    a=ACT[n]; before={(x,k) for x in 'mu' for k in s[x]}
    for x,R in (('m',SM_),('u',SU_)):
        for st in a['stats']:
            for p,k in R:
                if re.search(p,st): s[x].setdefault(k,[]).append('PoB '+st)
    for st,m in a['mods']:
        for t in tags(m):
            if t in TG: s['u'].setdefault(TG[t],[]).append('PoB '+st)
    only+=[(n,x,k) for x in 'mu' for k in s[x] if (x,k) not in before]
    for v in a['never']:
        for x in 'mp':
            if NV.get(v) in s[x]: del s[x][NV[v]]
    for k in list(s['p']):
        if k in s['m']: del s['p'][k]
    gems[n]={x:sorted(v) for x,v in s.items() if v}
    if n in HELP: gems[n]['h']=HELP[n]
FX={}
for n,q in KO.items():
    f=fxs(n);z={'ko':q['k'],'e':q['e'],'o':q['o'],'st':q['st'],'d':q['d'],**gems[n]}
    if n in FROM: z['from']=FROM[n]
    if q.get('w'): z['w']=q['w']
    if f:
        z['dk']=f['dk'];z['parts']=f['parts'];z['q']=f['q']
        if f['mis']: z['mis']=f['mis']
    FX[n]=z
json.dump(FX,open(SRC+'data/pob-mods/skill-fx.json','w'),ensure_ascii=False,separators=(',',':'))
from collections import Counter
for o in ('gem','grant'):
    L=[(n,z) for n,z in FX.items() if z['o']==o]
    print(o,len(L),'문구',sum('parts' in z for _,z in L),{k:sum(k in z for _,z in L) for k in 'mpuh'},'문구 없음',[n for n,z in L if not z.get('parts')])
print('출처',Counter(k for z in FX.values() for k in z.get('from',{})),'출처 모름',[n for n,z in FX.items() if z['o']=='grant' and 'from' not in z])
print('PoB 자료 없음',miss)
print('종류',Counter(l[0] for z in FX.values() for p in z.get('parts',[]) for l in p['fx']),'한글 어긋남',[n for n,z in FX.items() if 'mis' in z])
print('기타',[l[2] for z in FX.values() for p in z.get('parts',[]) for l in p['fx'] if l[0]=='etc'][:60])
