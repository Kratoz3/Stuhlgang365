// Offene Karte "Stadt": Plan und Fahrphysik. Reiner Rechenkern ohne Bild, getrennt vom Tagesrennen (sim.js).
// Achsen: x von West (Büro) nach Ost (Zuhause), z von Nord nach Süd, y nach oben. Blickwinkel h: 0 schaut nach +z, Viertelkreis nach +x.
export const clamp=(v,a,b)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t, ease=t=>t*t*(3-2*t);
export const rng=seed=>()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
// Eigener Sinus: rechnet in jedem Browser auf das letzte Bit gleich, damit Läufe später auch auf dem Server nachfahrbar sind
const PI=3.141592653589793,TAU=2*PI;
export const sin=x=>{x-=Math.round(x/TAU)*TAU;if(x>PI/2)x=PI-x;else if(x<-PI/2)x=-PI-x;const q=x*x;return x*(1+q*(-1/6+q*(1/120+q*(-1/5040+q/362880))))},cos=x=>sin(x+PI/2);
export const DT=1/120,G=23;

/* ---------- Stadtplan ---------- */
export const EDGE=[333,211],RING=[310,190,8],WATER=-.85;                    // Rand, Ringstraße (Halbachsen, halbe Breite), Wasserspiegel
export const START={x:-275,z:0,h:PI/2},HOME={x:243,gate:218,w:8.6};         // HOME.x = Haustür, gate = Ziellinie im Vorgarten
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
const box=(x0,x1,z0,z1,y1,k,y0=-2)=>({x0,x1,z0,z1,y0,y1,k});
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
// Rampen: steigt in Richtung d von a auf b
const ramp=(x0,x1,z0,z1,a,b,d,k='rampe')=>({x0,x1,z0,z1,a,b,d,k});
export const RAMP=[ramp(-264,-252,-8,8,2.6,0,'x','deck'),ramp(-33,-22,17,27,0,2.8,'x'),ramp(-33,-22,-27,-17,0,2.8,'x'),
 ramp(-172,-130,-123,-107,0,8,'x','parkhaus'),ramp(-39,-29,-124,-104,8,10.4,'x'),
 ramp(-31,-20,-73,-63,0,1.4,'x','bruecke'),ramp(2,13,-73,-63,1.4,0,'x','bruecke'),ramp(-28,-17,89,99,0,1.4,'x','bruecke'),ramp(5,16,89,99,1.4,0,'x','bruecke'),
 ramp(48,70,-124,-110,0,4.2,'x','erde'),ramp(120,129,-104,-88,0,2.3,'x','erde'),ramp(129,139,-104,-88,2.3,0,'x','erde')];
const surf=(r,x,z)=>r.a+(r.b-r.a)*(r.d==='x'?clamp((x-r.x0)/(r.x1-r.x0),0,1):clamp((z-r.z0)/(r.z1-r.z0),0,1));
export const rampY=surf;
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
const MASS={stand:.14,basket:.06,pallet:.2,cone:.03,bin:.08,cart2:.12,pyramid:.12,plant:.06,table:.12,scooter:.07,cement:.16,barrow:.12,customer:.1,dixi:.22,box:.1,trolley:.12,sofa:.18,zwerg:.05};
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
function pick(R,L){return L[R()*L.length|0]}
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
export const CARS=[[0,1,'car'],[1.15,1,'car'],[2.5,1,'bus'],[3.9,1,'car'],[5.2,1,'car'],[.6,-1,'car'],[1.9,-1,'car'],[3.1,-1,'car'],[4.5,-1,'bus'],[5.7,-1,'car']].map(([a,d,k])=>({a,d,k,h:k==='bus'?2.9:1.45,c:k==='bus'?[-3,-1,1,3]:[-1,1],r:k==='bus'?1.3:1.15}));
export function carAt(c,t){const a=c.a+c.d*t*(c.k==='bus'?.038:.05),o=c.d*3.4,A=RING[0]+o,B=RING[1]+o,s=sin(a),k=cos(a),w=c.d*(c.k==='bus'?.038:.05),vx=-A*s*w,vz=B*k*w,l=Math.sqrt(vx*vx+vz*vz);return{x:A*k,z:B*s,vx,vz,dx:vx/l,dz:vz/l}}

/* ---------- Fahrphysik ---------- */
export const newRun=()=>({x:START.x,z:START.z,y:2.6,h:START.h,w:0,vx:8,vz:0,vy:0,t:0,n:0,pr:100,empty:false,fire:false,air:false,brake:false,wet:false,down:0,lean:0,tr:null,tb:0,combo:[],tricks:0,crashes:0,got:new Set,gone:new Set,ways:new Set,zone:'',safe:[],st:0,rec:[],rt:0,log:[],end:null,ev:[],hit:null,pad:0});
export const speed=p=>Math.sqrt(p.vx*p.vx+p.vz*p.vz);
export function floor(x,z,y){let f=ground(x,z);
  for(const b of SOLID)if(b.y1<=y+.45&&b.y1>f&&x>b.x0&&x<b.x1&&z>b.z0&&z<b.z1)f=b.y1;
  for(const r of RAMP)if(x>r.x0&&x<r.x1&&z>r.z0&&z<r.z1){const s=surf(r,x,z);if(s<=y+.45&&s>f)f=s}return f}
const R0=.62,HARD=13.5;
// Aufprall: n zeigt vom Hindernis weg
function bounce(p,nx,nz,pen,what,ux=0,uz=0){p.x+=nx*pen;p.z+=nz*pen;const vn=(p.vx-ux)*nx+(p.vz-uz)*nz;if(vn>=0)return;const hit=-vn;
  if(hit>HARD&&!p.end){p.hit={k:what.k,hit,nx,nz,o:what};p.crashes++;p.down=2.1;p.ev.push('crash');return}
  p.vx-=nx*vn*1.3;p.vz-=nz*vn*1.3;if(hit>3)p.ev.push('bump:'+Math.min(1,hit/HARD).toFixed(2));
  // an der Wand entlang drehen, damit man nicht hängen bleibt
  const fx=sin(p.h),fz=cos(p.h),fn=fx*nx+fz*nz;if(fn<0)p.h+=(fz*nx-fx*nz>0?1:-1)*Math.min(.02,-fn*.024)}
export function step(p,steer,fire,brake,trick){
  p.t+=DT;p.n++;
  if(p.down>0){p.down-=DT;p.fire=false;p.pr=Math.min(100,p.pr+25*DT);if(p.down<=0){const s=p.safe[0]||{x:START.x,z:START.z,y:2.6,h:START.h};Object.assign(p,{x:s.x,z:s.z,y:s.y,h:s.h,w:0,vx:0,vz:0,vy:0,air:false,down:0,tr:null,combo:[],safe:[s]});p.ev.push('up')}record(p);return}
  if(!fire)p.empty=false;p.fire=fire&&!p.empty&&p.pr>0;
  if(p.fire){p.pr-=26*DT;if(p.pr<=0){p.pr=0;p.empty=true;p.ev.push('empty')}}else p.pr=Math.min(100,p.pr+22*DT);
  p.brake=brake;
  const v0=speed(p);
  // Drehen: im Stand auf der Stelle, bei hohem Tempo weite Bögen
  const q=v0/9,rate=1.3+2.3/(1+q*q);p.w+=(steer*rate*(p.air?.75:1)-p.w)*Math.min(1,10*DT);p.h-=p.w*DT;
  const fx=sin(p.h),fz=cos(p.h),lx=fz,lz=-fx;let vf=p.vx*fx+p.vz*fz,vl=p.vx*lx+p.vz*lz;
  p.wet=!p.air&&p.y<WATER-.2;
  let a=0;if(p.fire)a+=p.air?10:16;
  if(!p.air){a-=vf*Math.abs(vf)*DRAG[p.y>ground(p.x,p.z)+.5?'dach':soil(p.x,p.z)]+(Math.abs(vf)>.2?Math.sign(vf)*.9:0);
    if(p.wet)a-=vf*1.5;
    if(brake)a+=vf>.6?-24:vf>-5?-9:0;else if(!p.fire&&vf<8.5)a+=vf<0?16:8*(vf<4?1-.8*Math.abs(steer):1); // voll eingeschlagen dreht man fast auf der Stelle
    const e=.7,g=floor(p.x+fx*e,p.z+fz*e,p.y+.2)-floor(p.x-fx*e,p.z-fz*e,p.y+.2);a-=G*.35*clamp(g/(2*e),-.5,.5);
    if(p.pad>0){p.pad-=DT;if(vf<35)a+=26}
    // Seitwärts rutscht der Stuhl, mit Schub mehr. Ein Teil des Schwungs geht in Fahrtrichtung über
    const k=Math.min(1,(brake?2.2:p.fire?3.6:5.4)*DT),d=vl*k;vl-=d;if(vf>2)vf+=Math.abs(d)*.45}
  else a-=vf*.02;
  vf=clamp(vf+a*DT,-7,36);vl=clamp(vl,-20,20);p.vx=vf*fx+vl*lx;p.vz=vf*fz+vl*lz;p.lean=vl;
  p.x+=p.vx*DT;p.z+=p.vz*DT;
  /* Wände, Rampenseiten, Rundes */
  const side=(b,y1)=>{if(p.y>=y1-.45||p.y+1.5<=(b.y0??-9))return;const nx=clamp(p.x,b.x0,b.x1),nz=clamp(p.z,b.z0,b.z1);let dx=p.x-nx,dz=p.z-nz;const d2=dx*dx+dz*dz;if(d2>=R0*R0)return;
    if(d2>1e-9){const d=Math.sqrt(d2);bounce(p,dx/d,dz/d,R0-d,b)}
    else{const e=[p.x-b.x0,b.x1-p.x,p.z-b.z0,b.z1-p.z],m=Math.min(...e),i=e.indexOf(m);bounce(p,i===0?-1:i===1?1:0,i===2?-1:i===3?1:0,m+R0,b)}};
  for(const b of SOLID){if(p.x<b.x0-1||p.x>b.x1+1||p.z<b.z0-1||p.z>b.z1+1)continue;side(b,b.y1);if(p.down>0)return;if(b.y0>0&&p.y<b.y0&&p.y+1.5>b.y0&&p.x>b.x0&&p.x<b.x1&&p.z>b.z0&&p.z<b.z1){p.y=b.y0-1.5;p.vy=Math.min(0,p.vy)}}
  for(const r of RAMP){if(p.x<r.x0-1||p.x>r.x1+1||p.z<r.z0-1||p.z>r.z1+1)continue;side(r,surf(r,clamp(p.x,r.x0,r.x1),clamp(p.z,r.z0,r.z1)));if(p.down>0)return}
  for(const c of ROUND){const dx=p.x-c.x,dz=p.z-c.z,r=c.r+R0,d2=dx*dx+dz*dz;if(d2<r*r&&p.y<c.h+ground(c.x,c.z)-.4){const d=Math.sqrt(d2)||1;bounce(p,dx/d,dz/d,r-d,c);if(p.down>0)return}}
  for(const c of CARS){const k=carAt(c,p.t);if(Math.abs(p.x-k.x)>6||Math.abs(p.z-k.z)>6||p.y>c.h-.3)continue;for(const o of c.c){const dx=p.x-k.x-k.dx*o,dz=p.z-k.z-k.dz*o,r=c.r+R0,d2=dx*dx+dz*dz;if(d2<r*r){const d=Math.sqrt(d2)||1;bounce(p,dx/d,dz/d,r-d,c,k.vx,k.vz);if(p.down>0)return;break}}}
  /* Stadtrand */
  {const ex=p.x/(EDGE[0]*EDGE[0]),ez=p.z/(EDGE[1]*EDGE[1]),E=p.x*ex+p.z*ez;if(E>1){const l=Math.sqrt(ex*ex+ez*ez);bounce(p,-ex/l,-ez/l,(E-1)/(2*l),{k:'hecke'});if(p.down>0)return}}
  PROP.forEach((o,i)=>{if(p.gone.has(i))return;const dx=p.x-o.x,dz=p.z-o.z,r=o.r+R0;if(dx*dx+dz*dz<r*r&&Math.abs(p.y-(o.y??ground(o.x,o.z)))<1.2){p.gone.add(i);p.vx*=1-o.m;p.vz*=1-o.m;p.ev.push('prop:'+i)}});
  /* Höhe wie im Tagesrennen: Schwung mitnehmen, an Kanten abheben */
  const f=floor(p.x,p.z,p.y);
  if(p.air){p.vy-=G*DT;p.y+=p.vy*DT;if(p.y<=f){p.y=f;p.air=false;land(p)}}
  else{const yb=p.y+(p.vy-G*DT)*DT;if(yb>f+.015){p.air=true;p.vy-=G*DT;p.y=yb}else if(f>p.y+.09){p.y+=.08;p.vy=clamp(lerp(p.vy,9.6,.5),-18,11)}else{p.vy=clamp(lerp(p.vy,(f-p.y)/DT,.5),-18,11);p.y=f}}
  if(p.wet&&!p.was){p.ev.push('splash')}p.was=p.wet;
  /* Tricks */
  p.tb=trick?.18:Math.max(0,p.tb-DT);
  if(p.air&&!p.tr&&p.tb>0){p.tb=0;const k=Math.abs(steer)>.3?Math.sign(steer):0;p.tr={k,t:0,d:k?.4:.52};p.ev.push('whoosh')}
  if(p.tr){p.tr.t+=DT;if(p.tr.t>=p.tr.d){p.combo.push(p.tr.k?1:0);p.tr=null}}
  CAN.forEach((c,i)=>{if(!p.got.has(i)&&Math.abs(p.x-c.x)<1.5&&Math.abs(p.z-c.z)<1.5&&Math.abs(p.y-c.y)<1.8){p.got.add(i);p.pr=100;p.empty=false;p.ev.push('can:'+i)}});
  if(!p.air&&p.pad<=0)for(const d of PAD)if(d.r?(p.x-d.x)**2+(p.z-d.z)**2<d.r*d.r&&fx*d.dx+fz*d.dz>.4:p.x>d.x0&&p.x<d.x1&&p.z>d.z0&&p.z<d.z1&&fx>.4){p.pad=.45;p.ev.push('pad');break}
  /* Orte */
  const w=place(p);if(w&&!p.ways.has(w)){p.ways.add(w);p.ev.push('way:'+w)}
  p.st+=DT;if(p.st>.25&&!p.air&&!p.wet){p.st=0;if(!SOLID.some(b=>p.y<b.y1-.45&&p.y+1.5>b.y0&&p.x>b.x0-1.6&&p.x<b.x1+1.6&&p.z>b.z0-1.6&&p.z<b.z1+1.6)&&!ROUND.some(c=>(p.x-c.x)**2+(p.z-c.z)**2<(c.r+1.7)**2)){p.safe.push({x:p.x,z:p.z,y:p.y,h:p.h});if(p.safe.length>4)p.safe.shift()}}
  record(p);
  if(p.x>HOME.gate&&p.x<HOME.gate+10&&Math.abs(p.z)<HOME.w){p.end='done';p.ev.push('done')}
}
function record(p){if(p.t>=p.rt){p.rt+=1/20;const q=p.tr?ease(p.tr.t/p.tr.d)*TAU:0;p.rec.push([+p.x.toFixed(2),+p.z.toFixed(2),+p.y.toFixed(2),+p.h.toFixed(3),p.fire?1:0,p.tr&&p.tr.k?+(q*p.tr.k).toFixed(2):0,p.tr&&!p.tr.k?+q.toFixed(2):0,p.down>0?1:0])}}
function place(p){const {x,z,y}=p,c=x-canalX(z);if(p.wet)return'bad';if(y>7.6&&x>-130&&x<-29&&z<-86&&z>-134)return'dach';if(p.air&&Math.abs(z)<56&&Math.abs(c)<6&&y>-.4)return'sprung';
  if(!p.air&&Math.abs(c)<10){if(Math.abs(z+68)<5)return'nord';if(Math.abs(z-94)<5)return'sued';if(Math.abs(z)>178)return'ring'}
  if(x>-146&&x<-104&&Math.abs(z)<38)return'markt';if(x>-140&&x<-70&&z>84&&z<104)return'gasse';if((x-HILL.x)**2+(z-HILL.z)**2<100)return'huegel';if(y>3.7&&z<-104&&x>74&&x<112&&z>-130)return'bau';if(y>3.7&&z<-115&&z>-119&&x>132&&x<151)return'balken';if(x>78&&x<130&&z>62&&z<122&&y<3)return'laden';return''}
// Name der Gegend für die Anzeige
export const area=(x,z)=>{if(onRing(x,z))return'Ringstraße';if(x<-250)return'Bürovorplatz';if(x>-174&&x<-76&&z>-41&&z<46)return'Marktplatz';if(x>-76&&x<-31&&Math.abs(z)<50)return'Rathaus';if(x>-200&&x<-31&&z<-84)return'Parkhaus';if(x>-240&&x<-31&&z>60)return'Altstadt';if(Math.abs(x-canalX(z))<17)return'Kanal';if(x>30&&x<173&&z<-80&&z>-138)return'Baustelle';if(x>46&&x<152&&z>60&&z<124)return'Supermarkt';if(x>16&&x<160&&z>-56&&z<46)return'Stadtpark';if(x>179&&x<206)return'Feierabendallee';return''};
function land(p){const s=Math.min(1,-p.vy/16);p.vy=0;p.ev.push('land:'+s.toFixed(2));if(p.tr&&p.tr.t>p.tr.d*.78){p.combo.push(p.tr.k?1:0);p.tr=null}
  if(p.tr){p.vx*=.72;p.vz*=.72;p.tr=null;p.combo=[];p.ev.push('fumble')}else if(p.combo.length){const n=p.combo.length,v=speed(p),k=v>1?Math.min(36,v+2.6*n)/v:1;p.tricks+=n;p.vx*=k;p.vz*=k;p.pr=Math.min(100,p.pr+35*n);p.empty=false;p.ev.push('trick:'+p.combo.join(''));p.combo=[]}}
/* ---------- Eingaben als Protokoll, wie im Tagesrennen: je 2 Takte ein Wert ---------- */
export const code=(s,f,b,t)=>(Math.round(clamp(s,-1,1)*20)+20)*8+(f?4:0)+(b?2:0)+(t?1:0);
export const drive=(p,c)=>step(p,((c>>3)-20)/20,!!(c&4),!!(c&2),!!(c&1)&&p.n%2===0);
// Fährt eine Liste von Wegpunkten ab. Für Tests und als Beispiel
export function pilot(p,route,mem){const q=route[mem.i]||route.at(-1),dx=q[0]-p.x,dz=q[1]-p.z,d=Math.hypot(dx,dz),v=speed(p);if(d<(q[2]||7)&&mem.i<route.length-1){mem.i++;return pilot(p,route,mem)}
  let e=Math.atan2(dx,dz)-p.h;e-=Math.round(e/TAU)*TAU;const n=route[mem.i+1];let turn=0;if(n){let g=Math.atan2(n[0]-q[0],n[1]-q[1])-Math.atan2(dx,dz);g-=Math.round(g/TAU)*TAU;turn=Math.abs(g)}
  const lim=turn>.5&&d<v*1.1?15:99;return[clamp(-e*2.4,-1,1),Math.abs(e)<.45&&v<lim&&(mem.f=mem.f?p.pr>3:p.pr>35),Math.abs(e)>1.3&&v>9||v>lim+3,false]}
