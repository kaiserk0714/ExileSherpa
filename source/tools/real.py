import sys,re,json
from pob import *
L=start()
L.execute("""function SEL(name,st) 
 for gi,g in ipairs(build.skillsTab.socketGroupList) do for si,s in ipairs(g.displaySkillList or {}) do if s.activeEffect.grantedEffect.name==name and g.enabled then build.mainSocketGroup=gi; g.mainActiveSkill=si; local ae=s.activeEffect; if ae.srcInstance then ae.srcInstance.statSet=ae.srcInstance.statSet or {}; ae.srcInstance.statSet[ae.grantedEffect.id]=st end
   wipeGlobalCache(); build.calcsTab:BuildOutput(); local env=build.calcsTab.mainEnv; local m=env.player.mainSkill; local o=env.player.output; local q={}
   for _,k in ipairs{'CombinedDPS','TotalDPS','AverageDamage','Speed','HitSpeed','CritChance','CritMultiplier','DpsMultiplier','PoisonDPS','BleedDPS','IgniteDPS'} do q[#q+1]=k..'='..tostring(o[k]) end
   local s2=o.OffHand and ' OH '..tostring(o.OffHand.AverageDamage)..' MH '..tostring(o.MainHand.AverageDamage) or ''
   local agg={} for _,t in ipairs{{'INC','Damage','PhysicalDamage','FireDamage','ColdDamage','LightningDamage','ElementalDamage'},{'MORE','Damage','PhysicalDamage','FireDamage','ElementalDamage','DPS'},{'INC','Speed'},{'MORE','Speed'},{'BASE','CritMultiplier'},{'INC','CritMultiplier'},{'INC','CritChance'},{'BASE','DamageGainAsFire'},{'BASE','DamageGainAsPhysical'},{'BASE','DamageGainAsCold'},{'BASE','DamageGainAsLightning'}} do local ty=t[1] for i=2,#t do for _,x in ipairs(m.skillModList:Tabulate(ty,m.weapon1Cfg or m.skillCfg,t[i])) do local id=tostring(x.mod.source):match('Tree:(%d+)'); agg[#agg+1]=ty..'|'..t[i]..'|'..tostring(x.value)..'|'..tostring(x.mod.source)..'|'..((id and build.spec.nodes[tonumber(id)] and build.spec.nodes[tonumber(id)].dn) or '') end end end
   return table.concat(q,' ')..s2..'\\n'..table.concat(agg,'\\n') end end end return 'none' end""")
f,n,st=sys.argv[1],sys.argv[2],int(sys.argv[3])
L.globals().loadBuildFromXML(open(f).read().encode('utf8').decode('latin-1'),'x'); t=L.globals().SEL(n,st)
print(t if len(sys.argv)>4 else t.split('\n')[0])
