// Offene Karte „Flughafen“: nur der Plan, das Bild dazu macht offen/flughafen-bild.js
import {PI,TAU,clamp,ease,rng,box,ramp,pick,prop,frame,loop,mover} from '../offen-sim.js';
export const name='flughafen',titel='Flughafen',claim='Boarding verpasst, Feierabend nicht. Vollgas über die Startbahn.',size=[1320,720],los='Letzter Aufruf: Couch';
export const PHYS={thrust:25,jet:15,push:14,cruise:14,vmax:64,pad:60,kick:46,turn:[1.2,2.5,12],hard:17.5,down:1.7,use:17,regen:30,bend:24,climb:.3};
export const START={x:-590,z:0,y:3.2,h:PI/2},HOME={x:585,gate:560,w:8.6};
export const edge=frame(-640,640,-335,335,90);
export const HILLS=[[150,190,62,10],[330,196,56,9],[-60,205,46,6]];
export function ground(x,z){let y=0;for(const [a,b,r,h] of HILLS){const d=(x-a)*(x-a)+(z-b)*(z-b);if(d<r*r)y+=h*ease(1-Math.sqrt(d)/r)}return y}
export const DRAG={bahn:.0070,asphalt:.0084,beton:.0092,fliesen:.0098,band:.0086,gras:.0165,dach:.0084};
export const ROAD=[[-430,336,-150,0,'beton'],[-600,600,-172,-150,'asphalt'],[-600,600,-255,-205,'bahn'],[-562,-530,-206,-171,'asphalt'],[-44,-12,-206,-171,'asphalt'],[498,530,-206,-171,'asphalt'],
 [-530,-504,-172,262,'asphalt'],[498,526,-172,262,'asphalt'],[-600,-430,-14,56,'asphalt'],[-504,-331,72,112,'asphalt'],[-430,330,0,70,'fliesen'],[-331,262,72,92,'band'],[262,345,56,112,'asphalt'],[-600,600,110,136,'asphalt'],[336,500,-140,72,'beton'],
 [-430,-150,148,240,'asphalt'],[-530,526,246,270,'asphalt'],[526,562,-12,12,'asphalt']];
export function soil(x,z){let k='gras';for(const r of ROAD)if(x>r[0]&&x<r[1]&&z>r[2]&&z<r[3])k=r[4];return k}
// Flugzeuge am Gate, Nase zum Terminal. Man passt unter Rumpf und Flügeln durch
export const PLANES=[-330,-190,-50,90].map(x=>({x,z:-74}));
export const JUMBO={x0:172,x1:240,z:-112,y:9};
const plane=({x,z})=>[box(x-2.3,x+2.3,z-25,z+23,8.2,'rumpf',3.5),box(x-21,x+21,z-5,z+3,4.4,'fluegel',3.8),box(x-10.6,x-7.6,z-8,z,3.1,'triebwerk',.9),box(x+7.6,x+10.6,z-8,z,3.1,'triebwerk',.9)];
const wall=(x,z0,z1,h=9)=>box(x-.4,x+.4,z0,z1,h,'halle'),row=(z,x0,x1,h=9)=>box(x0,x1,z-.4,z+.4,h,'halle');
export const SOLID=[box(-604,-572,-9,9,3.2,'deck'),...PLANES.flatMap(plane),
 // Jumbo längs, mit Treppe hinauf
 box(172,240,-115,-109,9,'jumbo',4),box(196,212,-146,-78,5.2,'jfluegel',4.4),box(198,204,-131.5,-128.5,3.6,'triebwerk',1),box(198,204,-95.5,-92.5,3.6,'triebwerk',1),
 // Terminal: Außenwände mit Toren
 wall(-430,0,14),wall(-430,52,70),wall(330,0,20),wall(330,50,70),
 ...[[-430,-342],[-318,-202],[-178,-62],[-38,78],[102,218],[242,330]].map(([a,b])=>row(0,a,b)),row(70,-430,-412),row(70,-388,280),row(70,306,330),box(-431,331,-1,71,9.8,'dach',9),
 // Sicherheitskontrolle, Glaswand, Einbauten
 box(-303,-300,.5,16,2.8,'schleuse'),box(-303,-300,27,44,2.8,'schleuse'),box(-303,-300,55,69.5,2.8,'schleuse'),box(140,141,.5,20,4,'glas'),box(140,141,41,49,4,'glas'),box(140,141,64,69.5,4,'glas'),
 ...[[-410,20],[-410,46],[-368,33],[-345,12],[-345,56]].map(([x,z])=>box(x-7,x+7,z-1.6,z+1.6,1.2,'schalter')),
 ...[[-258,12,24],[-232,30,42],[-206,8,20],[-206,48,60],[-176,26,40]].map(([x,a,b])=>box(x-1,x+1,a,b,2.2,'regal')),
 ...[[-130,20],[-130,50],[-104,34],[-20,18],[-20,52],[8,34],[186,16],[186,54],[214,34]].map(([x,z])=>box(x-9,x+9,z-1,z+1,.95,'sitze')),
 box(40,56,28,40,3,'kiosk'),box(262,274,42,54,3,'kiosk'),
 // Gepäckhalle: Wände, Dach, Maschinen
 box(-331,262,92,92.8,5.4,'halle'),box(-331,262.5,71,93,5.9,'dach',5.2),...[[-210,72,79],[-120,85,92],[-24,72,80],[70,84,92],[160,72,79]].map(([x,a,b])=>box(x-5,x+5,a,b,3,'maschine')),
 // Fracht: Hangar und Container
 box(376,466,-130,-129,12,'hangar'),box(376,466,-71,-70,12,'hangar'),box(375,467,-131,-69,12.8,'dach',12),box(408,436,-88,-80,3,'maschine'),box(440,456,-126,-122,1.2,'schalter'),
 ...[[352,-40],[352,-20],[384,-46],[384,-14],[416,-34],[448,-50],[448,-12],[474,-30]].map(([x,z],i)=>box(x,x+12.2,z,z+2.6,i%3?2.6:5.2,'container')),box(372,448,18,32,5.2,'stapel'),
 // Landseite: Parkhaus-Rampe, Hotel, Tankstelle
 box(-20,40,146,172,16,'hotel'),box(420,470,150,190,14,'hotel'),box(230,262,144,156,4.6,'tanke',4),
 box(585,597.4,-7.9,7.9,8,'heim'),box(565,599,-10.6,-9.3,1.5,'hecke'),box(565,599,9.3,10.6,1.5,'hecke')];
// Langzeitparkplatz: Reihen aus Autos, dazwischen Rampen zum Drüberspringen
for(let r=0;r<4;r++)for(let i=0;i<22;i++){const x=-412+i*12,z=160+r*22;if(i%5===3||(r===1&&i>8&&i<13))continue;SOLID.push({...box(x-1,x+1,z-2.1,z+2.1,1.45,'auto'),q:0})}
for(const [x,z] of[[-450,66],[300,64],[310,100],[-360,104],[540,40],[540,-40]])SOLID.push({...box(x-1,x+1,z-2.1,z+2.1,1.45,'auto'),q:0});
export const RAMP=[ramp(-572,-556,-9,9,3.2,0,'x','deck'),ramp(122,172,-117,-107,0,9,'x','treppe'),ramp(236,262,74,90,0,3,'x'),ramp(345,372,18,32,0,5.2,'x'),ramp(-440,-424,186,202,0,2.6,'x'),ramp(-300,-286,186,202,0,2.6,'x'),ramp(300,322,-240,-220,0,3.4,'x')];
export const ROUND=[...PLANES.flatMap(({x,z})=>[{x,z:z+17,r:.5,h:3.6,k:'rad'},{x:x-3.6,z:z-3,r:.7,h:3.8,k:'rad'},{x:x+3.6,z:z-3,r:.7,h:3.8,k:'rad'}]),{x:226,z:-112,r:.7,h:4,k:'rad'},{x:190,z:-117,r:.9,h:4.2,k:'rad'},{x:190,z:-107,r:.9,h:4.2,k:'rad'},
 {x:480,z:-150+34,r:4.5,h:44,k:'tower'},{x:560,z:-9.4,r:.6,h:6,k:'tor'},{x:560,z:9.4,r:.6,h:6,k:'tor'},...[-400,-270,-140,-10,120,250].flatMap(x=>[{x,z:20,r:.7,h:9,k:'pfeiler'},{x,z:50,r:.7,h:9,k:'pfeiler'}])];
{ const R=rng(77),ok=(x,z,m)=>soil(x,z)==='gras'&&soil(x+m,z)==='gras'&&soil(x-m,z)==='gras'&&soil(x,z+m)==='gras'&&soil(x,z-m)==='gras'&&!SOLID.some(b=>x>b.x0-m&&x<b.x1+m&&z>b.z0-m&&z<b.z1+m)&&!HILLS.some(([a,b,r])=>(x-a)**2+(z-b)**2<(r*.75)**2)&&!edge(x,z);
  for(let i=0;i<230;i++){const x=-620+R()*1240,z=84+R()*240;if(ok(x,z,4)&&!ROUND.some(q=>(q.x-x)**2+(q.z-z)**2<60))ROUND.push({x,z,r:.42,h:6,k:'baum',s:.85+R()*.5})}
  for(let x=-580;x<=580;x+=40)for(const z of[107,139])if(ok(x,z,1)&&Math.abs(x+518)>22&&Math.abs(x-512)>22)ROUND.push({x,z,r:.2,h:5.4,k:'laterne'}) }
export const PROP=[];{ const R=rng(9),put=(k,x,z,y)=>PROP.push(prop(k,x,z,R()*TAU,y));
  for(let i=0;i<64;i++)put('koffer',-320+R()*560,74+R()*16);for(let i=0;i<26;i++)put(pick(R,['koffer','koffer','customer','basket']),-420+R()*110,4+R()*60);
  for(let i=0;i<46;i++)put(pick(R,['koffer','customer','plant','stand','trolley']),-290+R()*600,5+R()*60);for(const x of[-372,-364,-356])for(const z of[20,24,46,50])put('schild',x,z);
  for(const p of PLANES)for(const [a,b] of[[-13,14],[13,14],[-22,-8],[22,-8],[-3,26],[3,26],[0,-30]])put('cone',p.x+a,p.z+b);
  for(let i=0;i<30;i++)put(pick(R,['pallet','box','cone','koffer']),345+R()*140,-60+R()*70);for(let i=0;i<8;i++)put('box',380+i*8,25,5.2);
  for(let i=0;i<14;i++)put('cone',-20+i*7,-206.5+(i%2)*2);for(const [x,z] of[[572,5.8],[573.6,-6],[576,6.8]])put('zwerg',x,z);
  for(let i=0;i<24;i++)put(pick(R,['bin','cart2','scooter']),-420+i*24,142+R()*3) }
export const CAN=[[-460,0],[-540,-180],[-440,-230],[-200,-230],[60,-230],[260,-230,0],[440,-230],[512,-100],[-430,-160],[-120,-160],[200,-160],[-330,-74],[-50,-74],[60,-112],[206,-112,9],[-385,33],[-240,55],[-70,34],[100,34],[300,34],[-280,82],[-70,82],[120,80],[300,96],[410,25,5.2],[420,-98],[-517,90],[-300,123],[0,123],[300,123],[512,110],[-290,194],[150,190],[330,196],[-200,258],[200,258],[540,0]].map(([x,z,y])=>({x,z,y:y??ground(x,z)}));
export const PAD=[...[-450,-340,-230,-120,-10,100,330,440].flatMap(x=>[[x,x+16,-248,-238],[x,x+16,-222,-212]]),...[-280,-200,-120,-40,40,150,230].flatMap(x=>[[x,x+34,7,13],[x,x+34,57,63]]),...[-325,-180,0,190].map(x=>[x,x+26,79,85]),[96,112,-117,-107],[14,30,-117,-107],[-20,-4,-166,-156],[-300,-284,-166,-156],[260,276,-166,-156],[-300,-284,118,128],[120,136,118,128],[400,416,118,128],[-460,-444,186,202],[330,344,20,30],[-150,-134,253,263],[60,76,253,263],[300,316,253,263],[356,372,-104,-94]].map(([x0,x1,z0,z1])=>({x0,x1,z0,z1,dx:1,dz:0}));
for(const [z,d] of[[-130,1],[-70,1],[90,-1],[160,-1],[220,-1]])PAD.push({x:512,z,r:5,dx:0,dz:d});for(const [z,d] of[[-60,-1],[-120,-1],[80,1],[170,1]])PAD.push({x:-517,z,r:5,dx:0,dz:d});
export const PLACE={bahn:'Startbahn',unter:'Unterm Flügel',jumbo:'Jumbo-Rücken',kontrolle:'Sicherheitskontrolle',duty:'Duty-free',wart:'Abflughalle',band:'Gepäckband',hangar:'Hangar',container:'Containerdach',park:'Langzeitparkplatz',wall:'Lärmschutzwall',sued:'Südumfahrung'};
// Verkehr: startende Maschinen, Schlepper auf dem Vorfeld, Autos auf dem Zubringer
const jet=(off,dz=0)=>t=>{let u=(t+off)%22;const x=u<13.4?-690+3.9*u*u:10+0*u+ (u-13.4)*104.5,v=u<13.4?7.8*u:104.5,y=u>10.6?(u-10.6)*(u-10.6)*1.5:0;return{x,z:-242+dz,y,vx:v,vz:0,dx:1,dz:0}};
export const CARS=[mover('jet',jet(17.2),3.4,[-18,-12,-6,0,6,12,18],2.3),mover('leer',jet(17.2,-9),3.3,[-6,-4,-2],1.3),mover('leer',jet(17.2,9),3.3,[-6,-4,-2],1.3)];
{ for(const o of[.05,.3,.55,.8]){const f=loop([[-410,-22],[300,-22],[300,-134],[-410,-134]],11,o);CARS.push(mover('schlepper',f,1.7,[-5.4,-2.7,0],1.1))}
  for(let i=0;i<9;i++){const f=loop([[-590,130],[590,130],[590,117],[-590,117]],21,i/9+.03);CARS.push(i%4===2?mover('bus',f,2.9,[-3,-1,1,3],1.3):mover('car',f,1.45,[-1,1],1.15))} }
export function place(p){const {x,z,y}=p;if(z<-205&&z>-255&&x>-200&&x<200)return'bahn';if(y>8.4&&z<-108&&z>-116&&x>172&&x<242)return'jumbo';if(y<3&&PLANES.some(a=>Math.abs(x-a.x)<16&&Math.abs(z-a.z)<5))return'unter';if(z>0&&z<70&&y<5){if(x>-306&&x<-296)return'kontrolle';if(x>-260&&x<-170)return'duty';if(x>-90&&x<60)return'wart'}
  if(z>72&&z<92&&x>-150&&x<100)return'band';if(x>390&&x<450&&z>-129&&z<-71)return'hangar';if(y>5&&x>376&&x<448&&z>18&&z<32)return'container';if(x>-380&&x<-180&&z>150&&z<238)return'park';if(HILLS.some(([a,b])=>(x-a)**2+(z-b)**2<140))return'wall';if(z>246&&z<270&&x>-60&&x<60)return'sued';return''}
export const area=(x,z)=>{if(z<-200)return'Startbahn';if(z<-150)return'Rollbahn';if(x>-430&&x<330&&z<0)return'Vorfeld';if(x>-430&&x<330&&z<70)return'Terminal';if(x>-331&&x<262&&z<93&&z>71)return'Gepäckband';if(x>336&&x<498&&z<72)return'Frachtbereich';if(z>108&&z<138)return'Zubringer';if(x>-430&&x<-150&&z>146&&z<240)return'Langzeitparkplatz';if(x>526&&Math.abs(z)<30)return'Zuhause';return''};
// Beschriftung für die Übersichtskarte
export const LABEL=[['Start',-566,-34],['Zuhause',568,-34],['Startbahn',-60,-230],['Vorfeld',-120,-118],['Terminal',-120,34],['Gepäckband',60,96],['Parkplatz',-290,200],['Hangar',420,-108]];
