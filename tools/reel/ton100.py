# Ton zum Reel „100 Fahrten“: wie ton.py, dazu Startpiepen, Publikum und Herzschlag vor dem Lückensprung. Ergebnis: arbeit100/ton.wav
import json,wave,sys,os
import numpy as np
from scipy.signal import butter,sosfilt,resample_poly
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from drehbuch100 import *
A=R+'arbeit100/';PL=json.load(open(A+'plan.json'));I=json.load(open(A+'info.json'));SR=44100;D=PL['dauer'];N=int(D*SR)+SR;Z=np.random.default_rng(365);TAU=2*np.pi
bp=lambda x,a,b,o=2:sosfilt(butter(o,[a,b],'bandpass',fs=SR,output='sos'),x);lp=lambda x,f,o=2:sosfilt(butter(o,f,'lowpass',fs=SR,output='sos'),x);hp=lambda x,f,o=2:sosfilt(butter(o,f,'highpass',fs=SR,output='sos'),x)
def rein(B,t,x,g=1,pan=0):
    i=int(t*SR);
    if i<0 or i>=N:return
    x=x[:N-i];B[0,i:i+len(x)]+=x*g*min(1,1-pan);B[1,i:i+len(x)]+=x*g*min(1,1+pan)
ev={e:t for t,e,*_ in I['ton'] if e.startswith('finale:')};VON=np.cumsum([0]+PL['d']);DROP=round(VON[1]/B)*B;ZIEL=I['ziel'];TUER=ev['finale:tür'];BREAK=int(VON[11]/B)*B;STURZ=I['sturz'];SPRUNG=VON[7]
# ---------- Musik
t_=lambda d:np.arange(int(d*SR))/SR
def kick():
    t=t_(.34);return np.tanh(2.2*np.sin(TAU*(47*t+34*(1-np.exp(-t*34))/ (34*.17)))*np.exp(-t*8.5))*.95+hp(Z.normal(size=len(t)),3000)*np.exp(-t*260)*.25
def hat(d,l):t=t_(d);return hp(Z.normal(size=len(t)),7800)*np.exp(-t*l)
def clap():t=t_(.26);x=bp(Z.normal(size=len(t)),900,5200);e=sum(np.where(t>=q,np.exp(-(t-q)*(90 if q<.02 else 17)),0) for q in(0,.011,.022));return x*e
def svf(x,cut,res):
    lo=ba=0.0;o=[0.0]*len(x);f=(2*np.sin(np.pi*np.minimum(cut,SR/6.5)/SR)).tolist()
    for i,v in enumerate(x.tolist()):
        F=f[i];lo+=F*ba;h=v-lo-res*ba;ba+=F*h;lo+=F*ba*.0;o[i]=lo
    return np.array(o)
M=np.zeros((2,N));K,H1,H2,C=kick(),hat(.05,95),hat(.2,19),clap();beats=int(D/B)+1;pump=np.ones(N)
an=lambda t:t<BREAK or t>=TUER-.01
for b in range(beats):
    t=b*B
    if an(t):
        rein(M,t,K,.92);i=int(t*SR);n=int(.24*SR);pump[i:i+n]=np.minimum(pump[i:i+n],np.linspace(.18,1,n)[:len(pump[i:i+n])]**.8)
    if t>=DROP-4*B and an(t):rein(M,t+B/2,H2,.17,.15);[rein(M,t+q*B/4,H1,.075+.03*(q==2),-.25) for q in range(4)]
    if t>=DROP-.01 and b%2==1 and an(t):rein(M,t,C,.42)
# Nach dem Türkrachen läuft der Takt neu ab diesem Moment
raster=np.arange(int(D/(B/4)))*B/4
note=lambda m:440*2**((m-69)/12)
bl=[33,33,33,36,33,33,31,33];ac=[45,57,48,45,60,57,45,52,45,57,55,45,48,60,57,64]
def spur(folge,laut,offen,res,ab,okt=0,tast=.8):
    f=np.zeros(N);env=np.zeros(N);amp=np.zeros(N);n=int(B/4*SR)
    for k,t in enumerate(raster):
        i=int(t*SR);m=folge(k)
        if m is None or t<ab or not(t<BREAK or t>=TUER) or i>=N:continue
        e=min(N,i+n);q=np.arange(e-i)/SR;f[i:e]=note(m+okt);env[i:e]=np.exp(-q*15);amp[i:e]=np.minimum(1,q*400)*np.where(q<B/4*tast,1,np.exp(-(q-B/4*tast)*220))
    ph=np.cumsum(f)/SR%1;saw=(2*ph-1)*amp;return svf(saw,offen[0]+env*offen[1],res)*laut
bass=spur(lambda k:None if k%4==0 else bl[k//4%8],.5,(130,900),.7,DROP);auf=np.interp(np.arange(N)/SR,[0,DROP,BREAK,TUER,D],[300,420,2300,1300,1900])
acid=spur(lambda k:None if k%16 in(3,6,11,14) else ac[k%16],.22,(auf,1900),.24,DROP);pad=np.zeros(N)
for b0 in range(0,beats,8):
    for m in(57,60,64,69) if b0//8%2==0 else(55,60,62,67):
        i=int(b0*B*SR);q=np.arange(min(N-i,int(8*B*SR)))/SR
        if len(q)>0:
            x=sum(((q*note(m)*(1+d))%1*2-1) for d in(-.004,.0035));pad[i:i+len(q)]+=x*np.minimum(1,q*3)*np.minimum(1,(q[-1]-q)*8+.01)
pad=lp(pad,1500)*.032
for x,g in((bass,1),(acid,1),(pad,1)):M+=np.tanh(x*g*1.4)*pump*.8
M[1]=np.roll(M[1],int(.0004*SR))
# Vor dem Ziel: Trommelwirbel und Anstieg, dann in der Zeitlupe nur noch Herzschlag
q=np.arange(int((ZIEL-.6-BREAK)*SR))/SR;L=q[-1];r=Z.normal(size=len(q));up=np.zeros(len(q));n=int(.12*SR)
for i in range(0,len(q)-n,n):
    a=300+5200*(i/len(q))**2;up[i:i+n]=bp(r[max(0,i-400):i+n],a*.7,a*1.3)[-n:]
rein(M,BREAK,up*(q/L)**1.6,.55);k=0;t=BREAK
while t<ZIEL-.65:
    u=(t-BREAK)/(ZIEL-.6-BREAK);rein(M,t,C,.12+.3*u);t+=B/2 if u<.4 else B/4 if u<.75 else B/8
s=t_(.7);HERZ=np.sin(TAU*(44*s+9*(1-np.exp(-s*20))/20*3))*np.exp(-s*9)
for t in np.arange(ZIEL-.55,TUER-.25,.42):rein(M,t,HERZ,.8)
for t in np.arange(SPRUNG-1.7,SPRUNG-.1,.42):rein(M,t,HERZ,.7)
i,j=int((SPRUNG-1.9)*SR),int(SPRUNG*SR);r=np.ones(N);r[i:j]=np.linspace(1,.22,j-i)**.7;M*=r;rein(M,SPRUNG,C,.6);rein(M,SPRUNG,hp(Z.normal(size=SR),5000)*np.exp(-t_(1)*4),.35)
# ---------- Geräusche
G=np.zeros((2,N));fr=np.arange(N)/SR*30;S=np.array(I['schub'],float);f=np.arange(len(S));feuer=np.interp(fr,f,S[:,0],right=0);v=np.interp(fr,f,S[:,1],right=0);w=Z.normal(size=N);lupe=np.where((fr/30>ZIEL-1.2)&(fr/30<TUER),.35,1)
G+=bp(w,1800,6500)*feuer*.034*lupe;G+=bp(np.roll(w,999),250,1100)*(v/60)**2*.09*lupe
def rausch(d,a,b,l,u=0):t=t_(d);return bp(Z.normal(size=len(t)),a,b)*np.exp(-t*l)*(np.minimum(1,t/u) if u else 1)
def ton(a,b,d,l):t=t_(d);f=a*(b/a)**(t/d);return np.sin(TAU*np.cumsum(f)/SR)*np.exp(-t*l)
def wisch():t=t_(.42);x=Z.normal(size=len(t));return (bp(x,500,1500)*np.exp(-((t-.12)/.07)**2)+bp(x,1500,4200)*np.exp(-((t-.24)/.08)**2))*.8
FX={'sprung':lambda:(rausch(.2,600,2600,16),.35),'whoosh':lambda:(wisch(),.55),'pad':lambda:(ton(300,1100,.3,7),.25),'feder':lambda:(ton(180,760,.45,5),.3),'can':lambda:(np.concatenate([ton(660,660,.08,12),ton(990,990,.2,12)]),.16),'prop':lambda:(rausch(.35,300,3000,13)+np.pad(rausch(.2,900,5000,20),(2200,int(.15*SR)+1))[:int(.35*SR)],.5),'splash':lambda:(rausch(.6,500,4000,6),.4),'trick':lambda:(np.concatenate([ton(620,900,.09,8),ton(840,1300,.18,9)]),.17),'land':lambda:(ton(105,48,.22,15)+rausch(.22,90,500,20)*.5,.5)}
for t,e,g,j in I['ton']:
    n,*x=e.split(':')
    if n in FX and (n!='land' or float(x[0])>.12):
        y,l=FX[n]();rein(G,t,y,l*g*(min(1,.3+float(x[0])) if n=='land' else 1)*(.45 if t>ZIEL-1.2 else 1),Z.uniform(-.4,.4)*(j>0))
rein(G,ZIEL-.06,rausch(1.1,300,2400,3.4,.05),.75);rein(G,ZIEL-.02,ton(130,38,.9,4),.7)
def fin(n,*T):
    if 'finale:'+n in ev:
        for y,l,d in T:rein(G,ev['finale:'+n]+d,y,l)
fin('tür',(rausch(.7,120,2800,6.5),1.5,0),(rausch(.35,1800,8000,13),.8,.01),(ton(120,42,.5,7),1,0));fin('salto',(wisch(),.6,0));fin('couch',(rausch(.5,70,700,8),1.6,0),(ton(95,36,.5,7),1,0),(ton(210,540,.35,8),.25,.05));fin('rumms',(rausch(.5,60,600,8),1.4,0),(ton(80,32,.5,8),.9,0));fin('bier',(ton(340,950,.08,14),.6,0),(rausch(.9,4200,12000,4.5),.32,.05),(ton(2300,1900,.15,18),.14,.02))
for k in(2.4,1.6,.8):rein(G,VON[1]-k,ton(740,740,.22,9),.4)
rein(G,VON[1],ton(1480,1480,.5,5),.45)
rein(G,STURZ,rausch(.6,150,2600,8),1.1);rein(G,STURZ,ton(120,45,.5,7),.9);rein(G,STURZ+.12,rausch(.5,1500,7000,9),.4)
# Publikum: viele gefilterte Stimmenbänder, laut bei Start, Führungswechseln und im Finale
e=np.interp(np.arange(N)/SR,*zip(*sorted([(0,.3),(VON[1]-.3,.35),(VON[1]+.2,1),(VON[2],.45),(VON[3],.3),(VON[4]+4,.3),(VON[4]+5,.7),(VON[5]+.5,.25),(VON[6]+3.5,.2),(SPRUNG,.12),(SPRUNG+.25,1.25),(SPRUNG+2.6,.6),(VON[9],.45),(VON[10],.7),(VON[11]-.6,1.2),(BREAK+1,.6),(STURZ-.05,.35),(STURZ+.1,.9),(TUER-.1,.5),(TUER+.25,1.4),(TUER+3,.8),(D-3,.2),(D,.1)])))
for s in(-1,1):
    x=np.zeros(N);w=Z.normal(size=N)
    for a,b,q in((420,620,1),(780,1100,.8),(1500,2100,.35),(2600,3400,.14)):y=bp(w,a,b);m=lp(Z.normal(size=N),5,1);x+=y*q*(1+.5*m/abs(m).max()*2)
    G[(s+1)//2]+=x/np.sqrt((x**2).mean())*.075*e
# ---------- Sprecher
V=np.zeros(N)
for i,t in enumerate(z['t'] for z in PL['saetze']):
    w=wave.open(A+f'z{i}.wav');x=np.frombuffer(w.readframes(w.getnframes()),np.int16)/32768;x=resample_poly(x,SR,w.getframerate());k=int(t*SR);x=x[:N-k];V[k:k+len(x)]+=x
V=hp(V,95);V=V+.35*bp(V,2500,6000);e=np.sqrt(lp(V**2,14,1).clip(0));V=V/np.maximum(.09,e)**.42*.33;V=np.tanh(V*1.5)/1.15;raum=np.zeros(N)
for d,g in((.021,.13),(.037,.09),(.061,.05)):raum[int(d*SR):]+=V[:-int(d*SR)]*g
da=lp((np.abs(V)>.02).astype(float),5,1).clip(0,1);duck=1-.66*np.minimum(1,da*1.6);LEISE=M*duck*.5+G*(1-.6*np.minimum(1,da*1.6))*.6;X=LEISE+np.stack([V+raum,V+np.roll(raum,300)])*1.3
ende=np.ones(N);n=int(.7*SR);z=int(D*SR);ende[z-n:z]=np.linspace(1,0,n);ende[z:]=0;X*=ende;X=np.tanh(X*.9);X/=np.abs(X).max()/.93
w=wave.open(A+'ton.wav','w');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((X[:,:z].T*32767).astype(np.int16).tobytes())
rms=lambda x:20*np.log10(np.sqrt((x**2).mean())+1e-9);print('Ton',round(z/SR,2),'s, Tür',round(TUER,2),'Ziel',round(ZIEL,2),'Pegel Musik/Geräusch/Stimme',*(round(rms(x),1) for x in(M*duck*.62,G*.62,V[V!=0])))
f=da>.5;print('Stimme über Musik+Geräusch, dort wo gesprochen wird:',round(rms(V[f]*1.3)-rms(LEISE[0][f]),1),'dB')
