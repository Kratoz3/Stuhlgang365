# Reel bauen: python3 reel.py ton | info | bilder 1.5,4.2 | film <von> <bis> <datei> | fertig. Der Testserver muss laufen (npm run dev)
import sys,os,json,base64,subprocess,time
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from drehbuch import *
A=R+'arbeit/';os.makedirs(A,exist_ok=True);was=sys.argv[1]
if was=='ton1' or not os.path.exists(A+'text.json') and was!='x':
    import wave,numpy as np
    from stimme import sag,SR
    T=[]
    for i,(t,s,z) in enumerate(zeilen):
        x=sag(s);w=wave.open(A+f'z{i}.wav','w');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((x*32767).astype(np.int16).tobytes());d=len(x)/SR
        L=[p.strip() for p in z.replace('. ','.§').replace('! ','!§').replace('? ','?§').split('|')];S=[q for p in L for q in p.split('§')];g=sum(len(q)+6 for q in S);u=t
        for q in S:
            n=d*(len(q)+6)/g;T.append(dict(t=round(u,2),bis=round(u+n+(.35 if q is S[-1] else 0),2),s=q));u+=n
        print(f'{t:6.2f} bis {t+d:6.2f}',s)
    json.dump(T,open(A+'text.json','w'))
cfg['text']=json.load(open(A+'text.json'))
if was in('info','bilder','film'):
    from playwright.sync_api import sync_playwright
    os.environ['NO_PROXY']='localhost'
    HIER=os.path.dirname(os.path.abspath(__file__));js=open(HIER+'/film.js').read()
    with sync_playwright() as pw:
        b=pw.chromium.launch(args=['--use-gl=swiftshader','--ignore-gpu-blocklist','--enable-unsafe-swiftshader','--no-proxy-server']);c=b.new_context(viewport={'width':540,'height':960});pg=c.new_page()
        c.add_init_script("window.requestAnimationFrame=f=>1;localStorage.setItem('feierabend:how3','1')");c.route('**/film-studio.js',lambda r:r.fulfill(content_type='text/javascript',body=js));pg.on('pageerror',lambda e:print('FEHLER',e,(e.stack or '')[:400]))
        pg.goto('http://localhost:8787/?karte=bergstadt');pg.wait_for_function("()=>window.spiel&&!document.querySelector('#start').disabled",timeout=120000,polling=200)
        t0=time.time();info=pg.evaluate("async cfg=>{const {film}=await import('/film-studio.js');window.F=film(cfg);return F.info}",cfg);json.dump(info,open(A+'info.json','w'))
        jpg=lambda f:base64.b64decode(pg.evaluate("f=>F.bild(f)",f).split(',')[1])
        if was=='info':
            print('Regie',round(time.time()-t0,1),'s',info['N'],info['F1'],'Ziel',info['ziel'],info['zeiten'])
            for s in info['shots']:print(s)
        if was=='bilder':
            import io;from PIL import Image
            I=[Image.open(io.BytesIO(jpg(round(float(t)*30)))).resize((270,480),Image.LANCZOS) for t in sys.argv[2].split(',')];n=int(sys.argv[4]) if len(sys.argv)>4 else 8;S=Image.new('RGB',(270*n,480*-(-len(I)//n)));[S.paste(m,(i%n*270,i//n*480)) for i,m in enumerate(I)];S.save(sys.argv[3])
        if was=='film':
            v,n=int(sys.argv[2]),min(int(sys.argv[3]),info['N']);z=sys.argv[4]
            p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','image2pipe','-c:v','mjpeg','-framerate','30','-i','-','-c:v','libx264','-crf','17','-preset','veryfast','-pix_fmt','yuv420p','-r','30',z+'.teil.mp4'],stdin=subprocess.PIPE)
            for f in range(v,n):
                p.stdin.write(jpg(f))
                if f%60==0:print(f,round(time.time()-t0),'s',flush=True)
            p.stdin.close();assert p.wait()==0;os.rename(z+'.teil.mp4',z);print('fertig',z)
        b.close()
