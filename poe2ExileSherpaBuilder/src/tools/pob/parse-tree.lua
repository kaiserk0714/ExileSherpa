-- PoB ModParser로 패시브 트리 노드 문장을 해석해 JSON으로 저장한다 (tools/pob/run.sh에서 실행)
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
local tree = LoadModule("TreeData/" .. latestTreeVersion .. "/tree.lua")
local out, n, bad = {}, 0, 0
for id, node in pairs(tree.nodes) do
  if node.stats then
    local L = {}
    for _, line in ipairs(node.stats) do
      for sub in line:gmatch("[^\n]+") do
        local list, extra = modLib.parseMod(sub)
        n = n + 1
        if not list or extra then bad = bad + 1 end
        L[#L + 1] = { l = sub, m = list or {}, x = extra }
      end
    end
    out[tostring(id)] = L
  end
end
local f = io.open(arg[1], "w")
f:write(json.encode(out))
f:close()
print("lines", n, "unparsed", bad, "tree", latestTreeVersion)
