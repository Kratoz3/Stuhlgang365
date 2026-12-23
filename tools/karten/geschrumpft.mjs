// Bauplan der Karte „Geschrumpft“: stellt Bücher, Lineale, Klötze, Katze, Bahnen und Kleinkram auf. Läuft nur beim Entwickeln (npm run karte geschrumpft),
// das Ergebnis landet in public/karten/geschrumpft-daten.js. Gelände und feste Maße stehen in public/karten/geschrumpft.js.
import {PI,TAU,clamp,lerp,rng,box,ramp,pick,MASS} from '../../public/sim.js';
import {TOP,X0,bahn,ground,soil,TASTEN,LAPTOP,TASSE,REGAL,LUECKE,RZ,HR,HS,HM,MZ,MLUECKE,KATZE,START,PLATTE,OVAL} from '../../public/karten/geschrumpft.js';
export const SOLID=[],RAMP=[],ROUND=[],PROP=[],CAN=[],PAD=[];
const R=rng(365),R2=rng(28),g=ground,SPERR=[],sperr=(a,b,c,d,m=1)=>SPERR.push([a-m,b+m,c-m,d+m]),zu=(x,z,m=1.2)=>SPERR.some(q=>x>q[0]-m&&x<q[1]+m&&z>q[2]-m&&z<q[3]+m);
const put=(k,x,z,y,a=R2()*TAU,r)=>PROP.push({k,x,z,r:r||.6,m:MASS[k],a,...(y===undefined?{}:{y})});
const low=(a,b,c,d)=>Math.min(g(a,c),g(b,c),g(a,d),g(b,d));
// Kette aus Platten, die der Höhe H(x) folgt
const kette=(x0,x1,n,z0,z1,H,k,o={})=>{for(let i=0;i<n;i++){const a=lerp(x0,x1,i/n),b=lerp(x0,x1,(i+1)/n);RAMP.push({...ramp(a,b,z0,z1,H(a),H(b),'x',k),y0:o.dick?Math.min(H(a),H(b))-o.dick:low(a,b,z0,z1)-3,c:i,...o})}};
/* ---------- Start: Wörterbuch auf dem Aktenschrank ---------- */
SOLID.push({...box(-722,-702,-9,9,START.y,'woerterbuch',TOP-3)});RAMP.push({...ramp(-702,-660,-8,8,START.y,TOP,'x','lesezeichen'),y0:TOP-3});
SOLID.push({...box(-750,-690,-128,-86,TOP+16,'karton',TOP-3),c:0},{...box(-746,-700,92,142,TOP+12,'karton',TOP-3),c:1},{...box(-748,-712,-300,-250,TOP+20,'karton',TOP-3),c:2},{...box(-742,-694,210,262,TOP+15,'karton',TOP-3),c:3});
ROUND.push({x:-738,z:-52,r:6.5,h:13,k:'becher'},{x:-684,z:58,r:5,h:9,k:'kaktus'},{x:-690,z:176,r:7,h:15,k:'kaktus'});
/* ---------- Papierhang: Schubladen, Ordner, Papierflieger ---------- */
for(let i=0;i<5;i++){const a=X0+i*33,b=a+33,y=TOP-5-i*7.6;SOLID.push({...box(a,b,-140,-76,y,'schub',low(a,b,-140,-76)-4),c:i})}sperr(-640,-474,-140,-76);
kette(X0,-480,10,84,132,x=>lerp(TOP,TOP-13,(x+640)/160),'ordner',{dick:7});SOLID.push({...box(-526,-486,90,126,TOP-20.4,'stapel',low(-526,-486,90,126)-3),c:2},{...box(-592,-556,92,124,TOP-14,'stapel',low(-592,-556,92,124)-3),c:0});sperr(-640,-478,84,132);PAD.push({x0:-512,x1:-498,z0:104,z1:112,dx:1,dz:0,y:TOP-10.9});CAN.push({x:-560,z:108,y:TOP-6.5});
for(const [x,z] of[[-606,16],[-606,-18],[-548,2],[-520,34],[-516,-36],[-560,166],[-520,200]]){RAMP.push({...ramp(x,x+15,z-4,z+4,g(x,z)-.05,g(x+15,z)+3.4,'x','flieger'),y0:g(x+15,z)-2});sperr(x-10,x+16,z-4,z+4)}
/* ---------- Regal, Schal ---------- */
{ const [a,b,z0,z1]=REGAL,[l0,l1]=LUECKE;kette(a,l0,9,z0,z1,HR,'brett',{dick:2});kette(l1,b,7,z0,z1,HR,'brett',{dick:2});RAMP.push({...ramp(l0-14,l0,RZ-3,RZ+3,HR(l0-14)-.05,HR(l0)+2.2,'x','keil'),y0:HR(l0)-1,dick:.9});PAD.push({x0:l0-34,x1:l0-20,z0:RZ-3,z1:RZ+3,dx:1,dz:0,y:HR(l0-27)});
  for(const x of[-590,-520,-450,-370,-300,-244])for(const z of[z0+1.4,z1-1.4])ROUND.push({x,z,r:.9,h:HR(x)-2-g(x,z),k:'stange'});
  // Bücher auf dem Brett, abwechselnd links und rechts
  for(let i=0;i<9;i++){const x=-612+i*42;if(x>l0-44&&x<l1+14)continue;const s=i&1,z=s?z0+1:z1-11;SOLID.push({...box(x,x+15,z,z+10,HR(x+7)+9+i%3*2,'buchreihe',HR(x+15)-1),c:i})}
  kette(b,-96,10,-189,-172,HS,'schal',{dick:1});sperr(-640,-96,-192,-160);for(const x of[-560,-480,-340])CAN.push({x,z:RZ,y:HR(x)});PAD.push({x0:-268,x1:-254,z0:RZ-3,z1:RZ+3,dx:1,dz:0,y:HR(-261)}) }
/* ---------- Zeichentisch: Tastatur, Laptop, Lineal-Brücke, Bücher ---------- */
{ const [a,b,z0,z1]=TASTEN,H=x=>bahn(x)+3.2;RAMP.push({...ramp(a-18,a,z0,z1,g(a-18,58)-.05,H(a),'x','ballen'),y0:g(a,58)-3});kette(a,b,9,z0,z1,H,'tasten');sperr(a-22,b,z0,z1);PAD.push({x:-338,z:58,r:2.6,dx:1,dz:0,hoch:19,y:H(-338)},{x0:-292,x1:-278,z0:60,z1:68,dx:1,dz:0,y:H(-285)},{x0:-404,x1:-390,z0:42,z1:50,dx:1,dz:0,y:H(-397)});CAN.push({x:-366,z:50,y:H(-366)}) }
{ const [a,m,b,w]=LAPTOP,y=g(m,0)+2;RAMP.push({...ramp(a-14,a,-w,w,g(a-14,0)-.05,g(a,0)+2,'x','ballen'),y0:g(a,0)-3},{...ramp(a,m,-w,w,g(a,0)+2,y,'x','laptop'),y0:g(m,0)-3},{...ramp(m,b,-w,w,y,y+14,'x','deckel'),y0:y-2,dick:1.8});sperr(a-30,b+4,-w,w);PAD.push({x0:a+6,x1:a+20,z0:-4,z1:4,dx:1,dz:0,y:g(a+13,0)+2},{x0:a+6,x1:a+20,z0:-24,z1:-16,dx:1,dz:0,y:g(a+13,0)+2},{x0:a+6,x1:a+20,z0:16,z1:24,dx:1,dz:0,y:g(a+13,0)+2});CAN.push({x:m-12,z:0,y:g(m-12,0)+2}) }
ROUND.push({x:TASSE[0],z:TASSE[1],r:TASSE[2],h:TASSE[3],k:'tasse'});sperr(-312,-288,-58,-34);
{ // Bücherstapel mit Linealen dazwischen. Der Tisch fällt darunter weg, die Brücke bleibt fast eben
  const T=[g(-418,-114)+15,g(-418,-114)+8,g(-418,-114)-1.5],B=[[-426,-382],[-316,-274],[-214,-190]];B.forEach(([a,b],i)=>{SOLID.push({...box(a,b,-136,-92,T[i],'stapel',low(a,b,-136,-92)-3),c:i});sperr(a,b,-136,-92)});
  const L=(a,b,y0,y1,c)=>RAMP.push({...ramp(a,b,-119,-109,y0,y1,'x','lineal'),y0:Math.min(y0,y1)-.8,dick:.9,c});L(-486,-426,g(-486,-114)-.05,T[0],0);L(-382,-316,T[0],T[1],1);L(-274,-214,T[1],T[2],2);sperr(-496,-190,-119,-109);
  PAD.push({x0:-410,x1:-396,z0:-117,z1:-111,dx:1,dz:0,y:T[0]},{x0:-208,x1:-196,z0:-117,z1:-111,dx:1,dz:0,y:T[2]});CAN.push({x:-294,z:-114,y:T[1]},{x:-506,z:-114,y:g(-506,-114)}) }
for(let i=0;i<8;i++){const x=-436+i*35;RAMP.push({...ramp(x,x+24,180,226,g(x,203)-.05,g(x+24,203)+5.6,'x','kippbuch'),y0:g(x+24,203)-2,c:i})}sperr(-446,-160,180,226);CAN.push({x:-300,z:203,y:g(-300,203)+3});
// Stifte: vorn die Spitze als Auffahrt, danach kann man auf ihnen entlangrollen
for(const [x,z,c] of[[-452,-8,0],[-372,8,1],[-330,-14,2],[-262,6,3],[-452,150,1],[-360,142,0],[-250,136,2],[-420,-64,3],[-240,-76,0],[-200,82,1],[-172,124,2]]){RAMP.push({...ramp(x,x+7,z-.9,z+.9,g(x,z)-.05,g(x+7,z)+1.5,'x','spitze'),y0:g(x+7,z)-1,c},{...ramp(x+7,x+38,z-.9,z+.9,g(x+7,z)+1.5,g(x+38,z)+1.5,'x','stift'),y0:g(x+38,z)-1,c});sperr(x,x+38,z-.9,z+.9)}
// Radiergummis: kleine Schanzen
for(const [x,z] of[[-404,-32],[-316,-6],[-404,118],[-300,120],[-240,150],[-168,64],[-400,-168],[-300,-170],[-178,-70]]){if(zu(x+8,z,3))continue;RAMP.push({...ramp(x,x+14,z-4.4,z+4.4,g(x,z)-.05,g(x+14,z)+3.6,'x','radierer'),y0:g(x+14,z)-2});sperr(x-8,x+15,z-4.4,z+4.4)}
ROUND.push({x:-366,z:-46,r:8,h:4.6,k:'donut'},{x:-212,z:-60,r:6,h:12,k:'kleber'},{x:-440,z:-226,r:7,h:15,k:'becher'},{x:-232,z:118,r:1.3,h:28,k:'lampe'},{x:-340,z:270,r:10,h:22,k:'topf'},{x:-250,z:296,r:9,h:18,k:'topf'},{x:-440,z:280,r:8,h:16,k:'kaktus'},{x:-180,z:264,r:8,h:14,k:'kaktus'},{x:-380,z:-286,r:12,h:26,k:'globus'},{x:-210,z:-284,r:9,h:18,k:'topf'},{x:-300,z:-300,r:7,h:15,k:'becher'});for(const o of ROUND)sperr(o.x-o.r,o.x+o.r,o.z-o.r,o.z+o.r);
for(const [x,z,w,d,h] of[[-456,-300,44,34,9],[-160,-300,30,40,12],[-476+30,240,26,30,7]])SOLID.push({...box(x,x+w,z-d/2,z+d/2,g(x,z)+h,'stapel',low(x,x+w,z-d/2,z+d/2)-3),c:(x&3)}),sperr(x,x+w,z-d/2,z+d/2);
/* ---------- Kuscheldecke: Katze, Murmelbahn ---------- */
{ const [a,b,z0,z1]=KATZE,Y=[[-122,0],[-96,7],[-78,12],[-50,14.5],[-22,13],[2,10.5],[12,13.5],[34,13]].map(([x,h])=>[x,g(x,-173)+h]);for(let i=0;i<Y.length-1;i++){const [x0,y0]=Y[i],[x1,y1]=Y[i+1],s=i===0?[27,8]:[0,0];RAMP.push({...ramp(x0,x1,z0+s[0],z1-s[1],y0-(i?0:.05),y1,'x','katze'),y0:Math.min(g(x0,-173),g(x1,-173))-3,c:i})}
  SOLID.push({...box(34,46,-192,-182,g(40,-187)+3.6,'pfote',g(46,-187)-3)},{...box(34,46,-164,-154,g(40,-159)+3.6,'pfote',g(46,-159)-3)});sperr(-124,48,z0,z1,2);PAD.push({x0:-120,x1:-108,z0:-166,z1:-161,dx:1,dz:0,y:g(-114,-173)+2.5});CAN.push({x:-50,z:-173,y:Y[3][1]});for(const z of[z0+7,z1-7])ROUND.push({x:14,z,r:2.2,h:5,y:Y[6][1]-.4,k:'ohr'}) }
{ const [l0,l1]=MLUECKE;kette(-150,70,11,MZ-6,MZ+6,HM,'murmel',{dick:1.4});kette(70,l0,6,MZ-6,MZ+6,HM,'murmel',{dick:1.4});kette(l1+.01,352,6,MZ-6,MZ+6,HM,'murmel',{dick:1.4});
  // Bande: links und rechts, an zwei Stellen offen
  for(const [a,b] of[[-130,-10],[6,l0-14],[l1,330]]){const n=Math.round((b-a)/20);for(let i=0;i<n;i++){const u=lerp(a,b,i/n),v=lerp(a,b,(i+1)/n);for(const s of[-1,1]){const z=MZ+s*6;RAMP.push({...ramp(u,v,z-.35,z+.35,HM(u)+1.7,HM(v)+1.7,'x','bande'),y0:Math.min(HM(u),HM(v))-1.4,dick:3})}}}
  RAMP.push({...ramp(l0-13,l0,MZ-3.4,MZ+3.4,HM(l0-13)-.05,HM(l0)+2.6,'x','keil'),y0:HM(l0)-1,dick:1});PAD.push({x0:l0-34,x1:l0-20,z0:MZ-3,z1:MZ+3,dx:1,dz:0,y:HM(l0-27)},{x0:-168,x1:-154,z0:MZ-4,z1:MZ+4,dx:1,dz:0,y:g(-161,MZ)},{x0:-40,x1:-26,z0:MZ-3,z1:MZ+3,dx:1,dz:0,y:HM(-33)});
  for(let x=-90;x<330;x+=34){if(x>l0-6&&x<l1+4)continue;const h=HM(x)-1.4-g(x,MZ);if(h>2.4)ROUND.push({x,z:MZ,r:1.3,h,k:'saeule',c:Math.round((x+90)/34)})}sperr(-172,356,MZ-7,MZ+7);CAN.push({x:30,z:MZ,y:HM(30)},{x:270,z:MZ,y:HM(270)}) }
for(const [x,z] of[[-60,-30],[-14,30],[30,-20],[-62,60],[-16,-64],[30,72]]){CAN.push(...(R()<.5?[{x,z,y:g(x,z)}]:[]));PAD.push({x:x+16,z,r:3.4,dx:1,dz:0})}
ROUND.push({x:-66,z:176,r:8,h:9,k:'wolle',c:0},{x:-20,z:206,r:6,h:7,k:'wolle',c:1},{x:40,z:168,r:7,h:8,k:'wolle',c:2},{x:10,z:-92,r:6,h:7,k:'wolle',c:1},{x:-88,z:-78,r:5,h:6,k:'wolle',c:2});for(const o of ROUND)if(o.k==='wolle')sperr(o.x-o.r,o.x+o.r,o.z-o.r,o.z+o.r);
/* ---------- Spielteppich: Rennbahn, Eisenbahn, Klötze, Karten, Stecksteine ---------- */
// Holzbrücken über die Schienen
for(const x of[84,388]){const z0=-131,z1=-111,y=Math.max(g(x-8,-121),g(x+8,-121))+7.6;RAMP.push({...ramp(x-36,x-8,z0,z1,g(x-36,-121)-.05,y,'x','holz'),y0:g(x-8,-121)-2},{...ramp(x-8,x+8,z0,z1,y,y,'x','holz'),y0:y-1.2,dick:1.2},{...ramp(x+8,x+40,z0,z1,y,g(x+40,-121)-.05,'x','holz'),y0:g(x+40,-121)-2});sperr(x-46,x+42,z0,z1)}
sperr(84,388,-156,-86);PAD.push({x:46,z:-121,r:3,dx:1,dz:0});
// Schanze auf der Rennbahn
RAMP.push({...ramp(196,214,-9,9,g(196,0)-.05,g(214,0)+5.4,'x','schanze'),y0:g(214,0)-3});sperr(170,216,-12,12);PAD.push({x0:174,x1:188,z0:-3.5,z1:3.5,dx:1,dz:0,y:g(181,0)});
for(const x of[96,330,430,500])PAD.push({x0:x,x1:x+13,z0:-3.5,z1:3.5,dx:1,dz:0,y:g(x+6.5,0)});for(const x of[130,300,470])CAN.push({x,z:0,y:g(x,0)});
// Klötzchenstadt: Rampe hoch, über Dächer, Tor über der Rennbahn
{ const B=(x0,x1,z0,z1,h,c,k='klotz')=>{SOLID.push({...box(x0,x1,z0,z1,g(x0,(z0+z1)/2)+h,k,low(x0,x1,z0,z1)-3),c});sperr(x0,x1,z0,z1)};
  RAMP.push({...ramp(180,202,22,40,g(180,31)-.05,g(202,31)+9,'x','dreieck2'),y0:g(202,31)-3,c:0});sperr(168,202,22,40);B(202,220,20,42,9,1);B(226,244,20,42,10,2);B(250,268,20,42,11,3);B(292,308,20,42,13,0);B(314,330,22,40,8,4);B(206,220,70,84,14,3);B(228,240,68,82,8,0);B(250,264,68,84,18,2);B(300,312,70,82,12,1);B(322,336,68,84,7,3);
  const y=g(300,0);for(const s of[-1,1])if(s<0)B(292,308,-20,-13.4,13,4);SOLID.push({...box(292,308,-20,20,y+17,'tor2',y+13),c:1});CAN.push({x:235,z:31,y:g(226,31)+10},{x:300,z:0,y:y+17});PAD.push({x0:206,x1:218,z0:28,z1:34,dx:1,dz:0,y:g(202,31)+9}) }
// Kartenhaus: Zelte aus Spielkarten, man kommt drüber und darunter durch
for(let i=0;i<3;i++){const x=228+i*32,z0=-48,z1=-26,y=g(x+15,-37)+9;RAMP.push({...ramp(x,x+15,z0,z1,g(x,-37)-.05,y,'x','karte2'),y0:g(x+15,-37)-1,dick:.5,c:i},{...ramp(x+15,x+30,z0,z1,y,g(x+30,-37)-.05,'x','karte2'),y0:g(x+30,-37)-1,dick:.5,c:i+3})}sperr(218,324,-48,-26);
// Stecksteine: hoch auf den ersten, dann von Stein zu Stein
{ const z0=160,z1=188;RAMP.push({...ramp(74,92,z0,z1,g(74,174)-.05,g(92,174)+4.6,'x','dreieck2'),y0:g(92,174)-3,c:2});sperr(62,92,z0,z1);let x=92;for(let i=0;x<380;i++){const l=26+i%3*9,h=4.6+(i%2)*2.6;SOLID.push({...box(x,x+l,z0+(i%3)*2,z1-(i%2)*4,g(x,174)+h,'stein',g(x+l,174)-3),c:i});if(i%3===1)CAN.push({x:x+l/2,z:174,y:g(x,174)+h});if(i%3===2)PAD.push({x0:x+6,x1:x+19,z0:170,z1:178,dx:1,dz:0,y:g(x,174)+h});sperr(x,x+l,z0,z1);x+=l+5+i%2*3} }
// Teddy, Bälle, Würfel
ROUND.push({x:206,z:267,r:9.4,h:12.6,k:'teddy'},{x:219.6,z:267,r:6.8,h:12,k:'teddykopf'});sperr(196,240,250,284);for(const [x,z,r,k,c] of[[120,250,11,'ball2',0],[330,238,9,'ball2',1],[110,-190,9,'ball2',2],[340,-186,8,'ball2',0],[130,34,6,'ball2',1],[360,-34,5,'ball2',2],[250,-190,7,'kreisel',0],[350,76,5,'kreisel',1]]){ROUND.push({x,z,r,h:r*1.7,k,c});sperr(x-r,x+r,z-r,z+r)}
for(const [x,z,s] of[[134,-34,9],[166,80,8],[346,-66,8],[170,236,10],[300,270,9],[60,-60,8]]){SOLID.push({...box(x-s/2,x+s/2,z-s/2,z+s/2,g(x,z)+s-.6,'wuerfel',g(x+s/2,z)-2),c:(x*7&3)});sperr(x-s/2,x+s/2,z-s/2,z+s/2)}
/* ---------- Dielenboden: Sockentunnel, Kekse ---------- */
{ const a=432,b=498;for(let i=0;i<6;i++){const u=lerp(a,b,i/6),v=lerp(a,b,(i+1)/6);RAMP.push({...ramp(u,v,-150,-120,g(u,-135)+9.6,g(v,-135)+9.6,'x','socke'),y0:Math.min(g(u,-135),g(v,-135))+7.8,dick:1.6,c:i});for(const z of[-150,-122])RAMP.push({...ramp(u,v,z,z+2,g(u,-135)+9.5,g(v,-135)+9.5,'x','sockewand'),y0:g(v,-135)-2,c:i})}sperr(a-16,b+6,-150,-120);RAMP.push({...ramp(a-30,a-2,-117,-107,g(a-30,-112)-.05,g(a-2,-112)+8.6,'x','holz'),y0:g(a-2,-112)-2});sperr(a-40,a,-117,-107);CAN.push({x:466,z:-135,y:g(466,-135)});PAD.push({x0:440,x1:454,z0:-139,z1:-131,dx:1,dz:0,y:g(447,-135)}) }
for(const [x,z,r] of[[420,120,10],[480,170,8],[440,-210,9],[510,-240,8],[520,220,9]]){ROUND.push({x,z,r,h:3.4,k:'keks'});sperr(x-r,x+r,z-r,z+r)}
for(const [x,z] of[[430,34],[470,-36],[410,-60],[450,150],[500,120]]){RAMP.push({...ramp(x,x+16,z-5,z+5,g(x,z)-.05,g(x+16,z)+4,'x','schanze'),y0:g(x+16,z)-2});sperr(x-8,x+17,z-5,z+5)}
/* ---------- Kleinkram, Löscher, Tempo ---------- */
const frei=(x,z,m=1.6)=>!zu(x,z,m)&&!(Math.abs(z)<13&&x>60),streu=(n,x0,x1,zm,L,m)=>{for(let i=0,k=0;i<n&&k<n*6;k++){const x=x0+R2()*(x1-x0),z=(R2()*2-1)*(R2()<.55?Math.min(90,zm):zm);if(frei(x,z,m)){put(pick(R2,L),x,z);i++}}};
streu(60,-636,-476,300,['klammer','klammer','knuell','zwecke','knuell']);streu(26,-700,-645,260,['klammer','zwecke','radier']);streu(96,-466,-124,310,['klammer','zwecke','radier','bonbon','klammer','wuerfel2','knuell']);streu(44,-110,64,300,['fussel','bonbon','maus','fussel','knopf']);streu(100,76,398,315,['figur','figur','wuerfel2','domino','kuh','tanne2','bonbon','figur','steinchen']);streu(60,404,544,310,['staub','staub','kruemel','kruemel','steinchen','knopf']);
// Dominosteine in Reihen
for(const [x,z,n] of[[96,-26,14],[340,30,12],[410,20,10],[176,-72,14]])for(let i=0;i<n;i++)if(frei(x+i*2.6,z,.6))put('domino',x+i*2.6,z,undefined,PI/2);
for(let i=0;i<12;i++){const x=-620+i*96,z=(i%2?-1:1)*(i%3===0?20:46);if(frei(x,z,2)&&!(x>-130&&x<-110))CAN.push({x,z,y:g(x,z)})}
for(const [x,z] of[[-560,40],[-440,8],[-300,16],[-440,-40],[-230,-100],[-420,140],[-200,150],[-500,-190],[-60,250],[80,40],[90,-66],[130,140],[120,-240],[330,140],[420,70],[520,-50],[430,-180],[520,60]])if(frei(x,z,2.4))PAD.push({x,z,r:3,dx:1,dz:0});
for(const [x,z] of[[-520,-250],[-350,250],[-100,-120],[-20,160],[150,-280],[240,230],[430,-280],[430,260],[500,-90],[380,-250]])if(frei(x,z,1))CAN.push({x,z,y:g(x,z)});
/* ---------- Bauplatte und Zuhause ---------- */
for(const s of[-1,1])for(let i=0;i<4;i++){const z=s*(52+i*70),x=572+(i%2)*14;SOLID.push({...box(x,x+15,z-7,z+7,8,'steinhaus',-3),c:i+(s>0?4:0)},{...box(x-1,x+16,z-8,z+8,10,'steindach',7.9),c:i});ROUND.push({x:x+26,z:z+4,r:1.5,h:6,k:'steckbaum'},{x:x-8,z:z-9*s,r:1.5,h:6,k:'steckbaum'})}
ROUND.push({x:595,z:-9.4,r:.6,h:6,k:'tor'},{x:595,z:9.4,r:.6,h:6,k:'tor'});SOLID.push(box(620,632.4,-7.9,7.9,8,'heim'),box(600,634,-10.6,-9.3,1.5,'hecke'),box(600,634,9.3,10.6,1.5,'hecke'));
for(const [x,z] of[[607,5.8],[608.6,-6],[611,6.8]])put('zwerg',x,z,0);for(let i=0;i<14;i++)put(pick(R2,['figur','steinchen','figur','zwerg']),562+R2()*70,(R2()<.5?-1:1)*(18+R2()*280));CAN.push({x:560,z:-60,y:0},{x:560,z:60,y:0},{x:572,z:0,y:0});
// Der Chef sucht dich mit der Lupe
for(const [x,z] of[[-650,3],[-480,-4],[-140,-52],[-20,8],[160,-14],[400,16],[566,-13]])put('boss',x,z,undefined,-TAU/4);
for(const [x,z] of[[-652,-13],[540,29],[540,-29]])ROUND.push({x,z,r:.16,h:4.4,k:'wegweiser'});
for(const s of[-1,1])ROUND.push({x:588,z:s*6.2,r:.65,h:.95,k:'kuebel'}); // Wer dagegen fährt, fliegt ohne Stuhl nach Hause
// Wo eine schräge Platte flach auf dem Boden aufsetzt, könnte man sich darunter verkeilen. Diese spitzen Winkel werden unsichtbar gefüllt
for(const r of RAMP.filter(r=>r.dick!==undefined&&r.k!=='bande'&&r.k!=='keil')){const n=24,at=q=>[r.x0+(r.x1-r.x0)*q,r.a+(r.b-r.a)*q],eng=q=>{const [x,y]=at(q);return Math.max(...[r.z0,(r.z0+r.z1)/2,r.z1].map(z=>y-r.dick-g(x,z)))<3.4};
  for(let i=0;i<n;){if(!eng((i+.5)/n)){i++;continue}let j=i;while(j<n&&eng((j+.5)/n))j++;const [x0,y0]=at(i/n),[x1,y1]=at(j/n);RAMP.push({...ramp(x0,x1,r.z0+.02,r.z1-.02,y0-.3,y1-.3,'x','fuell'),y0:low(x0,x1,r.z0,r.z1)-3});i=j}}
export const PRUEFEN={bahnen:[0,14,-14,108],bots:[0,20,-20].map(z=>[[-690,0],[-655,z*.3,10],[-600,z,10],[-220,z],[540,z*.5,12],[580,0,10],[606,0]])};
