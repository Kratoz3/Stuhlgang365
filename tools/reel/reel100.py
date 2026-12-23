# Reel „100 Fahrten“ bauen: python3 reel100.py stimme | info | bilder 1.5,4.2 aus.png | film <von> <bis> <datei>. Der Testserver muss laufen
# stimme nimmt eigene Aufnahmen (arbeit100/ein/0.wav bis 13.wav), falls vorhanden, sonst die Computerstimme
import sys,os,json,base64,subprocess,time,wave,glob
HIER=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,HIER)
import numpy as np
from drehbuch100 import *
A=R+'arbeit100/';os.makedirs(A+'ein',exist_ok=True);was=sys.argv[1]
def lies(p):
    w=wave.open(p);x=np.frombuffer(w.readframes(-1),np.int16)/32768;x=x.reshape(-1,w.getnchannels()).mean(1);i=np.where(abs(x)>.015)[0];return x[max(0,i[0]-400):i[-1]+2500],w.getframerate()
if was=='stimme':
    v=0;T=[];Z=[];rest=0
    for i,q in enumerate(szenen):
        e=A+f'ein/{i}.wav'
        if os.path.exists(e):x,sr=lies(e)
        else:
            from stimme100 import sag,SR as sr;x=sag(q['s'],i)
        w=wave.open(A+f'z{i}.wav','w');w.setnchannels(1);w.setsampwidth(2);w.setframerate(sr);w.writeframes((x/abs(x).max()*.95*32767).astype(np.int16).tobytes());w.close();d=len(x)/sr
        ab=.12+rest+(1.5 if q['typ']=='innen' and rest<1.5 else 0);voll=ab+d+.18
        if q.get('laenge'):q['d']=max(q['min'],ab+d*.55);rest=max(0,ab+d-q['d'])+.15
        else:q['d']=max(q['min'],voll);rest=0
        if q['typ']=='start':import math;q['d']=math.ceil(q['d']/B-.05)*B # der Start fällt auf den Takt
        q['d']=round(q['d']*30)/30;t=v+ab;Z.append(dict(t=round(t,3),d=round(d,3)))
        S=[p.strip() for p in q['z'].split('|')];g=sum(len(p)+6 for p in S);u=t
        for p in S:n=d*(len(p)+6)/g;T.append(dict(t=round(u,2),bis=round(u+n+(.3 if p is S[-1] else 0),2),s=p));u+=n
        print(f"{v:6.2f} {q['typ']:7} {q['d']:5.2f} s, Satz {d:5.2f} s  {q['s'][:60]}");v+=q['d']
    for a,b in zip(T,T[1:]):a['bis']=min(a['bis'],b['t'])
    json.dump(dict(d=[q['d'] for q in szenen],text=T,saetze=Z,dauer=v),open(A+'plan.json','w'));print('gesamt',round(v,1),'s')
else:
    PL=json.load(open(A+'plan.json'));[q.update(d=d) for q,d in zip(szenen,PL['d'])];cfg.update(szenen=szenen,text=PL['text'],nieDa=14)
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
