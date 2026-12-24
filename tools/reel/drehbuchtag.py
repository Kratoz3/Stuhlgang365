# Drehbuch fürs Tagesreel vom 24. Dezember (Weihnachtsdorf, 200 Fahrten). Jede Einstellung trägt ihren Sprechertext, die Länge ergibt sich daraus.
# Gibt es eine fertige Aufnahme (stimme.mp3) mit Zeiten in stimme.json, zählen deren Zeiten: Liste [Beginn, Ende] je Textzeile
import json,os
HIER=os.path.dirname(os.path.abspath(__file__));R=os.environ.get('REEL','/home/claude/reel/');A=R+'arbeit-weihnacht/';os.makedirs(A,exist_ok=True)
KARTE='weihnacht';FILM='filmtag.js';laeufe=json.load(open(HIER+'/feld-weihnacht.json'));F,M,D,V=0,1,2,3;VOR=.3;CPS=17.6
N=[700,3200]
# t = Rennsekunde am Anfang (oder [Anfang, Ende]), s = Sprechertext
Q=[
 dict(typ='weit',t=[-.4,4.6],kam=[[0,-46,30,-26,14,4,10],[1,-80,66,-52,40,-4,30]],fov=64,leer=1,held=[],unter='Tagesrennen vom 24. Dezember',s=['So. Heiligabend.','Und icke sitz hier|und kiek mir Bürostühle an.'],n=.2),
 dict(typ='weit',t=[4.4,14.2],kam=[[0,-90,120,-110,40,0,20],[1,-120,150,-60,60,-10,40]],fov=66,nebel=N,s=['Zweehundert Leute wolln nach Hause.','Vorher müssen se aber zu Oma.']),
 dict(typ='folge',wer=F,t=15.9,a=[150,165,180,30],r=[[7,6],[8.5,7]],h=[[2.6,2.2],[3.4,2.6]],pop=[],s=['Die schmeißt dir ne Jans uff’n Kopp,|ob de willst oder nich.']),
 dict(typ='folge',wer=M,t=34.7,a=[150,165,180,30],r=[[7,6],[8.5,7]],h=[[2.6,2.2],[3.4,2.6]],s=['Und denn noch ’n Baum klauen.','Vierzig Euro, der spinnt ja.']),
 dict(typ='weit',t=[35,46],kam=[[0,-90,120,-60,40,0,30],[1,-60,150,-90,40,0,50]],fov=66,nebel=N,held=[F,M,D],s=['Achtundzwanzig sind nie anjekommen.','Die stehn wahrscheinlich noch|uff’m Weihnachtsmarkt.']),
 dict(typ='folge',wer=D,t=[1.2,2.7],solo=1,r=[[4.2,3.7],[4.6,3.9]],h=[[.7,1.1],[1.4,.9]],a=[20,38,60],pop=[dict(dt=.25,s='PLATZ 3',gut=2)],s=['Dritter is Bernd das Rentier.','Is aber ’n Dino. Uff ’ner Ente.']),
 dict(typ='folge',wer=D,t=8.1,r=[[7,9],[9,12]],h=[[1.2,2],[2.2,3.4],[3.4,5]],a=[10,28,50,75,150,168],s=['Der nimmt natürlich de Skischanze.','Sieht jut aus.']),
 dict(typ='weit',t=[13.2,18.6],kam=[[0,-120,120,-70,10,-10,10],[1,-130,140,-60,0,-10,10]],fov=66,nebel=N,held=[D,F],dick=1.3,pop=[dict(t=15.4,s='2,06 s verloren',u='Umweg über die Schanze',gut=0)],s=['Kost ihn aber zwee Sekunden.']),
 dict(typ='folge',wer=D,t=50.2,s=['Vierter is Streusalz,|sechs Hundertstel dahinter. Pech.'],pop=[dict(dt=.6,s='0,06 s',u='vor dem Vierten',gut=1)]),
 dict(typ='folge',wer=M,t=[2.5,5.2],solo=1,r=[[4.4,3.8],[4.8,4]],h=[[.7,1.2],[1.5,.9]],a=[20,38,60],pop=[dict(dt=.25,s='PLATZ 2',gut=2)],s=['Zweeter is Oma Fan eins.','Der sitzt in Omas Sessel.|Ick hoff, die weeß dit.']),
 dict(typ='folge',wer=M,t=25.6,s=['Fährt de Piste runter, denn übern|zujefrorenen Fluss. Janz entspannt.']),
 dict(typ='folge',wer=M,t=38.6,r=[[5.2,6.4],[6.8,8]],h=[[1.6,2.4],[2.8,3.4]],pop=[dict(t=40.0,s='ABKÜRZUNG',u='über die Glühweinbuden',gut=1)],s=['Und uff’m Weihnachtsmarkt|eenfach über de Buden drüber.']),
 dict(typ='folge',wer=F,t=[10.9,13.5],solo=1,r=[[4.2,3.6],[4.6,3.8]],h=[[.7,1.1],[1.4,.9]],a=[18,35,55],pop=[dict(dt=.25,s='PLATZ 1',gut=2)],s=['Und Erster is Benno Bob.','’ne Banane uff’m Jymnastikball.']),
 dict(typ='folge',wer=F,t=5.8,s=['Heißt Bob, fährt Bob. Jut.']),
 dict(typ='folge',wer=F,t=28.5,r=[[6,7],[7.5,9]],h=[[2.2,3],[3.4,4.2]],a=[120,145,165],s=['De andern fahrn brav durchs Dorf.','Der springt über de Dächer.']),
 dict(typ='weit',t=[26.5,35.9],kam=[[0,-80,110,90,20,0,-30],[1,-70,130,100,20,0,-40]],fov=62,nebel=N,held=[F,M],dick=1.3,pop=[dict(t=32.3,s='2,79 s gewonnen',u='quer über die Dächer',gut=1)],s=['Bringt ihm fast drei Sekunden.']),
 dict(typ='weit',fest=1,oben=1,nebel=[1800,5000],t=[0,48.7],kam=[[0,-40,1500,0,-39,0,0],[1,-40,1440,0,-39,0,0]],fov=68,gross=150,held=[F],dick=1.5,leer=1,s=['Eenmal quer durch,|und trotzdem als Erster da.']),
 dict(typ='kuebel',wer=F,t=[46.9,48.749],s=['Mit Jans und Baum durch de Haustür.'],n=-.55),
 dict(typ='innen',wer=F,s=['Klingeln hat dem ooch keener beijebracht.','48,75 Sekunden.','Wenn du denkst, du kannst et besser,|denn mach doch.'],n=.5),
 dict(typ='weit',fest=1,oben=1,nebel=[1800,5000],t=[0,56],kam=[[0,-40,1440,0,-39,0,0],[1,-40,1520,0,-39,0,0]],fov=68,gross=150,dick=1.3,leer=1,held=[F,M,D],s=['Morjen is ’n neuet Rennen.','Ick sitz denn eh wieder hier.'],n=1.7)]
szenen=[];text=[];t0=0;zeilen=[]
echt=json.load(open(A+'stimme.json')) if os.path.exists(A+'stimme.json') else None;nr=0
for i,q in enumerate(Q):
    s=q.pop('s');n=q.pop('n',0);t=t0+(VOR if i==0 else .12)
    for z in s:
        P=z.split('|')
        if echt:a,b=echt[nr];a+=VOR;b+=VOR
        else:a=t;b=a+max(.8,sum(map(len,P))/CPS)
        g=sum(len(p)+4 for p in P);u=a
        for k,p in enumerate(P):d=(b-a)*(len(p)+4)/g;text.append(dict(t=round(u,2),bis=round(u+d+(.28 if k==len(P)-1 else 0),2),s=p));u+=d
        zeilen.append([round(a,2),round(b,2),z]);nr+=1;t=b+.42
    ende=(echt[nr][0]+VOR-.15 if echt and nr<len(echt) else t-.12)+(n if not echt else max(0,n) if i==len(Q)-1 else 0);d=round((ende-t0)*30)/30
    z=q.pop('t',0);z=z if isinstance(z,list) else [z,z+d];q['zeit']=[[0,z[0]],[.82,z[1]],[1,z[1]]] if q.get('oben') and i==len(Q)-1 else [[0,z[0]],[1,z[1]]]
    for p in q.get('pop',[]):
        if 'dt' in p:p['t']=z[0]+p.pop('dt')
    if q['typ']=='innen':q.pop('zeit');INNEN=(t0,ende)
    szenen.append(dict(q,d=d));t0+=d
dauer=t0
for a,b in zip(text,text[1:]):a['bis']=min(a['bis'],b['t'])
zeit=next(a for a,b,z in zeilen if z.startswith('48,75'))
cfg=dict(titel='Stuhlgang 365',tv='Frohes Fest!',lang=62,laeufe=laeufe,szenen=szenen,text=text,innenHoch=-.17,textY=1400,tafel=zeit,tafelBis=INNEN[1],adresse=INNEN[1]+.2)
if __name__=='__main__':
    print('Länge',round(dauer,1))
    for a,b,z in zeilen:print(f'{a:6.2f} {b:6.2f}  {z}')
