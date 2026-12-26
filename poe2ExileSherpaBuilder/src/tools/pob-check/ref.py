import os; VS=os.environ.get('V','A').replace('A','')
import json,time
from pob import *
O=json.load(open('/tmp/poe2patch/our%s.json'%VS)); L=start()
# 토템처럼 피해가 딸린 스킬에 있는 젬은 딸린 스킬의 부분도 읽는다(displaySkillList)
L.execute("""
TY={'Physical','Fire','Cold','Lightning','Chaos'}
function MODS()
  local env=build.calcsTab.mainEnv; local m=env.player.mainSkill; if m.minion then return {} end
  local ml=m.skillModList; local cfg=m.weapon1Cfg or m.skillCfg; local R={}
  local function T(k,ty,...) for _,v in ipairs(ml:Tabulate(ty,cfg,...)) do local src=tostring(v.mod.source or ''); if type(v.value)=='number' then R[#R+1]=k..'|'..v.mod.name..'|'..tostring(v.value)..'|'..src end end end
  T('inc','INC','Damage','PhysicalDamage','FireDamage','ColdDamage','LightningDamage','ChaosDamage','ElementalDamage'); T('more','MORE','Damage','PhysicalDamage','FireDamage','ColdDamage','LightningDamage','ChaosDamage','ElementalDamage','DPS')
  T('spd','INC','Speed'); T('spdm','MORE','Speed'); T('ccb','BASE','CritChance'); T('cc','INC','CritChance'); T('ccm','MORE','CritChance'); T('cdb','BASE','CritMultiplier'); T('cd','INC','CritMultiplier'); T('cdm','MORE','CritMultiplier'); T('proj','BASE','ProjectileCount'); T('cdr','INC','CooldownRecovery')
  for _,a in ipairs{'Damage','Physical','Fire','Cold','Lightning','Chaos','Elemental'} do for _,b in ipairs(TY) do T('gain','BASE',a..'GainAs'..b) if a~='Damage' then T('gain','BASE',a..'DamageGainAs'..b) end T('conv','BASE',a..'DamageConvertTo'..b) T('conv','BASE','Skill'..a..'DamageConvertTo'..b) end end
  for _,b in ipairs{'Fire','Cold','Lightning','Chaos','Elemental','Physical'} do T('pen','BASE',b..'Penetration') T('flat','BASE',b..'Min') T('flat','BASE',b..'Max') end
  return R end
function RUN(lv)
  local r={}
  local g=build.skillsTab.socketGroupList[1]; if not g then return nil end
  build.configTab.input.enemyIsBoss='Boss'; build.configTab.input.enemyLevel=79
  build.configTab:BuildModList()
  build.mainSocketGroup=1
  local function go() build.buildFlag=false; wipeGlobalCache(); build.calcsTab:BuildOutput(); local o=build.calcsTab.mainOutput; local m=build.calcsTab.mainEnv.player.mainSkill
    local e=m.minion and o.Minion or o
    local d1={}; local w=m.weapon1Flags and env and 0; return {mods=MODS(),mh=o.MainHand,n=m.activeEffect.grantedEffect.name,min=m.minion and m.minion.minionData.name or '',o=o,e=e,ms=m.minion and true or false} end
  r[1]=go()
  local ae=build.calcsTab.mainEnv.player.mainSkill.activeEffect
  local ss=ae.grantedEffect.statSets or {}
  if #ss<2 and (r[1].o.TotalDPS or 0)==0 then for si=2,#(g.displaySkillList or {}) do g.mainActiveSkill=si; local x=go(); local a2=build.calcsTab.mainEnv.player.mainSkill.activeEffect; local s2=a2.grantedEffect.statSets or {}; x.l=(s2[1] or {}).label; r[#r+1]=x
    for i=2,#s2 do if a2.srcInstance then a2.srcInstance.statSet=a2.srcInstance.statSet or {}; a2.srcInstance.statSet[a2.grantedEffect.id]=i; local y=go(); y.l=s2[i].label; r[#r+1]=y end end end
    g.mainActiveSkill=1 end
  r.sets={}
  for i,s in ipairs(ss) do r.sets[i]=s.label or '?' end
  for i=2,#ss do if ae.srcInstance then ae.srcInstance.statSet=ae.srcInstance.statSet or {}; ae.srcInstance.statSet[ae.grantedEffect.id]=i; r[i]=go() end end
  return r
end""")
F=['CombinedDPS','TotalDPS','AverageDamage','AverageHit','Speed','CritChance','CritMultiplier','AccuracyHitChance','HitChance','WithPoisonDPS','PoisonDPS','IgniteDPS','BleedDPS','TotalDotDPS','ImpaleDPS','Str','Dex','Int','Accuracy','HitSpeed','CooldownSkill','Cooldown','ManaCost','WithDotDPS','TotalPoisonDPS']+[t+'HitAverage' for t in ['Physical','Fire','Cold','Lightning','Chaos']]+[t+'EffMult' for t in ['Physical','Fire','Cold','Lightning','Chaos']]+[t+'StoredHitAvg' for t in ['Physical','Fire','Cold','Lightning','Chaos']]
R={}
t0=time.time()
for o in O:
    try:
        L.globals().loadBuildFromXML(o['xml'].encode('utf8').decode('latin-1'),'x'); q=L.globals().RUN(90); P=[]
        for i in range(1,20):
            z=q[i]
            if not z: break
            d={k:z['e'][k] for k in F if isinstance(z['e'][k],(int,float))}; d['pC']=z['o']['CombinedDPS']; d['full']=z['o']['FullDPS']; d['dm']=z['e']['DpsMultiplier']; d['bh']=z['o']['BoostedAttackHitEffect']; d['bu']=z['o']['BoostedAttackUptimeRatio']; d['ae']=z['e']['AftershockEffect']; d['hs']=z['o']['HitSpeed']; d['TotalDot']=z['e']['TotalDot']; d['name']=z['n']; d['min']=z['min']; d['set']=z['l'] or q['sets'][i]; d['mods']=[z['mods'][j] for j in range(1,len(z['mods'])+1)] if z['mods'] else []
            mh=z['mh']; d['mh']={k:mh[k] for k in F+['PhysicalMin','PhysicalMax'] if isinstance(mh[k],(int,float))} if mh else None
            P.append(d)
        R[o['n']]=P
    except Exception as x: R[o['n']]=[]; print(o['n'],str(x)[:300])
json.dump(R,open('/tmp/poe2patch/ref%s.json'%VS,'w')); print(len(R),time.time()-t0)
