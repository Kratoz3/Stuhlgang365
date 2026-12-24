# Ton zum Doku-Reel: ruhiger elektronischer Puls, der mit jeder Bestzeit etwas dichter wird, dazu leise Fahrgeräusche. Liegt stimme.mp3 im Arbeitsordner, kommt sie dazu. Ergebnis: arbeit-doku/ton.wav
import json,wave,subprocess,sys,os
import numpy as np
from scipy.signal import butter,sosfilt
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from drehbuchdoku import *
I=json.load(open(A+'info.json'));SR=44100;L=dauer;n_=int(L*SR)+SR;Z=np.random.default_rng(365);TAU=2*np.pi;BPM=112;T=60/BPM
bp=lambda x,a,b,o=2:sosfilt(butter(o,[a,b],'bandpass',fs=SR,output='sos'),x);lp=lambda x,f,o=2:sosfilt(butter(o,f,'lowpass',fs=SR,output='sos'),x);hp=lambda x,f,o=2:sosfilt(butter(o,f,'highpass',fs=SR,output='sos'),x)
def rein(Y,t,x,g=1,pan=0):
    i=int(t*SR)
    if i<0 or i>=n_:return
    x=x[:n_-i];Y[0,i:i+len(x)]+=x*g*min(1,1-pan);Y[1,i:i+len(x)]+=x*g*min(1,1+pan)
t_=lambda d:np.arange(int(d*SR))/SR;note=lambda m:440*2**((m-69)/12);ev={e:t for t,e,*_ in I['ton'] if e.startswith('finale:')};TUER=ev.get('finale:tür',I['ziel']+.6)
# Szenenanfänge: ab hier kommt je eine Schicht dazu
an=[0]
for q in szenen:an.append(an[-1]+q['d'])
rekord=[an[i]+szenen[i]['d']*.35 for i,q in enumerate(szenen) if q.get('neu')];stufe=lambda t:sum(t>=r for r in rekord)
M=np.zeros((2,n_))
kick=lambda:(lambda t:np.sin(TAU*(46*t+26*(1-np.exp(-t*34))/34*1.7))*np.exp(-t*10))(t_(.32))
def klatsch():t=t_(.2);return bp(Z.normal(size=len(t)),900,5200)*np.exp(-t*22)*.6
def hat(l=60):t=t_(.12);return hp(Z.normal(size=len(t)),7200)*np.exp(-t*l)
def bass(m,d):t=t_(d);f=note(m);x=sum(np.sin(TAU*f*k*t)/k for k in range(1,7));return lp(x,380)*np.minimum(1,t*200)*np.exp(-t*3.2)*np.minimum(1,(d-t)*80)
def flaeche(ch,d):
    t=t_(d);x=np.zeros(len(t))
    for m in ch:
        for c in(-.08,0,.07):x+=np.sin(TAU*note(m+c)*t+Z.uniform(0,6))+.35*np.sin(TAU*2*note(m+c)*t+Z.uniform(0,6))
    return lp(x,1500)*np.minimum(1,t/1.1)*np.minimum(1,(d-t)/1.1)/len(ch)
def tupf(m):t=t_(.5);f=note(m);return (np.sin(TAU*f*t)+.4*np.sin(TAU*3*f*t)*np.exp(-t*12))*np.exp(-t*9)*np.minimum(1,t*400)
K_,C_,H1,H2=kick(),klatsch(),hat(),hat(24)
AK=[(45,(57,60,64)),(41,(57,60,65)),(48,(55,60,64)),(43,(55,59,62))];STILL=(TUER-.9,TUER+.02);da=lambda t:not(STILL[0]<t<STILL[1]) and t<L-1.6
for k in range(int(L/(T*8))+1):
    t=k*T*8;w,ch=AK[k%4]
    if t<L:rein(M,t,flaeche(ch,min(T*8+1.0,L-t+.5)),.085)
for s in range(int(L/T*4)):
    t=s*T/4;v=stufe(t);w,ch=AK[int(t/(T*8))%4]
    if not da(t):continue
    if s%2==0:rein(M,t,bass(w-12+(12 if s%8==6 else 0),T*.46),.2+.02*min(v,4))
    if v>=1 and s%4==0:rein(M,t,K_,.5)
    if v>=3 and s%8==4:rein(M,t,C_,.2,.06)
    if v>=2 and s%4==2:rein(M,t,H2,.05,-.2)
    if s%2==0 or v>=4:rein(M,t,H1,.028 if s%2 else .045,.2)
    if v>=2:
        m=ch[[0,2,1,2,0,1,2,1][s%8]]+12*(1+(s//8)%2)
        if (s*5)%8 in(0,3,5,6)[:2+min(2,v-2)]:rein(M,t,tupf(m),.05,.35 if s%2 else -.35)
# Bei jeder neuen Bestzeit ein kurzes Aufhellen
for i,r in enumerate(rekord):
    for j,m in enumerate((69,72,76,81)):rein(M,r+j*.07,tupf(m+(2 if i==len(rekord)-1 else 0)),.13,(j-1.5)*.2)
    x=t_(1.2);rein(M,r-1.15,hp(Z.normal(size=len(x)),3000)*(x/1.2)**3,.035)
# ---------- Geräusche
G=np.zeros((2,n_));S=np.array([(x or [0,0])[:2] for x in I['schub']],float);S=np.pad(S,((0,max(0,int(L*30)+40-len(S))),(0,0)));fr=np.arange(n_)/SR*30;f=np.arange(len(S));S[[any(a*30<=k<b*30 for q,a,b in zip(szenen,an,an[1:]) if q.get('v',1)>3) for k in range(len(S))]]*=.25;feuer=np.interp(fr,f,S[:,0],right=0);v=np.interp(fr,f,S[:,1],right=0);w=Z.normal(size=n_)
G+=bp(w,1800,6500)*feuer*.02;G+=bp(np.roll(w,999),250,1100)*(np.minimum(v,60)/60)**2*.045
def rausch(d,a,b,l,u=0):t=t_(d);return bp(Z.normal(size=len(t)),a,b)*np.exp(-t*l)*(np.minimum(1,t/u) if u else 1)
def ton(a,b,d,l):t=t_(d);f=a*(b/a)**(t/d);return np.sin(TAU*np.cumsum(f)/SR)*np.exp(-t*l)
def wisch():t=t_(.42);x=Z.normal(size=len(t));return (bp(x,500,1500)*np.exp(-((t-.12)/.07)**2)+bp(x,1500,4200)*np.exp(-((t-.24)/.08)**2))*.8
FX={'sprung':lambda:(rausch(.2,600,2600,16),.2),'whoosh':lambda:(wisch(),.3),'pad':lambda:(ton(300,1100,.3,7),.1),'can':lambda:(ton(880,880,.15,12),.08),'prop':lambda:(rausch(.3,300,3000,13),.25),'land':lambda:(ton(105,48,.22,15)+rausch(.22,90,500,20)*.5,.36),'crash':lambda:(rausch(.45,140,2400,9)+np.pad(ton(120,45,.4,8),(0,int(.45*SR)-int(.4*SR))),.7)}
raff=[(an[i],an[i+1]) for i,q in enumerate(szenen) if q.get('v',1)>3 and q['typ']!='innen'] # im Zeitraffer keine Einzelgeräusche
for t,e,g,j in I['ton']:
    if any(a<=t<b for a,b in raff):continue
    n,*x=e.split(':')
    if n in FX and (n!='land' or float(x[0])>.12):y,l=FX[n]();rein(G,t,y,l*g*(min(1,.3+float(x[0])) if n=='land' else 1),Z.uniform(-.3,.3))
def fin(n,*F):
    if 'finale:'+n in ev:
        for y,l,d in F:rein(G,ev['finale:'+n]+d,y,l)
fin('tür',(rausch(.7,120,2800,6.5),1.1,0),(rausch(.35,1800,8000,13),.5,.01),(ton(120,42,.5,7),.8,0));fin('salto',(wisch(),.3,0));fin('couch',(rausch(.5,70,700,8),1,0));fin('rumms',(rausch(.5,60,600,8),1,0),(ton(80,32,.5,8),.7,0));fin('bier',(ton(340,950,.08,14),.35,0),(rausch(.9,4200,12000,4.5),.16,.05))
# ---------- Sprecher, falls aufgenommen. Sonst bleibt der Ton so leise, dass eine Stimme darüber passt
HAT=os.path.exists(A+'stimme.mp3');V=np.zeros(n_)
if HAT:x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',A+'stimme.mp3','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32).astype(float);i=int(VOR*SR);x=x[:n_-i];V[i:i+len(x)]=x;V=hp(V,75);V=V/np.sqrt((V[abs(V)>.02]**2).mean())*.17
d=lp((np.abs(V)>.02).astype(float),4,1).clip(0,1);X=M*(1-.5*np.minimum(1,d*1.6))+G*(1-.35*np.minimum(1,d*1.6))*.6+np.stack([V,V])*1.2
z=int(L*SR);n=int(1.2*SR);ende=np.ones(n_);ende[z-n:z]=np.linspace(1,0,n);ende[z:]=0;X=np.tanh(X*ende*1.15);X/=np.abs(X).max()/(.93 if HAT else .56)
o=wave.open(A+'ton.wav','w');o.setnchannels(2);o.setsampwidth(2);o.setframerate(SR);o.writeframes((X[:,:z].T*32767).astype(np.int16).tobytes());print('Ton',round(L,2),'s, Stimme:',HAT,'Bestzeiten bei',[round(r,1) for r in rekord])
