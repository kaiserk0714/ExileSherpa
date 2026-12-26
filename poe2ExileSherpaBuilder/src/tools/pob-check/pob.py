import sys,os,json,zlib,base64
sys.path.insert(0,'/home/claude/luaenv')
from lupa import luajit21
os.chdir('/home/claude/src/pob/src')
def start():
    L=luajit21.LuaRuntime(unpack_returned_tuples=True,encoding='latin-1')
    L.execute("package.path='../runtime/lua/?.lua;../runtime/lua/?/init.lua;'..package.path; arg={}; package.preload['lua-utf8']=function() return {reverse=string.reverse,gsub=string.gsub,find=string.find,sub=string.sub,len=string.len,match=string.match,next=function(s,i,d) return i+(d or 1) end,offset=function(s,i) return i end} end")
    L.execute("local e=os.exit; os.exit=function() error('exit') end")
    # 불의 화신: PoB는 화염까지 화염으로 전환하며 75%를 잃는다. 나머지 네 속성만 전환하게 고쳐 놓고 대조한다
    L.execute("""function FIXMC(s)
  local a='c["75% of Damage Converted to Fire Damage"]='; local i=s:find(a,1,true); if not i then return s end
  local j=s:find('\\n',i,true); local t={}
  for n,x in ipairs{'Physical','Cold','Lightning','Chaos'} do t[n]='['..n..']={flags=0,keywordFlags=0,name="'..x..'DamageConvertToFire",type="BASE",value=75}' end
  return s:sub(1,i-1)..a..'{{'..table.concat(t,',')..'},nil}'..s:sub(j) end""")
    L.execute("local function rd(f) local h=io.open(f,'rb'); if not h then return nil end; local s=h:read('*a'); h:close(); if s:sub(1,3)=='\\239\\187\\191' then s=s:sub(4) end; if s:sub(1,1)=='#' then s='--'..s end; if FIXMC and f:find('ModCache') then s=FIXMC(s) end; return s end; loadfile=function(f) local s=rd(f); if not s then return nil,'cannot open '..tostring(f) end; return loadstring(s,'@'..f) end; dofile=function(f) local c,e=loadfile(f); if not c then error(e) end; return c() end")
    L.execute("dofile('HeadlessWrapper.lua')")
    return L
def stats(L,xml):
    L.globals().loadBuildFromXML(xml.encode('utf8').decode('latin-1'),'x')
    o=L.eval("build.calcsTab.mainOutput"); return o
if __name__=='__main__':
    L=start(); o=stats(L,open(sys.argv[1]).read())
    for k in ['CombinedDPS','TotalDPS','AverageDamage','Speed','CritChance','CritMultiplier','Life','EnergyShield','Armour','Evasion','Str','Dex','Int','FireResist','ChaosResist','Spirit']: print(k,o[k])
