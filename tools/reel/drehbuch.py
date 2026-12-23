# Drehbuch: Fahrer, Schnitte (auf dem Takt), Sprechertext. Zeiten in Sekunden des fertigen Videos
import json,os
BPM=132;B=60/BPM
R=os.environ.get('REEL','/home/claude/reel/');LOG=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'laeufe.json')))
F=[('StuhlGangster',LOG['meiner'],[9,9,0,2,0,0,3,2,1,1],False),
   ('Nippelkneifer',LOG['1475'],[5,4,5,0,3,6,1,1,5,4],True),
   ('Sitzpinkler69',LOG['1709'],[4,5,0,1,0,7,2,0,6,0],True),
   ('Dünnpfiffi',LOG['2382'],[3,0,0,0,0,0,5,7,7,1],True),
   ('FurzGesteuert',LOG['1007'],[0,11,0,3,2,1,0,6,2,2],True)]
laeufe=[dict(name=n,log=l,look=k,bot=b) for n,l,k,b in F]
alle=dict(wer=0,alle=True);VORN=[8,22,38,55]
schnitte=[dict(t=0,**alle,a=[8,24],r=[[8.5,6.5]],h=[[1.2,1.6],[.6,1.2]],f=[80]),dict(t=4*B,**alle,a=[130,160,100],r=[[7,5.6],[5.6,5]],h=[[2.6,2],[1.4,1.4]],f=[88]),
 dict(t=9*B,wer=0,a=VORN),dict(t=13*B,wer=0),dict(t=17*B,wer=0,a=VORN),dict(t=22*B,wer=1,a=VORN),dict(t=27*B,wer=2,a=VORN),dict(t=30*B,wer=2),dict(t=34*B,wer=3,a=VORN),dict(t=39*B,wer=4,a=VORN),
 dict(t=44*B,**alle,r=[[7.5,6],[6,5.4],[9,7]],f=[84,90]),dict(t=49*B,**alle,r=[[7,6],[9,7],[5.8,5.2]],f=[84,90]),
 dict(t=53*B,**alle,fest=dict(fest=[605.5,1.0,4.6],f0=62,f1=74,a0=0,a1=0,r0=9)),dict(t=99,innen=True,wer=0)]
# Zeile, Beginn, gesprochen, eingeblendet
zeilen=[(.25,'Fünf Bürostühle, ein Feierabend. Vier sind Bots, einer ist echt.','Fünf Bürostühle, ein Feierabend. Vier sind Bots, einer ist echt.'),
 (4.2,'Der Echte heißt Stuhlgängster. Bademantel, Leitkegel auf dem Kopf, und er kommt direkt vom Klo.','Der Echte heißt STUHLGANGSTER. Bademantel, Leitkegel auf dem Kopf, und er kommt direkt vom Klo.'),
 (10.05,'Nippelkneifer klemmt sich sofort dahinter.','NIPPELKNEIFER klemmt sich sofort dahinter.'),
 (12.45,'Sitzpinkler bleibt natürlich sitzen. Auf dem Goldthron.','SITZPINKLER69 bleibt natürlich sitzen. Auf dem Goldthron.'),
 (15.6,'Bei Dünnpfiffi läuft es heute richtig flüssig.','Bei DÜNNPFIFFI läuft es heute richtig flüssig.'),
 (17.95,'Und Furzgesteuert: Viel heiße Luft!','Und FURZGESTEUERT: viel heiße Luft!'),
 (20.25,'Zwischen allen fünf liegt keine halbe Sekunde!','Zwischen allen fünf liegt keine halbe Sekunde!'),
 (23.0,'Das wird ganz, ganz eng!','Das wird ganz, ganz eng!'),
 (25.75,'Stuhlgängster! Sechs Hundertstel vor Nippelkneifer. Das kneift!','STUHLGANGSTER! Sechs Hundertstel vor NIPPELKNEIFER. Das kneift!'),
 (30.0,'Vierundzwanzig Komma acht Sekunden. Schaffst du das schneller? Fahr kostenlos auf Stuhlgang drei sechs fünf Punkt D E.','24,80 Sekunden. Schaffst du das schneller?|Fahr kostenlos auf stuhlgang365.de')]
cfg=dict(titel='Stuhlgang 365',tv='Feierabend!',laeufe=laeufe,schnitte=schnitte,vorZiel=.35,nachZiel=.18,lupe=.3,finStart=.2,dauer=36.6,tafel=29.9,innenHoch=-.17,textY=1330)
