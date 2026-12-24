// Karte „Schiefes Kreuzfahrtschiff“: Decks, Fahrgefühl, Beläge, Orte und alles, was über Deck rutscht. Kabinen und Kleinkram stehen in schiff-daten.js (Bauplan: tools/karten/schiff.mjs, danach „npm run karte schiff“). Das Bild macht schiff-bild.js.
// Vom Heck oben links übers Sonnendeck zum Kapitän (Checkpoint 1), durch Kabinen und Wellenbad zum Bordfotografen (Checkpoint 2), übers Vordeck und die Notrutschen auf den Kai. Das Schiff hängt nach Steuerbord (Süden)
import {PI,clamp,lerp,ease,sin,frame,loop,mover,entpacken} from '../sim.js';
import {huegelwerk,rinne} from './huegel.js';
import daten from './schiff-daten.js';
export const id='schiff',titel='Schiefes Kreuzfahrtschiff',claim='Das Schiff hat leichte Schlagseite. Die Versicherung will zwei Beweisfotos!',size=[1440,700],mitte=[-58,0],los='Erst zum Kapitän!';
export const PHYS={thrust:20,jet:13,push:11,cruise:12,vmax:60,pad:54,kick:44,slope:.62,side:.3,turn:[1.45,3,12.5],hard:16.5,down:1.5,use:19,regen:29,bend:18,climb:.35,wind:.0032,druck:34,tief:-40,sprung:11.6,kante:1.35,decke:1};
export const DRAG={deck:.0128,teppich:.0094,nass:.0088,rutsche:.0074,sand:.046,dach:.0094,kai:.0094},GRIP={nass:.42,rutsche:.72,sand:.9},ABSPRUNG={sand:.5};
const st=(a,b,v)=>ease(clamp((v-a)/(b-a),0,1));
export const X0=-640,PX=62,NX=19,PLATTE=548;
// Decks: flache Stücke wechseln mit steilen Treppen, am Ende geht es steil auf den Kai
const DROP=[4,17,6,17,5,16,5,8,6,15,5,14,6,8,5,15,6,10,17],Y=[DROP.reduce((a,b)=>a+b,0)];for(const d of DROP)Y.push(Y.at(-1)-d);
export const TOP=Y[0],bahn=x=>{const u=clamp((x-X0)/PX,0,NX-1e-9),i=Math.floor(u);return lerp(Y[i],Y[i+1],ease(u-i))};
export const LISTE=.052,neig=x=>LISTE*st(-650,-560,x)*(1-st(470,548,x)); // Schlagseite: nach Süden geht es runter
const BUCKEL=[[-560,-250,60,9],[-430,-270,70,12],[-300,-250,60,12],[-480,270,60,10],[270,240,70,14],[400,260,70,14],[330,-270,60,10],[470,-250,60,10],[-20,300,60,-5]];
export function natur(x,z){let y=bahn(x)-neig(x)*z;for(const [q,r,s,v] of BUCKEL){const d=((x-q)*(x-q)+(z-r)*(z-r))/(s*s);if(d<1)y+=v*(1-d)*(1-d)}return y}
/* ---------- Riesenrutsche vom Heck bis zum Kapitän ---------- */
export const RUTSCHE=rinne([[-190,-596],[-150,-560],[-108,-548],[-66,-498],[-24,-505],[14,-442],[52,-380],[92,-392],[128,-330],[168,-286]],7.6,natur,{tief:2.2,rand:4.8,aus:20});
/* ---------- Pools und Wellenbad ---------- */
export const POOLS=[[-540,120,34,22],[-352,-96,38,24],[-262,-10,24,30],[-440,-150,24,16],[300,-60,36,22]];
const pool=(x,z)=>{for(const p of POOLS){const u=Math.abs(x-p[0])/p[2],v=Math.abs(z-p[1])/p[3];if(u>=1.25||v>=1.25)continue;const e=Math.sqrt(Math.sqrt(u*u*u*u+v*v*v*v));if(e<1.15)return{p,e}}return null};
export const WELLE=[-42,76];const welle=(x,z)=>st(WELLE[0],WELLE[0]+16,x)*(1-st(WELLE[1]-16,WELLE[1],x))*(1-st(222,246,Math.abs(z)));
export function kahl(x,z){let y=RUTSCHE.grabe(x,z,natur(x,z));const q=pool(x,z);if(q)y=lerp(natur(q.p[0],q.p[1])-neig(x)*.4*(z-q.p[1])-2.6+(bahn(x)-bahn(q.p[0]))*.8,y,st(.72,1.12,q.e));
  if(x>WELLE[0]&&x<WELLE[1]){const w=welle(x,z);y+=w*(-1.6+2.1*sin((x-WELLE[0])*.21+.7*sin(z*.024)))}return y}
const HW=huegelwerk(kahl);export const HAUFEN=entpacken(daten.HAUFEN),ground=HW.ground,haufen=HW.setze,auf=HW.auf;haufen(HAUFEN);
export const START={x:-712,z:-160,y:TOP+13,h:PI/2},HOME={x:620,z:150,gate:595,w:8.6};
export const CPS=[{x:-215,z:190,r:15,kurz:'Käpt’n',name:'Foto mit Kapitän',spruch:'„Das Schiff ist gerade. Das Meer ist schief!“',zeichen:'kamera',farbe:'#4a7fd0',foto:[-206,2.3,198],art:'kapitaen',schief:.3},
  {x:215,z:-190,r:15,kurz:'Foto',name:'Souvenirfoto',spruch:'„Macht 39,90 Euro. Nur bar.“',zeichen:'kamera',farbe:'#e0452b',foto:[224,2.3,-198],art:'bord',stempel:'39,90 €',schief:-.12}];
export const TUER=['„Ohne Beweisfotos zahlt die Versicherung nix!“','„Ein Foto fehlt der Versicherung noch!“'];
export const edge=frame(-765,650,-318,318,70);
export const HELI=[-470,-428,2,44],HY=natur(-470,23)+4.6; // Hubschrauberdeck
export const BRUECKE=[382,398,-128,132]; // Kommandobrücke: Querriegel auf dem Vordeck
export const BUFFET=[258,364,8,108],ROEHRE=x=>lerp(natur(234,-214)+.12,natur(234,-214)-7,clamp((x-240)/246,0,1)); // Gangway: Hochsteg außen an Backbord entlang
export const GANG=[234,486,-214]; // x von, x bis, z
export const SOLID=entpacken(daten.SOLID),RAMP=entpacken(daten.RAMP),ROUND=entpacken(daten.ROUND),PROP=entpacken(daten.PROP),CAN=entpacken(daten.CAN),PAD=entpacken(daten.PAD),DREH=entpacken(daten.DREH),BOTS=daten.BOTS;
export const PROMENADE=[[-640,-160],[-612,-90],[-604,0],[-590,70],[-566,176],[-480,196],[-360,190],[-215,190]],ZUBRINGER=[[-640,-164],[-612,-186],[-594,-190]],FLUG=[[-580,22],[-470,23]],LANDUNG=[[-428,23],[-350,46],[-316,110],[-262,176]];
export const WEG=[[[-215,190],[-196,190],[-196,-220]],[[-104,240],[-104,-240]],[[112,240],[112,-240]],[[196,230],[196,-190],[215,-190]],...[150,56,-40,-134].flatMap(z=>[[[-196,z],[-44,z]],[[78,z],[196,z]]]),
  [[215,-190],[236,-110],[240,-20],[240,60],[262,130],[330,164],[420,160],[548,150]],[[215,-190],[224,-210],[234,-214]],[[486,-214],[508,-150],[516,-20],[520,80],[548,150]],[[236,-110],[300,-108],[370,-150],[420,-150],[460,-90],[516,-20]]];
const naehe=(L,x,z,b)=>{for(let i=0;i<L.length-1;i++){const ax=L[i][0],az=L[i][1],dx=L[i+1][0]-ax,dz=L[i+1][1]-az,t=clamp(((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz),0,1),qx=x-ax-dx*t,qz=z-az-dz*t;if(qx*qx+qz*qz<b*b)return true}return false};
export const aufRutsche=RUTSCHE.auf,aufWeg=(x,z)=>WEG.some(L=>naehe(L,x,z,6)),aufPiste=(x,z)=>naehe(PROMENADE,x,z,11),aufSpur=(x,z)=>naehe(ZUBRINGER,x,z,8)||naehe(FLUG,x,z,10)||naehe(LANDUNG,x,z,10),imPool=(x,z)=>{const q=pool(x,z);return q&&q.e<.95?q.p:null},inWelle=(x,z)=>x>WELLE[0]+4&&x<WELLE[1]-4&&Math.abs(z)<238;
const STRAND=[...POOLS.map(p=>[p[0],p[1],p[2]*1.9,p[3]*2]),...BUCKEL.filter(b=>b[3]>0).map(b=>[b[0],b[1],b[2]*.95,b[2]*.8])],strand=(x,z)=>STRAND.some(([a,b,c,d])=>((x-a)/c)**2+((z-b)/d)**2<1+.18*sin(Math.atan2(z-b,x-a)*5+a)); // künstlicher Strand rund um die Pools und auf den Hügeln
export function soil(x,z){if(x>PLATTE)return'kai';if(ground(x,z)>kahl(x,z)+.4)return'deck';if(x<X0)return'deck';if(imPool(x,z))return'nass';
  if(x<-205){if(aufRutsche(x,z))return'rutsche';return aufPiste(x,z)||aufSpur(x,z)?'teppich':strand(x,z)?'sand':'deck'}if(inWelle(x,z))return'nass';
  if(x>BUFFET[0]&&x<BUFFET[1]&&z>BUFFET[2]&&z<BUFFET[3])return'teppich';for(const c of CPS)if((x-c.x)*(x-c.x)+(z-c.z)*(z-c.z)<400)return'teppich';if(x>-222&&aufWeg(x,z))return'teppich';
  if(x>470)return'rutsche';return strand(x,z)?'sand':'deck'}
export const PLACE={heli:'Vom Hubschrauberdeck',rutsche:'Riesenrutsche',promenade:'Promenade',pool:'Quer durch den Pool',schirm:'Sonnendeck',kapitaen:'Beim Kapitän',dach:'Über die Kabinen',tuch:'Über den Handtuchberg',welle:'Durchs Wellenbad',foto:'Beim Bordfotografen',steg:'Gangway',buffet:'Mitten durchs Buffet',tisch:'Über die Buffettische',bruecke:'Über die Kommandobrücke',not:'Notrutsche',weit:'Abgehoben'};
export function place(p){const {x,z,y}=p,h=y-ground(x,z);if(p.t<1.5||x<X0||x>PLATTE)return'';if(p.air)return x>HELI[1]-2&&x<HELI[1]+22&&z>HELI[2]&&z<HELI[3]&&y>HY-6&&p.vx>7?'heli':p.ab>2.2?'weit':'';
  if(RUTSCHE.auf(x,z)&&h<.5&&z>-60&&z<90)return'rutsche';if(imPool(x,z)&&h<.5)return'pool';if(x<-222&&h<.5&&aufPiste(x,z)&&z>-40&&z<150)return'promenade';if(x>-600&&x<-240&&h<.5&&S0(x,z))return'schirm';
  for(const [i,k] of[[0,'kapitaen'],[1,'foto']]){const c=CPS[i];if((x-c.x)*(x-c.x)+(z-c.z)*(z-c.z)<c.r*c.r)return k}if(inWelle(x,z)&&h<.6&&x>0&&x<34)return'welle';
  if(x>BRUECKE[0]&&x<BRUECKE[1]&&h>5)return'bruecke';if(Math.abs(z-GANG[2])<7&&x>270&&x<470&&h>3)return'steg';if(x>BUFFET[0]&&x<BUFFET[1]&&z>BUFFET[2]&&z<BUFFET[3])return h>.8?'tisch':'buffet';
  if(x>-190&&x<190){if(y>ground(x,z)+3)return'dach';if(ground(x,z)>kahl(x,z)+3)return'tuch'}if(x>492&&h<.5)return'not';return''}
const S0=(x,z)=>{const k=soil(x,z);return k==='sand'||k==='deck'};
export const area=(x,z)=>x<X0?'Heck':x<-222?(aufPiste(x,z)?'Promenade':'Sonnendeck'):x<196?(x>WELLE[0]&&x<WELLE[1]?'Wellenbad':x<0?'Kabinen Backbord':'Kabinen Bug'):x<470?(x>BUFFET[0]&&x<BUFFET[1]&&z>BUFFET[2]&&z<BUFFET[3]?'Buffet':'Vordeck'):x<PLATTE?'Notrutschen':'Kai';
export const LABEL=[['Heck',-672,-206],['Kai',560,196],['Hubschrauberdeck',-450,58],['Riesenrutsche',-512,-60],['Promenade',-480,214],['Pool',-352,-96],['Kabinen',-104,10],['Wellenbad',17,250],['Buffet',311,114],['Kommandobrücke',390,-60],['Gangway',360,-240]];
/* ---------- Alles rutscht: Klaviere und Teewagen quer übers schiefe Deck, Kellner, Liegestuhl-Polonaise ---------- */
export const CARS=[];{const am=(k,pts,v,o,h,c,r)=>{const m=mover(k,loop(pts,v,o),h,c,r,pts);m.hang=true;CARS.push(m)},hin=(k,x,a,b,v,o,h,c,r)=>am(k,[[x,a],[x,b],[x+.6,b],[x+.6,a]],v,o,h,c,r);
  hin('klavier',-101,-200,200,13,.1,2.2,[-.7,.7],1.3);hin('klavier',109,-200,200,13,.6,2.2,[-.7,.7],1.3);hin('teewagen',-199,-180,140,10,.3,1.4,[0],1);hin('teewagen',193,-150,190,10,.8,1.4,[0],1);
  am('teewagen',[[-190,56],[-48,56],[-48,59],[-190,59]],8,.2,1.4,[0],1);am('klavier',[[82,-40],[190,-40],[190,-43],[82,-43]],9,.4,2.2,[-.7,.7],1.3);
  for(let k=0;k<4;k++)am('entchen',[[4,-190],[32,-190],[32,190],[4,190]],8,k/4,3.4,[0],2.1);hin('servierer',300,14,102,5,.2,1.9,[0],.5);hin('servierer',330,14,102,5,.7,1.9,[0],.5);
  am('matrose',[[-618,60],[-598,160],[-560,206],[-606,150]],4,.1,1.9,[0],.5)}
