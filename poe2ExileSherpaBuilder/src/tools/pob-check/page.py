# 만든 화면(dist/)을 브라우저로 열고 안쪽 함수를 부를 수 있게 한다
import functools, http.server, os, threading

DIST = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../dist"))


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


def ses(p):
    sv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=DIST))
    threading.Thread(target=sv.serve_forever, daemon=True).start()
    g = p.chromium.launch().new_page(viewport={"width": 1350, "height": 900})
    e = []
    g.on("pageerror", lambda q: e.append(str(q)))
    js = open(DIST + "/app.js", encoding="utf-8").read()
    hook = "const isD = n =>"
    assert js.count(hook) == 1
    js = js.replace(hook, "window.__g=f=>eval(f);\n" + hook)
    g.route("**/app.js*", lambda q: q.fulfill(body=js, content_type="text/javascript"))
    g.goto(f"http://127.0.0.1:{sv.server_port}/index.html#ko")
    g.wait_for_selector("#main:not([hidden])")
    g.wait_for_timeout(1500)
    return g, e
