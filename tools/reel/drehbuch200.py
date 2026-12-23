# Drehbuch fürs Tagesreel mit fertiger Sprachaufnahme. Alle Zeiten in Sekunden der Aufnahme, das Video beginnt VOR Sekunden früher
import json,os
HIER=os.path.dirname(os.path.abspath(__file__));R=os.environ.get('REEL','/home/claude/reel/');VOR=.3
KARTE='geschrumpft';FILM='film200.js';laeufe=json.load(open(HIER+'/feld.json'));F,M,L,T=0,1,2,3
# (Beginn, Einstellung). kam: [Anteil, Kamera x y z, Blick x y z], ohne fest gezählt ab der Mitte des Feldes
S=[
 (-VOR,dict(typ='weit',zeit=[[0,-.6],[.12,0],[1,4.0]],kam=[[0,-50,42,-44,6,12,0],[.4,-70,62,-48,14,2,0],[1,-104,104,-40,34,-4,0]],fov=62,leer=1,unter='Tagesrennen vom 23. Dezember',held=[])),
 (4.75,dict(typ='weit',zeit=[[0,3.9],[1,8.2]],kam=[[0,-150,150,-90,60,0,0],[1,-120,170,60,70,0,0]],fov=64)),
 (9.0,dict(typ='weit',zeit=[[0,7.6],[1,11.6]],kam=[[0,175,62,150,0,6,-6],[1,205,86,110,10,4,-4]],fov=66)),
 (12.72,dict(typ='donut',nur=[18,23],hart=1,zeit=[[0,7.75],[.52,9.0],[.521,11.55],[1,12.95]],leer=1,schild=1)),
 (14.72,dict(typ='zug',zeit=[[0,14.0],[1,16.0]],leer=1)),
 (16.78,dict(typ='folge',wer=T,zeit=[[0,7.2],[1,10.6]],pop=[dict(t=8.6,s='FÜHRUNG',u='über die Tastatur',gut=1)])),
 (20.38,dict(typ='folge',wer=T,zeit=[[0,17.3],[1,20.6]],pop=[dict(t=18.55,s='0,37 s verloren',u='zweimal hart gelandet',gut=0)])),
 (24.5,dict(typ='folge',wer=L,zeit=[[0,5.2],[1,9.2]],r=[[4.2,3.7],[4.6,3.9]],h=[[.7,1.1],[1.4,.9]],a=[20,38,60],solo=1,pop=[dict(t=5.35,s='PLATZ 3',gut=2)])),
 (29.0,dict(typ='folge',wer=L,zeit=[[0,10.3],[.35,11.5],[.65,12.6],[1,14.0]])),
 (32.4,dict(typ='weit',zeit=[[0,12.6],[1,15.3]],kam=[[0,-110,74,-30,60,-6,0],[1,-90,96,10,60,-8,0]],fov=62,held=[L,F],dick=1.3,pop=[dict(t=12.9,s='0,34 s gewonnen',u='Laptop-Schanze statt Faltengebirge',gut=1)])),
 (34.5,dict(typ='folge',wer=M,zeit=[[0,4.7],[1,9.2]],r=[[4.6,4],[5,4.2]],h=[[.7,1.2],[1.5,.9]],a=[20,38,60],solo=1,pop=[dict(t=4.85,s='PLATZ 2',gut=2)])),
 (39.4,dict(typ='weit',zeit=[[0,7.8],[1,13.2]],kam=[[0,-110,150,40,50,0,30],[1,-90,175,70,60,0,40]],fov=60,held=[M,F],dick=1.3,pop=[dict(t=11.0,s='0,50 s verloren',u='Umweg nach rechts',gut=0)])),
 (43.75,dict(typ='folge',wer=M,zeit=[[0,14.9],[.42,17.3],[.7,17.95],[1,19.3]],pop=[dict(t=19.0,s='FÜHRUNG',u='0,35 s mit einem Sprung geholt',gut=1)])),
 (47.95,dict(typ='weit',zeit=[[0,20.4],[1,22.4]],kam=[[0,-80,40,34,60,2,8],[1,-70,46,20,70,0,4]],fov=58,held=[F,M],dick=1.4)),
 (49.5,dict(typ='folge',wer=F,zeit=[[0,21.6],[1,23.4]],pop=[dict(t=21.7,s='PLATZ 1',gut=2)])),
 (51.9,dict(typ='folge',wer=F,zeit=[[0,4.7],[1,7.4]],r=[[3.5,3],[3.9,3.2]],h=[[.7,1.1],[1.4,.9]],a=[18,35,55],solo=1)),
 (54.95,dict(typ='weit',fest=1,oben=1,nebel=[1500,4000],zeit=[[0,3],[1,23.4]],kam=[[0,-40,1500,0,-39,0,0],[1,-30,1440,0,-29,0,0]],fov=68,gross=150,held=[F],dick=1.5,leer=1)),
 (56.75,dict(typ='kuebel',wer=F,zeit=[[0,23.35],[.62,24.03],[1,24.249]])),
 (59.15,dict(typ='innen',wer=F)),
 (68.3,dict(typ='weit',fest=1,oben=1,nebel=[1500,4000],zeit=[[0,0],[.8,27],[1,27]],kam=[[0,-40,1440,0,-39,0,0],[1,-40,1520,0,-39,0,0]],fov=68,gross=150,dick=1.3,leer=1)),
 (76.2,None)]
# Beginn, Ende, Untertitel (| teilt in Einblendungen)
TEXT=[(.14,4.45,'So. Stuhlgang 365,|die Fahrten von heute.'),(5.07,8.83,'Hundert Leute waren uff Stuhljang,|und icke darf mir dit allet ankieken.'),(9.2,12.43,'Die starten alle am selben Fleck|und wolln bloß nach Hause uff de Couch.'),(12.91,14.6,'Vierzehn sind bis jetz nich anjekommen.'),(14.88,16.6,'Die sind wahrscheinlich mit de S-Bahn unterwegs.'),
 (16.94,20.14,'Lange vorne war Lord Lauch,|dit is der uff’m joldnen Klo.'),(20.6,23.2,'Denn kam de Klötzchenstadt,|und da hat er’t verkackt.'),(23.57,24.4,'Is also Vierter.'),(24.68,28.75,'Dritter is Wanne Eickel,|und der sitzt, wer hätt’t jedacht,|inne Badewanne.'),(29.23,32.23,'Der nimmt den Laptop als Schanze|und fliegt über de halbe Kuscheldecke.'),(32.53,33.7,'Dit bringt ihm drei Zehntel.'),(33.95,34.45,'Läuft.'),
 (34.68,36.17,'Zweeter is Entenjens.'),(36.54,39.04,'’n erwachsener Mann fährt uff ’ner Ente.'),(39.62,43.51,'Erst macht er ’n Umweg|und verliert ne halbe Sekunde,|da dacht ick schon, der hat sich verfahren.'),(43.94,47.83,'Der wollt aber zur Murmelbahn.|Da springt er über de Lücke|und is uff eenmal Erster.'),(48.21,49.37,'Hat bloß nich lange jehalten.'),
 (49.68,51.68,'Weil denn kommt Ronny030.'),(52.03,54.62,'Dit is ’ne Banane im Einkoofswagen,|frag nich.'),(55.08,60.1,'Der fährt eenfach jradeaus durch,|brettert vor de Haustür in ’n Blumenkübel|und fliegt ohne Stuhl rin.'),(60.59,61.79,'Klingeln kennt er ooch nich.'),(62.3,63.1,'Zählt trotzdem.'),(63.43,65.36,'24,25 Sekunden.'),
 (65.74,68.16,'Wenn du denkst, du kannst et besser,|denn mach doch.'),(70.2,72.24,'Oder mach et nich, is mir ejal.'),(73.03,74.95,'Ick sitz morjen eh wieder hier.')]
szenen=[dict(q,d=round((S[i+1][0]-t)*30)/30) for i,(t,q) in enumerate(S[:-1])];dauer=sum(q['d'] for q in szenen)
text=[]
for a,b,s in TEXT:
    P=s.split('|');g=sum(len(p)+4 for p in P);u=a+VOR
    for i,p in enumerate(P):n=(b-a)*(len(p)+4)/g;text.append(dict(t=round(u,2),bis=round(u+n+(.28 if i==len(P)-1 else 0),2),s=p));u+=n
for a,b in zip(text,text[1:]):a['bis']=min(a['bis'],b['t'])
cfg=dict(titel='Stuhlgang 365',tv='Feierabend!',laeufe=laeufe,szenen=szenen,text=text,innenHoch=-.17,textY=1400,tafel=63.3+VOR,tafelBis=68.3+VOR,adresse=68.5+VOR)
