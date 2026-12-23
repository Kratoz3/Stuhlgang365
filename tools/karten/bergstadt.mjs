// Bauplan der Bergstadt: verteilt Häuser, Rampen, Bäume, Kleinkram. Läuft nur beim Entwickeln (npm run karte bergstadt),
// das Ergebnis landet in public/karten/bergstadt-daten.js. Gelände und Straßenraster stehen in public/karten/bergstadt.js.
import {TAU,clamp,lerp,rng,box,ramp,pick,prop} from '../../public/sim.js';
import {X0,PX,PZ,NX,NZ,BX,BZ,nodeX,nodeZ,ground,TOP,START,BAHN,ZICK,DOM,MARKT,TOR,TREPPE,PARK,BAU,RIEGEL,hat,riegel,HAFEN} from '../../public/karten/bergstadt.js';
export const SOLID=[],RAMP=[],ROUND=[],PROP=[],CAN=[],PAD=[];
const DAECHER=[]; // begehbare Dächer
const R=rng(20261223),R2=rng(99),put=(k,x,z,y)=>PROP.push(prop(k,x,z,R2()*TAU,y)),g=ground;
const low=(x0,x1,z0,z1)=>Math.min(g(x0,z0),g(x1,z0),g(x0,z1),g(x1,z1)),high=(x0,x1,z0,z1)=>Math.max(g(x0,z0),g(x1,z0),g(x0,z1),g(x1,z1));
function haus(x0,x1,z0,z1,top,art,o={}){const b={...box(x0,x1,z0,z1,top,'haus',low(x0,x1,z0,z1)-3),art,f:R()*9|0,...o};SOLID.push(b);DAECHER.push(b);return b}
// Ein Grundstück: Häuserreihe den Hang hinunter
function reihe(x0,x1,z0,z1,art){const W=Math.max(g(x0,z0),g(x0,z1),g(x0,(z0+z1)/2)),E=Math.max(g(x1,z0),g(x1,z1)),d=W-E,L=x1-x0;
  if(art==='turm'){const h=W+15+R()*24;if(R()<.5){haus(x0,x0+L*.55,z0,z1,h,'turm',{erst:1});haus(x0+L*.55,x1,z0,z1,h-6-R()*8,'turm')}else{haus(x0+4,x1-4,z0,z1,h,'turm',{erst:1})}return}
  let T0,T1,n;if(art==='terrasse'&&d>5){n=clamp(Math.round((d+2)/4),2,4);T0=W+.12;T1=Math.min(T0-2,E+3.4+R()*1.6)}else{n=2+(R()*2|0);T0=W+(R()<.82?2.6+R()*.5:5.9);T1=E+3.2+(R()<.4?3:0)+R();if(d>4)T1=Math.min(T1,T0-1.5);art='haus'}
  for(let k=0;k<n;k++)haus(x0+L*k/n,x0+L*(k+1)/n,z0,z1,lerp(T0,T1,k/(n-1)),art,{erst:k===0?1:0,letzt:k===n-1?1:0,auf:k===0?T0-W:0})}
function haelfte(x0,x1,z0,z1,art){const m=(z0+z1)/2;reihe(x0,x1,z0,m,art);reihe(x0,x1,m,z1,art==='turm'&&R()<.5?'haus':art)}
export const HOEFE=[]; // freie Flächen: [x0,x1,z0,z1,Art]
const innen=(i,j)=>i>=9&&i<=15&&j<=4;
for(let i=0;i<NX;i++)for(let j=0;j<NZ;j++){const x0=nodeX(i)+BX,x1=nodeX(i+1)-BX,z0=nodeZ(j)+BZ,z1=nodeZ(j+1)-BZ,m=(z0+z1)/2,neu=()=>{const r=R();return innen(i,j)?(r<.42?'turm':r<.72?'terrasse':'haus'):r<.5?'terrasse':r<.86?'haus':r<.91?'turm':'hof'};
  const feld=(a,b,c,d,art)=>{if(art==='hof')HOEFE.push([a,b,c,d,'hof']);else haelfte(a,b,c,d,art)};
  if(hat(PARK,i,j)){HOEFE.push([x0,x1,z0,z1,'park']);continue}
  if(i===ZICK[0]&&j===ZICK[1]){HOEFE.push([x0,x1,z0,z1,'zick']);for(let k=0;k<5;k++){const x=x0+6+k*8.6,o=k%2?[z0,z1-10]:[z0+10,z1],n=6;for(let q=0;q<n;q++){const a=lerp(o[0],o[1],q/n),b=lerp(o[0],o[1],(q+1)/n);SOLID.push({...box(x-.6,x+.6,a,b,g(x,(a+b)/2)+1,'beet',low(x,x,a,b)-1)})}}continue}
  if(hat(TREPPE,i,j)){HOEFE.push([x0,x1,m-8,m+8,'treppe']);reihe(x0,x1,z0,m-8,'terrasse');reihe(x0,x1,m+8,z1,R()<.5?'terrasse':'haus');continue}
  if(i===DOM&&(j===4||j===5)){HOEFE.push([x0,x1,z0,z1,'platz']);continue}
  if(i===TOR&&(j===4||j===5)){const s=j===4?-1:1,a=s<0?[-26,-5]:[5,26];HOEFE.push([x0,x1,s<0?z0:9,s<0?-9:z1,'platz']);haus(x0+12,x0+34,a[0],a[1],g(x0,0)+44,'turm',{tor:1});if(s<0)feld(x0,x1,z0,z0+18,'terrasse');else feld(x0,x1,z1-18,z1,'terrasse');continue}
  if(i===MARKT&&(j===4||j===5)){if(j===4)feld(x0,x1,z0,-33,neu());else feld(x0,x1,33,z1,neu());HOEFE.push([x0,x1,j===4?-33:9,j===4?-9:33,'markt']);continue}
  if(i===BAU[0]&&j===BAU[1]){HOEFE.push([x0,x1,z0,z1,'bau']);continue}
  if(j===2&&i>=9&&i<=14){feld(x0,x1,z0,m-2.5,neu());                                                                                 // Skyline: Kette hoher Dächer vom Aussichtshügel
    const y=g(nodeX(9)-BX,m+13)-1-(i-9)*9;haus(x0,x0+22,m+2.5,z1,y,'turm',{sky:1,erst:1});haus(x0+22,x1,m+2.5,z1,y-4.5,'turm',{sky:1});continue}
  feld(x0,x1,z0,m-2.5,neu());feld(x0,x1,m+2.5,z1,neu());
  if(R()<.3){const top=Math.min(...DAECHER.filter(b=>b.x0<x0+28&&b.x1>x0+20&&(Math.abs(b.z1-m+2.5)<.1||Math.abs(b.z0-m-2.5)<.1)).map(b=>b.y1)),hi=high(x0+19,x0+29,m-2.5,m+2.5);if(top-hi>4&&top<999)SOLID.push({...box(x0+19,x0+29,m-2.5,m+2.5,top-.02,'bogen',top-.9)})}}
// Straßen, die in Dächer übergehen
for(const [i,j] of RIEGEL){if(j===3||j===7||j===5||j===8&&i>=4&&i<12)continue;const x0=nodeX(i)+BX,x1=nodeX(i+1)-BX,z=nodeZ(j);const W=g(x0,z),E=g(x1,z),n=clamp(Math.round((W-E+2)/4),2,4),T1=Math.min(W-1.5,E+4);for(let k=0;k<n;k++){haus(x0+46*k/n,x0+46*(k+1)/n,z-BZ,z+BZ,lerp(W+.1,T1,k/(n-1)),'riegel',{erst:k===0?1:0,letzt:k===n-1?1:0,auf:0});if(!k)PAD.push({x0:x0+2,x1:x0+46/n-1,z0:z-3,z1:z+3,dx:1,dz:0,y:W+.1})}}
/* ---------- Wahrzeichen ---------- */
{ const x=nodeX(DOM)+31,y=g(x,0);SOLID.push({...box(x-17,x+17,-10,10,y+16,'dom',y-6)},{...box(x-24,x-17,-11,-3.4,y+30,'domturm',y-6)},{...box(x-24,x-17,3.4,11,y+30,'domturm',y-6)});
  for(let i=0;i<10;i++){const a=i/10*TAU,px=x+Math.round(Math.cos(a)*200)/10*.98,pz=Math.round(Math.sin(a)*460)/10;if(Math.abs(pz)>16)ROUND.push({x:px,z:pz,r:.42,h:6,k:'baum',s:.9})}
  for(let i=0;i<16;i++)put(pick(R2,['customer','table','stand','plant','customer']),x-20+R2()*40,(R2()<.5?-1:1)*(16+R2()*34)) }
{ const x0=nodeX(MARKT)+BX,x1=nodeX(MARKT+1)-BX,W=g(x0,0),y=W+6.4;SOLID.push({...box(x0-3,x1+3,-30,30,y,'marktdach',y-.7)});for(let i=0;i<5;i++)for(const z of[-27,-11,11,27]){const x=x0+2+i*10.5;ROUND.push({x,z,r:.45,h:y-g(x,z)-.7,k:'saeule'})}
  for(let i=0;i<26;i++)put(pick(R2,['stand','stand','box','customer','basket','pyramid','plant']),x0+2+R2()*42,(R2()<.5?-1:1)*(4+R2()*20));DAECHER.push({x0:x0-3,x1:x1+3,z0:-30,z1:30,y1:y,art:'markt'}) }
{ const x=nodeX(TOR)+BX+12,y=g(x-12,0);SOLID.push({...box(x+4,x+18,-5,5,y+13,'torbogen',y+8)}) }
// Baustelle: drei Decken übereinander, Bretter hinauf und ein Kranbalken über die Straße
{ const x0=nodeX(BAU[0])+BX,z0=nodeZ(BAU[1])+BZ,W=g(x0,z0+20);for(const [a,b,c,d,h] of[[0,20,4,44,.15],[20,46,8,40,-1],[24,44,10,28,3]])SOLID.push({...box(x0+a,x0+b,z0+c,z0+d,W+h,'decke',W+h-.7)});RAMP.push({...ramp(x0+14,x0+24,z0+14,z0+20,W+.15,W+3,'x','brett')});SOLID.push({...box(x0+44,x0+92,z0+17,z0+20.5,W+3.05,'balken',W+2)});
  for(const [a,c] of[[21,9],[21,39],[44,9],[44,39],[33,9],[33,39],[2,5],[2,43]]){const x=x0+a,z=z0+c;ROUND.push({x,z,r:.4,h:Math.max(1,W-1.7-g(x,z)),k:'traeger'})}for(let i=0;i<12;i++)put(pick(R2,['cement','barrow','cone','pallet','dixi']),x0+2+R2()*42,z0+4+R2()*40) }
/* ---------- Hochbahn: hört mitten in der Luft auf ---------- */
const GLEIS=[];{ const {z,x0,x1,b}=BAHN,Y=g(x0,z)+.3,n=Math.round((x1-x0)/15),G=.34;for(let i=0;i<n;i++){const a=x0+(x1-x0)*i/n,e=x0+(x1-x0)*(i+1)/n,y=Y-(i+1)*G;const q={...ramp(a,e,z-b,z+b,y+G,y,'x','gleis'),y0:y-1.1,y1:y};RAMP.push(q);GLEIS.push(q);if(i%2===1)for(const s of[-1,1]){const x=(a+e)/2,h=y-1.1-g(x,z+s*4.6);if(h>3&&Math.abs(((x-X0)/PX+.5)%1-.5)*PX>7)ROUND.push({x,z:z+s*4.6,r:.4,h,k:'stelze'})}}
  RAMP.push({...ramp(x0-9,x0,z-b,z+b,g(x0-9,z)-.05,Y,'x','brett')});for(const i of[2,9,16,23])if(GLEIS[i])PAD.push({x0:GLEIS[i].x0,x1:GLEIS[i].x1,z0:z-2,z1:z+2,dx:1,dz:0,y:GLEIS[i].y1});
  const e=GLEIS.at(-1);RAMP.push({...ramp(e.x1-9,e.x1,z-b,z+b,e.y1+.2,e.y1+2.4,'x','schanze'),y0:e.y1-1.1}) }
/* ---------- Startplatz und Bürohügel ---------- */
SOLID.push({...box(-765,-722,-21,21,TOP+62,'office',TOP-3)},{...box(-722,-702,-8,8,START.y,'deck',TOP-3)});RAMP.push({...ramp(-702,-660,-8,8,START.y,TOP,'x','deck')});
for(const [a,b,c,d,h] of[[-700,-664,-31,-13,6],[-700,-664,13,31,5.2],[-752,-700,-88,-44,9],[-752,-700,44,88,8],[-748,-690,-150,-104,3],[-748,-690,104,150,3],[-744,-684,-236,-180,8],[-744,-684,180,236,6],[-740,-680,-318,-262,3],[-740,-680,262,318,9]])for(let q=0;q<2;q++)haus(a,b,lerp(c,d,q/2),lerp(c,d,(q+1)/2),TOP+h-q*.9,'haus',{erst:1,letzt:1,auf:h});
/* ---------- Hafen ---------- */
for(const s of[-1,1])for(let i=0;i<5;i++){const a=34+i*62,z0=s>0?a:-a-44,z1=z0+44;if(i===3&&s>0)continue;haus(602,642,z0,z1,6.4+(i%2)*2.2,'lager',{erst:1,auf:6,letzt:1,c:i})}
for(const [x,z,q] of[[584,-52,0],[584,-46,1],[584,40,0],[586,96,2],[584,160,1],[586,-112,0],[584,-170,2],[584,-240,1],[584,286,0],[584,300,1],[584,-300,2]])SOLID.push({...box(x,x+12.2,z,z+2.6,q===1?5.2:2.6,'container',-1)});
ROUND.push({x:624,z:242,r:2.4,h:30,k:'riesenrad'},{x:595,z:-9.4,r:.6,h:6,k:'tor'},{x:595,z:9.4,r:.6,h:6,k:'tor'});
SOLID.push(box(620,632.4,-7.9,7.9,8,'heim'),box(600,634,-10.6,-9.3,1.5,'hecke'),box(600,634,9.3,10.6,1.5,'hecke'));
/* ---------- Straßenmöbel ---------- */
// Holzrampen hinter Kreuzungen, dort wo es danach steil bergab geht
for(const [i,j] of[[1,5],[3,5],[6,4],[8,5],[12,5],[16,5],[2,3+1],[5,6],[9,6],[13,4],[4,2],[10,1],[7,9],[11,7+1],[13,10],[2,10],[5,0],[9,0],[15,0],[14,6],[17,4],[1,1],[10,10]]){if(riegel(i,j)||j===8&&i>=4&&i<=12)continue;const x=nodeX(i)+1,z=nodeZ(j)+(j===5?-2.6:0);RAMP.push({...ramp(x,x+9,z-2.6,z+2.6,g(x,z)-.06,g(x+9,z)+1.5,'x','kicker')})}
const frei=(x,z,m=0)=>!SOLID.some(b=>x>b.x0-m&&x<b.x1+m&&z>b.z0-m&&z<b.z1+m&&b.y0<g(x,z)+4)&&!RAMP.some(r=>x>r.x0-m-10&&x<r.x1+m+16&&z>r.z0-m&&z<r.z1+m)&&!ROUND.some(o=>(o.x-x)**2+(o.z-z)**2<(m+1.2)**2);
for(let i=0;i<NX;i++)for(let j=0;j<=NZ;j++){if(riegel(i,j)||j===5&&[DOM,MARKT,TOR].includes(i))continue;const z=nodeZ(j);
  for(const s of[-1,1])if(R()<(j===5?.35:j===3||j===7?.3:.55)){const x=nodeX(i)+16+R()*30,zz=z+s*(j===8&&i>=4&&i<12?7.6:5.3);if(frei(x,zz,1.4)){SOLID.push({...box(x-2.1,x+2.1,zz-1,zz+1,g(x,zz)+1.5,'auto',g(x,zz)-1),q:1})}}
  // Laternen fliegen weg, wenn man sie erwischt. Bäume nicht
  {const s=(i+j)%2?-1:1,x=nodeX(i)+31,zz=z+s*7.7;if(frei(x,zz,.5)&&j!==3&&j!==7)put('lampe',x,zz);if((i*2+j)%5===0){const x=nodeX(i)+18+R()*28,zz=z-s*7.9;if(frei(x,zz,.6))ROUND.push({x,z:zz,r:.22,h:4.6,k:'strassenbaum',s:.62})}}
  if(((i*7+j*3)%4===0||(j<2||j>8)&&i%2)&&j!==8){const x=nodeX(i)+24;if(frei(x,z,3))PAD.push({x,z,r:4,dx:1,dz:0})}}
for(const [a,b,c,d,art] of HOEFE){if(art==='park'){for(let i=0;i<26;i++){const x=a+3+R()*(b-a-6),z=c+3+R()*(d-c-6);if(Math.abs(z-(c+d)/2)>5&&!ROUND.some(o=>(o.x-x)**2+(o.z-z)**2<34))ROUND.push({x,z,r:.42,h:6,k:'baum',s:.75+R()*.5})}for(let i=0;i<5;i++)put(pick(R2,['customer','table','zwerg','plant']),a+4+R2()*(b-a-8),c+4+R2()*(d-c-8))}
  if(art==='hof')for(let i=0;i<5;i++)put(pick(R2,['table','plant','bin','scooter','sofa','zwerg','customer']),a+3+R2()*(b-a-6),c+2+R2()*(d-c-4))}
// Aussichtshügel: Absprung zur Skyline
{ const x=nodeX(9)-BX-9,z=nodeZ(2)+BZ+37;RAMP.push({...ramp(x,x+9,z-4,z+4,g(x,z)-.05,g(x+9,z)+2.4,'x','kicker')});PAD.push({x0:x-20,x1:x-6,z0:z-3,z1:z+3,dx:1,dz:0});for(let i=ROUND.length-1;i>=0;i--){const o=ROUND[i];if(o.x>x-52&&o.x<x+26&&Math.abs(o.z-z)<6)ROUND.splice(i,1)} }
// Trampoline (Matratzen vor dem Bettenhaus): bringen einen auf die höheren Dächer
export const FEDER=[];for(const [i,j,s] of[[2,4,-1],[4,6,1],[8,3+1,1],[9,5,-1],[11,4,-1],[13,3,1],[13,5,1],[6,9,-1],[15,6,1],[3,2,1],[10,8+1,1],[12,2,1],[16,8,-1],[1,6,1]]){const x=nodeX(i),z=nodeZ(j)+s*(BZ+12),y=g(x,z);FEDER.push([x,z,y]);PAD.push({x:x+4.6,z,r:1.9,dx:1,dz:0,hoch:19})}
/* ---------- Auf den Dächern ---------- */
for(const b of DAECHER){const w=b.x1-b.x0,d=b.z1-b.z0,y=b.y1;if(b.art==='markt')continue;const r=R();
  if(b.art==='riegel')continue;
  if(r<.34&&w>9){const s=R()<.5?-1:1,z=s<0?b.z0+1.1:b.z1-1.1,x=b.x0+3+R()*(w-6);ROUND.push({x,z,y,r:.5,h:1.9,k:'schorn'})}
  else if(r<.42&&w>11&&!b.erst){ROUND.push({x:b.x0+w*.6,z:b.z0+d*(R()<.5?.24:.76),y,r:1.5,h:4.4,k:'tank'})}
  else if(r<.52){put(pick(R2,['plant','table','zwerg','basket','box','waesche','waesche','plant']),b.x0+2+R2()*(w-4),b.z0+1.2+R2()*(d-2.4),y)}
  else if(r<.55)put('customer',b.x0+w*.5,b.z0+d*.5,y);
  if(R()<.045)CAN.push({x:b.x0+w*.5,z:b.z0+d*.5,y})
  else if(b.sky)CAN.push({x:b.x0+w*.5,z:b.z0+d*.5,y})}
for(let i=0;i<NX;i++)for(let j=0;j<=NZ;j++){if((i+j*3)%7===0&&!riegel(i,j)&&!(j===8&&i>=4&&i<12)){const x=nodeX(i)+38,z=nodeZ(j);if(frei(x,z,.8))CAN.push({x,z,y:g(x,z)})}}
for(let i=0;i<NX;i++)for(let j=0;j<NZ;j++){const x=nodeX(i)+31,z=nodeZ(j)+33;if(!frei(x,z,.4))continue;if((i*3+j)%9===0)CAN.push({x,z,y:g(x,z)});else if(R2()<.5)put(pick(R2,['bin','box','scooter','plant','waesche','trolley','cone']),x-16+R2()*32,z-1.6+R2()*3.2)}
for(const q of GLEIS)if((GLEIS.indexOf(q)%6)===4)CAN.push({x:(q.x0+q.x1)/2,z:BAHN.z,y:q.y1});CAN.push({x:560,z:-100,y:0},{x:560,z:120,y:0},{x:576,z:0,y:0});
for(let i=0;i<22;i++)put(pick(R2,['pallet','box','koffer','cone','customer','basket']),556+R2()*40,(R2()<.5?-1:1)*(16+R2()*300));for(const [x,z] of[[607,5.8],[608.6,-6],[611,6.8]])put('zwerg',x,z,0);
// Der Chef will noch kurz was besprechen. Umfahren zählt für eine Freischaltung
for(const [x,z] of[[-641,2.6],[nodeX(3)-3,3.4],[nodeX(DOM)+4,-22],[nodeX(8)+2,nodeZ(3)+12],[nodeX(MARKT)+14,-5],[nodeX(13),nodeZ(7)-14],[572,-13]])PROP.push(prop('boss',x,z,-TAU/4));
// Parkende Autos: Dach parallel zur Straße, damit Hitbox und Bild auch am steilen Hang zusammenpassen
for(let i=SOLID.length-1;i>=0;i--){const b=SOLID[i];if(b.k!=='auto')continue;SOLID.splice(i,1);const z=(b.z0+b.z1)/2;RAMP.push({...ramp(b.x0,b.x1,b.z0,b.z1,g(b.x0,z)+1.5,g(b.x1,z)+1.5,'x','auto'),y0:Math.min(g(b.x0,z),g(b.x1,z))-1})}
// Riesenrad und Wegweiser sind fest
SOLID.push({...box(622.8,625.2,227.6,256.4,31,'rad',2.4)});for(const [x,z] of[[-652,-13],[nodeX(4)-9,13],[nodeX(9)-9,-13],[nodeX(4)-9,nodeZ(8)-11],[nodeX(8)+9,nodeZ(2)+11],[nodeX(19)+2,nodeZ(3)+11],[nodeX(19)+2,nodeZ(7)-11]])ROUND.push({x,z,r:.16,h:4.4,k:'wegweiser'});
// Zwei Blumenkübel vor der Einfahrt: Wer dagegen fährt, fliegt ohne Stuhl nach Hause
for(const s of[-1,1])ROUND.push({x:588,z:s*6.2,r:.65,h:.95,k:'kuebel'});
export const PRUEFEN={ // Routen für den Praktikanten (Bot): erst auf die Reihe, dann hinunter, unten zum Haus
  bots:[4,6,5,3].map(j=>{const z=nodeZ(j),L=[];if(j!==5)L.push([-690,0],[-655,0,10],[nodeX(0),Math.sign(z)*22,12],[nodeX(0),z-Math.sign(z)*16,14],[nodeX(0)+16,z,10]);else L.push([-650,0]);
    for(let i=1;i<=18;i++){if(j===5&&i===DOM){L.push([nodeX(5),-14],[nodeX(5)+14,-34],[nodeX(5)+46,-34],[nodeX(6),-12]);continue}if(j===5&&(i===MARKT||i===TOR)){L.push([nodeX(i),0],[nodeX(i)+31,0]);continue}L.push([nodeX(i),z])}
    if(j!==5)L.push([nodeX(19)-6,z,14],[572,z-Math.sign(z)*18,14],[574,Math.sign(z)*24,16],[590,Math.sign(z)*3,10]);else L.push([nodeX(19),0]);L.push([606,0]);return L})};
