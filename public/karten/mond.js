// Karte „Mondstation“: Gelände, Fahrgefühl, Beläge, Orte und Verkehr. Module, Kisten und Kleinkram stehen in mond-daten.js (Bauplan: tools/karten/mond.mjs, danach „npm run karte mond“). Das Bild macht mond-bild.js.
// Ein großes S: unten links am Labor los, durchs Kraterfeld zur Flagge (Checkpoint 1), durch die Mondkolonie zum Ufo (Checkpoint 2), über den Raumhafen nach Hause oben rechts. Auf dem Mond fällt man langsamer: 60 % Schwerkraft
import {PI,clamp,lerp,ease,sin,cos,frame,loop,mover,entpacken} from '../sim.js';
import {huegelwerk} from './huegel.js';
import daten from './mond-daten.js';
export const id='mond',titel='Mondstation',claim='Zu Hause glaubt dir keiner, dass du auf dem Mond warst. Bring zwei Beweisfotos mit!',size=[1440,740],mitte=[-58,0],los='Erst zur Flagge!';
export const PHYS={thrust:20,jet:14,push:11,cruise:12,vmax:60,pad:54,kick:44,slope:.62,side:.25,turn:[1.5,3,12.5],hard:16.5,down:1.5,use:19,regen:29,bend:18,climb:.35,wind:.0022,druck:34,tief:-40,sprung:10.6,kante:1.35,decke:1,g:.6};
export const DRAG={mond:.0135,staub:.046,piste:.0092,rille:.0076,eis:.0078,deck:.0092,dach:.0092},GRIP={eis:.34,rille:.72,piste:.9,staub:.9},ABSPRUNG={staub:.6};
const st=(a,b,v)=>ease(clamp((v-a)/(b-a),0,1));
export const X0=-640,PX=62,NX=19,PLATTE=548;
const DROP=[9,12,13,12,12,11,11,8,9,11,11,9,9,11,10,11,11,8,4],Y=[DROP.reduce((a,b)=>a+b,0)];for(const d of DROP)Y.push(Y.at(-1)-d);
export const TOP=Y[0],bahn=x=>{const u=clamp((x-X0)/PX,0,NX-1e-9),i=Math.floor(u);return lerp(Y[i],Y[i+1],ease(u-i))};
// Querneigung: erst nach Norden, in der Kolonie nach Süden, am Raumhafen wieder nach Norden
const KIPP=[[-640,0],[-425,-.082],[-222,0],[0,.07],[205,0],[390,-.072],[540,0]];
const kipp=x=>{if(x<=KIPP[0][0])return 0;for(let i=1;i<KIPP.length;i++)if(x<KIPP[i][0])return lerp(KIPP[i-1][1],KIPP[i][1],ease((x-KIPP[i-1][0])/(KIPP[i][0]-KIPP[i-1][0])));return 0};
const HUEGEL=[[-478,-20,80,-12],[-580,-235,80,16],[-420,-290,70,14],[-300,285,90,22],[-440,285,70,14],[-150,300,70,12],[120,-300,80,14],[250,-250,60,11],[330,295,80,17],[480,262,70,15],[430,-285,70,12],[545,120,60,10],[300,-20,44,-3]];
// Krater: Mitte, Radius, Tiefe, Höhe des Randwalls
export const KRATER=[[-392,18,50,9,3.4],[-560,235,34,6,2.4],[-335,-262,38,8,2.6],[-270,110,30,5.5,2.2],[-520,-60,20,3,1.6],[-250,262,40,8,3],[-640,-250,46,9,3],[-90,-310,40,8,2.6],[60,315,36,7,2.4],[250,285,30,6,2.2],[480,150,34,6.5,2.4],[395,215,18,3,1.4],[500,-265,38,8,2.6],[590,40,30,5,2],[590,-300,34,6,2.2]];
const HF=new Float64Array(HUEGEL.flat()),KF=new Float64Array(KRATER.flat()); // flach abgelegt, damit das Laden schnell geht
export function natur(x,z){let y=bahn(x)-kipp(x)*z;for(let i=0;i<HF.length;i+=4){const q=HF[i],r=HF[i+1],s=HF[i+2],v=HF[i+3];if(x-q>=s||q-x>=s)continue;const d=((x-q)*(x-q)+(z-r)*(z-r))/(s*s);if(d<1)y+=v*(1-d)*(1-d)}
  for(let i=0;i<KF.length;i+=5){const s=KF[i+2],dx=x-KF[i],dz=z-KF[i+1];if(dx>s*1.5||dx<-s*1.5||dz>s*1.5||dz<-s*1.5)continue;const t=KF[i+3],w=KF[i+4],d=Math.sqrt(dx*dx+dz*dz)/s;if(d<1){const e=1-d*d;y-=t*e*e*(3-2*e)}const m=(d-1)/.46;if(m>-1&&m<1){const e=1-m*m;y+=w*e*e}}return y}
/* ---------- Mondrille: glatte Rinne im Hang, x hängt von z ab ---------- */
const BOGEN=[[-178,-262],[-140,-292],[-96,-346],[-60,-330],[-24,-352],[14,-420],[56,-470],[100,-526],[154,-572]];
export const BOB=[-178,154],BB=8.4;export const bobX=z=>{if(z<=BOGEN[0][0])return BOGEN[0][1];for(let i=1;i<BOGEN.length;i++)if(z<BOGEN[i][0]){const [a,u]=BOGEN[i-1],[b,v]=BOGEN[i],t=(z-a)/(b-a);return lerp(u,v,.45*t+.55*ease(t))}return BOGEN[BOGEN.length-1][1]};
const bobD=(x,z)=>{const c=bobX(z),m=(bobX(z+1)-bobX(z-1))/2;return(x-c)/Math.sqrt(1+m*m)};
/* ---------- Lichtgraben quer durch die Kolonie ---------- */
export const flussX=z=>8+18*sin(z*.014+.6),FB=11;export const flussY=z=>natur(flussX(z),z)-9;
/* ---------- Eiskrater am Raumhafen ---------- */
export const SEE=[322,-128,46],SEEY=natur(SEE[0],SEE[1])-4;
export const SX=-478,ZU=[-586,-492],SP=natur(-586,176)-1,TISCHZ=78; // Katapult: Mitte, Zufahrt, Höhe der Plattform, Abflugkante
export function kahl(x,z){let y=natur(x,z);
  if(x<-205&&z>BOB[0]-26&&z<BOB[1]+26){const m=st(BOB[0]-24,BOB[0]+4,z)*(1-st(BOB[1]-6,BOB[1]+22,z));if(m>0){const d=Math.abs(bobD(x,z));if(d<21){const c=natur(bobX(z),z)-2,h=d<BB+1.6?c+4.6*(d/(BB+1.6))*(d/(BB+1.6)):lerp(c+4.6,y,st(BB+1.6,21,d));y=lerp(y,h,m)}}}
  if(x>-60&&x<78){const d=Math.abs(x-flussX(z));if(d<27)y=lerp(flussY(z),y,st(FB-1,27,d))}
  if(x>SEE[0]-76&&x<SEE[0]+76&&z>SEE[1]-76&&z<SEE[1]+76){const d=Math.sqrt((x-SEE[0])*(x-SEE[0])+(z-SEE[1])*(z-SEE[1]));if(d<74)y=lerp(SEEY,y,st(SEE[2]-2,74,d))}
  if(z<112&&z>64&&Math.abs(x-SX)<15){const t=SP-16.4;if(y>t)y=lerp(y,t,(1-st(10,15,Math.abs(x-SX)))*st(64,76,z)*(1-st(100,112,z)))}
  return y}
const HW=huegelwerk(kahl);export const HAUFEN=entpacken(daten.HAUFEN),ground=HW.ground,haufen=HW.setze,auf=HW.auf;haufen(HAUFEN);
/* ---------- Start, Checkpoints, Ziel ---------- */
export const START={x:-712,z:190,y:TOP+13,h:PI/2},HOME={x:620,z:-170,gate:595,w:8.6};
export const CPS=[{x:-215,z:-205,r:15,kurz:'Flagge',name:'Foto mit Flagge',spruch:'„Sie weht nicht. Perfekt!“',zeichen:'kamera',farbe:'#ff6a4a',foto:[-206,2.2,-212],art:'mond',ton:[1.02,1,1.04],stempel:'ECHT!'},
  {x:215,z:205,r:15,kurz:'Ufo',name:'Foto mit Ufo',spruch:'„Das glaubt dir erst recht keiner.“',zeichen:'kamera',farbe:'#4fe08a',foto:[224,2.1,212],art:'ufo',ton:[.86,1.12,.92],stempel:'ECHT?'}];
export const TUER=['„Auf dem Mond? Ja klar. Zeig Fotos!“','„Ein Foto? Kann ja jeder.“'];
export const edge=frame(-765,650,-341,341,30);
export const VX=440,VZ=[186,-62],HV=z=>lerp(natur(VX,186)-.05,natur(VX,186)-6,clamp((186-z)/248,0,1)); // Startrampe: lange Hochbahn, fällt nach Norden
export const HAFEN=[258,396,-18,92],RAKETE=[327,36],WAND=[414,421,-112,138];
export const BRUECKEN=[-156,34,206];
export const SOLID=entpacken(daten.SOLID),RAMP=entpacken(daten.RAMP),ROUND=entpacken(daten.ROUND),PROP=entpacken(daten.PROP),CAN=entpacken(daten.CAN),PAD=entpacken(daten.PAD),DREH=entpacken(daten.DREH),BOTS=daten.BOTS;
export const AUSLAUF=[[-478,70],[-478,-44],[-440,-110],[-380,-168],[-330,-190]],ZUBRINGER=[[-640,190],[-582,176]],EINFAHRT=[[-634,186],[-596,168],[-572,150]];
export const PISTE=[[-640,190],[-624,140],[-616,70],[-602,-20],[-556,-102],[-470,-160],[-360,-196],[-215,-205]];
const bogen=(mx,mz,r,a,b,n)=>Array.from({length:n+1},(_,i)=>{const w=(a+(b-a)*i/n)*PI/180;return[mx+r*sin(w),mz+r*cos(w)]});
export const WEG=[[[-215,-205],[-196,-205],[-196,240]],[[-115,-250],[-115,250]],[[118,-250],[118,250]],[[196,-250],[196,205],[215,205]],...[-156,-60,34,124,206].flatMap(z=>[[[-196,z],[-30,z]],[[45,z],[196,z]]]),
  [[215,205],[250,150],[262,110],[262,-10],[256,-70],[258,-146],[276,-176],[330,-203],[440,-190],[548,-170]],[[215,205],[300,222],[360,228],[400,226],...bogen(400,186,40,9,81,8),[440,186]],[[440,-62],[462,-120],[500,-160],[548,-170]]];
const naehe=(L,x,z,b)=>{for(let i=0;i<L.length-1;i++){const ax=L[i][0],az=L[i][1],dx=L[i+1][0]-ax,dz=L[i+1][1]-az,t=clamp(((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz),0,1),qx=x-ax-dx*t,qz=z-az-dz*t;if(qx*qx+qz*qz<b*b)return true}return false};
export const aufBob=(x,z)=>x<-205&&z>BOB[0]&&z<BOB[1]&&Math.abs(bobD(x,z))<BB,aufWeg=(x,z)=>WEG.some(L=>naehe(L,x,z,6)),aufPiste=(x,z)=>naehe(PISTE,x,z,13),aufSpur=(x,z)=>naehe(AUSLAUF,x,z,12)||naehe(ZUBRINGER,x,z,9)||naehe(EINFAHRT,x,z,9);
export function soil(x,z){if(x<X0||ground(x,z)>kahl(x,z)+.4)return'mond';if(x>PLATTE)return Math.abs(z-HOME.z)<9?'deck':'mond';
  if(x<-205){if(aufBob(x,z))return'rille';return aufPiste(x,z)||aufSpur(x,z)?'piste':x<-228?'staub':'mond'}
  if(x>-60&&x<78&&Math.abs(x-flussX(z))<FB)return'deck';if((x-SEE[0])*(x-SEE[0])+(z-SEE[1])*(z-SEE[1])<SEE[2]*SEE[2])return'eis';
  if(x>HAFEN[0]&&x<HAFEN[1]&&z>HAFEN[2]&&z<HAFEN[3])return'deck';for(const c of CPS)if((x-c.x)*(x-c.x)+(z-c.z)*(z-c.z)<441)return'deck';
  if(x>-222&&aufWeg(x,z))return'deck';if(x>204)return'staub';return Math.abs(z)>244?'staub':'mond'}
export const PLACE={katapult:'Vom Mondkatapult',rille:'Durch die Mondrille',piste:'Rover-Piste',krater:'Durch den großen Krater',dach:'Über die Wohnmodule',kuppel:'Über die Kuppel',flagge:'An der Flagge',graben:'Lichtgraben',bruecke:'Rohrbrücke',unten:'Unter der Rohrbrücke',ufo:'Beim Ufo',rampe:'Startrampe',hafen:'Raumhafen',kisten:'Über die Frachtkisten',eis:'Eiskrater',weit:'Schwerelos'};
export function place(p){const {x,z,y}=p,h=y-ground(x,z);if(p.t<1.5||x<X0||x>PLATTE)return'';
  if(p.air)return Math.abs(x-SX)<9&&z<TISCHZ&&z>TISCHZ-16&&y>SP-11&&p.vz<-6?'katapult':p.ab>3.2?'weit':'';
  for(const q of HAUFEN)if(q.rund&&(x-q.ax)*(x-q.ax)+(z-q.az)*(z-q.az)<q.r*q.r*.2)return'kuppel';
  if(aufBob(x,z)&&h<.5&&z>-60&&z<60)return'rille';if((x+392)*(x+392)+(z-18)*(z-18)<900&&h<.5)return'krater';if(x<-222&&h<.5&&aufPiste(x,z)&&z>-150&&z<40)return'piste';
  for(const [i,k] of[[0,'flagge'],[1,'ufo']]){const c=CPS[i];if((x-c.x)*(x-c.x)+(z-c.z)*(z-c.z)<c.r*c.r)return k}
  {const d=Math.abs(x-flussX(z));if(d<28)for(const b of BRUECKEN)if(Math.abs(z-b)<6){if(h>3&&d<19)return'bruecke';if(h<1&&d<FB)return'unten'}if(d<FB&&h<.5)return'graben'}
  if(Math.abs(x-VX)<7&&z<120&&z>-60&&h>4)return'rampe';if(x>HAFEN[0]&&x<HAFEN[1]&&z>HAFEN[2]&&z<HAFEN[3])return h>2.2?'kisten':'hafen';
  if((x-SEE[0])*(x-SEE[0])+(z-SEE[1])*(z-SEE[1])<SEE[2]*SEE[2]&&h<.5)return'eis';if(y>ground(x,z)+3&&x>-190&&x<190)return'dach';return''}
export const area=(x,z)=>x<X0?'Mondlabor':x<-222?(aufPiste(x,z)?'Rover-Piste':'Kraterfeld'):x<196?(Math.abs(x-flussX(z))<28?'Lichtgraben':x<0?'Kolonie West':'Kolonie Ost'):x<PLATTE?(z>110?'Landezone':z<-80?'Eiskrater':'Raumhafen'):'Zuhause';
export const LABEL=[['Mondlabor',-672,236],['Zuhause',560,-216],['Katapult',-478,196],['Mondrille',-372,70],['Rover-Piste',-560,-60],['Kolonie',-115,10],['Lichtgraben',12,-276],['Rakete',327,96],['Startrampe',470,196],['Eiskrater',322,-134],['Großer Krater',-392,18]];
export const CARS=[];{const am=(k,pts,v,o,h,c,r)=>{const m=mover(k,loop(pts,v,o),h,c,r,pts);m.hang=true;CARS.push(m)};
  const D1=[[-199.4,-156],[-199.4,34],[-111.6,34],[-111.6,-156]],D2=[[114.6,-156],[114.6,124],[199.4,124],[199.4,-156]];for(let k=0;k<2;k++){am('rover',D1,9,k/2+.1,2.4,[-1.4,1.4],1.5);am('rover',D2,9,k/2,2.4,[-1.4,1.4],1.5)}
  am('bagger',[[-620,60],[-606,-20],[-574,-86],[-586,-92],[-617,-24],[-630,60]],6,.2,3.4,[-2,0,2],2.2);
  // Transportschlitten im Lichtgraben, fahren hin und wieder zurück
  {const hin=[],her=[];for(let z=-120;z<=150;z+=30){hin.push([flussX(z)+5.4,z]);her.unshift([flussX(z)-5.4,z])}for(let k=0;k<4;k++)am('schlepper',[...hin,...her],11,k/4,2.2,[-2,0,2],1.4)}
  for(let k=0;k<5;k++){const r=9+k*5,s=k&1?1:-1,w=.42-.04*k;CARS.push(mover('huepfer',t=>{const a=s*(t*w+k*1.3),x=SEE[0]+cos(a)*r,z=SEE[1]+sin(a)*r,vx=-sin(a)*r*w*s,vz=cos(a)*r*w*s,v=r*w;return{x,z,y:SEEY,vx,vz,dx:vx/v,dz:vz/v}},1.8,[0],.5,[[SEE[0]-r,SEE[1]-r],[SEE[0]+r,SEE[1]+r]]))}}
