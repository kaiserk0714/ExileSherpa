-- PoB ModParser로 장비·주얼·룬·호신부 문장을 해석해 JSON으로 저장한다 (tools/pob/mod-conds.sh에서 실행)
-- 입력: {"문장": true, ...} 꼴 JSON, 출력: {"문장": {m = 해석 결과, x = 남은 글자}}
package.path = "../runtime/lua/?.lua;../runtime/lua/?/init.lua;" .. package.path
dofile("_SimpleGraphic.def.lua")
function GetVirtualScreenSize() return 1920, 1080 end
local l_require = require
function require(n) if n == "lcurl.safe" then return end return l_require(n) end
package.preload["lua-utf8"] = function() local u = {} for k, v in pairs(string) do u[k] = v end u.len = function(s) return #s end u.charpattern = "[%z\1-\127\194-\244][\128-\191]*" return u end
launch = { devMode = false, ShowErrMsg = function(_, ...) print(...) end }
main = {}
LoadModule("GameVersions")
LoadModule("Modules/Common")
LoadModule("Modules/CalcFormat")
LoadModule("Modules/Data")
data.setJewelRadiiGlobally(latestTreeVersion)
LoadModule("Modules/ModTools")
local json = require("dkjson")
local f = io.open(arg[1], "r")
local lines = json.decode(f:read("*a"))
f:close()
local function clean(v, seen)
  local t = type(v)
  if t == "function" or t == "userdata" or t == "thread" then return "<" .. t .. ">" end
  if t ~= "table" then return v end
  seen = seen or {}
  if seen[v] then return "<cycle>" end
  seen[v] = true
  local r = {}
  for k, x in pairs(v) do r[type(k) == "number" and k or tostring(k)] = clean(x, seen) end
  seen[v] = nil
  return r
end
local out, n, bad = {}, 0, 0
for line in pairs(lines) do
  local list, extra = modLib.parseMod(line)
  n = n + 1
  if not list or extra then bad = bad + 1 end
  out[line] = { m = clean(list or {}), x = extra }
end
f = io.open(arg[2], "w")
f:write(json.encode(out))
f:close()
print("lines", n, "unparsed", bad)
