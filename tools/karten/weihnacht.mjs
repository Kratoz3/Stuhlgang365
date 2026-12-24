// Bauplan der Karte „Weihnachtsdorf“: stellt Schanze, Häuser, Brücken, Viadukt, Buden, Bäume und Kleinkram auf. Läuft nur beim Entwickeln (npm run karte weihnacht),
// das Ergebnis landet in public/karten/weihnacht-daten.js. Gelände und feste Maße stehen in public/karten/weihnacht.js.
import {PI,TAU,clamp,lerp,rng,box,ramp,pick,MASS} from '../../public/sim.js';
import {TOP,X0,PLATTE,natur,kahl,ground,haufen,HAUFEN as GEBAUT,START,HOME,CPS,BOB,BB,bobX,flussX,flussY,FB,SEE,SX,ZU,SP,TISCHZ,VX,VZ,HV,MARKT,BAUM,WAND,BRUECKEN,PISTE,SEIL,KURVE,kurve,GLEIS,aufBob,aufWeg,aufPiste,aufSpur} from '../../public/karten/weihnacht.js';
export const SOLID=[],RAMP=[],ROUND=[],PROP=[],CAN=[],PAD=[],HAUFEN=[],DREH=[];
const R=rng(2412),R2=rng(24),g=kahl,SPERR=[],sperr=(a,b,c,d,m=1)=>SPERR.push([a-m,b+m,c-m,d+m]),zu=(x,z,m=1.2)=>SPERR.some(q=>x>q[0]-m&&x<q[1]+m&&z>q[2]-m&&z<q[3]+m);
const put=(k,x,z,y,a=R2()*TAU,r)=>PROP.push({k,x,z,r:r||.6,m:MASS[k],a,...(y===undefined?{}:{y})});
const ecken=(a,b,c,d)=>[g(a,c),g(b,c),g(a,d),g(b,d),g((a+b)/2,(c+d)/2)],low=(...q)=>Math.min(...ecken(...q)),high=(...q)=>Math.max(...ecken(...q));
// Ketten aus Platten: einmal quer nach Osten, einmal nach Süden
const ketteX=(x0,x1,n,z0,z1,H,k,o={})=>{for(let i=0;i<n;i++){const a=lerp(x0,x1,i/n),b=lerp(x0,x1,(i+1)/n);RAMP.push({...ramp(a,b,z0,z1,H(a),H(b),'x',k),y0:Math.min(H(a),H(b))-(o.dick||1),c:i,...o})}};
const ketteZ=(z0,z1,n,x0,x1,H,k,o={})=>{for(let i=0;i<n;i++){const a=lerp(z0,z1,i/n),b=lerp(z0,z1,(i+1)/n);RAMP.push({...ramp(x0,x1,a,b,H(a),H(b),'z',k),y0:Math.min(H(a),H(b))-(o.dick||1),c:i,...o})}};
// Schneehaufen mit Grat von a nach b. hoch = Höhe des Grats, r = so weit läuft er aus (ohne Angabe passend zur Höhe, damit er nie zu steil wird)
const haufenAn=(ax,az,bx,bz,hoch,r)=>{const h=hoch-Math.min(g(ax,az),g(bx,bz),g((ax+bx)/2,(az+bz)/2));r??=clamp(h*2.75,10,20);HAUFEN.push({ax,az,bx,bz,r,y:hoch});sperr(Math.min(ax,bx)-r,Math.max(ax,bx)+r,Math.min(az,bz)-r,Math.max(az,bz)+r,0)};
const tempo=(x,z,dx,dz,y)=>{const l=Math.hypot(dx,dz);PAD.push({x,z,r:3.2,dx:dx/l,dz:dz/l,...(y===undefined?{}:{y})})},loescher=(x,z,y=g(x,z))=>CAN.push({x,z,y});
for(const c of CPS)sperr(c.x-c.r,c.x+c.r,c.z-c.r,c.z+c.r,3);
/* ---------- Bergstation und Start ---------- */
{const z=START.z;SOLID.push({...box(-724,-702,z-9,z+9,START.y,'terrasse',TOP-3)});RAMP.push({...ramp(-702,-658,z-8,z+8,START.y,TOP,'x','teppich'),y0:TOP-3});sperr(-724,-640,z-14,z+14);
  SOLID.push({...box(-756,-732,z-26,z+26,TOP+17,'station',TOP-3)},{...box(-716,-690,z+46,z+72,TOP+8,'huette',TOP-3),c:0},{...box(-720,-692,60,90,TOP+9,'huette',TOP-3),c:1},{...box(-712,-686,214,240,TOP+8,'huette',TOP-3),c:2});sperr(-720,-686,z+46,z+72);sperr(-720,-692,60,90);sperr(-712,-686,214,240)}
/* ---------- Skischanze ---------- */
{ const H=x=>lerp(natur(ZU[0],-176)-.05,SP,(x-ZU[0])/(ZU[1]-ZU[0]));ketteX(ZU[0],ZU[1],7,-184,-168,H,'steg',{dick:1.2});RAMP.push({...ramp(ZU[1],-463,-192,-160,SP,SP,'x','podest'),y0:SP-1.2,dick:1.2});
  SOLID.push({...box(-463.6,-463,-192,-160,SP+1.5,'netz',SP-1.2)},{...box(ZU[1],-463,-192.6,-192,SP+1.5,'netz',SP-1.2)});
  const A=z=>lerp(SP,SP-13,(z+160)/66);ketteZ(-160,-94,6,SX-8,SX+8,A,'anlauf',{dick:1.2});RAMP.push({...ramp(SX-8,SX+8,-94,TISCHZ,SP-13,SP-10.4,'z','anlauf'),y0:SP-14.2,dick:1.2,c:6});
  const B=z=>z<-94?A(z):lerp(SP-13,SP-10.4,(z+94)/16);for(const s of[-1,1])for(let i=0;i<6;i++){const a=lerp(-160,TISCHZ,i/6),b=lerp(-160,TISCHZ,(i+1)/6),x=SX+s*8.2;RAMP.push({...ramp(x-.3,x+.3,a,b,B(a)+.9,B(b)+.9,'z','bande'),y0:Math.min(B(a),B(b))-1,dick:2})}
  for(const [x,z,y] of[[-550,-176,H(-550)],[-520,-176,H(-520)],[-487,-187,SP],[-468,-187,SP],[-487,-165,SP],[-468,-165,SP],[SX,-140,A(-140)],[SX,-118,A(-118)],[SX,-98,A(-98)],[SX,-83,B(-83)]]){const h=y-1.25-g(x,z);if(h>1.5)ROUND.push({x,z,r:.9,h,k:'stuetze'})}
  tempo(SX,-142,0,1,A(-142));tempo(SX,-112,0,1,A(-112));loescher(SX,-168,SP);tempo(-560,-176,1,0,H(-560));sperr(-590,-460,-194,-158);sperr(SX-22,SX+22,-160,86) }
// Belohnung für den Sprung: im Auslauf geht es mit Schwung weiter
tempo(SX,34,.15,1);tempo(-446,102,.5,1);tempo(-384,166,1,.45);
/* ---------- Bobbahn und Piste ---------- */
for(const z of[-140,-90,-40,10,85,130])tempo(bobX(z),z,(bobX(z+2)-bobX(z-2))/4,1);for(const z of[-115,-10,100])loescher(bobX(z),z);
{const L=[];for(let i=0;i<PISTE.length-1;i++)L.push([(PISTE[i][0]+PISTE[i+1][0])/2,(PISTE[i][1]+PISTE[i+1][1])/2,PISTE[i+1][0]-PISTE[i][0],PISTE[i+1][1]-PISTE[i][1]]);L.forEach(([x,z,a,b],i)=>i%2?tempo(x,z,a,b):loescher(x,z));tempo(-300,199.5,1,.08);
  // Zwei Schneehaufen mitten auf der Piste
  haufenAn(-608,-3,-602,-3,g(-605,-3)+4,12);haufenAn(-409,176,-409,182,g(-409,179)+4.2,12.5)}
/* ---------- Häuser ---------- */
let nr=0;function haus(x0,x1,z0,z1,h,first,o={}){const y=high(x0,x1,z0,z1)+h;SOLID.push({...box(x0,x1,z0,z1,y,o.k||'haus',low(x0,x1,z0,z1)-3),c:nr++,first:first||'flach'});sperr(x0,x1,z0,z1);
  if(first){const e=.5,q=first==='x'?(z1-z0)/2+e:(x1-x0)/2+e,r=q*(o.steil||.42),a=y-.25;if(first==='x')RAMP.push({...ramp(x0-e,x1+e,z0-e,(z0+z1)/2,a,a+r,'z','giebel'),y0:a-.35,c:nr-1},{...ramp(x0-e,x1+e,(z0+z1)/2,z1+e,a+r,a,'z','giebel'),y0:a-.35,c:nr-1});
    else RAMP.push({...ramp(x0-e,(x0+x1)/2,z0-e,z1+e,a,a+r,'x','giebel'),y0:a-.35,c:nr-1},{...ramp((x0+x1)/2,x1+e,z0-e,z1+e,a+r,a,'x','giebel'),y0:a-.35,c:nr-1})}return y}
const XB=[[-180,-125],[-105,-53],[62,108],[133,186]],ZB=[[177,234],[70,146],[-24,50],[-114,-44],[-190,-134]],OFFEN=new Set(['0,2','1,0','2,3','3,1']),PLAETZE=[];
// Schneehaufen lehnen in den Blockecken an zwei Häusern zugleich: nach Süden am hinteren Haus, zur Seite am Nachbarn. So geht es von der Straße aus jeder Richtung aufs Dach
XB.forEach(([a,b],i)=>ZB.forEach(([c,d],j)=>{if(OFFEN.has(i+','+j)){PLAETZE.push([a,b,c,d]);return}const n=d-c>70?3:2,t=(d-c-(n-1)*5)/n,m=Math.round((b-a)/16),w=(b-a)/m,B={},ecke=new Set([(i+j)%2?0:m-1,...(R()<.4?[(i+j)%2?m-1:0]:[])]);
  for(let r=0;r<n;r++){const z0=c+r*(t+5),z1=z0+t;for(let k=0;k<m;k++){const frei=r===n-1&&ecke.has(k),hinten=r===n-2&&ecke.has(k),neben=r===n-1&&(ecke.has(k-1)||ecke.has(k+1));if(frei||R()<.1&&!hinten&&!neben)continue;const v=R(),first=hinten?v<.6?'x':'':neben?v<.5?'z':'':v<.5?'x':v<.72?'z':'';
    const x0=a+k*w,x1=a+(k+1)*w-(R()<.3&&!neben?2.6:.02),q0=z0+R()*1.2,q1=z1-R()*1.2,e=hinten?g((x0+x1)/2,q1+1):neben?g(ecke.has(k-1)?x0-1:x1+1,q0+4):0,y=haus(x0,x1,q0,q1,hinten||neben?Math.max(3.1,e+4.7+R()*.9-high(x0,x1,q0,q1)):first?5+R()*1.4:6+R()*1.6,first);B[r+','+k]={x0,x1,z0:q0,z1:q1,y}}}
  for(const k of ecke){const li=k===0,h=B[(n-2)+','+k],s=B[(n-1)+','+(li?1:k-1)],xi=li?a+w:a+k*w,xa=li?a:b;if(h)haufenAn(xi+(li?-1:1),h.z1+.7,xa+(li?6.5:-6.5),h.z1+.7,h.y+.3);if(s)haufenAn(li?s.x0-.7:s.x1+.7,s.z0+.5,li?s.x0-.7:s.x1+.7,Math.max(s.z0+8,s.z1-9),s.y+.3)}}));
// Auf den freien Plätzen: Schneehaufen zum Drüberspringen
PLAETZE.forEach(([a,b,c,d],i)=>{const x=(a+b)/2,z=(c+d)/2;haufenAn(x-4,z+6,x+4,z+5,g(x,z+6)+4.4,13);sperr(x-8,x+8,z-34,z+30);tempo(x,z+25,0,-1);loescher(x-19,z-8)});
/* ---------- Kirche am Kirchplatz, alte Mühle ---------- */
{const y=high(-276,-246,226,252);SOLID.push({...box(-276,-246,228,250,y+11,'kirche',low(-276,-246,228,250)-3)},{...box(-246,-234,233,245,y+30,'kirchturm',low(-246,-234,233,245)-3)});sperr(-278,-232,226,252);
  const m=high(236,258,-246,-226);SOLID.push({...box(236,260,-248,-228,m+9,'muehle',low(236,260,-248,-228)-3)});sperr(230,262,-250,-226)}
/* ---------- Omas Drive-in und der Christbaumverkauf: stehen neben den Checkpoints, man fährt daran vorbei ---------- */
{ const [o,b]=CPS;const y=high(o.x-5,o.x+5,o.z+7.5,o.z+14.5)+4.6;SOLID.push({...box(o.x-5,o.x+5,o.z+7.5,o.z+14.5,y,'oma',low(o.x-5,o.x+5,o.z+7.5,o.z+14.5)-2)});
  const v=high(b.x+7,b.x+13,b.z-15,b.z-9)+3;SOLID.push({...box(b.x+7,b.x+13,b.z-15,b.z-9,v,'baumbude',low(b.x+7,b.x+13,b.z-15,b.z-9)-2)});
  for(const [x,z] of[[-12,-13],[-7,-14.5],[-1,-15],[4,-14.5],[14.5,-4],[14.5,2],[-15,-6]])put('christbaum',b.x+x,b.z+z);for(const [x,z] of[[-8,9],[8.5,8],[-10,13]])put('laternchen',o.x+x,o.z+z) }
/* ---------- Brücken über den Fluss ---------- */
for(const z of BRUECKEN){const m=flussX(z),a=m-31,b=m+31,ya=natur(a,z)-.05,yb=natur(b,z)-.05,H=x=>lerp(ya,yb,(x-a)/62)+2.2*(1-((x-m)/31)**2);ketteX(a,b,6,z-5,z+5,H,'bruecke',{dick:.9});for(const s of[-1,1])for(let i=0;i<6;i++){const u=lerp(a,b,i/6),v=lerp(a,b,(i+1)/6),q=z+s*5.2;RAMP.push({...ramp(u,v,q-.25,q+.25,H(u)+.9,H(v)+.9,'x','bande'),y0:Math.min(H(u),H(v))-1,dick:1.8})}
  for(const q of[-9,9])for(const s of[-1,1]){const x=m+q,h=H(x)-.95-g(x,z);if(h>2)ROUND.push({x,z:z+s*3.6,r:.45,h,k:'pfosten2'})}tempo(a+5,z,1,0,H(a+5));sperr(a-4,b+4,z-7,z+7)}
for(const z of[215,120,50,-80,-150])tempo(flussX(z),z,(flussX(z-3)-flussX(z+3))/6,-1);for(const z of[180,10,-120,-250])loescher(flussX(z),z);
// Eisschollen als Schanzen auf dem Fluss: steigen nach Norden an
for(const [z,s] of[[90,-5],[-66,4],[20,6]]){const x=flussX(z)+s;RAMP.push({...ramp(x-3.6,x+3.6,z-7,z+3,g(x,z-7)+3,g(x,z+3)-.05,'z','scholle'),y0:low(x-3.6,x+3.6,z-7,z+3)-2});sperr(x-4,x+4,z-9,z+14)}
/* ---------- Nikolaus-Viadukt ---------- */
{ const [a,b]=VZ,n=10;ketteZ(a,b-14,n,VX-6,VX+6,HV,'viadukt',{dick:1.6});RAMP.push({...ramp(VX-6,VX+6,b-14,b,HV(b-14),HV(b)+3,'z','viadukt'),y0:HV(b)-2,dick:1.6,c:n});
  for(const s of[-1,1])for(let i=0;i<n;i++){if(i===4)continue;const u=lerp(a+14,b-14,i/n),v=lerp(a+14,b-14,(i+1)/n),x=VX+s*6.2;RAMP.push({...ramp(x-.35,x+.35,u,v,HV(u)+1,HV(v)+1,'z','bande'),y0:Math.min(HV(u),HV(v))-1.6,dick:2.6})}
  for(let z=a+30;z<b;z+=22){const h=HV(z)-1.7-g(VX,z);if(h>2)ROUND.push({x:VX,z,r:1.7,h,k:'bogen2'})}for(const z of[-150,-70,10])tempo(VX,z,0,1,HV(z));for(const z of[-110,-20])loescher(VX,z,HV(z));sperr(VX-8,VX+8,a-24,b+34) }
/* ---------- Weihnachtsmarkt ---------- */
{ const [a,b,c,d]=MARKT;ROUND.push({x:BAUM[0],z:BAUM[1],r:5.4,h:36,k:'grossbaum'},{x:288,z:-2,r:7.4,h:8,k:'karussell'},{x:372,z:-60,r:3.6,h:14,k:'pyramide'});for(const o of ROUND.slice(-3))sperr(o.x-o.r,o.x+o.r,o.z-o.r,o.z+o.r,2);
  // Buden stehen in Ringen um Baum, Karussell und Pyramide, die Theke zur Mitte, jede etwas anders gedreht und groß. Dazwischen runde Glühweinzelte
  const M=rng(77),STAND=[];let i=0;const passt=(x,z,q)=>x-q>270&&x+q<b-1&&z-q>c+1&&z+q<d-1&&STAND.every(s=>Math.hypot(s[0]-x,s[1]-z)>s[2]+q+1.7)&&ROUND.slice(-3).concat(ROUND.filter(o=>o.k==='zelt')).every(o=>o.k==='tanne'||Math.hypot(o.x-x,o.z-z)>o.r+q+2.2);
  const ring=(mx,mz,r,W)=>{for(const g0 of W){const a=(g0+(M()-.5)*12)*PI/180,q=r+(M()-.5)*3,x=mx+Math.cos(a)*q,z=mz+Math.sin(a)*q,hx=2.1+M()*1.1,hz=1.5+M()*.5,w=Math.atan2(-Math.cos(a),-Math.sin(a))+(M()-.5)*.45+(r>20&&i%2?PI:0),k=Math.hypot(hx,hz);if(!passt(x,z,k))continue;
    const E=[[-1,-1],[1,-1],[-1,1],[1,1]].map(([u,v])=>[x+u*hx*Math.cos(w)+v*hz*Math.sin(w),z-u*hx*Math.sin(w)+v*hz*Math.cos(w)]),y=E.map(e=>g(...e));DREH.push({x,z,hx,hz,w,y0:Math.min(...y)-1.5,y1:Math.max(...y)+2.7+M()*.6,g:.5+M()*.6,k:'bude',c:i++});STAND.push([x,z,k]);sperr(x-k,x+k,z-k,z+k,.4)}};
  ring(BAUM[0],BAUM[1],15.5,[25,75,125,205,255,305]);ring(BAUM[0],BAUM[1],30,[8,38,62,100,150,232,262,290,318,342]);ring(288,-2,14.5,[20,75,215,265,320]);ring(372,-60,11.5,[10,75,140,205,280]);ring(352,2,11,[30,95,150,250]);
  for(const [x,z] of[[306,-14],[346,-66],[374,-22],[300,-52],[332,8]]){const q=1.9+M()*.7;if(passt(x,z,q)){ROUND.push({x,z,r:q,h:4.2+M()*.8,k:'zelt',c:i++});sperr(x-q,x+q,z-q,z+q,.4)}}
  // An drei Buden türmt sich hinten der geräumte Schnee: da geht es aufs Dach
  for(const q of[...DREH].filter(q=>Math.hypot(q.x-BAUM[0],q.z-BAUM[1])>24).sort((p,o)=>p.z-o.z).filter((_,k,L)=>k===0||k===Math.floor(L.length/2)||k===L.length-1)){const at=(u,v)=>[q.x+u*Math.cos(q.w)+v*Math.sin(q.w),q.z-u*Math.sin(q.w)+v*Math.cos(q.w)],A=at(-q.hx*.6,-q.hz-.4),E=at(q.hx*.6,-q.hz-.4);haufenAn(...A,...E,q.y1+.25,8.6)}
  tempo(262,-60,0,1);tempo(262,20,-.1,1);loescher(327,-52);loescher(400,40) }
/* ---------- Gletscherwand ---------- */
{const [a,b,c,d]=WAND,n=21;for(let i=0;i<n;i++){const u=lerp(c,d,i/n),v=lerp(c,d,(i+1)/n),x0=a+R()*2.4,x1=b-R()*2.4;SOLID.push({...box(x0,x1,u,v+.05,high(x0,x1,u,v)+10+R()*5-(i===0||i===n-1?3:0),'gletscher',low(x0,x1,u,v)-3),c:i})}sperr(a,b,c,d,3)}
/* ---------- See, Lebkuchenhäuser ---------- */
for(const [x,z,a,b] of[[290,96,.5,1],[340,150,1,.25]])tempo(x,z,a,b);loescher(322,128);
// Eisscholle am Ostufer: springt über das Ufer Richtung Zuhause
RAMP.push({...ramp(348,364,127,140,g(348,133)-.05,g(364,133)+3.6,'x','scholle'),y0:g(356,133)-2});sperr(330,385,125,142);
{ let i=0;for(const [x,z,w,t,f] of[[478,-46,17,16,'x'],[500,-40,15,18,'x'],[488,-8,18,16,'x'],[514,2,16,18,'x'],[480,28,16,17,'x'],[506,40,17,18,'z'],[526,68,15,17,'x'],[488,84,16,16,'x'],[512,104,17,17,'x']]){const y=haus(x-w/2,x+w/2,z-t/2,z+t/2,4+i%3*.7,f,{k:'lebhaus',steil:.5});SOLID.at(-1).c=i++;if([0,2,4,7].includes(i-1))haufenAn(x-4,z-t/2-.7,x+4,z-t/2-.7,y+.3)} }
/* ---------- Schneehaufen im freien Gelände ---------- */
for(const [x,z,d] of[[-400,150,'o'],[-300,130,'s'],[-560,-90,'s'],[-255,150,'s'],[420,130,'s'],[540,-10,'s'],[230,60,'s'],[400,180,'o'],[-340,-215,'o'],[300,196,'o'],[525,150,'o']]){if(zu(x,z,5)||aufBob(x-9,z)||aufBob(x+9,z)||aufBob(x,z))continue;
  if(d==='s')haufenAn(x-2.5,z-3,x+2.5,z-3,g(x,z-3)+3.8,11.5);else haufenAn(x-3,z-2.5,x-3,z+2.5,g(x-3,z)+3.8,11.5)}
/* ---------- Kurve vor dem Viadukt freihalten, Stützen der Seilbahn ---------- */
for(let x=372;x<470;x+=6)for(let z=-256;z<-176;z+=6){const o=kurve(x,z).off;if(o>-15&&o<24)sperr(x-3,x+3,z-3,z+3,0)}
for(const [x,y,z] of SEIL){ROUND.push({x,z,r:.8,h:y-g(x,z),k:'liftmast'});sperr(x-3,x+3,z-3,z+3)}
/* ---------- Bäume ---------- */
{ const T=[],nahBob=(x,z)=>x<-205&&z>BOB[0]-14&&z<BOB[1]+14&&Math.abs(x-bobX(z))<19,gleis=(x,z)=>x>GLEIS[0][0]-6&&x<GLEIS[1][0]+6&&z>GLEIS[0][1]-6&&z<GLEIS[2][1]+6,
    pflanze=(n,x0,x1,z0,z1,ab,s0=.85,s1=.7)=>{for(let i=0,k=0;i<n&&k<n*9;k++){const x=lerp(x0,x1,R2()),z=lerp(z0,z1,R2());if(zu(x,z,3)||nahBob(x,z)||aufSpur(x,z)||aufSpur(x+4,z)||aufSpur(x-4,z)||aufPiste(x,z)||aufPiste(x+4,z)||aufPiste(x-4,z)||x>-222&&(aufWeg(x,z)||aufWeg(x+4,z)||aufWeg(x,z+4)||aufWeg(x,z-4)||aufWeg(x-4,z))||x>-56&&x<72&&Math.abs(x-flussX(z))<25||Math.hypot(x-SEE[0],z-SEE[1])<SEE[2]+8||gleis(x,z)||x>PLATTE-6&&Math.abs(z-HOME.z)<26||T.some(q=>Math.hypot(q[0]-x,q[1]-z)<ab))continue;const s=s0+R2()*s1;T.push([x,z]);ROUND.push({x,z,r:.85*s,h:8.6*s,k:'tanne',s});i++}};
  pflanze(150,-560,-226,-150,130,10.5);pflanze(26,-560,-400,-60,150,14);pflanze(60,-634,-226,-334,-200,13);pflanze(70,-634,-226,214,334,13);pflanze(50,-200,196,240,334,13);pflanze(46,-200,196,-334,-226,13);pflanze(46,210,545,-334,-226,13);pflanze(54,452,545,-222,-70,10.5);pflanze(60,210,545,214,334,12);pflanze(16,205,256,-60,190,15);pflanze(14,400,470,60,170,15);pflanze(18,-742,-650,-330,330,18);
  PLAETZE.forEach(([a,b,c,d])=>pflanze(5,a+4,b-4,c+4,d-4,13,.7,.4)) }
for(const [x,z,r] of[[-330,-130,4],[-420,-120,5],[-395,70,4.4],[-520,60,4.6],[-300,30,3.8],[500,-190,4.6],[230,-60,3.6]])if(!zu(x,z,r)&&!(x<-205&&Math.abs(x-bobX(z))<22)){ROUND.push({x,z,r,h:r*.9,k:'findling'});sperr(x-r,x+r,z-r,z+r)}
/* ---------- Kleinkram, Löscher, Tempo ---------- */
for(const o of ROUND)if(o.k==='tanne')sperr(o.x-.8,o.x+.8,o.z-.8,o.z+.8,.4);
const frei=(x,z,m=1.4)=>!zu(x,z,m),streu=(n,x0,x1,z0,z1,L,wo=()=>true,m)=>{for(let i=0,k=0;i<n&&k<n*9;k++){const x=lerp(x0,x1,R2()),z=lerp(z0,z1,R2());if(wo(x,z)&&frei(x,z,m)){put(pick(R2,L),x,z);i++}}};
streu(34,-634,-230,-190,215,['skifahrer','skifahrer','schlitten'],aufPiste);streu(60,-634,-226,-300,300,['schneeball','schneemann','rentier','schlitten','schneeball'],(x,z)=>!aufBob(x,z));streu(24,-740,-650,-300,300,['skifahrer','koffer','schlitten']);
streu(110,-196,196,-240,240,['schneemann','paeckchen','christbaum','laternchen','schlitten','schneeball','lebmann'],(x,z)=>aufWeg(x,z));streu(40,-196,196,-240,240,['schneemann','schneeball','schneeball','christbaum'],(x,z)=>!aufWeg(x,z)&&Math.abs(x-flussX(z))>25);
streu(18,-30,45,-320,320,['schneeball','schlitten'],(x,z)=>Math.abs(x-flussX(z))<FB-2);streu(64,MARKT[0],MARKT[1],MARKT[2],MARKT[3],['paeckchen','lebmann','customer','customer','zucker','laternchen','christbaum']);streu(60,205,545,-220,320,['zucker','schneemann','schneeball','rentier','lebmann'],(x,z)=>Math.hypot(x-SEE[0],z-SEE[1])>SEE[2]);streu(40,455,545,-60,130,['zucker','lebmann','zucker','bonbon']);
for(let i=0;i<34;i++){const z=-300+i*18;for(const x of[-105,-125,108,128])if(R2()<.34&&frei(x+(x>0?1:-1)*0,z,.8)&&Math.abs(((z+600)%90)-60)>8)put('mast',x,z,undefined,x<-115||x>0&&x<118?0:PI)}
for(const [x,z,a,b] of[[-196,120,.02,-1],[-196,0,.02,-1],[-115,100,0,-1],[-115,-80,0,-1],[118,20,0,-1],[118,-90,0,-1],[196,-20,0,-1],[196,-160,.1,-1],[-150,60,1,0],[90,-124,1,0],[150,-214,1,0],[-150,-124,1,0],[236,-160,.6,1],[262,-104,0,1],[420,60,.7,1],[500,160,1,.15],[560,170,1,0],[250,150,.6,.8],[380,196,1,-.1],[318,-220.5,1,-.14],[392,-226,1,0],[436.7,-202,.42,1],[-626,-160,.4,1]])if(frei(x,z,2.6))tempo(x,z,a,b);
for(const [x,z] of[[-196,70],[-115,20],[-115,-160],[118,100],[118,-60],[196,60],[-160,-34],[160,60],[240,-120],[230,120],[460,140],[540,160],[470,-120],[362,-225],[-560,-40],[-360,100],[-250,-20],[-430,20],[-330,-40],[-620,110],[-260,-190]])if(frei(x,z,1))loescher(x,z);
/* ---------- Zuhause ---------- */
{const Z=HOME.z;for(const [i,z] of[-300,-235,-170,-105,-40,25,85,255,318].entries()){const x=572+(i%2)*14;haus(x,x+15,z-7.5,z+7.5,5.4,i%3?'x':'z',{k:'haus'});ROUND.push({x:x-9,z:z+9,r:.76,h:7.7,k:'tanne',s:.9})}
  ROUND.push({x:595,z:Z-9.4,r:.6,h:6,k:'tor'},{x:595,z:Z+9.4,r:.6,h:6,k:'tor'});SOLID.push(box(620,632.4,Z-7.9,Z+7.9,8,'heim'),box(600,634,Z-10.6,Z-9.3,1.5,'hecke'),box(600,634,Z+9.3,Z+10.6,1.5,'hecke'));sperr(556,640,Z-12,Z+12);
  for(const [x,z] of[[607,5.8],[608.6,-6],[611,6.8]])put('zwerg',x,Z+z,0);streu(16,556,640,-320,320,['schneemann','christbaum','schneeball','zucker']);for(const s of[-1,1])ROUND.push({x:588,z:Z+s*6.2,r:.65,h:.95,k:'kuebel'});loescher(572,Z,0);loescher(560,Z-60,0)}
// Der Chef sucht dich, heute mit roter Mütze
for(const [x,z] of[[-650,-186],[-600,40],[-300,190],[-115,140],[flussX(-20),-20],[118,-170],[330,-14],[300,180],[566,163]])put('boss',x,z,undefined,-TAU/4);
for(const [x,z] of[[-650,-174],[-606,-170],[-186.5,190],[-107.5,147.5],[221,-175],[268,-112],[411,-207],[540,190]])ROUND.push({x,z,r:.16,h:4.4,k:'wegweiser'});
// Am quer geneigten Hang stünde die Auffahrt an einer Seite über dem Boden, da bliebe man hängen: Unterkante auf den tiefsten Punkt der Einfahrt legen
for(const r of RAMP){if(!['scholle'].includes(r.k))continue;const X=r.d==='x',auf=r.b>r.a,e=X?(auf?r.x0:r.x1):(auf?r.z0:r.z1),L=X?[r.z0,(r.z0+r.z1)/2,r.z1]:[r.x0,(r.x0+r.x1)/2,r.x1],y=Math.min(...L.map(q=>X?g(e,q):g(q,e)))-.05;if(auf)r.a=y;else r.b=y}
// Wo eine Platte flach auf dem Boden aufsetzt, könnte man sich darunter verkeilen. Diese spitzen Winkel werden unsichtbar gefüllt
for(const r of RAMP.filter(r=>r.dick!==undefined&&r.k!=='bande')){const n=16,X=r.d==='x',l0=X?r.x0:r.z0,l1=X?r.x1:r.z1,at=q=>[lerp(l0,l1,q),lerp(r.a,r.b,q)],quer=X?[r.z0,(r.z0+r.z1)/2,r.z1]:[r.x0,(r.x0+r.x1)/2,r.x1],eng=q=>{const [u,y]=at(q);return Math.max(...quer.map(v=>y-r.dick-(X?g(u,v):g(v,u))))<3.1};
  for(let i=0;i<n;){if(!eng((i+.5)/n)){i++;continue}let j=i;while(j<n&&eng((j+.5)/n))j++;const [u0,y0]=at(i/n),[u1,y1]=at(j/n),q=X?[u0,u1,r.z0+.02,r.z1-.02]:[r.x0+.02,r.x1-.02,u0,u1];RAMP.push({...ramp(...q,y0-.3,y1-.3,r.d,'fuell'),y0:low(...q)-3});i=j}}
// Ab hier zählt der Boden mit Haufen: Löscher, die trotzdem auf einem liegen, kommen obendrauf
{const alt=GEBAUT;haufen(HAUFEN);for(const c of CAN)if(Math.abs(c.y-g(c.x,c.z))<.01)c.y=ground(c.x,c.z);haufen(alt)} // danach gelten wieder die gerundeten Haufen aus der Datei, sonst rechnen Bots und Spiel verschieden
/* ---------- Wege, auf denen der Praktikant und die Tests fahren ---------- */
const A0=[START.x,START.z],C1=[CPS[0].x,CPS[0].z],C2=[CPS[1].x,CPS[1].z],ZH=[[545,HOME.z],[595,HOME.z],[612,HOME.z]];
export const E1={piste:[...PISTE.slice(0,-1)],bob:[[-634,-186],[-596,-168],...Array.from({length:18},(_,i)=>lerp(-150,176,i/17)).map(z=>[bobX(z),z])],schanze:[[-640,-184],[-586,-176],[-486,-176],[SX,-162],[SX,TISCHZ],[SX,40],[-400,140]]};
export const E2={fluss:[[-199,172],[-180,157],[-150,156],[-70,156],[flussX(132)-16,136],...[110,60,10,-40,-90,-140].map(z=>[flussX(z),z]),[flussX(-178)+4,-178],[40,-199],[110,-207],[196,-208]],gasse:[[-196,170],[-196,60],[-115,60],[-115,-34],[118,-34],[118,-124],[196,-124]],ost:[[-196,160],[-30,156],[118,156],[118,-124],[190,-170]]};
export const E3={viadukt:[[280,-215],[340,-224],[400,-226],[420,-220.6],[434.6,-206],[VX,-188],[VX,62],[490,140]],markt:[[262,-120],[262,30],[262,90],[330,170],[440,184]],see:[[255,-130],[256,60],[322,128],[440,180]]};
export const weg=(a,b,c)=>[A0,...E1[a],C1,...E2[b],C2,...E3[c],...ZH];
export const PRUEFEN={bahnen:[weg('piste','fluss','markt'),weg('bob','gasse','viadukt'),weg('schanze','fluss','viadukt'),weg('bob','ost','see')],bots:[]};
