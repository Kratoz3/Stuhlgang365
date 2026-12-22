// Offene Karte „Stadt“: nur der Plan, das Bild dazu macht offen/stadt-bild.js
import {PI,TAU,sin,cos,clamp,ease,rng,box,ramp,pick,MASS,mover} from '../offen-sim.js';
export const name='stadt',titel='Freie Stadt',claim='Vom Büro nach Hause. Den Weg suchst du dir selbst.',size=[690,440],los='Zur Couch, egal wie';
/* ---------- Stadtplan ---------- */
export const EDGE=[333,211],RING=[310,190,8],WATER=-.85;                    // Rand, Ringstraße (Halbachsen, halbe Breite), Wasserspiegel
export const START={x:-275,z:0,y:2.6,h:PI/2},HOME={x:243,gate:218,w:8.6};         // HOME.x = Haustür, gate = Ziellinie im Vorgarten
export const canalX=z=>-11+.0006*z*z,canalD=z=>1-ease(clamp((Math.abs(z)-148)/12,0,1));
export const HILL={x:97,z:-5,r:46,h:10.5};
export function ground(x,z){let y=0;const d=Math.abs(x-canalX(z));if(d<11)y=-1.7*ease(clamp((11-d)/5,0,1))*canalD(z);
  const a=x-HILL.x,b=z-HILL.z,q=a*a+b*b;if(q<HILL.r*HILL.r)y+=HILL.h*ease(1-Math.sqrt(q)/HILL.r);return y}
// Straßen und Flächen: [x0,x1,z0,z1,Belag]. Später genannte liegen oben. Belag bestimmt den Rollwiderstand
export const DRAG={asphalt:.0172,pflaster:.0215,erde:.0235,weg:.02,fliesen:.0185,gras:.03,dach:.0172};
export const ROAD=[[-252,-173,-12,12,'asphalt'],[-215,-189,-128,-103,'asphalt'],[-192,-174,-146,150,'asphalt'],[-190,205,-78,-58,'asphalt'],[-240,-40,84,104,'pflaster'],[-174,-31,-41,46,'pflaster'],[-133,-120,46,84,'pflaster'],[-46,-31,-58,84,'pflaster'],
 [4,46,84,104,'asphalt'],[19,46,54,126,'asphalt'],[30,173,-138,-73,'erde'],[16,181,-9,1,'weg'],[46,152,60,124,'fliesen'],[152,181,60,126,'asphalt'],[19,205,48,60,'asphalt'],[181,203,-158,158,'asphalt'],[181,219,-12,12,'asphalt'],[-298,-252,-26,26,'pflaster']];
export const onRing=(x,z)=>{const e=Math.sqrt((x/RING[0])**2+(z/RING[1])**2);if(e<.9||e>1.1)return false;const gx=x/(RING[0]*RING[0]),gz=z/(RING[1]*RING[1]),g=Math.sqrt(gx*gx+gz*gz)/e;return Math.abs(e-1)/g<RING[2]};
export function soil(x,z){if(onRing(x,z))return'asphalt';let k='gras';for(const r of ROAD)if(x>r[0]&&x<r[1]&&z>r[2]&&z<r[3])k=r[4];return k}
// Feste Kästen: [x0,x1,z0,z1,Oberkante,Art,Unterkante]. Oben kann man fahren, wenn man hinkommt
export const SOLID=[
 box(-299,-282,-19,19,46,'office'),box(-282,-264,-8,8,2.6,'deck'),
 box(-240,-194,-52,-15,14,'haus'),box(-240,-194,15,50,13,'haus'),box(-240,-194,66,82,10,'haus'),box(-236,-203,-98,-80,10,'haus'),
 box(-172,-134,-57,-41,12,'haus'),box(-119,-78,-57,-41,11,'haus'),box(-172,-134,48,82,11,'haus'),box(-119,-78,48,82,12,'haus'),
 box(-200,-160,106,124,9,'haus'),box(-148,-105,106,140,10,'haus'),box(-94,-48,106,146,11,'haus'),
 box(-74,-50,-14,14,13,'rathaus'),box(-74,-48,31,50,10,'haus'),box(-74,-48,-50,-31,10,'haus'),
 box(-130,-29,-134,-86,8,'parkhaus'),
 box(-20,2,-73,-63,1.4,'bruecke',.9),box(-17,5,89,99,1.4,'bruecke',.9),
 // Park: Hecken zum Umkurven oder Drüberspringen
 ...[[31,-40,-13],[31,-1,17],[31,29,46],[50,-27,2],[50,14,38],[144,-34,-10],[144,0,26],[161,-14,6]].map(([x,a,b])=>box(x,x+1.4,a,b,1.3,'hecke')),
 // Baustelle: Zaun, Betondecke, Balken, Container
 box(30,30.4,-138,-122,2,'zaun'),box(30,30.4,-98,-80,2,'zaun'),box(30,173,-138.4,-138,2,'zaun'),box(30,84,-80,-79.6,2,'zaun'),box(104,173,-80,-79.6,2,'zaun'),box(172.6,173,-138,-126,2,'zaun'),box(172.6,173,-98,-80,2,'zaun'),
 box(70,114,-130,-104,4.2,'decke'),box(114,150,-118.4,-115.6,4.2,'balken',3.8),box(44,56.2,-88,-85.4,2.6,'container'),box(146,158.2,-134,-131.4,2.6,'container'),box(146,158.2,-131.3,-128.7,2.6,'container'),
 // Supermarkt: Wände, Dach, Regale, Kassen
 box(46,46.6,60,84,6,'wand'),box(46,46.6,103,124,6,'wand'),box(151.4,152,60,76,6,'wand'),box(151.4,152,95,124,6,'wand'),box(46,86,60,60.6,6,'wand'),box(102,152,60,60.6,6,'wand'),box(46,152,123.4,124,6,'wand'),box(45.4,152.6,59.4,124.6,6.4,'dach',5.8),
 box(64,86,72,73.8,2.2,'regal'),box(70,94,91,92.8,2.2,'regal'),box(105,127,82,83.8,2.2,'regal'),box(103,125,97,98.8,2.2,'regal'),box(64,90,109,110.8,2.2,'regal'),box(100,126,111,112.8,2.2,'regal'),box(136,141,68,69.4,1.1,'kasse'),box(136,141,88,89.4,1.1,'kasse'),box(136,141,102,103.4,1.1,'kasse'),
 box(160,178,-52,-19,9,'haus'),box(160,178,19,46,9,'haus'),
 box(216,258,-60,-22,12,'haus'),box(216,258,22,60,12,'haus'),box(214,238,-103,-74,10,'haus'),box(214,238,74,103,10,'haus'),
 box(243,255.4,-7.9,7.9,8,'heim'),box(223,257,-10.6,-9.3,1.5,'hecke'),box(223,257,9.3,10.6,1.5,'hecke')];
export const RAMP=[ramp(-264,-252,-8,8,2.6,0,'x','deck'),ramp(-33,-22,17,27,0,2.8,'x'),ramp(-33,-22,-27,-17,0,2.8,'x'),
 ramp(-172,-130,-123,-107,0,8,'x','parkhaus'),ramp(-39,-29,-124,-104,8,10.4,'x'),
 ramp(-31,-20,-73,-63,0,1.4,'x','bruecke'),ramp(2,13,-73,-63,1.4,0,'x','bruecke'),ramp(-28,-17,89,99,0,1.4,'x','bruecke'),ramp(5,16,89,99,1.4,0,'x','bruecke'),
 ramp(48,70,-124,-110,0,4.2,'x','erde'),ramp(120,129,-104,-88,0,2.3,'x','erde'),ramp(129,139,-104,-88,2.3,0,'x','erde')];
// Runde Hindernisse: Brunnen, Bäume, Laternen, Masten
export const ROUND=[{x:-125,z:2,r:7,h:1.1,k:'brunnen'},{x:-125,z:2,r:1.2,h:4.6,k:'saeule'},{x:58,z:-94,r:1.5,h:40,k:'kran'},{x:98,z:-92,r:1.1,h:1.7,k:'mischer'},{x:HOME.gate,z:-9.4,r:.6,h:6,k:'tor'},{x:HOME.gate,z:9.4,r:.6,h:6,k:'tor'}];
const free=(x,z,m)=>!SOLID.some(b=>x>b.x0-m&&x<b.x1+m&&z>b.z0-m&&z<b.z1+m)&&!RAMP.some(b=>x>b.x0-m-6&&x<b.x1+m+14&&z>b.z0-m&&z<b.z1+m)&&Math.abs(x-canalX(z))>12+m;
{ const R=rng(365),tree=(x,z,m=2.4)=>{if(free(x,z,m)&&!ROUND.some(q=>(q.x-x)**2+(q.z-z)**2<18))ROUND.push({x,z,r:.42,h:6,k:'baum',s:.85+R()*.4})};
  for(let i=0;i<110;i++){const x=22+R()*134,z=-54+R()*98;if(z>-11&&z<3)continue;tree(x,z)}                       // Park
  for(let z=-140;z<=140;z+=13)if(Math.abs(z)>17&&!(z>-82&&z<-54)&&!(z>44&&z<64))if(!onRing(201.4,z)&&!onRing(183,z))for(const x of[183,201.4])tree(x,z,.6);    // Allee
  for(let z=-140;z<=140;z+=15)for(const d of[-15,15]){const x=canalX(z)+d,w=soil(x,z);if(w==='gras'&&!(d>0&&z<-100))tree(x,z,1.2)}      // Ufer
  for(let i=0;i<40;i++){const x=-250+R()*200,z=-150+R()*60;if(soil(x,z)==='gras'&&!onRing(x,z)&&(x/290)**2+(z/170)**2<1)tree(x,z,3)}
  for(let i=0;i<70;i++){const a=i/70*TAU;ROUND.push({x:(RING[0]+13)*cos(a),z:(RING[1]+13)*sin(a),r:.42,h:6,k:'baum',s:.9+R()*.3})}                // Außenrand
  for(let i=0;i<36;i++){const a=(i+.5)/36*TAU,x=(RING[0]-10)*cos(a),z=(RING[1]-10)*sin(a);if(free(x,z,1.5)&&soil(x,z)==='gras')ROUND.push({x,z,r:.2,h:5.4,k:'laterne',a})}}
// Parkende Autos
for(const [x,z,q] of[[-160,-60.5,1],[-150,-75.4,1],[-100,-75.4,1],[-88,-75.4,1],[24,66,0],[24,72,0],[24,112,0],[30,112,0],[36,112,0],[160,68,0],[166,68,0],[160,108,0],[172,108,0],[178,108,0],[-60,60,0],[-60,72,0],[184,-90,0],[184,92,0],[-246,38,0],[-246,-40,0],[120,-60.5,1],[60,-75,1]]){const a=q?2.1:1,b=q?1:2.1;SOLID.push({...box(x-a,x+a,z-b,z+b,1.45,'auto'),q})}
// Kleinkram, der einfach wegfliegt. Masse bremst
export const PROP=[];{ const R=rng(77),put=(k,x,z)=>PROP.push({k,x,z,r:k==='stand'||k==='pallet'||k==='table'?.85:.55,m:MASS[k],a:R()*TAU});
  for(let x=-164;x<-80;x+=11)for(const z of[-31,-22,-13,17,26,36]){if((x+125)**2+(z-2)**2<150||R()<.2)continue;const a=x+R()*4,b=z+R()*3;put(R()<.6?'stand':'pallet',a,b);if(R()<.6)put('basket',a+2,b+R()*2-1)}
  for(let i=0;i<10;i++)put('table',-84+R()*5,-26+i*5.6);
  for(let x=-190;x<-50;x+=8)put(pick(R,['bin','plant','box','scooter','basket']),x+R()*3,R()<.5?86:101+R()*2);
  for(let i=0;i<9;i++)put('cone',44+i*4.4,-100+(i%2)*3);
  for(const [k,x,z] of[['cement',66,-96],['cement',78,-92],['barrow',112,-96],['dixi',156,-90],['dixi',158.6,-90],['dixi',161.2,-90],['pallet',122,-132],['pallet',130,-130],['cone',175,-120],['cone',175,-104],['pallet',152,-112],
    ['cart2',38,88],['cart2',38,90],['cart2',38,100],['pyramid',58,97],['pyramid',96,78],['pyramid',131,90],['basket',55,86],['basket',133,74],['basket',133,97],['customer',78,84],['customer',116,91],['customer',92,101],['cart2',98,87],['pallet',60,117],['pallet',140,117],['cart2',158,82],['cart2',159,90],['trolley',76,101],['stand',94,66],['cart2',113,75]])put(k,x,z);
  for(const [x,z] of[[24,-18],[40,14],[70,32],[130,28],[140,-26],[152,12],[66,-44]])put('table',x,z);
  for(let i=0;i<12;i++)put(i%2?'bin':'scooter',-190+R()*2+(i%3?0:14),-70+i*15);for(const [x,z] of[[230,5.8],[231.6,-6],[234,6.8]])put('zwerg',x,z);
  for(const [x,z] of[[-80,-116],[-68,-100],[-104,-92],[-112,-126]])put('cone',x,z);for(const q of PROP)if(q.x>-130&&q.x<-29&&q.z>-134&&q.z<-86)q.y=8}
// Löscher zum Nachladen: [x, z, Höhe über Null]
export const CAN=[[-215,0],[-183,-68],[-125,-20],[-90,-112,8],[-62,-22],[-62,22],[-140,94],[-60,95],[-9,-68,1.4],[-6,94,1.4],[-266,-97.5],[-155,-164.5],[-54,-187],[80,-183.5],[-266,97.5],[-155,164.5],[-54,187],[80,183.5],[192,-150],[192,150],[97,-5],[52,-103],[92,-117,4.2],[146,-117,4.2],[84,84],[130,92],[170,-4],[192,-66],[192,54]].map(([x,z,y])=>({x,z,y:y??ground(x,z)}));
// Schubpfeile: Feld (nach Osten) oder Kreis mit Richtung
export const PAD=[[-164,-154,-119,-111],[-72,-62,-120,-108],[-41,-35,18,26],[-41,-35,-26,-18],[38,46,-121,-113],[-160,-150,-72,-64]].map(([x0,x1,z0,z1])=>({x0,x1,z0,z1,dx:1,dz:0}));
for(const a of[2.75,2.45,2.12,1.8,1.45,1.12,.86])for(const d of[-1,1]){const x=RING[0]*cos(a),z=d*RING[1]*sin(a),tx=RING[0]*sin(a),tz=-d*RING[1]*cos(a),l=Math.sqrt(tx*tx+tz*tz);PAD.push({x,z,r:4.6,dx:tx/l,dz:tz/l})}
for(const d of[-1,1])for(const z of[118,66])PAD.push({x:192,z:d*z,r:4,dx:0,dz:-d});
// Orte, die man entdecken kann
export const PLACE={markt:'Marktplatz',dach:'Parkhausdach',gasse:'Altstadtgasse',sprung:'Kanalsprung',nord:'Nordbrücke',sued:'Südbrücke',bad:'Kanal',huegel:'Parkhügel',bau:'Baustelle',balken:'Stahlbalken',laden:'Supermarkt',ring:'Ringstraße'};
export const IDS=Object.keys(PLACE);
// Verkehr auf der Ringstraße: nur von der Zeit abhängig
export const CARS=[[0,1,'car'],[1.15,1,'car'],[2.5,1,'bus'],[3.9,1,'car'],[5.2,1,'car'],[.6,-1,'car'],[1.9,-1,'car'],[3.1,-1,'car'],[4.5,-1,'bus'],[5.7,-1,'car']].map(([a0,d,k])=>{const u=k==='bus'?.038:.05,o=d*3.4,A=RING[0]+o,B=RING[1]+o,w=d*u;
  return mover(k,t=>{const a=a0+d*t*u,s=sin(a),c=cos(a),vx=-A*s*w,vz=B*c*w,l=Math.sqrt(vx*vx+vz*vz);return{x:A*c,z:B*s,vx,vz,dx:vx/l,dz:vz/l}},k==='bus'?2.9:1.45,k==='bus'?[-3,-1,1,3]:[-1,1],k==='bus'?1.3:1.15)});
export const edge=(x,z)=>{const ex=x/(EDGE[0]*EDGE[0]),ez=z/(EDGE[1]*EDGE[1]),E=x*ex+z*ez;if(E<=1)return null;const l=Math.sqrt(ex*ex+ez*ez);return[-ex/l,-ez/l,(E-1)/(2*l)]};
export function place(p){const {x,z,y}=p,c=x-canalX(z);if(p.wet)return'bad';if(y>7.6&&x>-130&&x<-29&&z<-86&&z>-134)return'dach';if(p.air&&Math.abs(z)<56&&Math.abs(c)<6&&y>-.4)return'sprung';
  if(!p.air&&Math.abs(c)<10){if(Math.abs(z+68)<5)return'nord';if(Math.abs(z-94)<5)return'sued';if(Math.abs(z)>178)return'ring'}
  if(x>-146&&x<-104&&Math.abs(z)<38)return'markt';if(x>-140&&x<-70&&z>84&&z<104)return'gasse';if((x-HILL.x)**2+(z-HILL.z)**2<100)return'huegel';if(y>3.7&&z<-104&&x>74&&x<112&&z>-130)return'bau';if(y>3.7&&z<-115&&z>-119&&x>132&&x<151)return'balken';if(x>78&&x<130&&z>62&&z<122&&y<3)return'laden';return''}
// Name der Gegend für die Anzeige
export const area=(x,z)=>{if(onRing(x,z))return'Ringstraße';if(x<-250)return'Bürovorplatz';if(x>-174&&x<-76&&z>-41&&z<46)return'Marktplatz';if(x>-76&&x<-31&&Math.abs(z)<50)return'Rathaus';if(x>-200&&x<-31&&z<-84)return'Parkhaus';if(x>-240&&x<-31&&z>60)return'Altstadt';if(Math.abs(x-canalX(z))<17)return'Kanal';if(x>30&&x<173&&z<-80&&z>-138)return'Baustelle';if(x>46&&x<152&&z>60&&z<124)return'Supermarkt';if(x>16&&x<160&&z>-56&&z<46)return'Stadtpark';if(x>179&&x<206)return'Feierabendallee';return''};
export const LABEL=[['Büro',-284,-32],['Zuhause',236,-26],['Markt',-125,-28],['Parkhaus',-82,-106],['Altstadt',-130,97],['Kanal',-9,30],['Park',98,-22],['Baustelle',112,-90],['Supermarkt',99,96],['Ringstraße',0,-187],['Allee',192,-100]];
