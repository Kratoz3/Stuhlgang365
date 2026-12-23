# Ton zum Tagesreel: fertige Sprachaufnahme, darunter eine ruhige, trockene Begleitung und leise Geräusche. Ergebnis: arbeit200/ton.wav
import json,wave,subprocess,sys,os
import numpy as np
from scipy.signal import butter,sosfilt
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from drehbuch200 import *
A=R+'arbeit200/';I=json.load(open(A+'info.json'));SR=44100;D=dauer;N=int(D*SR)+SR;Z=np.random.default_rng(365);TAU=2*np.pi;BPM=88;B=60/BPM
bp=lambda x,a,b,o=2:sosfilt(butter(o,[a,b],'bandpass',fs=SR,output='sos'),x);lp=lambda x,f,o=2:sosfilt(butter(o,f,'lowpass',fs=SR,output='sos'),x);hp=lambda x,f,o=2:sosfilt(butter(o,f,'highpass',fs=SR,output='sos'),x)
def rein(B_,t,x,g=1,pan=0):
    i=int(t*SR)
    if i<0 or i>=N:return
    x=x[:N-i];B_[0,i:i+len(x)]+=x*g*min(1,1-pan);B_[1,i:i+len(x)]+=x*g*min(1,1+pan)
t_=lambda d:np.arange(int(d*SR))/SR;note=lambda m:440*2**((m-69)/12);ev={e:t for t,e,*_ in I['ton'] if e.startswith('finale:')};TUER=ev.get('finale:tür',I['ziel']+.6)
# ---------- Musik: Besen, Kontrabass, gedämpftes E-Piano, leicht schleppend
M=np.zeros((2,N))
def kick():t=t_(.3);return np.sin(TAU*(48*t+22*(1-np.exp(-t*30))/30*1.6))*np.exp(-t*11)
def snare():t=t_(.22);return bp(Z.normal(size=len(t)),700,4200)*np.exp(-t*20)*.6+np.sin(TAU*185*t)*np.exp(-t*30)*.3
def hat(l):t=t_(.16);return hp(Z.normal(size=len(t)),6500)*np.exp(-t*l)
def bass(m,d):t=t_(d);f=note(m);return (np.sin(TAU*f*t)+.35*np.sin(TAU*2*f*t)*np.exp(-t*6)+.12*np.sin(TAU*3*f*t)*np.exp(-t*12))*np.minimum(1,t*160)*np.exp(-t*2.2)*np.minimum(1,(d-t)*60)
def piano(m,d):t=t_(d);f=note(m);return np.sin(TAU*f*t+1.1*np.exp(-t*5)*np.sin(TAU*f*t)+.25*np.exp(-t*20)*np.sin(TAU*14*f*t))*np.minimum(1,t*300)*np.exp(-t*1.7)*np.minimum(1,(d-t)*30)
K_,S_,H_=kick(),snare(),hat(48)
AK=[(45,(55,60,64,67)),(50,(54,60,64,69)),(43,(53,59,62,69)),(48,(52,59,62,67))];LAUF=[[0,None,7,None,12,None,10,7],[0,None,7,None,10,None,7,5]]
AUS=(TUER-1.0,TUER);an=lambda t:not(AUS[0]<t<AUS[1]) and t<D-1.2
for b in range(int(D/B)+1):
    t=b*B;k=b//4%4;w,ch=AK[k];z=b%4
    if not an(t):continue
    if z in(0,2):rein(M,t+(.02 if z==2 else 0),K_,.62)
    if z in(1,3):rein(M,t+.012,S_,.26,.05)
    rein(M,t,H_,.05,-.2);rein(M,t+B*.64,H_,.035,-.2)
    for h in(0,1):
        q=LAUF[k&1][z*2+h]
        if q is not None:rein(M,t+h*B*.62,bass(w-12+q,B*.62),.36)
    if z==0 or z==2 and k&1:
        for i,m in enumerate(ch):rein(M,t+(.62*B if z==0 else 0)+i*.012,piano(m,B*(2.6 if z==0 else 1.4)),.052,(i-1.5)*.2)
M=np.stack([lp(M[0],7000),lp(M[1],7000)])
# ---------- Geräusche
G=np.zeros((2,N));S=np.array([(x or [0,0])[:2] for x in I['schub']],float);S=np.pad(S,((0,max(0,int(D*30)+40-len(S))),(0,0))) if len(S)<D*30+40 else S;fr=np.arange(N)/SR*30;f=np.arange(len(S));feuer=np.interp(fr,f,S[:,0],right=0);v=np.interp(fr,f,S[:,1],right=0);w=Z.normal(size=N)
G+=bp(w,1800,6500)*feuer*.016;G+=bp(np.roll(w,999),250,1100)*(np.minimum(v,60)/60)**2*.035
def rausch(d,a,b,l,u=0):t=t_(d);return bp(Z.normal(size=len(t)),a,b)*np.exp(-t*l)*(np.minimum(1,t/u) if u else 1)
def ton(a,b,d,l):t=t_(d);f=a*(b/a)**(t/d);return np.sin(TAU*np.cumsum(f)/SR)*np.exp(-t*l)
def wisch():t=t_(.42);x=Z.normal(size=len(t));return (bp(x,500,1500)*np.exp(-((t-.12)/.07)**2)+bp(x,1500,4200)*np.exp(-((t-.24)/.08)**2))*.8
FX={'sprung':lambda:(rausch(.2,600,2600,16),.2),'whoosh':lambda:(wisch(),.3),'pad':lambda:(ton(300,1100,.3,7),.1),'can':lambda:(ton(880,880,.15,12),.08),'prop':lambda:(rausch(.3,300,3000,13),.25),'land':lambda:(ton(105,48,.22,15)+rausch(.22,90,500,20)*.5,.36),'crash':lambda:(rausch(.45,140,2400,9)+np.pad(ton(120,45,.4,8),(0,int(.45*SR)-int(.4*SR))),.55)}
for t,e,g,j in I['ton']:
    n,*x=e.split(':')
    if n in FX and (n!='land' or float(x[0])>.12):y,l=FX[n]();rein(G,t,y,l*g*(min(1,.3+float(x[0])) if n=='land' else 1),Z.uniform(-.3,.3))
def blech(a,b,d):t=t_(d);f=a+(b-a)*np.clip(t/d*1.2-.2,0,1)+4*np.sin(TAU*5.4*t)*np.clip(t*3-.5,0,1);p=np.cumsum(f)/SR;return lp(sum(np.sin(TAU*k*p)/k for k in range(1,9)),1300)*np.minimum(1,t*25)*np.minimum(1,(d-t)*14)
# Trauerposaune nach „verkackt“, Zugpfeife, Türklingel vor „Klingeln kennt er ooch nich“
for i,(a,b,d) in enumerate(((233,229,.2),(220,216,.2),(208,190,.55))):rein(G,VOR+23.2+i*.2,blech(a,b,d),.15)
for q in(0,.26):t=t_(.2 if q==0 else .42);rein(G,VOR+14.62+q,(np.sin(TAU*(660*t))+np.sin(TAU*830*t)*.8)*np.minimum(1,t*40)*np.minimum(1,(t[-1]-t)*30),.07)
rein(G,VOR+60.12,ton(659,659,.7,5)+.4*ton(1318,1318,.7,8),.24);rein(G,VOR+60.4,ton(523,523,.9,4)+.4*ton(1046,1046,.9,7),.2)
rein(G,I['sturz'],rausch(.6,150,2600,8),.9);rein(G,I['sturz'],ton(120,45,.5,7),.7)
def fin(n,*T):
    if 'finale:'+n in ev:
        for y,l,d in T:rein(G,ev['finale:'+n]+d,y,l)
fin('tür',(rausch(.7,120,2800,6.5),1.1,0),(rausch(.35,1800,8000,13),.5,.01),(ton(120,42,.5,7),.8,0));fin('salto',(wisch(),.3,0));fin('couch',(rausch(.5,70,700,8),1,0));fin('rumms',(rausch(.5,60,600,8),1,0),(ton(80,32,.5,8),.7,0));fin('bier',(ton(340,950,.08,14),.35,0),(rausch(.9,4200,12000,4.5),.16,.05))
# ---------- Sprecher
x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',A+'stimme.mp3','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32).astype(float);V=np.zeros(N);i=int(VOR*SR);x=x[:N-i];V[i:i+len(x)]=x
V=hp(V,75);V=V+.18*bp(V,2600,6500);e=np.sqrt(lp(V**2,12,1).clip(0));V=V/np.maximum(.05,e)**.35;V=V/np.sqrt((V[abs(V)>.02]**2).mean())*.17;V=np.tanh(V*1.15)
da=lp((np.abs(V)>.02).astype(float),4,1).clip(0,1);duck=1-.42*np.minimum(1,da*1.6);LEISE=M*duck*.62+G*(1-.35*np.minimum(1,da*1.6))*.55;X=LEISE+np.stack([V,V])*1.15
ende=np.ones(N);n=int(.8*SR);z=int(D*SR);ende[z-n:z]=np.linspace(1,0,n);ende[z:]=0;X*=ende;X=np.tanh(X);X/=np.abs(X).max()/.93
o=wave.open(A+'ton.wav','w');o.setnchannels(2);o.setsampwidth(2);o.setframerate(SR);o.writeframes((X[:,:z].T*32767).astype(np.int16).tobytes())
rms=lambda x:20*np.log10(np.sqrt((x**2).mean())+1e-9);f=da>.5;print('Ton',round(D,2),'s, Stimme über dem Rest:',round(rms(V[f]*1.15)-rms(LEISE[0][f]),1),'dB, Musik',round(rms(M*.62),1),'Geräusch',round(rms(G*.55),1))
