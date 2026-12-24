// Karte „Weihnachtsdorf“: Gelände, Fahrgefühl, Beläge, Orte und Verkehr. Häuser, Buden, Bäume und Kleinkram stehen fertig gebaut in weihnacht-daten.js
// (Bauplan: tools/karten/weihnacht.mjs, danach „npm run karte weihnacht“). Das Bild dazu macht weihnacht-bild.js.
// Hier geht es nicht geradeaus nach unten, sondern in einem großen S: oben links am Berg los, quer durchs Skigebiet zu Omas Fotoecke (Checkpoint 1),
// durchs Dorf und über den zugefrorenen Fluss zum Blitzer an der alten Mühle (Checkpoint 2), am Weihnachtsmarkt vorbei nach Hause unten rechts. Das Gelände kippt auf jedem Stück in die passende Richtung.
import {PI,clamp,lerp,ease,sin,cos,frame,loop,mover,entpacken} from '../sim.js';
import daten from './weihnacht-daten.js';
export const id='weihnacht',titel='Weihnachtsdorf',claim='Oma braucht zwei Fotos für die Weihnachtskarte. Vorher lässt dich keiner rein!',size=[1440,740],mitte=[-58,0],los='Erst zu Oma!';
export const PHYS={thrust:20,jet:13,push:11,cruise:12,vmax:60,pad:54,kick:44,slope:.62,side:.25,turn:[1.45,3,12.5],hard:16.5,down:1.5,use:19,regen:29,bend:18,climb:.35,wind:.0032,druck:34,tief:-40,sprung:11.6,kante:1.35,decke:1};
export const DRAG={schnee:.0135,tief:.05,piste:.0092,bob:.0076,eis:.0078,gasse:.0092,holz:.0088,dach:.0094},GRIP={eis:.34,bob:.7,piste:.86,tief:.9},ABSPRUNG={tief:.5}; // aus Tiefschnee kommt man nur halb so gut hoch
const st=(a,b,v)=>ease(clamp((v-a)/(b-a),0,1));
/* ---------- Höhenprofil ---------- */
export const X0=-640,PX=62,NX=19,PLATTE=548;
const DROP=[8,13,15,13,14,12,13,8,9,13,12,9,10,13,11,13,13,9,4],Y=[DROP.reduce((a,b)=>a+b,0)];for(const d of DROP)Y.push(Y.at(-1)-d);
export const TOP=Y[0],bahn=x=>{const u=clamp((x-X0)/PX,0,NX-1e-9),i=Math.floor(u);return lerp(Y[i],Y[i+1],ease(u-i))};
// Querneigung: erst fällt der Berg nach Süden, im Dorf nach Norden, am Markt wieder nach Süden
const KIPP=[[-640,0],[-425,.085],[-222,0],[0,-.072],[205,0],[390,.075],[540,0]];
export const kipp=x=>{if(x<=KIPP[0][0])return 0;for(let i=1;i<KIPP.length;i++)if(x<KIPP[i][0])return lerp(KIPP[i-1][1],KIPP[i][1],ease((x-KIPP[i-1][0])/(KIPP[i][0]-KIPP[i-1][0])));return 0};
const HUEGEL=[[-478,14,74,-13],[-560,235,74,15],[-420,285,70,16],[-300,-270,90,26],[-440,-285,80,20],[-190,-60,60,12],[-300,290,60,12],[-160,300,60,12],[-150,-300,70,14],[120,300,80,14],[250,250,60,11],[330,-290,80,20],[470,-250,80,18],[540,-120,60,12],[430,275,70,12],[300,20,44,-3],[500,60,44,5]];
export function natur(x,z){let y=bahn(x)-kipp(x)*z;for(const [q,r,s,v] of HUEGEL){const d=((x-q)*(x-q)+(z-r)*(z-r))/(s*s);if(d<1)y+=v*(1-d)*(1-d)}return y}
/* ---------- Bobbahn: x hängt von z ab, eine Rinne im Hang ---------- */
const BOGEN=[[-154,-572],[-104,-532],[-62,-478],[-18,-412],[26,-346],[66,-322],[104,-350],[144,-288],[178,-262]];
export const BOB=[-154,178],BB=8.4;export const bobX=z=>{if(z<=BOGEN[0][0])return BOGEN[0][1];for(let i=1;i<BOGEN.length;i++)if(z<BOGEN[i][0]){const [a,u]=BOGEN[i-1],[b,v]=BOGEN[i],t=(z-a)/(b-a);return lerp(u,v,.45*t+.55*ease(t))}return BOGEN[BOGEN.length-1][1]};
const bobD=(x,z)=>{const c=bobX(z),m=(bobX(z+1)-bobX(z-1))/2;return(x-c)/Math.sqrt(1+m*m)};
/* ---------- Zugefrorener Fluss: fließt von Süden nach Norden ---------- */
export const flussX=z=>6+20*sin(z*.0135),FB=12;export const flussY=z=>natur(flussX(z),z)-9.5;
/* ---------- See am Markt ---------- */
export const SEE=[322,128,46],SEEY=natur(SEE[0],SEE[1])-1.2;
// off = Abstand von der Fahrbahnmitte (außen positiv), t = 0 am Anfang bis 1 am Ende des Bogens, ab = Meter davor oder dahinter
export const KURVE={x:400,z:-186,r:40};
export function kurve(x,z){const dx=x-KURVE.x,dz=z-KURVE.z;if(dx<0)return{off:-dz-KURVE.r,t:0,ab:-dx};if(dz>0)return{off:dx-KURVE.r,t:1,ab:dz};const r2=dx*dx+dz*dz;return{off:Math.sqrt(r2)-KURVE.r,t:r2>0?dx*dx/r2:0,ab:0}}
// Boden ohne Schneehaufen. Danach richtet sich alles, was fest steht
export function kahl(x,z){let y=natur(x,z);
  if(x<-205&&z>BOB[0]-26&&z<BOB[1]+26){const m=st(BOB[0]-22,BOB[0]+6,z)*(1-st(BOB[1]-4,BOB[1]+24,z));if(m>0){const d=Math.abs(bobD(x,z));if(d<21){const c=natur(bobX(z),z)-2,h=d<BB+1.6?c+4.6*(d/(BB+1.6))*(d/(BB+1.6)):lerp(c+4.6,y,st(BB+1.6,21,d));y=lerp(y,h,m)}}}
  // Kurve vor dem Viadukt: ein Viertelkreis mit überhöhter Außenseite. Außen steigt der Schnee an und lenkt einen herum
  if(x>360&&x<472&&z>-262&&z<-174){const {off,t,ab}=kurve(x,z),w=(1-st(13,27,off))*st(-26,-13,off)*(1-st(0,x<KURVE.x?34:9,ab));if(w>0){const b=st(0,.2,t)*(1-st(.68,1,t)),yc=lerp(natur(Math.min(x,KURVE.x),KURVE.z-KURVE.r),natur(KURVE.x+KURVE.r,KURVE.z),t);y=lerp(y,yc+b*(.2*off+(off>0?.014*off*off:0)),w)}}
  // Unter dem Schanzentisch wird der Wall der Bobbahn abgetragen, sonst ragt er durch die Schanze
  if(z>-112&&z<-64&&Math.abs(x-SX)<15){const t=SP-16.8;if(y>t)y=lerp(y,t,(1-st(10,15,Math.abs(x-SX)))*st(-112,-100,z)*(1-st(-76,-64,z)))}
  if(x>-60&&x<78){const d=Math.abs(x-flussX(z));if(d<29)y=lerp(flussY(z),y,st(FB-1,29,d))}
  if(x>SEE[0]-72&&x<SEE[0]+72&&z>SEE[1]-72&&z<SEE[1]+72){const d=Math.sqrt((x-SEE[0])*(x-SEE[0])+(z-SEE[1])*(z-SEE[1]));if(d<70)y=lerp(SEEY,y,st(SEE[2]-2,70,d))}
  return y}
/* ---------- Schneehaufen: gehören zum Boden, deshalb kommt man von jeder Seite hinauf und wieder herunter ---------- */
// Je Haufen: Grat von a nach b, Fuß r Meter davon entfernt, y = Höhe des Grats. Oben eine kleine Kuppe, dazwischen gleichmäßig schräg, unten sanft auslaufend
export let HAUFEN=[];let feld=new Map;const HF=16;
export function haufen(L){HAUFEN=L;feld=new Map;for(const h of L){const r=h.r*1.15;for(let i=Math.floor((Math.min(h.ax,h.bx)-r)/HF);i<=Math.floor((Math.max(h.ax,h.bx)+r)/HF);i++)for(let j=Math.floor((Math.min(h.az,h.bz)-r)/HF);j<=Math.floor((Math.max(h.az,h.bz)+r)/HF);j++){const k=i*4096+j;if(!feld.has(k))feld.set(k,[]);feld.get(k).push(h)}}}
const KUPPE=1.4,RUND=.26;
export function auf(h,x,z,y){const ex=h.bx-h.ax,ez=h.bz-h.az,l=ex*ex+ez*ez,t=l>0?clamp(((x-h.ax)*ex+(z-h.az)*ez)/l,0,1):0,dx=x-h.ax-ex*t,dz=z-h.az-ez*t;
  const d=Math.sqrt(dx*dx+dz*dz)*(1+.06*sin(x*.23+h.az)+.05*sin(z*.27+h.ax)),u=1-(d-KUPPE)/(h.r-KUPPE);if(u<=0)return y;const f=u>=1?1:u<RUND?u*u/(2*RUND)/(1-RUND):u>1-RUND?1-(1-u)*(1-u)/(2*RUND)/(1-RUND):(u-RUND/2)/(1-RUND);return h.y>y?y+(h.y-y)*f:y}
export function ground(x,z){const y=kahl(x,z),L=feld.get(Math.floor(x/HF)*4096+Math.floor(z/HF));if(!L)return y;let m=y;for(const h of L){const v=auf(h,x,z,y);if(v>m)m=v}return m}
haufen(entpacken(daten.HAUFEN||{f:[],z:[]}));
/* ---------- Start, Checkpoints, Ziel ---------- */
export const START={x:-712,z:-190,y:TOP+13,h:PI/2},HOME={x:620,z:170,gate:595,w:8.6};
// Zwei Fotos für Omas Weihnachtskarte. kurz = Liste oben im Bild, spruch = was man dort hört ({0} = Tempo), zeichen = Marke am Himmel, foto = Platz der Kamera [x, Höhe über dem Boden, z], art = wie das Bild aussieht
export const CPS=[{x:-215,z:205,r:15,kurz:'Oma',name:'Foto bei Oma',spruch:'„Lach mal, Junge!“',zeichen:'kamera',farbe:'#ffb347',foto:[-214.4,2.5,211],art:'oma'},
  {x:215,z:-205,r:15,kurz:'Blitzer',name:'Geblitzt!',spruch:'{0} km/h. Erlaubt sind 30.',zeichen:'tempo',farbe:'#ff5a4a',foto:[221.2,2.3,-212.4],art:'blitzer'}];
export const TUER=['„Erst die Fotos! Die Weihnachtskarte ist noch leer.“','„Ein Foto fehlt noch!“'];                          // Wer zu früh nach Hause kommt
export const edge=frame(-765,650,-341,341,30);
/* ---------- Bauwerke, die Plan, Bild und Bauplan gemeinsam brauchen ---------- */
export const SX=-478,ZU=[-586,-492],SP=natur(-586,-176)-2,TISCHZ=-78;     // Skischanze: Mitte, Zufahrt, Höhe der Plattform, Schanzentisch
export const VX=440,VZ=[-186,62],HV=z=>lerp(natur(VX,VZ[0])-.05,natur(VX,VZ[0])-7,clamp((z-VZ[0])/(VZ[1]-VZ[0]),0,1)); // Viadukt
export const MARKT=[262,392,-84,18],BAUM=[327,-33];                          // Marktplatz und großer Christbaum
// Seilbahn von der Bergstation zur Kirche: Stützen als [x, Seilhöhe, z]
export const SEIL=[[-742,-150,30],[-665,-83,26],[-579,-8,31],[-492,67,33],[-262,268,34]].map(([x,z,h])=>[x,natur(x,z)+h,z]);
export const WAND=[413,421,-138,112];                                       // Gletscherwand hinter dem Markt: nur nördlich über das Viadukt oder südlich am See vorbei
export const BRUECKEN=[156,-34,-214];
export const SOLID=entpacken(daten.SOLID),RAMP=entpacken(daten.RAMP),ROUND=entpacken(daten.ROUND),DREH=entpacken(daten.DREH||{f:[],z:[]}),PROP=entpacken(daten.PROP),CAN=entpacken(daten.CAN),PAD=entpacken(daten.PAD),BOTS=daten.BOTS;
/* ---------- Beläge, Orte, Namen ---------- */
// Abseits der Wege liegt Tiefschnee, der stark bremst: geradeaus durchs Gelände lohnt sich nicht
export const AUSLAUF=[[-478,-70],[-478,44],[-440,110],[-380,168],[-330,190]],ZUBRINGER=[[-640,-190],[-582,-176]],EINFAHRT=[[-634,-186],[-596,-168],[-572,-150]];
export const PISTE=[[-640,-190],[-622,-140],[-616,-70],[-602,20],[-556,102],[-470,160],[-360,196],[-215,205]],WEG=[[[-215,205],[-196,205],[-196,-240]],[[-115,250],[-115,-250]],[[118,250],[118,-250]],[[196,250],[196,-205],[215,-205]],...[156,60,-34,-124,-214].flatMap(z=>[[[-196,z],[-30,z]],[[45,z],[196,z]]]),[[215,-205],[262,-120],[262,30],[254,72],[252,112],[258,146],[276,176],[330,203],[440,190],[548,170]],[[356,160],[440,190]],[[215,-205],[280,-215],[340,-224],[400,-226],...[15,30,45,60,75].map(g=>[KURVE.x+KURVE.r*sin(g*PI/180),KURVE.z-KURVE.r*cos(g*PI/180)]),[440,-186],[440,-180]],[[440,62],[462,120],[500,160],[548,170]]];
const naehe=(L,x,z,b)=>{for(let i=0;i<L.length-1;i++){const ax=L[i][0],az=L[i][1],dx=L[i+1][0]-ax,dz=L[i+1][1]-az,t=clamp(((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz),0,1),qx=x-ax-dx*t,qz=z-az-dz*t;if(qx*qx+qz*qz<b*b)return true}return false};
export const aufBob=(x,z)=>x<-205&&z>BOB[0]&&z<BOB[1]&&Math.abs(bobD(x,z))<BB,inKurve=(x,z)=>{if(x<KURVE.x||z>KURVE.z||x>455||z<-242)return false;const o=kurve(x,z).off;return o>-10&&o<10},aufWeg=(x,z)=>inKurve(x,z)||WEG.some(L=>naehe(L,x,z,6)),aufPiste=(x,z)=>naehe(PISTE,x,z,14),aufSpur=(x,z)=>naehe(AUSLAUF,x,z,12)||naehe(ZUBRINGER,x,z,9)||naehe(EINFAHRT,x,z,9);
export function soil(x,z){if(x<X0||ground(x,z)>kahl(x,z)+.4)return'schnee';if(x>PLATTE)return Math.abs(z-HOME.z)<9?'gasse':'schnee';
  if(x<-205){if(aufBob(x,z))return'bob';return aufPiste(x,z)||aufSpur(x,z)?'piste':x<-228?'tief':'schnee'}
  if(x>-60&&x<78&&Math.abs(x-flussX(z))<FB)return'eis';if((x-SEE[0])*(x-SEE[0])+(z-SEE[1])*(z-SEE[1])<SEE[2]*SEE[2])return'eis';
  if(x>MARKT[0]&&x<MARKT[1]&&z>MARKT[2]&&z<MARKT[3])return'gasse';for(const c of CPS)if((x-c.x)*(x-c.x)+(z-c.z)*(z-c.z)<484)return'gasse';
  if(x>-222&&aufWeg(x,z))return'gasse';if(x>204)return x>468&&x<545&&z>-62&&z<130?'schnee':'tief';return Math.abs(z)>244?'tief':'schnee'}
export const PLACE={schanze:'Von der Skischanze',bob:'Durch die Bobbahn',piste:'Skipiste',wald:'Verschneiter Wald',dach:'Über verschneite Dächer',oma:'Omas Fotoecke',fluss:'Zugefrorener Fluss',bruecke:'Holzbrücke',unten:'Unter der Brücke durch',baum:'Blitzer an der Mühle',viadukt:'Nikolaus-Viadukt',markt:'Weihnachtsmarkt',bude:'Über die Buden',see:'Eislaufsee',leb:'Lebkuchenhäuser',weit:'Abgehoben'};
export function place(p){const {x,z,y}=p,h=y-ground(x,z);if(p.t<1.5||x<X0||x>PLATTE)return'';
  // Die Schanze zählt nur, wenn man wirklich oben vom Tisch abspringt
  if(p.air)return Math.abs(x-SX)<9&&z>TISCHZ&&z<TISCHZ+16&&y>SP-11&&p.vz>6?'schanze':p.ab>2.2?'weit':'';
  if(aufBob(x,z)&&h<.5&&z>-60&&z<60)return'bob';if(x<-222&&h<.5&&aufPiste(x,z)&&z>-40&&z<150)return'piste';
  if(x>-440&&x<-250&&z>-110&&z<60&&h<.5&&!aufBob(x,z))return'wald';
  for(const [i,k] of[[0,'oma'],[1,'baum']]){const c=CPS[i];if((x-c.x)*(x-c.x)+(z-c.z)*(z-c.z)<c.r*c.r)return k}
  {const d=Math.abs(x-flussX(z));if(d<30)for(const b of BRUECKEN)if(Math.abs(z-b)<6){if(h>3&&d<20)return'bruecke';if(h<1&&d<FB)return'unten'}if(d<FB&&h<.5)return'fluss'}
  if(Math.abs(x-VX)<7&&z>-120&&z<60&&h>5)return'viadukt';
  if(x>MARKT[0]&&x<MARKT[1]&&z>MARKT[2]&&z<MARKT[3])return h>2.4?'bude':'markt';
  if((x-SEE[0])*(x-SEE[0])+(z-SEE[1])*(z-SEE[1])<SEE[2]*SEE[2]&&h<.5)return'see';
  if(x>470&&x<545&&z>-60&&z<130&&h>3)return'leb';if(p.y>ground(x,z)+3&&x>-190&&x<190)return'dach';return''}
export const area=(x,z)=>x<X0?'Bergstation':x<-222?(aufPiste(x,z)?'Skipiste':'Zauberwald'):x<196?(Math.abs(x-flussX(z))<30?'Am Fluss':x<0?'Oberdorf':'Unterdorf'):x<PLATTE?(z<-90?'Mühlental':x>470?'Lebkuchenland':'Weihnachtsmarkt'):'Zuhause';
export const LABEL=[['Bergstation',-672,-236],['Zuhause',560,216],['Schanze',-478,-196],['Bobbahn',-372,-60],['Piste',-560,60],['Dorf',-115,-10],['Fluss',12,276],['Markt',327,-100],['Viadukt',470,-196],['Gletscher',500,-20],['See',322,134]];
/* ---------- Was sich bewegt: Pferdeschlitten im Dorf, Nikolaus-Express, Pistenraupe, Eisläufer ---------- */
export const GLEIS=[[250,-96],[404,-96],[404,66],[250,66]];
export const CARS=[];{const am=(k,pts,v,o,h,c,r)=>{const m=mover(k,loop(pts,v,o),h,c,r,pts);m.hang=true;CARS.push(m)};
  const U=GLEIS.reduce((s,p,i)=>{const n=GLEIS[(i+1)%4];return s+Math.abs(n[0]-p[0])+Math.abs(n[1]-p[1])},0);for(let k=0;k<5;k++)am(k?'wagen':'lok',GLEIS,15,.3-k*7.4/U,k?3.6:4.4,[-2,0,2],1.5);
  // Die Schlitten fahren am Rand und auf den Hauptwegen in dieselbe Richtung wie man selbst
  const D1=[[-199.4,156],[-199.4,-34],[-111.6,-34],[-111.6,156]],D2=[[114.6,156],[114.6,-124],[199.4,-124],[199.4,156]];for(let k=0;k<2;k++){am('kutsche',D1,9,k/2+.1,2.6,[-3,-1,1,3],1.3);am('kutsche',D2,9,k/2,2.6,[-3,-1,1,3],1.3)}
  am('raupe',[[-620,-60],[-606,20],[-574,86],[-586,92],[-617,24],[-630,-60]],6,.2,3.4,[-2,0,2],2.2);
  for(let k=0;k<5;k++){const r=8+k*4.4,s=k&1?1:-1,w=.5-.04*k;CARS.push(mover('laeufer',t=>{const a=s*(t*w+k*1.3),x=SEE[0]+cos(a)*r,z=SEE[1]+sin(a)*r,vx=-sin(a)*r*w*s,vz=cos(a)*r*w*s,v=r*w;return{x,z,y:SEEY,vx,vz,dx:vx/v,dz:vz/v}},1.7,[0],.5,[[SEE[0]-r,SEE[1]-r],[SEE[0]+r,SEE[1]+r]]))}}
