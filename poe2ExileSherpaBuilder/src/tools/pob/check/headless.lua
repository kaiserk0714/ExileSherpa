arg={} ; package.path="../runtime/lua/?.lua;../runtime/lua/?/init.lua;"..package.path
package.preload["lua-utf8"]=function() local u={} for k,v in pairs(string) do u[k]=v end u.next=function(s,i,n) return (i or 0)+(n or 1) end u.offset=function(s,n) return n end return u end
io.read=function() return "" end
local function rd(p) local f=assert(io.open(p,"rb")) local s=f:read("*a") f:close() return (s:gsub("^\239\187\191",""):gsub("^#[^\n]*","")) end
function loadfile(p) local ok,s=pcall(rd,p) if not ok then return nil,s end return loadstring(s,"@"..p) end
function dofile(p) return assert(loadfile(p))() end
