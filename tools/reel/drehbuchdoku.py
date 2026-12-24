# Drehbuch fürs Doku-Reel: wie die Bestzeit im Weihnachtsdorf über 24 Stunden fällt. Keine Untertitel, der Sprechertext steht hier je Einstellung.
# Gibt es eine Aufnahme (stimme.mp3) mit Zeiten in stimme.json, richtet sich der Schnitt danach: Liste [Beginn, Ende] je Textzeile
import json,os
HIER=os.path.dirname(os.path.abspath(__file__));R=os.environ.get('REEL','/home/claude/reel/');A=R+'arbeit-doku/';os.makedirs(A,exist_ok=True)
KARTE='weihnacht';FILM='filmdoku.js';laeufe=json.load(open(HIER+'/feld-doku.json'));W,E,D,C,B,K,F1,F2=range(8);VOR=.4;CPS=15.8;PAUSE=.3
N=[700,3200];H=lambda h,m:h*60+m
REK=[dict(m=H(0,6),wer=K,t=79.38),dict(m=H(1,38),wer=B,t=68.71),dict(m=H(7,52),wer=C,t=58.68),dict(m=H(11,17),wer=D,t=54.14),dict(m=H(20,26),wer=E,t=52.32),dict(m=H(23,41),wer=W,t=51.48)]
nah=dict(r=[[4.4,3.8],[4.8,4]],h=[[.8,1.2],[1.5,1]],a=[20,38,60]);hinten=dict(a=[150,165,180,30],r=[[6.4,5.6],[8,6.6]],h=[[2.4,2],[3.2,2.5]])
# t = Rennsekunde am Anfang (oder [Anfang, Ende]), s = Sprechertext, uhr = Uhrzeit im Kopf (von, bis), neu = hier fällt die Bestzeit
Q=[
 dict(typ='weit',t=[-.3,6.4],kam=[[0,-50,34,-30,14,4,10],[1,-86,70,-56,40,-4,30]],fov=64,leer=1,held=[],unter='Ein Tag, eine Strecke',s=['Das Weihnachtsdorf.','Zweihundert Fahrer, vierundzwanzig Stunden.'],n=.2),
 dict(typ='weit',t=[8,16.6],kam=[[0,-90,120,-110,40,0,20],[1,-120,150,-60,60,-10,40]],fov=66,nebel=N,held=[],uhr=[0,3],s=['Jeder braucht zwei Fotos, sonst bleibt die Haustür zu.']),
 dict(typ='folge',wer=K,t=10.6,uhr=[2,7],neu=1,s=['Kurz nach Mitternacht die erste Zeit: neunundsiebzig Sekunden.']),
 dict(typ='folge',wer=B,t=10.2,uhr=[60,100],neu=1,r=[[7,9],[9,11]],h=[[1.2,2],[2.2,3.4]],a=[10,28,50,75,150,168],pop=[dict(dt=1.1,s='139 statt 123 km/h',u='beim Absprung von der Schanze',gut=1)],s=['Skiliftsiggi springt schneller von der Schanze.','Am Ende zehn Sekunden besser.']),
 dict(typ='folge',wer=C,t=9.3,uhr=[420,474],neu=1,s=['Am Morgen lässt Benno Bob die Schanze weg und nimmt die Bobbahn.','Noch mal zehn.']),
 dict(typ='folge',wer=F2,t=[9.8,12.7],uhr=[500,540],r=[[13,11],[16,13]],h=[[3.6,3],[5,4]],a=[60,80,100,120,140],pop=[dict(t=11.95,s='6 von 200',u='treffen die Pistenraupe',gut=0)],s=['Sechs Fahrer treffen die Pistenraupe.']),
 dict(typ='folge',wer=F1,t=[44.2,47.2],uhr=[560,610],r=[[12,10],[15,12]],h=[[3.4,3],[5,4]],a=[60,80,100,120,140,165],pop=[dict(t=46.1,s='27 von 200',u='treffen den Pferdeschlitten',gut=0)],s=['Siebenundzwanzig den Pferdeschlitten.']),
 dict(typ='folge',wer=D,t=6.6,uhr=[640,665],**hinten,pop=[dict(dt=1.0,s='167 km/h',u='im Schnitt bis zu Oma',gut=1)],s=['Elf Uhr siebzehn. Rentner Rolf nimmt die Skipiste.']),
 dict(typ='weit',t=[13.4,20.4],kam=[[0,-110,120,-70,10,-10,10],[1,-120,136,-60,10,-10,10]],fov=66,nebel=N,held=[D,C],dick=1.3,uhr=[668,676],pop=[dict(t=17.65,s='2,93 s Vorsprung',u='beim ersten Foto',gut=1)],s=['Beim ersten Foto liegt er drei Sekunden vorn.']),
 dict(typ='folge',wer=D,t=46.2,uhr=[676,678],neu=1,r=[[7,8],[9,10]],h=[[1.6,2.4],[2.6,3.4]],s=['Vierundfünfzig Komma eins vier. Das hält neun Stunden.']),
 dict(typ='weit',fest=1,oben=1,nebel=[1800,5000],t=[4,50],kam=[[0,130,1500,0,131,0,0],[1,130,1450,0,131,0,0]],fov=68,gross=150,held=[D],dick=1.4,uhr=[680,1190],s=['Neun Fahrer kommen bis auf zwei Sekunden heran.','Keiner vorbei.']),
 dict(typ='folge',wer=E,t=36.9,uhr=[1200,1216],s=['Am Abend liegt Kaltstart Karl beim zweiten Foto noch zurück.']),
 dict(typ='folge',wer=E,t=43.2,uhr=[1217,1222],r=[[7,8],[9,11]],h=[[1.6,2.2],[3,3.8]],s=['Rolf fuhr über den See. Karl nimmt den Viadukt.']),
 dict(typ='weit',fest=1,t=[43.6,51.6],kam=[[0,150,215,30,420,10,30],[1,200,190,60,470,10,70]],fov=66,nebel=N,held=[E,D],dick=1.4,uhr=[1223,1227],neu=1,pop=[dict(t=48.2,s='2,68 s gewonnen',u='Viadukt statt See',gut=1)],s=['Fast drei Sekunden gewonnen. Neue Bestzeit.']),
 dict(typ='folge',wer=W,t=5.3,uhr=[1400,1412],**hinten,s=['Noch neunzehn Minuten.','Frieda Frost fährt wieder Skipiste.']),
 dict(typ='folge',wer=W,t=27.3,uhr=[1412,1416],pop=[dict(dt=2.0,s='0,57 s gewonnen',u='Fluss statt Gassen',gut=1)],s=['Im Dorf nimmt sie den zugefrorenen Fluss statt der Gassen.','Kein Schlitten, keine Häuser.']),
 dict(typ='folge',wer=W,t=41.0,uhr=[1416,1419],r=[[5.2,6.4],[6.8,8]],h=[[1.6,2.4],[2.8,3.4]],s=['Dann eng am Weihnachtsmarkt vorbei.']),
 dict(typ='kuebel',wer=W,t=[49.4,51.482],uhr=[1419,1421],neu=1,s=['Einundfünfzig Komma vier acht.'],n=-.35),
 dict(typ='innen',wer=W,s=['Achtundzwanzig Sekunden schneller als die erste Zeit.'],n=2.2),
 dict(typ='weit',fest=1,oben=1,nebel=[1800,5000],t=[0,56],kam=[[0,130,1450,0,131,0,0],[1,130,1500,0,131,0,0]],fov=68,gross=150,dick=1.3,leer=1,held=[W,E,D],s=['Um Mitternacht geht es wieder bei null los.'],n=2.2)]
szenen=[];t0=0;zeilen=[]
echt=json.load(open(A+'stimme.json')) if os.path.exists(A+'stimme.json') else None;nr=0
for i,q in enumerate(Q):
    s=q.pop('s');n=q.pop('n',0);t=t0+(VOR if i==0 else .16)
    for z in s:
        if echt:a,b=echt[nr];a+=VOR;b+=VOR
        else:a=t;b=a+max(1.0,len(z)/CPS)
        zeilen.append([round(a,2),round(b,2),z]);nr+=1;t=b+PAUSE
    ende=(echt[nr][0]+VOR-.15 if echt and nr<len(echt) else t-.06)+(n if not echt else max(0,n) if i==len(Q)-1 else 0);d=round((ende-t0)*30)/30
    z=q.pop('t',0);z=z if isinstance(z,list) else [z,z+d]
    if q['typ']=='folge' and z[1]-z[0]!=d:pass
    q['zeit']=[[0,z[0]],[.82,z[1]],[1,z[1]]] if q.get('oben') and i==len(Q)-1 else [[0,z[0]],[1,z[1]]]
    for p in q.get('pop',[]):
        if 'dt' in p:p['t']=z[0]+p.pop('dt')
    if q['typ']=='innen':q.pop('zeit');INNEN=(t0,ende)
    q['v']=round((z[1]-z[0])/d,2);szenen.append(dict(q,d=d));t0+=d
dauer=t0
cfg=dict(titel='Stuhlgang 365',tv='Frohes Fest!',lang=62,vorn=8,laeufe=laeufe,szenen=szenen,rekorde=[dict(m=r['m'],t=r['t'],name=laeufe[r['wer']]['name'],farbe=laeufe[r['wer']]['farbe']) for r in REK],innenHoch=-.17,tafel=INNEN[0]+1.7,tafelBis=INNEN[1],adresse=INNEN[1]+.3)
if __name__=='__main__':
    print('Länge',round(dauer,1))
    for a,b,z in zeilen:print(f'{a:6.2f} {b:6.2f}  {z}')
    print([ (q['typ'],q['d'],q['v']) for q in szenen])
