"""Client minimo per WebKitWebDriver: prova il gioco nel motore di Safari."""
import json,urllib.request,subprocess,time,base64,os,sys
O=urllib.request.build_opener(urllib.request.ProxyHandler({}))
class WK:
    def __init__(s,port=4567,w=844,h=390):
        env=dict(os.environ,WEBKIT_DISABLE_SANDBOX_THIS_IS_DANGEROUS='1',LIBGL_ALWAYS_SOFTWARE='1',WEBKIT_DISABLE_COMPOSITING_MODE='1')
        s.p=subprocess.Popen(['xvfb-run','-a','-s','-screen 0 1600x1300x24','WebKitWebDriver','--port=%d'%port],env=env,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
        s.u='http://127.0.0.1:%d'%port;time.sleep(2)
        r=s.rq('POST','/session',{'capabilities':{'alwaysMatch':{'webkitgtk:browserOptions':{'binary':'/usr/lib/x86_64-linux-gnu/webkit2gtk-4.1/MiniBrowser','args':['--automation']}}}})
        s.b='/session/'+r['sessionId'];s.rq('POST',s.b+'/window/rect',{'width':w,'height':h+0})
    def rq(s,m,p,d=None):
        q=urllib.request.Request(s.u+p,method=m,data=json.dumps(d).encode() if d is not None else None,headers={'Content-Type':'application/json'})
        try:return json.load(O.open(q,timeout=60))['value']
        except urllib.error.HTTPError as e:raise RuntimeError(e.read().decode()[:600])
    def go(s,u):s.rq('POST',s.b+'/url',{'url':u})
    def js(s,c):return s.rq('POST',s.b+'/execute/sync',{'script':c,'args':[]})
    def shot(s,f):open(f,'wb').write(base64.b64decode(s.rq('GET',s.b+'/screenshot')))
    def end(s):
        try:s.rq('DELETE',s.b)
        except Exception:pass
        s.p.terminate()
