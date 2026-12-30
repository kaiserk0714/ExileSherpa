# 스킬·보조젬 문구에서 상태·자원 조건을 찾는다. scan(문장들, add)는 만드는 것(m)과 쓰는 것(u)을 add(쪽, 조건, 문장)로 알린다
# extra=True는 보조젬처럼 "~한 적에게 피해 증폭" 꼴이 많은 문구에서 쓰는 쪽을 더 넓게 잡는다
import re

# 상태 이름: 설명에서 찾는 꼴
O={'bleed':r'bleed(?:ing|s)?|lacerat\w+','bloodloss':r'blood loss','ignite':r'ignit(?:e|es|ed|ing)(?!\w| ground)','shock':r'shock(?:s|ed|ing)?(?!\w| ground)','freeze':r'fr(?:ee|o)z(?:e|es|en|ing)','chill':r'chill(?:s|ed|ing)?(?!\w| ground)','electrocute':r'electrocut\w+','hstun':r'heav(?:y|ily) stun(?:s|ned|ning)?','pin':r'pin(?:s|ned|ning)\b','daze':r'daz(?:e|ed|ing)\b','poison':r'poison\w*','blind':r'blind(?:s|ed|ing)?\b','maim':r'maim\w*','hinder':r'hinder\w*','parried':r'parried','armbreak':r'(?:fully )?brok(?:en|ing) (?:an enemy\'s )?armour|break(?:ing)?(?: enem\w+| their)? armour|fully breaking an enemy\'s armour','endurance':r'endurance charges?','frenzy':r'frenzy charges?','power':r'power charges?','rage':r'rage\b','glory':r'glory','combo':r'combo\b','inf_fire':r'fire[- ]infus\w+','inf_cold':r'cold[- ]infus\w+','inf_light':r'lightning[- ]infus\w+','corpse':r'corpses?\b','jagged':r'jagged ground','curse':r'curses?\b|cursed','mark':r'marks?\b|marked','exposure':r'exposure','wither':r'withers?\b'}
PR=re.compile(r'primed(?: for (?:heavy )?(stun|freeze))?',re.I)
VU=r'(?:consum(?:e|es|ing)|expend(?:ing|ed)?|spend(?:s|ing)?|detonate|using glory)'

# 효과 문구의 종류. 위에서부터 먼저 맞는 것
CAT=[('need',r'requires? |to use$|consum|expend|spend|cannot be used|only (?:be )?use|costs? '),('trig',r'trigger|energy(?! shield)'),('conv',r'convert|as extra|gain .*% of .* as'),('minion',r'minion|skeleton|spectre|reviv|companion|command'),
('ail',r'bleed|ignit|shock|freez|chill|poison|electrocut|stun|pin\b|pinn|daz|blind|maim|hinder|slow|exposure|curse|mark|break|broken|wither|sunder|riven|knock|immobil|flammab|magnitude|ailment|taunt|intimidat|impal|parried|debuff|decay'),
('gain',r'charge|rage\b|glory|infusion|remnant|combo|darkness|mana|spirit|flask'),('def',r'life|energy shield|armour|evasion|block|guard|resist|ward|recover|regenerat|damage taken|leech'),
('buff',r'buff|you (?:have|gain|deal)|grants? |allies|your |aura|presence|empower'),('dmg',r'damage|critical|penetrat|hits?\b'),('geo',r'radius|metre|area|projectile|chain|pierc|fork|arrow|fissure|aftershock|wave|split|spread|number|angle|bolt|additional|maximum'),('time',r'duration|second|cooldown|speed|delay|time|interval|stage')]
def cat(t):
    t=t.lower()
    return next((k for k,p in CAT if re.search(p,t)),'etc')


# 지대와 약점: 적이 지대 위에 있음(gr_), 내가 지대 효과를 받음(sgr_), 열린 약점(weakness)
GROUND=[(r'(?:creat\w*|drop\w*|leav\w*|spread\w*|leaves) (?:an? )?(chilled|shocked|ignited) ground','m','gr_'),
        (r'enem\w* (?:standing |that are )?(?:on|in) (chilled|shocked|ignited) ground','u','gr_'),
        (r'(?:count as )?(?:being )?boosted by (chilled|shocked|ignited) ground','m','sgr_'),
        (r'while (?:you are )?(?:on|in) (chilled|shocked|ignited) ground','u','sgr_')]
GKEY={'chilled':'chill','shocked':'shock','ignited':'ignite'}
WEAK=[(r'reveal(?:s|ing)? weakness|inflict(?:s|ing)? (?:an? |additional )?weakness','m'),(r'open weakness','u')]

def scan(text, add, extra=False):
    for s in re.split(r'(?<=[.])\s+',text):
        low=s.lower()
        for p,side,pre in GROUND:
            for m in re.finditer(p,low): add(side,pre+GKEY[m[1]],s)
        for p,side in WEAK:
            if re.search(p,low): add(side,'weakness',s)
        for m in PR.finditer(low): add('u','primed_'+(m[1] or 'stun'),s)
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
                if extra:
                    if re.match(r' (?:enem|target|monster)',b) and (re.search(r'(?:against|\bon|hitting|vs\.?) $',a) or (re.search(r'\bto $',a) and w.endswith(('ed','ing','en')))): u=1
                    if re.search(r'(?:inflicted on|consumes? (?:an? |the |their )?|removes? (?:an? |the )?)$',a): u=1
                    # 이미 건 상태를 키우는 문구(강도·효과·지속시간)와 '~할 때' 발동은 그 상태가 있어야 하므로 쓰는 쪽
                    if re.match(r' (?:magnitude|effect|duration|inflicted|you inflict|buildup|threshold)\b',b) or re.search(r'(?:magnitude|effect|duration) of (?:\w+ )?$',a): u=1
                    if re.search(r'(?:\bon|upon|after|when|while) $',a) and w.endswith('ing'): u=1
                if re.search(r'cannot (?:create )?$|can be(?:come)? $|remove (?:curses and )?$|if you already have .*',a) or (k=='hstun' and 'being hit' in a): continue
                add('u' if u else 'm',k,s)
