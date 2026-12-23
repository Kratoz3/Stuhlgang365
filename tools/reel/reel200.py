# Tagesreel zur fertigen Sprachaufnahme bauen: python3 reel200.py info | bilder 1.5,4.2 aus.png | film <von> <bis> <datei>. Der Testserver muss laufen
import sys,os,json,base64,subprocess,time,wave,glob
HIER=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,HIER)
import numpy as np
from drehbuch200 import *
A=R+'arbeit200/';os.makedirs(A,exist_ok=True);was=sys.argv[1]
if was:
    from playwright.sync_api import sync_playwright
    os.environ['NO_PROXY']='localhost';js=open(HIER+'/'+FILM).read()
    with sync_playwright() as pw:
        b=pw.chromium.launch(args=['--use-gl=swiftshader','--ignore-gpu-blocklist','--enable-unsafe-swiftshader','--no-proxy-server']);c=b.new_context(viewport={'width':540,'height':960});pg=c.new_page()
        c.add_init_script("window.requestAnimationFrame=f=>1;localStorage.setItem('feierabend:how3','1')");c.route('**/film-studio.js',lambda r:r.fulfill(content_type='text/javascript',body=js));pg.on('pageerror',lambda e:print('FEHLER',e,(e.stack or '')[:400]))
        pg.goto('http://localhost:8787/?karte='+KARTE);pg.wait_for_function("()=>window.spiel&&!document.querySelector('#start').disabled",timeout=120000,polling=200)
        t0=time.time();info=pg.evaluate("async cfg=>{const {film}=await import('/film-studio.js');window.F=film(cfg);return F.info}",cfg);json.dump(info,open(A+'info.json','w'));print('Regie',round(time.time()-t0,1),'s, Bilder',info['N'],flush=True)
        jpg=lambda f:base64.b64decode(pg.evaluate("f=>F.bild(f)",f).split(',')[1])
        if was=='info':
            print(info['zeiten'],'Sturz',info['sturz'],'Ziel',info['ziel'])
            for s in info['shots']:print(s)
        if was=='bilder':
            import io;from PIL import Image
            I=[]
            for t in sys.argv[2].split(','):t1=time.time();I.append(Image.open(io.BytesIO(jpg(round(float(t)*30)))).resize((360,640),Image.LANCZOS));print(t,round(time.time()-t1,1),'s',flush=True)
            n=int(sys.argv[4]) if len(sys.argv)>4 else 5;S=Image.new('RGB',(360*n,640*-(-len(I)//n)));[S.paste(m,(i%n*360,i//n*640)) for i,m in enumerate(I)];S.save(sys.argv[3])
        if was=='film':
            v,n=int(sys.argv[2]),min(int(sys.argv[3]),info['N']);z=sys.argv[4]
            p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','image2pipe','-c:v','mjpeg','-framerate','30','-i','-','-c:v','libx264','-crf','18','-preset','veryfast','-pix_fmt','yuv420p','-r','30',z+'.teil.mp4'],stdin=subprocess.PIPE)
            for f in range(v,n):
                p.stdin.write(jpg(f))
                if f%60==0:print(f,round(time.time()-t0),'s',flush=True)
            p.stdin.close();assert p.wait()==0;os.rename(z+'.teil.mp4',z);print('fertig',z)
        b.close()
