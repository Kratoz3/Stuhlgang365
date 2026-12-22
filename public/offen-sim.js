// Rechenkern der offenen Karten: Fahrphysik und Bausteine, ohne Bild und getrennt vom Tagesrennen (sim.js).
// Die Karten selbst liegen in offen/. use(karte) schaltet um, die exportierten Werte ändern sich dann mit.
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
export const MASS={stand:.14,basket:.06,pallet:.2,cone:.03,bin:.08,cart2:.12,pyramid:.12,plant:.06,table:.12,scooter:.07,cement:.16,barrow:.12,customer:.1,dixi:.22,box:.1,trolley:.12,sofa:.18,zwerg:.05,koffer:.04,schild:.05,skier:.1,schneemann:.07,schlitten:.05};
export const prop=(k,x,z,a=0,y)=>({k,x,z,r:['stand','pallet','table'].includes(k)?.85:.55,m:MASS[k],a,...(y===undefined?{}:{y})});
// Rand als Rechteck mit runden Ecken
export const frame=(x0,x1,z0,z1,r)=>(x,z)=>{const mx=(x0+x1)/2,mz=(z0+z1)/2,ax=(x1-x0)/2-r,az=(z1-z0)/2-r,dx=x-mx,dz=z-mz,qx=Math.abs(dx)-ax,qz=Math.abs(dz)-az;if(qx<=0&&qz<=0)return null;
  if(qx>0&&qz>0){const d=Math.sqrt(qx*qx+qz*qz);return d>r?[-(dx<0?-qx:qx)/d,-(dz<0?-qz:qz)/d,d-r]:null}return qx>qz?(qx>r?[dx<0?1:-1,0,qx-r]:null):(qz>r?[0,dz<0?1:-1,qz-r]:null)};
// Fährt eine geschlossene Strecke aus Punkten mit festem Tempo ab
export function loop(pts,v,off=0){const L=[];let sum=0;pts.forEach((p,i)=>{const q=pts[(i+1)%pts.length],dx=q[0]-p[0],dz=q[1]-p[1],l=Math.sqrt(dx*dx+dz*dz);L.push({x:p[0],z:p[1],dx:dx/l,dz:dz/l,l,s:sum});sum+=l});
  return t=>{let s=(t*v+off*sum)%sum;if(s<0)s+=sum;let e=L[0];for(const q of L)if(s>=q.s)e=q;const d=s-e.s;return{x:e.x+e.dx*d,z:e.z+e.dz*d,vx:e.dx*v,vz:e.dz*v,dx:e.dx,dz:e.dz}}}
export const mover=(k,at,h,c,r)=>({k,at,h,c,r,reach:Math.max(...c.map(Math.abs))+r+2});
export const NORMAL={thrust:16,jet:10,push:8,cruise:8.5,vmax:36,pad:35,kick:26,slope:.35,side:0,turn:[1.3,2.3,9],hard:13.5,down:2.1,use:26,regen:22,bend:15,climb:0,wind:0};

/* ---------- Die aktive Karte ---------- */
// Gibt es für die Ansicht: Karte, Start, Ziel, Hindernisse, Orte …
export let M,START,HOME,SOLID,RAMP,ROUND,PROP,CAN,PAD,PLACE,IDS,CARS,DRAG,GRIP,PHYS,WATER,ground,soil,edge,place,area;
export function use(m){M=m;({START,HOME,SOLID,RAMP,ROUND,PROP,CAN,PAD,PLACE,CARS,DRAG,ground,soil,edge,place,area}=m);GRIP=m.GRIP||{};PHYS={...NORMAL,...m.PHYS};WATER=m.WATER??-99;IDS=Object.keys(PLACE)}
const surf=rampY;

/* ---------- Fahrphysik ---------- */
export const newRun=()=>({x:START.x,z:START.z,y:START.y,h:START.h,w:0,vx:8*sin(START.h),vz:8*cos(START.h),vy:0,t:0,n:0,pr:100,empty:false,fire:false,air:false,brake:false,wet:false,down:0,lean:0,tr:null,tb:0,combo:[],tricks:0,crashes:0,got:new Set,gone:new Set,ways:new Set,zone:'',safe:[],st:0,rec:[],rt:0,log:[],end:null,ev:[],hit:null,pad:0});
export const speed=p=>Math.sqrt(p.vx*p.vx+p.vz*p.vz);
export function floor(x,z,y){let f=ground(x,z);
  for(const b of SOLID)if(b.y1<=y+.45&&b.y1>f&&x>b.x0&&x<b.x1&&z>b.z0&&z<b.z1)f=b.y1;
  for(const r of RAMP)if(x>r.x0&&x<r.x1&&z>r.z0&&z<r.z1){const s=surf(r,x,z);if(s<=y+.45&&s>f)f=s}return f}
const R0=.62;
// Aufprall: n zeigt vom Hindernis weg
function bounce(p,nx,nz,pen,what,ux=0,uz=0){p.x+=nx*pen;p.z+=nz*pen;const vn=(p.vx-ux)*nx+(p.vz-uz)*nz;if(vn>=0)return;const hit=-vn;
  if(hit>PHYS.hard&&!p.end){p.hit={k:what.k,hit,nx,nz,o:what};p.crashes++;p.down=PHYS.down;p.ev.push('crash');return}
  p.vx-=nx*vn*1.3;p.vz-=nz*vn*1.3;if(hit>3)p.ev.push('bump:'+Math.min(1,hit/PHYS.hard).toFixed(2));
  // an der Wand entlang drehen, damit man nicht hängen bleibt
  const fx=sin(p.h),fz=cos(p.h),fn=fx*nx+fz*nz;if(fn<0)p.h+=(fz*nx-fx*nz>0?1:-1)*Math.min(.02,-fn*.024)}
export function step(p,steer,fire,brake,trick){
  p.t+=DT;p.n++;
  if(p.down>0){p.down-=DT;p.fire=false;p.pr=Math.min(100,p.pr+25*DT);if(p.down<=0){const s=p.safe[0]||START;Object.assign(p,{x:s.x,z:s.z,y:s.y,h:s.h,w:0,vx:0,vz:0,vy:0,air:false,down:0,tr:null,combo:[],safe:[s]});p.ev.push('up')}record(p);return}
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
  vf=clamp(vf+a*DT,-7,PHYS.vmax);vl=clamp(vl,-20,20);p.vx=vf*fx+vl*lx;p.vz=vf*fz+vl*lz;p.lean=vl;
  p.x+=p.vx*DT;p.z+=p.vz*DT;
  /* Wände, Rampenseiten, Rundes */
  const side=(b,y1)=>{if(p.y>=y1-.45||p.y+1.5<=(b.y0??-9))return;const nx=clamp(p.x,b.x0,b.x1),nz=clamp(p.z,b.z0,b.z1);let dx=p.x-nx,dz=p.z-nz;const d2=dx*dx+dz*dz;if(d2>=R0*R0)return;
    if(d2>1e-9){const d=Math.sqrt(d2);bounce(p,dx/d,dz/d,R0-d,b)}
    else{const e=[p.x-b.x0,b.x1-p.x,p.z-b.z0,b.z1-p.z],m=Math.min(...e),i=e.indexOf(m);bounce(p,i===0?-1:i===1?1:0,i===2?-1:i===3?1:0,m+R0,b)}};
  for(const b of SOLID){if(p.x<b.x0-1||p.x>b.x1+1||p.z<b.z0-1||p.z>b.z1+1)continue;side(b,b.y1);if(p.down>0)return;if(b.y0>0&&p.y<b.y0&&p.y+1.5>b.y0&&p.x>b.x0&&p.x<b.x1&&p.z>b.z0&&p.z<b.z1){p.y=b.y0-1.5;p.vy=Math.min(0,p.vy)}}
  for(const r of RAMP){if(p.x<r.x0-1||p.x>r.x1+1||p.z<r.z0-1||p.z>r.z1+1)continue;side(r,surf(r,clamp(p.x,r.x0,r.x1),clamp(p.z,r.z0,r.z1)));if(p.down>0)return}
  for(const c of ROUND){const dx=p.x-c.x,dz=p.z-c.z,r=c.r+R0,d2=dx*dx+dz*dz;if(d2<r*r&&p.y<c.h+ground(c.x,c.z)-.4){const d=Math.sqrt(d2)||1;bounce(p,dx/d,dz/d,r-d,c);if(p.down>0)return}}
  for(const c of CARS){const k=c.at(p.t),ky=k.y||0;if(Math.abs(p.x-k.x)>c.reach||Math.abs(p.z-k.z)>c.reach||p.y>ky+c.h-.3||p.y+1.5<ky)continue;for(const o of c.c){const dx=p.x-k.x-k.dx*o,dz=p.z-k.z-k.dz*o,r=c.r+R0,d2=dx*dx+dz*dz;if(d2<r*r){const d=Math.sqrt(d2)||1;bounce(p,dx/d,dz/d,r-d,c,k.vx,k.vz);if(p.down>0)return;break}}}
  /* Stadtrand */
  {const e=edge(p.x,p.z);if(e){bounce(p,e[0],e[1],e[2],{k:'hecke'});if(p.down>0)return}}
  PROP.forEach((o,i)=>{if(p.gone.has(i))return;const dx=p.x-o.x,dz=p.z-o.z,r=o.r+R0;if(dx*dx+dz*dz<r*r&&Math.abs(p.y-(o.y??ground(o.x,o.z)))<1.2){p.gone.add(i);p.vx*=1-o.m;p.vz*=1-o.m;p.ev.push('prop:'+i)}});
  /* Höhe wie im Tagesrennen: Schwung mitnehmen, an Kanten abheben */
  const f=floor(p.x,p.z,p.y);
  if(p.air){p.vy-=G*DT;p.y+=p.vy*DT;if(p.y<=f){p.y=f;p.air=false;land(p)}}
  else{const yb=p.y+(p.vy-G*DT)*DT;if(yb>f+.015){p.air=true;p.vy-=G*DT;p.y=yb}else if(f>p.y+.09){p.y+=Math.max(.08,(f-p.y)*PHYS.climb);p.vy=clamp(lerp(p.vy,9.6,.5),-18,11)}else{p.vy=clamp(lerp(p.vy,(f-p.y)/DT,.5),-18,11);p.y=f}}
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
  if(p.x>HOME.gate&&p.x<HOME.gate+10&&Math.abs(p.z-(HOME.z||0))<HOME.w){p.end='done';p.ev.push('done')}
}
function record(p){if(p.t>=p.rt){p.rt+=1/20;const q=p.tr?ease(p.tr.t/p.tr.d)*TAU:0;p.rec.push([+p.x.toFixed(2),+p.z.toFixed(2),+p.y.toFixed(2),+p.h.toFixed(3),p.fire?1:0,p.tr&&p.tr.k?+(q*p.tr.k).toFixed(2):0,p.tr&&!p.tr.k?+q.toFixed(2):0,p.down>0?1:0])}}
function land(p){const s=Math.min(1,-p.vy/16);p.vy=0;p.ev.push('land:'+s.toFixed(2));if(p.tr&&p.tr.t>p.tr.d*.78){p.combo.push(p.tr.k?1:0);p.tr=null}
  if(p.tr){p.vx*=.72;p.vz*=.72;p.tr=null;p.combo=[];p.ev.push('fumble')}else if(p.combo.length){const n=p.combo.length,v=speed(p),k=v>1?Math.min(PHYS.vmax,v+2.6*n)/v:1;p.tricks+=n;p.vx*=k;p.vz*=k;p.pr=Math.min(100,p.pr+35*n);p.empty=false;p.ev.push('trick:'+p.combo.join(''));p.combo=[]}}
/* ---------- Eingaben als Protokoll, wie im Tagesrennen: je 2 Takte ein Wert ---------- */
export const code=(s,f,b,t)=>(Math.round(clamp(s,-1,1)*20)+20)*8+(f?4:0)+(b?2:0)+(t?1:0);
export const drive=(p,c)=>step(p,((c>>3)-20)/20,!!(c&4),!!(c&2),!!(c&1)&&p.n%2===0);
// Fährt eine Liste von Wegpunkten ab. Für Tests und als Beispiel
export function pilot(p,route,mem){const q=route[mem.i]||route.at(-1),dx=q[0]-p.x,dz=q[1]-p.z,d=Math.hypot(dx,dz),v=speed(p);if(d<Math.max(q[2]||7,v>38?v*.32:0)&&mem.i<route.length-1){mem.i++;return pilot(p,route,mem)}
  let e=Math.atan2(dx,dz)-p.h;e-=Math.round(e/TAU)*TAU;const n=route[mem.i+1];let turn=0;if(n){let g=Math.atan2(n[0]-q[0],n[1]-q[1])-Math.atan2(dx,dz);g-=Math.round(g/TAU)*TAU;turn=Math.abs(g)}
  const lim=turn>.5&&d<v*(v>34?1.6:1.1)?(q[3]||PHYS.bend):99;return[clamp(-e*2.4,-1,1),Math.abs(e)<.45&&v<lim&&(mem.f=mem.f?p.pr>3:p.pr>35),Math.abs(e)>1.3&&v>9||v>lim+3,false]}
