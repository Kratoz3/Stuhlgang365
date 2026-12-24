// Karte „Schiefes Kreuzfahrtschiff“: Rumpf, Decks, Fahrgefühl, Beläge, Orte und alles, was über Deck rutscht. Aufbauten und Kleinkram stehen in schiff-daten.js (Bauplan: tools/karten/schiff.mjs, danach „npm run karte schiff“). Das Bild macht schiff-bild.js.
// Gerechnet wird im Schiff: Decks, Wände und Dächer sind gerade, dafür zieht die Schwerkraft schräg nach vorn und etwas nach Steuerbord (PHYS.kipp) und im Bild stehen Meer und Himmel schief.
// Vom Heck übers Lidodeck zum Kapitän (Checkpoint 1), dann über die Dächer oder unten durch die Kabinenschluchten und das Wellenbad zum Bordfotografen (Checkpoint 2), an der Kommandobrücke vorbei aufs Vordeck und über die Notrutschen auf den Kai, den der Bug gerammt hat
import {PI,clamp,lerp,ease,sin,loop,mover,entpacken} from '../sim.js';
import {huegelwerk,rinne} from './huegel.js';
import daten from './schiff-daten.js';
export const id='schiff',titel='Schiefes Kreuzfahrtschiff',claim='Der Käpt’n hat den Kai gerammt. Die Versicherung will zwei Beweisfotos!',size=[1440,560],mitte=[-58,0],los='Erst zum Kapitän!';
export const PHYS={thrust:20,jet:13,push:11,cruise:12,vmax:60,pad:54,kick:44,slope:.62,side:.3,turn:[1.45,3,12.5],hard:16.5,down:1.5,use:19,regen:29,bend:18,climb:.35,wind:.0032,druck:34,tief:-40,sprung:11.6,kante:1.35,decke:1,kipp:[1.2,.3]};
export const DRAG={deck:.0112,teppich:.0094,bahn:.0088,nass:.0088,rutsche:.0074,dach:.0098,kai:.0094},GRIP={nass:.42,rutsche:.72};
const st=(a,b,v)=>ease(clamp((v-a)/(b-a),0,1)),li=(a,b,v)=>clamp((v-a)/(b-a),0,1);
export const X0=-640,BB=140,BUG=536; // halbe Breite, ab hier liegt der Kai
/* ---------- Rumpf: rundes Heck, zulaufender Bug ---------- */
export const halb=x=>{if(x<-690){const u=(-690-x)/78;return u>=1?0:BB*Math.sqrt(1-u*u)}if(x<=300)return BB;const u=Math.min(1,(x-300)/330);return BB*(1-u*u*Math.sqrt(u))};
// Reling: am Heck eine halbe Ellipse, vorn der Bogen zum Bug. Auf dem Kai ist nur der Rand gesperrt
export function edge(x,z){const m=z<0?-1:1,a=Math.abs(z);if(x>=BUG){if(x>649)return[-1,0,x-649];return a>205?[0,-m,a-205]:null}
  if(x<-690){const dx=(x+690)/76.9,dz=z/(BB-1.1),r=Math.sqrt(dx*dx+dz*dz);if(r<=1)return null;const nx=-dx/76.9,nz=-dz/BB,l=Math.sqrt(nx*nx+nz*nz);return[nx/l,nz/l,(r-1)/r*Math.sqrt((x+690)*(x+690)+z*z)]}
  const d=a-halb(x)+1.1;if(d<=0)return null;if(BUG-x<d)return[1,0,BUG-x+.01];const s=x>300?(halb(x-2)-halb(x+2))/4:0,l=Math.sqrt(1+s*s);return[-s/l,-m/l,d/l]}
/* ---------- Decks ---------- */
export const TREPPE=[[-92,-48],[-34,22],[84,128]]; // hier führen breite Treppen über die Deckkanten, sonst fällt das Deck steil ab
export const KANTE=[[-632,72,67],[-536,67,63],[-428,63,59],[-318,59,56]],LIDO=56,ENDE=-196; // Deckkanten auf dem Lidodeck
export const SCHLUCHT=[[-140,-120],[-78,-62],[-10,10],[62,78],[120,140]]; // Bootsdecks und Gassen zwischen den Kabinen
export const STUFE=[[-108,44,40],[-32,40,36],[74,36,32],[286,32,28],[384,28,24],[440,24,20]],TB=8;
export const TOP=72;
const band=(L,z)=>L.some(([a,b])=>z>a&&z<b);
export function natur(x,z){if(x>=BUG)return 0;
  if(x<ENDE){let y=TOP;for(const [s,a,b] of KANTE){if(x<=s)break;y=lerp(a,b,li(s,s+(band(TREPPE,z)?9:7),x))}return y}
  if(x<-108)return lerp(LIDO,44,band(SCHLUCHT,z)?li(ENDE,ENDE+28,x):li(ENDE,ENDE+1,x));
  let y=44;for(const [s,a,b] of STUFE){if(x<=s)break;y=lerp(a,b,li(s,s+TB,x))}if(x>478)y=20*(1-st(478,BUG,x));return y}
/* ---------- Wildwasserbahn: läuft von West nach Ost, deshalb sind x und z vertauscht ---------- */
const FL=[[-644,-76],[-604,-104],[-556,-110],[-506,-90],[-466,-62],[-430,-36],[-392,2],[-352,36],[-310,52],[-272,66],[-240,74]],RI=rinne(FL,7,(z,x)=>natur(x,z),{tief:1.5,rand:4,aus:13});
export const FLUME={x0:RI.z0,x1:RI.z1,mitte:RI.mitte,ab:(x,z)=>RI.ab(z,x),auf:(x,z)=>RI.auf(z,x)};
/* ---------- Pools und Wellenbad ---------- */
export const POOLS=[[-482,28,36,18],[-373,-84,32,20],[-585,40,22,16],[-272,-62,30,24]];
const pool=(x,z)=>{for(const p of POOLS){const u=Math.abs(x-p[0])/p[2],v=Math.abs(z-p[1])/p[3];if(u>=1.15||v>=1.15)continue;const e=Math.sqrt(Math.sqrt(u*u*u*u+v*v*v*v));if(e<1.06)return{p,e}}return null};
export const WELLE=[-16,66,56];const welle=(x,z)=>st(WELLE[0],WELLE[0]+14,x)*(1-st(WELLE[1]-14,WELLE[1],x))*(1-st(WELLE[2]-12,WELLE[2],Math.abs(z)));
export function kahl(x,z){let y=natur(x,z);if(x<-230){y=RI.grabe(z,x,y);if(x>-615){const q=pool(x,z);if(q)y=lerp(y-1.9,y,st(.74,1.02,q.e))}}
  else if(x>WELLE[0]&&x<WELLE[1]){const w=welle(x,z);if(w>0)y+=w*(-1.5+1.5*sin((x-WELLE[0])*.23+.6*sin(z*.05)))}return y}
const HW=huegelwerk(kahl);export const HAUFEN=entpacken(daten.HAUFEN),ground=HW.ground,haufen=HW.setze,auf=HW.auf;haufen(HAUFEN);
export const START={x:-712,z:-70,y:TOP+13,h:PI/2},HOME={x:620,z:70,gate:595,w:8.6};
export const CPS=[{x:-215,z:98,r:15,kurz:'Käpt’n',name:'Foto mit Kapitän',spruch:'„Das Schiff ist gerade. Das Meer ist schief!“',zeichen:'kamera',farbe:'#4a7fd0',foto:[-206,2.3,106],art:'kapitaen',schief:.3},
  {x:215,z:-96,r:15,kurz:'Foto',name:'Souvenirfoto',spruch:'„Macht 39,90 Euro. Nur bar.“',zeichen:'kamera',farbe:'#e0452b',foto:[224,2.3,-104],art:'bord',stempel:'39,90 €',schief:-.12}];
export const TUER=['„Ohne Beweisfotos zahlt die Versicherung nix!“','„Ein Foto fehlt der Versicherung noch!“'];
export const HELI=[-560,-518,-38,4],HY=72; // Hubschrauberdeck
export const BRUECKE=[250,272],TOR=[[-77,-63],[-8,8],[63,77]],GANGH=6.4; // Kommandobrücke mit drei Durchfahrten, lichte Höhe
export const FLUR=[[-44,-30],[30,44]],BLOCK=[[-196,-112],[-96,-32],[-32,70],[86,180]]; // Kabinengänge durch den vorderen Block
export const BUFFET=[298,366,14,84];
export const SOLID=entpacken(daten.SOLID),RAMP=entpacken(daten.RAMP),ROUND=entpacken(daten.ROUND),PROP=entpacken(daten.PROP),CAN=entpacken(daten.CAN),PAD=entpacken(daten.PAD),DREH=entpacken(daten.DREH),BOTS=daten.BOTS;
export const LAUF=[[-646,-56],[-624,10],[-618,78],[-588,110],[-480,115],[-360,116],[-280,116],[-215,98]],LAEUFER=[[[215,-96],[236,-70],[300,-70],[380,-62],[440,-24],[486,16],[540,64]],[[215,-96],[232,-30],[240,0],[300,0],[380,0],[440,10],[486,16]],[[240,0],[240,70],[300,104]]];
const naehe=(L,x,z,b)=>{for(let i=0;i<L.length-1;i++){const ax=L[i][0],az=L[i][1],dx=L[i+1][0]-ax,dz=L[i+1][1]-az,t=clamp(((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz),0,1),qx=x-ax-dx*t,qz=z-az-dz*t;if(qx*qx+qz*qz<b*b)return true}return false};
export const aufBahn=(x,z,b=8)=>x<-200&&naehe(LAUF,x,z,b),aufLaeufer=(x,z,b=5)=>x>200&&LAEUFER.some(L=>naehe(L,x,z,b)),imPool=(x,z)=>{const q=pool(x,z);return q&&q.e<.94?q.p:null},inWelle=(x,z)=>x>WELLE[0]+3&&x<WELLE[1]-3&&Math.abs(z)<WELLE[2]-3,inGasse=(x,z)=>x>ENDE&&x<200&&band(SCHLUCHT,z),imFlur=(x,z)=>x>BLOCK[3][0]&&x<BLOCK[3][1]&&band(FLUR,z);
export const aufWeg=(x,z)=>aufBahn(x,z)||aufLaeufer(x,z)||x<-230&&Math.abs(FLUME.ab(x,z))<10||inGasse(x,z)||imFlur(x,z)||band(TREPPE,z)&&KANTE.some(([s])=>x>s-6&&x<s+16);
export function soil(x,z){if(x>BUG)return'kai';if(x>478)return'rutsche';if(x<-230){if(FLUME.auf(x,z))return'rutsche';if(imPool(x,z))return'nass'}if(aufBahn(x,z))return'bahn';if(inWelle(x,z))return'nass';if(aufLaeufer(x,z)||imFlur(x,z)||x>ENDE&&x<200&&Math.abs(z)<8)return'teppich';for(const c of CPS)if((x-c.x)*(x-c.x)+(z-c.z)*(z-c.z)<300)return'teppich';
  if(x>BUFFET[0]&&x<BUFFET[1]&&z>BUFFET[2]&&z<BUFFET[3])return'teppich';return'deck'}
export const PLACE={heli:'Vom Hubschrauberdeck',rutsche:'Wildwasserbahn',lauf:'Joggingbahn',pool:'Quer durch den Pool',liege:'Zwischen den Liegen',kapitaen:'Beim Kapitän',dach:'Über die Kabinendächer',gasse:'Durch die Kabinenschlucht',boot:'Bootsdeck',welle:'Durchs Wellenbad',flur:'Kabinengang',foto:'Beim Bordfotografen',tor:'Unter der Brücke durch',bruecke:'Über die Kommandobrücke',buffet:'Mitten durchs Buffet',tisch:'Über die Buffettische',not:'Notrutsche',weit:'Abgehoben'};
export function place(p){const {x,z,y}=p,h=y-ground(x,z);if(p.t<1.5||x<X0||x>BUG)return'';if(p.air)return x>HELI[1]-2&&x<HELI[1]+24&&z>HELI[2]&&z<HELI[3]&&y>HY-6&&p.vx>7?'heli':p.ab>2.1?'weit':'';
  for(const [i,k] of[[0,'kapitaen'],[1,'foto']]){const c=CPS[i];if((x-c.x)*(x-c.x)+(z-c.z)*(z-c.z)<c.r*c.r)return k}
  if(x<ENDE){if(h>.5)return'';if(FLUME.auf(x,z))return x>-520&&x<-300?'rutsche':'';if(imPool(x,z))return'pool';if(aufBahn(x,z))return x>-560&&x<-300?'lauf':'';return x>-560&&x<-260?'liege':''}
  if(x<186){if(h>7)return'dach';if(h>.6)return'';if(inWelle(x,z))return x>6&&x<44?'welle':'';if(imFlur(x,z))return'flur';if(Math.abs(z)>122)return x>-120&&x<150?'boot':'';return inGasse(x,z)&&x>-160&&x<-40?'gasse':''}
  if(x>BRUECKE[0]&&x<BRUECKE[1])return h>6?'bruecke':h<1?'tor':'';if(x>BUFFET[0]&&x<BUFFET[1]&&z>BUFFET[2]&&z<BUFFET[3])return h>.8?'tisch':'buffet';return x>492&&h<.5?'not':''}
export const area=(x,z)=>x<X0?'Heck':x<ENDE?(aufBahn(x,z)?'Joggingbahn':'Lidodeck'):x<200?(inWelle(x,z)?'Wellenbad':Math.abs(z)>120?'Bootsdeck':x<-32?'Kabinen achtern':'Kabinen vorn'):x<286?'Kommandobrücke':x<478?(x>BUFFET[0]&&x<BUFFET[1]&&z>BUFFET[2]&&z<BUFFET[3]?'Buffet':'Vordeck'):x<BUG?'Notrutschen':'Kai';
export const LABEL=[['Heck',-690,40],['Kai',560,150],['Hubschrauberdeck',-538,-58],['Wildwasserbahn',-520,-122],['Joggingbahn',-440,132],['Pool',-482,28],['Kabinen',-104,0],['Wellenbad',25,0],['Kommandobrücke',261,-116],['Buffet',332,96],['Vordeck',420,-80]];
/* ---------- Alles rutscht: Klaviere und Teewagen quer durchs Schiff, Kellner, Matrosen ---------- */
export const CARS=[];{const am=(k,pts,v,o,h,c,r)=>{const m=mover(k,loop(pts,v,o),h,c,r,pts);m.hang=true;CARS.push(m)},hin=(k,x,a,b,v,o,h,c,r)=>am(k,[[x,a],[x,b],[x+.6,b],[x+.6,a]],v,o,h,c,r);
  hin('klavier',-104,-116,116,13,.1,2.2,[-.7,.7],1.3);hin('klavier',193,-60,116,13,.6,2.2,[-.7,.7],1.3);hin('teewagen',78,-116,116,11,.3,1.4,[0],1);hin('teewagen',232,-40,110,10,.8,1.4,[0],1);hin('teewagen',-256,-20,60,9,.2,1.4,[0],1);
  for(let k=0;k<3;k++)am('entchen',[[10,-38],[40,-38],[40,38],[10,38]],7,k/3,3.4,[0],2.1);hin('servierer',312,20,80,5,.2,1.9,[0],.5);hin('servierer',352,20,80,5,.7,1.9,[0],.5);
  am('jogger',[[-600,104],[-480,109],[-300,104],[-300,101],[-480,106],[-600,101]],5,.1,1.9,[0],.5);am('matrose',[[390,-90],[440,-60],[440,60],[390,84]],4,.1,1.9,[0],.5)}
