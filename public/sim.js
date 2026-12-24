// Fahrphysik und Bausteine für Karten, ohne Bild. Spiel und Server benutzen dieselbe Datei: der Server rechnet damit jeden Lauf nach.
// Die Karten selbst liegen in karten/. use(karte) schaltet um, die exportierten Werte ändern sich dann mit.
// Achsen: x von West (Büro) nach Ost (Zuhause), z von Nord nach Süd, y nach oben. Blickwinkel h: 0 schaut nach +z, Viertelkreis nach +x.
export const clamp=(v,a,b)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t, ease=t=>t*t*(3-2*t);
export const rng=seed=>()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
// Eigener Sinus: rechnet in jedem Browser auf das letzte Bit gleich, damit Läufe später auch auf dem Server nachfahrbar sind
export const PI=3.141592653589793,TAU=2*PI;
export const sin=x=>{x-=Math.round(x/TAU)*TAU;if(x>PI/2)x=PI-x;else if(x<-PI/2)x=-PI-x;const q=x*x;return x*(1+q*(-1/6+q*(1/120+q*(-1/5040+q/362880))))},cos=x=>sin(x+PI/2);
export const DT=1/120,G=23;
/* ---------- Bausteine für Karten ---------- */
// Fester Kasten: Oberkante y1, Art, Unterkante y0. Oben kann man fahren, wenn man hinkommt
export const box=(x0,x1,z0,z1,y1,k,y0=-2)=>({x0,x1,z0,z1,y0,y1,k});
// Rampe: steigt in Richtung d ('x' oder 'z') von a auf b
export const ramp=(x0,x1,z0,z1,a,b,d='x',k='rampe')=>({x0,x1,z0,z1,a,b,d,k});
export const rampY=(r,x,z)=>r.a+(r.b-r.a)*(r.d==='x'?clamp((x-r.x0)/(r.x1-r.x0),0,1):clamp((z-r.z0)/(r.z1-r.z0),0,1));
export const pick=(R,L)=>L[R()*L.length|0];
// Kleinkram, der einfach wegfliegt. Masse bremst
export const MASS={stand:.14,basket:.06,pallet:.2,cone:.03,bin:.08,cart2:.12,pyramid:.12,plant:.06,table:.12,scooter:.07,cement:.16,barrow:.12,customer:.1,dixi:.22,box:.1,trolley:.12,sofa:.18,zwerg:.05,koffer:.04,schild:.05,skier:.1,schneemann:.07,boss:.12,schlitten:.05,waesche:.04,lampe:.07,antenne:.04,taube:.02,dreieck:.02,stuhl:.04,grill:.08,kuh:.2,pfosten:.02,bake:.04,schranke:.03,dose:.02,mast:.07,klammer:.02,knuell:.03,zwecke:.03,radier:.05,bonbon:.03,wuerfel2:.05,fussel:.01,maus:.05,knopf:.03,figur:.04,domino:.03,rentier:.1,zucker:.03,schneeball:.03,lebmann:.04,paeckchen:.03,skifahrer:.1,christbaum:.06,laternchen:.05,tanne2:.05,steinchen:.03,staub:.01,kruemel:.04};
export const prop=(k,x,z,a=0,y)=>({k,x,z,r:['stand','pallet','table'].includes(k)?.85:.55,m:MASS[k],a,...(y===undefined?{}:{y})});
// Rand als Rechteck mit runden Ecken
export const frame=(x0,x1,z0,z1,r)=>(x,z)=>{const mx=(x0+x1)/2,mz=(z0+z1)/2,ax=(x1-x0)/2-r,az=(z1-z0)/2-r,dx=x-mx,dz=z-mz,qx=Math.abs(dx)-ax,qz=Math.abs(dz)-az;if(qx<=0&&qz<=0)return null;
  if(qx>0&&qz>0){const d=Math.sqrt(qx*qx+qz*qz);return d>r?[-(dx<0?-qx:qx)/d,-(dz<0?-qz:qz)/d,d-r]:null}return qx>qz?(qx>r?[dx<0?1:-1,0,qx-r]:null):(qz>r?[0,dz<0?1:-1,qz-r]:null)};
// Fährt eine geschlossene Strecke aus Punkten mit festem Tempo ab
export function loop(pts,v,off=0){const L=[];let sum=0;pts.forEach((p,i)=>{const q=pts[(i+1)%pts.length],dx=q[0]-p[0],dz=q[1]-p[1],l=Math.sqrt(dx*dx+dz*dz);L.push({x:p[0],z:p[1],dx:dx/l,dz:dz/l,l,s:sum});sum+=l});
  return t=>{let s=(t*v+off*sum)%sum;if(s<0)s+=sum;let e=L[0];for(const q of L)if(s>=q.s)e=q;const d=s-e.s;return{x:e.x+e.dx*d,z:e.z+e.dz*d,vx:e.dx*v,vz:e.dz*v,dx:e.dx,dz:e.dz}}}
export const mover=(k,at,h,c,r,pts=null)=>{const reach=Math.max(...c.map(Math.abs))+r+2,X=pts?.map(q=>q[0]),Z=pts?.map(q=>q[1]);
  // Rechteck, in dem er unterwegs ist: wer weit weg ist, muss ihn nicht ausrechnen
  return{k,at,h,c,r,reach,hang:false,x0:X?Math.min(...X)-reach:-1e9,x1:X?Math.max(...X)+reach:1e9,z0:Z?Math.min(...Z)-reach:-1e9,z1:Z?Math.max(...Z)+reach:1e9}};
export const NORMAL={thrust:16,jet:10,push:8,cruise:8.5,vmax:36,pad:35,kick:26,slope:.35,side:0,turn:[1.3,2.3,9],hard:13.5,down:2.1,use:26,regen:22,bend:15,climb:0,wind:0,druck:0,tief:-18,sprung:10.2,kante:0,g:1};

/* ---------- Die aktive Karte ---------- */
// Gibt es für die Ansicht: Karte, Start, Ziel, Hindernisse, Orte …
export let GF=G; // Schwerkraft beim Fallen: PHYS.g=.6 heißt 60 %, alles fliegt weiter und höher. Hänge ziehen wie immer
export let M,START,HOME,SOLID,RAMP,ROUND,PROP,CAN,PAD,DREH,PLACE,IDS,CARS,DRAG,GRIP,ABSPRUNG,PHYS,WATER,CPS,ground,soil,edge,place,area;
// Fahrtempo: 0.8 = man fährt überall genau 80 % so schnell, wie die Karten es angeben. Schwerkraft, Absprung, Flips und Lenkgefühl bleiben gleich.
// Achtung: Wer das ändert, muss alle Karten neu einfahren (npm run karte <id>) und FASSUNG in karten.js hochzählen, alte Läufe passen dann nicht mehr
export const FAHRT=.8;
const drosseln=P=>{const o={...P,turn:[P.turn[0],P.turn[1],P.turn[2]*FAHRT],wind:P.wind/FAHRT};for(const k of['thrust','jet','push','cruise','vmax','pad','kick','slope','side','hard','bend'])o[k]=P[k]*FAHRT;return o};
export function use(m){M=m;({START,HOME,SOLID,RAMP,ROUND,PROP,CAN,PAD,PLACE,CARS,ground,soil,edge,place,area}=m);DRAG=Object.fromEntries(Object.entries(m.DRAG).map(([k,v])=>[k,v/FAHRT]));GRIP=m.GRIP||{};PHYS=drosseln({...NORMAL,...m.PHYS});GF=G*PHYS.g;WATER=m.WATER??-99;CPS=m.CPS||[];DREH=m.DREH||[];ABSPRUNG=m.ABSPRUNG||{};IDS=Object.keys(PLACE);gitter()}
const surf=rampY;
// Nachschlagegitter: zu jedem Feld von 14 Metern alles, was dort im Weg sein kann. Hält auch große Karten mit tausend Häusern schnell
const FELD=14,LEER={s:[],r:[],o:[],c:[],p:[],d:[],q:[]},FERTIG=new WeakMap;let NAH=new Map;
export const nah=(x,z)=>NAH.get(Math.floor(x/FELD)*4096+Math.floor(z/FELD))||LEER;
function gitter(){if(FERTIG.has(M)){NAH=FERTIG.get(M);return}FERTIG.set(M,NAH=new Map);const put=(k,q,x0,x1,z0,z1)=>{for(let a=Math.floor(x0/FELD);a<=Math.floor(x1/FELD);a++)for(let b=Math.floor(z0/FELD);b<=Math.floor(z1/FELD);b++){const i=a*4096+b;let g=NAH.get(i);if(!g)NAH.set(i,g={s:[],r:[],o:[],c:[],p:[],d:[],q:[]});g[k].push(q)}},rund=(k,q,x,z,r)=>put(k,q,x-r,x+r,z-r,z+r);
  for(const b of SOLID)put('s',b,b.x0-2,b.x1+2,b.z0-2,b.z1+2);for(const b of RAMP)put('r',b,b.x0-2,b.x1+2,b.z0-2,b.z1+2);for(const c of ROUND)rund('o',c,c.x,c.z,c.r+2);for(const q of DREH){q.co=cos(q.w);q.si=sin(q.w);rund('q',q,q.x,q.z,Math.sqrt(q.hx*q.hx+q.hz*q.hz)+2)}
  CAN.forEach((c,i)=>rund('c',i,c.x,c.z,2));PROP.forEach((o,i)=>rund('p',i,o.x,o.z,2));for(const d of PAD)if(d.r)rund('d',d,d.x,d.z,d.r+1);else put('d',d,d.x0,d.x1,d.z0,d.z1)}

// Gedrehte Kästen (DREH): Mitte x,z, halbe Maße hx,hz, Winkel w wie beim Zeichnen, Traufe y1, Satteldach mit First längs, g Meter höher
export const drehOrt=(q,x,z)=>{const dx=x-q.x,dz=z-q.z;return[dx*q.co-dz*q.si,dx*q.si+dz*q.co]},drehY=(q,lz)=>q.y1+(q.g||0)*(1-Math.min(1,Math.abs(lz)/q.hz));
/* ---------- Fahrphysik ---------- */
export const newRun=()=>({x:START.x,z:START.z,y:START.y,h:START.h,w:0,vx:8*FAHRT*sin(START.h),vz:8*FAHRT*cos(START.h),vy:0,t:0,n:0,pr:100,empty:false,fire:false,air:false,brake:false,wet:false,down:0,lean:0,tr:null,tb:0,rw:0,la:-1,jb:0,ab:0,js:false,combo:[],tricks:0,crashes:0,got:new Set,gone:new Set,ways:new Set,cp:0,cpt:[],zu:0,zone:'',safe:[],st:0,rec:[],rt:0,log:[],end:null,ev:[],hit:null,pad:0,quiet:false});
export const speed=p=>Math.sqrt(p.vx*p.vx+p.vz*p.vz);
export function floor(x,z,y){let f=ground(x,z);const N=nah(x,z);
  for(const b of N.s)if(b.y1<=y+.45&&b.y1>f&&x>b.x0&&x<b.x1&&z>b.z0&&z<b.z1)f=b.y1;
  for(const r of N.r)if(x>r.x0&&x<r.x1&&z>r.z0&&z<r.z1){const s=surf(r,x,z);if(s<=y+.45&&s>f)f=s}
  for(const q of N.q){const [a,b]=drehOrt(q,x,z);if(a>-q.hx&&a<q.hx&&b>-q.hz&&b<q.hz){const s=drehY(q,b);if(s<=y+.45&&s>f)f=s}}return f}
const R0=.62;
// Aufprall: n zeigt vom Hindernis weg
function bounce(p,nx,nz,pen,what,ux=0,uz=0){p.x+=nx*pen;p.z+=nz*pen;const vn=(p.vx-ux)*nx+(p.vz-uz)*nz;if(vn>=0)return;const hit=-vn;
  if(hit>PHYS.hard&&!p.end){p.hit={k:what.k,hit,nx,nz,o:what};p.crashes++;p.down=PHYS.down;p.wurf=abwurf(p,what);p.ev.push('crash');return}
  p.vx-=nx*vn*1.3;p.vz-=nz*vn*1.3;if(hit>3)p.ev.push('bump:'+Math.min(1,hit/PHYS.hard).toFixed(2));
  // an der Wand entlang drehen, damit man nicht hängen bleibt
  const fx=sin(p.h),fz=cos(p.h),fn=fx*nx+fz*nz;if(fn<0)p.h+=(fz*nx-fx*nz>0?1:-1)*Math.min(.02,-fn*.024)}
// Decken: Wer von unten gegen eine Brücke springt, stößt sich nur den Kopf
// dick = so stark ist eine schräge Platte. Ihre Unterseite läuft dann parallel zur Oberseite, ohne dick gilt die waagerechte Unterkante y0
export const unten=(b,x,z)=>b.dick===undefined?b.y0??-9:rampY(b,x,z)-b.dick;
function kopf(p,b){if(!PHYS.decke||p.x<=b.x0||p.x>=b.x1||p.z<=b.z0||p.z>=b.z1)return false;const u=unten(b,p.x,p.z);if(!(u>0)||p.y>=u-.3||p.y+1.5<=u||u-floor(p.x,p.z,p.y)<2)return false;p.y=u-1.5;p.vy=Math.min(0,p.vy);return true}
/* Sturz: Der Fahrer fliegt ohne Stuhl weiter. Gerechnet wird nur ein Punkt, damit Spiel und Server gleich entscheiden, ob er so ins Ziel fliegt */
function abwurf(p,o){const top=o.hx!==undefined?drehY(o,clamp(drehOrt(o,p.x,p.z)[1],-o.hz,o.hz)):o.x0!==undefined?(o.y1??rampY(o,clamp(p.x,o.x0,o.x1),clamp(p.z,o.z0,o.z1))):o.h!==undefined&&o.x!==undefined?o.h+(o.y??ground(o.x,o.z)):p.y+1.5,rund=o.r!==undefined&&o.x!==undefined,f=top-p.y<1.6?.7:rund?.6:.42;
  return{x:p.x,y:p.y+.5,z:p.z,vx:p.vx*f,vy:Math.max(0,Math.min(6,p.vy))+(top-p.y<1.6?6:7),vz:p.vz*f,o}}
function fliegen(p){const w=p.wurf,x0=w.x,z0=w.z;w.vy-=GF*DT;w.x+=w.vx*DT;w.z+=w.vz*DT;w.y+=w.vy*DT;const N=nah(w.x,w.z);
  const wand=(b,top)=>{if(b===w.o&&top-w.y<1.6||w.x<=b.x0||w.x>=b.x1||w.z<=b.z0||w.z>=b.z1||w.y>=top||w.y+.6<=unten(b,w.x,w.z))return;if(top-w.y<.9){w.y=top;return}if(x0<=b.x0||x0>=b.x1){w.x=x0;w.vx*=-.25}else{w.z=z0;w.vz*=-.25}};
  for(const b of N.s)wand(b,b.y1);for(const r of N.r)wand(r,rampY(r,clamp(w.x,r.x0,r.x1),clamp(w.z,r.z0,r.z1)));
  for(const q of N.q){const [a,b]=drehOrt(q,w.x,w.z);if(a<=-q.hx||a>=q.hx||b<=-q.hz||b>=q.hz)continue;const top=drehY(q,b);if(q===w.o&&top-w.y<1.6||w.y>=top)continue;if(top-w.y<.9){w.y=top;continue}w.x=x0;w.z=z0;w.vx*=-.25;w.vz*=-.25}
  const f=floor(w.x,w.z,w.y+.3);if(w.y<=f){w.y=f;w.vy=w.vy<-4?-w.vy*.34:0;const v=Math.sqrt(w.vx*w.vx+w.vz*w.vz),k=v>0?Math.max(0,v-13*DT)/v:0;w.vx*=k;w.vz*=k}
  const e=edge(w.x,w.z);if(e){w.x=x0;w.z=z0;w.vx=w.vz=0}
  if(p.cp>=CPS.length&&w.x>HOME.gate&&w.x<HOME.gate+10&&Math.abs(w.z-(HOME.z||0))<HOME.w+1.3){Object.assign(p,{x:w.x,y:w.y,z:w.z,vx:w.vx,vy:w.vy,vz:w.vz,down:0,flug:true,end:'done'});p.ev.push('done');return true}
  // Kurz vor dem Tor darf er zu Ende rutschen, bevor er wieder aufsteht
  if(p.down<=DT&&w.vx>2.5&&w.x>HOME.gate-45&&w.x<HOME.gate)p.down=DT*2;return false}
export function step(p,steer,fire,brake,trick){
  p.t+=DT;p.n++;
  if(p.down>0){if(p.wurf&&fliegen(p)){record(p);return}p.down-=DT;p.fire=false;p.pr=Math.min(100,p.pr+25*DT);if(p.down<=0){const s=p.safe[0]||START;Object.assign(p,{x:s.x,z:s.z,y:s.y,h:s.h,w:0,vx:0,vz:0,vy:0,air:false,down:0,wurf:null,tr:null,combo:[],safe:[s]});p.ev.push('up')}record(p);return}
  if(!fire)p.empty=false;p.fire=fire&&!p.empty&&p.pr>0;
  if(p.fire){p.pr-=PHYS.use*DT;if(p.pr<=0){p.pr=0;p.empty=true;p.ev.push('empty')}}else p.pr=Math.min(100,p.pr+PHYS.regen*DT);
  p.brake=brake;
  const v0=speed(p);
  // Drehen: im Stand auf der Stelle, bei hohem Tempo weite Bögen
  const q=v0/PHYS.turn[2],rate=PHYS.turn[0]+PHYS.turn[1]/(1+q*q);p.w+=(steer*rate*(p.air?.75:1)-p.w)*Math.min(1,10*DT);p.h-=p.w*DT;
  const fx=sin(p.h),fz=cos(p.h),lx=fz,lz=-fx;let vf=p.vx*fx+p.vz*fz,vl=p.vx*lx+p.vz*lz;
  p.wet=!p.air&&p.y<WATER-.2;
  let a=0;if(p.fire)a+=p.air?PHYS.jet:PHYS.thrust;const on=p.y>ground(p.x,p.z)+.5?'dach':soil(p.x,p.z);p.soil=on;
  if(!p.air){a-=vf*Math.abs(vf)*DRAG[on]+(Math.abs(vf)>.2?Math.sign(vf)*.9:0);
    if(p.wet)a-=vf*1.5;
    if(brake)a+=vf>.6?-24:vf>-5?-9:0;else if(!p.fire&&vf<PHYS.cruise)a+=vf<0?16:PHYS.push*(vf<4?1-.8*Math.abs(steer):1); // voll eingeschlagen dreht man fast auf der Stelle
    const e=.7,g=floor(p.x+fx*e,p.z+fz*e,p.y+.2)-floor(p.x-fx*e,p.z-fz*e,p.y+.2);a-=G*PHYS.slope*clamp(g/(2*e),-.5,.5);
    if(PHYS.side){const c=floor(p.x+lx*e,p.z+lz*e,p.y+.2)-floor(p.x-lx*e,p.z-lz*e,p.y+.2);vl-=G*PHYS.side*clamp(c/(2*e),-.6,.6)*DT} // Querneigung zieht zur Seite
    if(p.pad>0){p.pad-=DT;if(vf<PHYS.pad)a+=PHYS.kick}
    // Seitwärts rutscht der Stuhl, mit Schub mehr. Ein Teil des Schwungs geht in Fahrtrichtung über
    const k=Math.min(1,(brake?2.2:p.fire?3.6:5.4)*(GRIP[on]??1)*DT),d=vl*k;vl-=d;if(vf>2)vf+=Math.abs(d)*.45}
  else{a-=vf*.02;if(PHYS.wind)a-=vf*Math.abs(vf)*PHYS.wind}
  if(PHYS.kipp){const [kx,kz]=PHYS.kipp;vf+=(kx*fx+kz*fz)*DT;vl+=(kx*lx+kz*lz)*DT} // Alles steht schief: die Schwerkraft zieht auch auf ebenem Boden
  vf=clamp(vf+a*DT,-7,PHYS.vmax);vl=clamp(vl,-20,20);p.vx=vf*fx+vl*lx;p.vz=vf*fz+vl*lz;p.lean=vl;
  p.x+=p.vx*DT;p.z+=p.vz*DT;
  /* Wände, Rampenseiten, Rundes */
  // Wer nur knapp gegen eine Unterkante kommt, verunglückt nicht: kopf() drückt ihn im nächsten Schritt darunter
  const N=nah(p.x,p.z),side=(b,y1)=>{const nx=clamp(p.x,b.x0,b.x1),nz=clamp(p.z,b.z0,b.z1);if(p.y>=y1-.45||p.y+1.5<=(b.dick===undefined?b.y0??-9:unten(b,nx,nz))+(PHYS.decke?.7:0))return;let dx=p.x-nx,dz=p.z-nz;const d2=dx*dx+dz*dz;if(d2>=R0*R0)return;
    // Knapp unter der Kante: der Stuhl zieht sich noch hoch
    if(PHYS.kante&&p.vy>-10&&p.y>y1-(p.air?PHYS.kante:.75)&&p.vx*dx+p.vz*dz<=0){if(p.y<y1-.5)p.ev.push('kante');p.y=y1+.02;p.vy=Math.max(p.vy,1.5);p.air=true;p.vx*=.95;p.vz*=.95;return}
    if(d2>1e-9){const d=Math.sqrt(d2);bounce(p,dx/d,dz/d,R0-d,b)}
    else{const e=[p.x-b.x0,b.x1-p.x,p.z-b.z0,b.z1-p.z],m=Math.min(...e),i=e.indexOf(m);bounce(p,i===0?-1:i===1?1:0,i===2?-1:i===3?1:0,m+R0,b)}};
  for(const b of N.s){if(p.x<b.x0-1||p.x>b.x1+1||p.z<b.z0-1||p.z>b.z1+1||kopf(p,b))continue;side(b,b.y1);if(p.down>0)return;if(b.y0>0&&p.y<b.y0&&p.y+1.5>b.y0&&p.x>b.x0&&p.x<b.x1&&p.z>b.z0&&p.z<b.z1){p.y=b.y0-1.5;p.vy=Math.min(0,p.vy)}}
  for(const r of N.r){if(p.x<r.x0-1||p.x>r.x1+1||p.z<r.z0-1||p.z>r.z1+1||kopf(p,r))continue;side(r,surf(r,clamp(p.x,r.x0,r.x1),clamp(p.z,r.z0,r.z1)));if(p.down>0)return}
  for(const q of N.q){const [a,b]=drehOrt(q,p.x,p.z),na=clamp(a,-q.hx,q.hx),nb=clamp(b,-q.hz,q.hz),da=a-na,db=b-nb,d2=da*da+db*db,y1=drehY(q,nb);if(d2>=R0*R0||p.y>=y1-.45)continue;
    let ka,kb,pen;if(d2>1e-9){const d=Math.sqrt(d2);ka=da/d;kb=db/d;pen=R0-d}else{const e=[a+q.hx,q.hx-a,b+q.hz,q.hz-b],m=Math.min(...e),i=e.indexOf(m);ka=i===0?-1:i===1?1:0;kb=i===2?-1:i===3?1:0;pen=m+R0}
    const nx=ka*q.co+kb*q.si,nz=-ka*q.si+kb*q.co;if(PHYS.kante&&p.vy>-10&&p.y>y1-(p.air?PHYS.kante:.75)&&p.vx*nx+p.vz*nz<=0){if(p.y<y1-.5)p.ev.push('kante');p.y=y1+.02;p.vy=Math.max(p.vy,1.5);p.air=true;p.vx*=.95;p.vz*=.95;continue}
    bounce(p,nx,nz,pen,q);if(p.down>0)return}
  for(const c of N.o){const dx=p.x-c.x,dz=p.z-c.z,r=c.r+R0,d2=dx*dx+dz*dz;if(d2<r*r&&p.y<c.h+(c.y??ground(c.x,c.z))-.4&&(c.y===undefined||p.y+1.5>c.y)){const d=Math.sqrt(d2)||1;bounce(p,dx/d,dz/d,r-d,c);if(p.down>0)return}}
  for(const c of CARS){if(p.x<c.x0||p.x>c.x1||p.z<c.z0||p.z>c.z1)continue;const k=c.at(p.t);if(Math.abs(p.x-k.x)>c.reach||Math.abs(p.z-k.z)>c.reach)continue;const ky=c.hang?ground(k.x,k.z):k.y||0;if(p.y>ky+c.h-.3||p.y+1.5<ky)continue;for(const o of c.c){const dx=p.x-k.x-k.dx*o,dz=p.z-k.z-k.dz*o,r=c.r+R0,d2=dx*dx+dz*dz;if(d2<r*r){const d=Math.sqrt(d2)||1;bounce(p,dx/d,dz/d,r-d,c,k.vx,k.vz);if(p.down>0)return;break}}}
  /* Stadtrand */
  {const e=edge(p.x,p.z);if(e){bounce(p,e[0],e[1],e[2],{k:'hecke'});if(p.down>0)return}}
  for(const i of N.p){const o=PROP[i];if(p.gone.has(i))continue;const dx=p.x-o.x,dz=p.z-o.z,r=o.r+R0;if(dx*dx+dz*dz<r*r&&Math.abs(p.y-(o.y??ground(o.x,o.z)))<1.2){p.gone.add(i);p.vx*=1-o.m;p.vz*=1-o.m;p.ev.push('prop:'+i)}}
  /* Höhe wie im Tagesrennen: Schwung mitnehmen, an Kanten abheben */
  const f=floor(p.x,p.z,p.y);
  if(p.air){p.vy-=GF*DT;p.y+=p.vy*DT;if(p.y<=f){p.y=f;p.air=false;const h=PHYS.druck?hang(p):0;land(p,h);p.vy=h}}
  else{const yb=p.y+(p.vy-(GF+PHYS.druck)*DT)*DT;if(yb>f+.015){p.air=true;p.vy-=GF*DT;p.y=PHYS.druck?p.y+p.vy*DT:yb}else if(f>p.y+.09){p.y+=Math.max(.08,(f-p.y)*PHYS.climb);p.vy=clamp(lerp(p.vy,9.6,.5),PHYS.tief,11)}else{p.vy=clamp(lerp(p.vy,(f-p.y)/DT,.5),PHYS.tief,11);p.y=f}}
  if(p.wet&&!p.was){p.ev.push('splash')}p.was=p.wet;
  /* Tricks */
  // Ein Knopf für beides: am Boden springen, in der Luft drehen. Kurz vor der Landung gedrückt, wird es der nächste Sprung
  p.ab=p.air?p.ab+DT:0;if(!p.air)p.js=false;p.jb=Math.max(0,p.jb-DT);const boden=!p.air||p.ab<.15&&!p.js;
  if(trick&&boden)p.jb=.12;else if(trick&&!p.tr&&p.vy<0&&p.y-f<-p.vy*.16){p.jb=.2;trick=false}
  if(p.jb>0&&boden){p.vy=Math.min(17,Math.max(p.vy,-7)+PHYS.sprung*(p.wet?.6:ABSPRUNG[p.soil]??1));p.air=p.js=true;p.jb=p.tb=0;p.ab=1;trick=false;p.ev.push('sprung')}
  if(trick)p.rw=brake?4:0; // Trick mit Bremse (runterziehen) dreht rückwärts
  p.tb=trick?.18:Math.max(0,p.tb-DT);
  if(p.air&&!p.tr&&p.tb>0){p.tb=0;const k=Math.abs(steer)>.3?Math.sign(steer):0;
    // Welcher Flip es wird, entscheidet der Zufall. Er hängt am Zeitpunkt, damit Replay und Geister denselben zeigen: 0 bis 3 vorwärts, 4 bis 7 rückwärts
    let v=p.n*2654435761>>>0>>>30;if(v===p.la)v=v+1&3;p.la=v;p.tr={k,t:0,d:k?.4:.52,art:p.rw+v};p.ev.push('whoosh:'+(k?'':p.tr.art))}
  if(p.tr){p.tr.t+=DT;if(p.tr.t>=p.tr.d){p.combo.push(p.tr.k?1:0);p.tr=null}}
  for(const i of N.c){const c=CAN[i];if(!p.got.has(i)&&Math.abs(p.x-c.x)<1.5&&Math.abs(p.z-c.z)<1.5&&Math.abs(p.y-c.y)<1.8){p.got.add(i);p.pr=100;p.empty=false;p.ev.push('can:'+i)}}
  if(!p.air&&p.pad<=0)for(const d of N.d)if((d.y===undefined||Math.abs(p.y-d.y)<1.2)&&(d.r?(p.x-d.x)**2+(p.z-d.z)**2<d.r*d.r&&(d.hoch||fx*d.dx+fz*d.dz>.4):p.x>d.x0&&p.x<d.x1&&p.z>d.z0&&p.z<d.z1&&fx>.4)){if(d.hoch){p.vy=d.hoch;p.air=p.js=true;p.ab=1;p.pad=.1;p.ev.push('feder');break}p.pad=.45;p.ev.push('pad');break}
  /* Orte */
  const w=place(p);if(w&&!p.ways.has(w)){p.ways.add(w);p.ev.push('way:'+w)}
  p.st+=DT;if(p.st>.25&&!p.air&&!p.wet){p.st=0;if(!N.s.some(b=>p.y<b.y1-.45&&p.y+1.5>b.y0&&p.x>b.x0-1.6&&p.x<b.x1+1.6&&p.z>b.z0-1.6&&p.z<b.z1+1.6)&&!N.q.some(q=>p.y<q.y1-.45&&(p.x-q.x)**2+(p.z-q.z)**2<(q.hx+1.8)**2)&&!N.o.some(c=>(p.x-c.x)**2+(p.z-c.z)**2<(c.r+1.7)**2)){p.safe.push({x:p.x,z:p.z,y:p.y,h:p.h});if(p.safe.length>4)p.safe.shift()}}
  // Checkpoints: der Reihe nach, egal in welcher Höhe. Zu Hause geht die Tür erst auf, wenn alle geschafft sind
  if(p.cp<CPS.length){const c=CPS[p.cp];if((p.x-c.x)*(p.x-c.x)+(p.z-c.z)*(p.z-c.z)<c.r*c.r){p.cp++;p.cpt.push(p.t);p.ev.push('cp:'+p.cp)}}
  record(p);
  if(p.x>HOME.gate&&p.x<HOME.gate+10&&Math.abs(p.z-(HOME.z||0))<HOME.w){if(p.cp>=CPS.length){p.end='done';p.ev.push('done')}else if(p.t>p.zu){p.zu=p.t+2;p.ev.push('zu')}}
}
function record(p){if(p.quiet)return;if(p.t>=p.rt){p.rt+=1/20;const q=p.tr?ease(p.tr.t/p.tr.d)*TAU:0;p.rec.push([+p.x.toFixed(2),+p.z.toFixed(2),+p.y.toFixed(2),+p.h.toFixed(3),p.fire?1:0,p.tr&&p.tr.k?+(q*p.tr.k).toFixed(2):0,p.tr&&!p.tr.k?+q.toFixed(2):0,p.down>0?1:0,p.tr?.art||0])}}
// Wie schnell der Boden unter einem wegfällt. Damit bleibt man nach der Landung am Hang, statt weiterzuhüpfen
function hang(p){const e=.03;return clamp((floor(p.x+p.vx*e,p.z+p.vz*e,p.y+.2)-floor(p.x,p.z,p.y+.2))/e,PHYS.tief,8)}
function land(p,h=0){const s=clamp((h-p.vy)/16,0,1);p.vy=0;p.ev.push('land:'+s.toFixed(2));if(p.tr&&p.tr.t>p.tr.d*.78){p.combo.push(p.tr.k?1:0);p.tr=null}
  if(p.tr){p.vx*=.72;p.vz*=.72;p.tr=null;p.combo=[];p.ev.push('fumble')}else if(p.combo.length){const n=p.combo.length,v=speed(p),k=v>1?Math.min(PHYS.vmax,v+2.6*FAHRT*n)/v:1;p.tricks+=n;p.vx*=k;p.vz*=k;p.pr=Math.min(100,p.pr+35*n);p.empty=false;p.ev.push('trick:'+p.combo.join(''));p.combo=[]}}
/* ---------- Eingaben als Protokoll: daraus lässt sich jeder Lauf exakt nachrechnen ---------- */
// Je 2 Takte ein Wert: (Lenkung -20..20 + 20)*8 + Löscher*4 + Bremse*2 + Sprung oder Trick
export const code=(s,f,b,t)=>(Math.round(clamp(s,-1,1)*20)+20)*8+(f?4:0)+(b?2:0)+(t?1:0);
export const drive=(p,c)=>step(p,((c>>3)-20)/20,!!(c&4),!!(c&2),!!(c&1)&&p.n%2===0);
export const ZU_LANG=120; // Sekunden. Wer länger braucht, darf weiterfahren, aber die Zeit zählt nicht mehr
export const enc=L=>{let o='';for(let i=0;i<L.length;){let j=i;while(j<L.length&&L[j]===L[i]&&j-i<1295)j++;o+=L[i].toString(36).padStart(2,'0')+(j-i).toString(36).padStart(2,'0');i=j}return o};
const valid=s=>typeof s==='string'&&s.length>0&&s.length<=60000&&s.length%4===0&&/^[0-9a-z]+$/.test(s);
export const dec=s=>{const o=[];for(let i=0;i<s.length;i+=4){const k=parseInt(s.slice(i,i+2),36);for(let n=parseInt(s.slice(i+2,i+4),36);n>0;n--)o.push(k)}return o};
// Spielt ein Protokoll auf der aktiven Karte nach und liefert den Lauf, auch wenn er nicht im Ziel endet. null = Unsinn oder zu lang
export function replay(s,quiet=false){if(!valid(s))return null;const p=newRun();p.quiet=quiet;
  for(let i=0;i<s.length&&!p.end;i+=4){const k=parseInt(s.slice(i,i+2),36),n=parseInt(s.slice(i+2,i+4),36);if(k>327||!n)return null;for(let j=0;j<n&&!p.end;j++){if(p.t>ZU_LANG)return null;drive(p,k);if(!p.end)drive(p,k)}if(quiet)p.ev.length=0}p.ev=[];return p}
export const resim=s=>{const p=replay(s);return p&&p.end?p:null};
// Wie ähnlich sind zwei Protokolle? 1 = gleich. Damit fallen abgeschriebene Läufe auf
export function alike(a,b){const x=dec(a),y=dec(b),m=Math.max(x.length,y.length);let g=0;for(let i=Math.min(x.length,y.length)-1;i>=0;i--)if(x[i]===y[i])g++;return m?g/m:0}
// Karten liegen als gepackte Tabellen vor (tools/karte.mjs). Hier wieder in Objekte mit lauter gleichen Feldern wandeln
export const entpacken=({f,z})=>z.map(r=>{const o={};for(let i=0;i<f.length;i++)o[f[i]]=r[i]===null?undefined:r[i];return o});
// Fährt eine Liste von Wegpunkten ab. Für Tests und als Beispiel
export function pilot(p,route,mem){const q=route[mem.i]||route.at(-1),dx=q[0]-p.x,dz=q[1]-p.z,d=Math.hypot(dx,dz),v=speed(p)/FAHRT;if(d<Math.max(q[2]||7,v>38?v*.32:0)&&mem.i<route.length-1){if(q[4])mem.j=true;mem.i++;return pilot(p,route,mem)}
  let e=Math.atan2(dx,dz)-p.h;e-=Math.round(e/TAU)*TAU;const n=route[mem.i+1];let turn=0;if(n){let g=Math.atan2(n[0]-q[0],n[1]-q[1])-Math.atan2(dx,dz);g-=Math.round(g/TAU)*TAU;turn=Math.abs(g)}
  const lim=turn>.5&&d<v*(v>34?1.6:1.1)?(q[3]||PHYS.bend/FAHRT):99;return[clamp(-e*2.4,-1,1),Math.abs(e)<.45&&v<lim&&(mem.f=mem.f?p.pr>3:p.pr>35),Math.abs(e)>1.3&&v>9||v>lim+3,!!mem.j&&!(mem.j=false)]}
