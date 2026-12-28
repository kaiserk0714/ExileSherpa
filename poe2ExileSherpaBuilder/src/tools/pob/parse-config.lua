-- PoB 설정 탭 항목마다 켜는 조건과 기본값을 뽑아 JSON으로 저장한다 (tools/pob/run.sh에서 실행)
package.path = "../runtime/lua/?.lua;../runtime/lua/?/init.lua;" .. package.path
dofile("_SimpleGraphic.def.lua")
function GetVirtualScreenSize() return 1920, 1080 end
local l_require = require
function require(n) if n == "lcurl.safe" then return end return l_require(n) end
package.preload["lua-utf8"] = function() local u = {} for k, v in pairs(string) do u[k] = v end u.len = function(s) return #s end return u end
launch = { devMode = false, ShowErrMsg = function(_, ...) print(...) end }
main = {}
LoadModule("GameVersions")
LoadModule("Modules/Common")
LoadModule("Modules/CalcFormat")
LoadModule("Modules/Data")
data.setJewelRadiiGlobally(latestTreeVersion)
LoadModule("Modules/ModTools")
local json = require("dkjson")
local opts = LoadModule("Modules/ConfigOptions")
local out = {}
local function fake()
  local L = {}
  return L, { NewMod = function(_, name, typ, val, src, ...) L[#L + 1] = { name = name, type = typ, value = type(val) ~= "table" and val or nil, tags = { ... } } end,
    AddMod = function(_, m) L[#L + 1] = { name = m.name, type = m.type } end }
end
for _, o in ipairs(opts) do
  if o.var and o.apply then
    local L, ml = fake()
    local L2, el = fake()
    local v = o.type == "check" and true or o.type == "count" and 1 or o.type == "integer" and 1 or (o.list and o.list[2] and o.list[2].val) or 1
    pcall(o.apply, v, ml, el, { mainSkill = {} })
    out[#out + 1] = { var = o.var, type = o.type, label = o.label, def = o.defaultState, ifCond = o.ifCond, ifEnemyCond = o.ifEnemyCond, ifMult = o.ifMult, ifFlag = o.ifFlag, sec = o.section, me = L, enemy = L2 }
  end
end
local f = io.open(arg[1], "w")
f:write(json.encode(out))
f:close()
print("config options", #out)
