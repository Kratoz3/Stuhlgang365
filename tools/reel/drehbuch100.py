# Drehbuch „100 Fahrten“: jede Einstellung gehört zu einem Satz des Sprechers und dauert mindestens so lange wie er
# zeit: Stützpunkte [Anteil an der Einstellung, Rennzeit]. min: kürzeste Dauer in Sekunden. pop: Einblendung ab Rennzeit t
import json,os
HIER=os.path.dirname(os.path.abspath(__file__));R=os.environ.get('REEL','/home/claude/reel/');BPM=132;B=60/BPM
KARTE='geschrumpft';FILM='film100.js'
laeufe=json.load(open(HIER+'/feld.json'))
F,M,L,T=0,1,2,3
szenen=[
 dict(typ='start',wer=0,min=3.6,zeit=[[0,-3.2],[1,0]],s='Nun guck mal da! Hundert Bürostühle, ein Feierabend! Achtung, und los!',z='Nu guck ma da! HUNDERT Bürostühle, ein Feierabend!|Achtung … und LOS!'),
 dict(typ='start2',wer=0,min=3.7,zeit=[[0,0],[1,3.9]],s='Ist das ein Gedrängel! Hundert Mann auf einem Buch!',z='Is das ein Gedrängel! Hundert Mann auf einem Buch!'),
 dict(typ='oben',wer=0,min=6.2,zeit=[[0,4.1],[1,8.6]],s='Links übers Bücherregal! Mitte über den Laptop! Rechts zur Murmelbahn! Jeder denkt, er kennt den besten Weg!',z='Links übers Bücherregal!|Mitte über den Laptop!|Rechts zur Murmelbahn!|Jeder denkt, er kennt den besten Weg!'),
 dict(typ='folge',wer=T,min=3.4,zeit=[[0,7.2],[1,10.3]],pop=[dict(t=8.4,s='FÜHRUNG',u='über die Tastatur',gut=1)],s='Sitzpinkler neunundsechzig ist vorne! Der brettert über die Tastatur!',z='SITZPINKLER69 ist vorne!|Der brettert über die Tastatur!'),
 dict(typ='folge',wer=L,min=6,zeit=[[0,10.2],[.26,11.5],[.55,12.5],[1,15.2]],pop=[dict(t=13.4,s='0,34 s gewonnen',u='Laptop-Schanze statt Faltengebirge',gut=1)],s='Aber da kommt Nippelkneifer! Volle Lotte über den Laptop! Drüber über die ganze Kuscheldecke! Drei Zehntel gewonnen!',z='Aber da kommt NIPPELKNEIFER!|Volle Lotte über den Laptop!|Drüber über die ganze Kuscheldecke!|Drei Zehntel gewonnen!'),
 dict(typ='folge',wer=M,min=3.6,zeit=[[0,9.6],[1,13.0]],a=[150,165,120],h=[[5,3.4],[3.5,2.6]],r=[[8,6.5],[7,5.5]],pop=[dict(t=11.4,s='0,50 s verloren',u='Umweg nach rechts',gut=0)],s='Und was macht denn Dünnpfiffi? Der fährt einen Umweg! Eine halbe Sekunde weg!',z='Und was macht denn DÜNNPFIFFI?|Der fährt einen Umweg! Eine halbe Sekunde weg!'),
 dict(typ='folge',wer=M,min=5.6,zeit=[[0,14.4],[.5,17.3],[1,17.95]],s='Moment. Der will in die Murmelbahn! Da flutscht es! Und jetzt die Lücke. Er springt. Er springt!',z='Moment … der will in die MURMELBAHN! Da flutscht’s!|Und jetzt die Lücke …|er springt … er springt …'),
 dict(typ='folge',wer=M,min=3.3,zeit=[[0,17.95],[.35,18.4],[1,20.4]],pop=[dict(t=19.05,s='FÜHRUNG!',u='0,35 s mit einem Sprung geholt',gut=1)],s='Jaaa! Das gibt es doch nicht! Dünnpfiffi führt!',z='JAAA! Das gibt’s doch nicht!|DÜNNPFIFFI führt!'),
 dict(typ='folge',wer=T,min=3.2,zeit=[[0,17.3],[1,20.2]],pop=[dict(t=18.55,s='0,37 s verloren',u='zweimal hart gelandet',gut=0)],s='Und Sitzpinkler? Verhungert in der Klötzchenstadt! Aus der Traum!',z='Und SITZPINKLER69? Verhungert in der Klötzchenstadt!|Aus der Traum!'),
 dict(typ='folge',wer=M,gruppe=1,min=4.2,zeit=[[0,19.9],[1,22.0]],s='Letzte Gerade! Dünnpfiffi vorne! Furzgesteuert dahinter! Nippelkneifer klebt dran!',z='Letzte Gerade! DÜNNPFIFFI vorne!|FURZGESTEUERT dahinter!|NIPPELKNEIFER klebt dran!'),
 dict(typ='folge',wer=F,min=3,zeit=[[0,21.5],[1,23.5]],pop=[dict(t=22.6,s='FÜHRUNG!',u='kürzester Weg: mitten durch',gut=1)],s='Furzgesteuert kommt! Furzgesteuert kommt! Vorbei!',z='FURZGESTEUERT kommt! FURZGESTEUERT kommt!|VORBEI!'),
 dict(typ='kuebel',wer=F,min=3.2,ab=1,zeit=[[0,23.45],[.42,24.0],[1,24.249]],s='Nur noch die Haustür! Der Blumenkübel! Er fliegt! Er fliegt ohne Stuhl! Durch die Tür! Das zählt!',z='Nur noch die Haustür … DER BLUMENKÜBEL!|Er fliegt! Er fliegt OHNE STUHL!|Durch die Tür! DAS ZÄHLT!',laenge=.42),
 dict(typ='innen',wer=F,min=3.6,s='Vierundzwanzig Komma zwei fünf. Gewonnen. Mit dem Gesicht.',z='24,25 Sekunden.|Gewonnen. Mit dem Gesicht.'),
 dict(typ='tafel',wer=F,min=5.6,s='Schaffst du das schneller? Stuhlgang drei sechs fünf Punkt D E. Kostet nichts.',z='Schaffst du das schneller?|Kostenlos auf stuhlgang365.de')]
cfg=dict(titel='Stuhlgang 365',tv='Feierabend!',laeufe=laeufe,innenHoch=-.17,textY=1400)
