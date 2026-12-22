// Bild der Stadt: alles, was man auf der offenen Karte „Stadt“ sieht. Der Plan dazu steht in offen/stadt.js
import {lerp,TAU} from '../offen-sim.js';
import * as P from './stadt.js';
export function bild(B){
  const {S,R,W,acc,place,flat,board,quad,gy,shade,pick,house,PAL,DRAW,GOODS,D,EAST,WEST,FLAT,post}=B;
  const RT={rampe:['#d98a45','#a5663a'],erde:['#a5714a','#8a5735'],parkhaus:['#b9b0a2','#8d877e'],bruecke:r=>r.z0<0?['#b9b0a2','#8d877e']:['#b98455','#7a4b32'],deck:['#dcc59a','#a89272']};
  const TONE={gras:['#8db668','#84ad60'],asphalt:['#6a6274','#645c6e'],pflaster:['#cbb191','#c1a685'],erde:['#b98455','#ad794b'],weg:['#dcc59a','#d3bb8f'],fliesen:['#f4efe6','#e4ddd0']};
  { // Boden: Kacheln genau an den Kanten der Flächen
    const X=new Set,Z=new Set;for(let x=-392;x<=392;x+=8)X.add(x);for(let z=-272;z<=272;z+=8)Z.add(z);for(const r of P.ROAD){X.add(r[0]);X.add(r[1]);Z.add(r[2]);Z.add(r[3])}
    const H=P.HILL;for(let i=-48;i<=48;i+=4){X.add(H.x+i);Z.add(H.z+i)}const xs=[...X].sort((a,b)=>a-b),zs=[...Z].sort((a,b)=>a-b),c=P.canalX;
    for(let j=0;j<zs.length-1;j++){const z0=zs[j],z1=zs[j+1],zm=(z0+z1)/2;if(z1-z0<.01)continue;
      for(let i=0;i<xs.length-1;i++){const x0=xs[i],x1=xs[i+1],xm=(x0+x1)/2;if((xm/392)**2+(zm/272)**2>1.02)continue;
        let k=P.onRing(xm,zm)?'gras':S.soil(xm,zm);const t=TONE[k][(Math.floor(xm/8)+Math.floor(zm/8))&1];
        for(const s of[-1,1]){const a0=c(z0)+s*12,a1=c(z1)+s*12,l0=s<0?x0:Math.max(x0,a0),l1=s<0?x0:Math.max(x0,a1),r0=s<0?Math.min(x1,a0):x1,r1=s<0?Math.min(x1,a1):x1;if(r0<=l0&&r1<=l1)continue;
          const A=W(l0,gy(l0,z0),z0),B=W(l1,gy(l1,z1),z1),E=W(Math.max(l1,r1),gy(Math.max(l1,r1),z1),z1),F=W(Math.max(l0,r0),gy(Math.max(l0,r0),z0),z0);quad(acc(xm,zm),A,B,E,F,t)}}}
    // Kanal: Böschung und Wasser
    for(let z=-272;z<272;z+=6){const e=z+6,q=[-12,-9.6,-7.8,-6,6,7.8,9.6,12];for(let i=0;i<7;i++){const p=(d,zz)=>W(c(zz)+d,gy(c(zz)+d,zz),zz);quad(acc(c(z),z),p(q[i],z),p(q[i],e),p(q[i+1],e),p(q[i+1],z),i===3?'#5f7f86':i===0||i===6?TONE.gras[(z/6)&1]:'#c9b79c')}
      if(Math.abs(z+3)<157)quad(acc(c(z),z,1),W(c(z)-9,S.WATER,z),W(c(e)-9,S.WATER,e),W(c(e)+9,S.WATER,e),W(c(z)+9,S.WATER,z),(z/6)&1?'#63b6d2':'#5cafcc')}
    for(const s of[-1,1]){const f=place(c(s*157),s*158,-1.7);f('box',[0,1.35,0],[25,2.75,.7],'#a39d93');f('box',[0,.75,-s*.4],[13,1.6,.1],'#3a3a46')} }
  // Ringstraße
  { const n=240,p=(i,o,y=.05)=>{const a=i/n*TAU,x=P.RING[0]*Math.cos(a),z=P.RING[1]*Math.sin(a),gx=x/P.RING[0]**2,gz=z/P.RING[1]**2,l=Math.hypot(gx,gz);return W(x+gx/l*o,y,z+gz/l*o)};
    for(let i=0;i<n;i++){const m=p(i,0),A=acc(m.x,m.z),w=P.RING[2];quad(A,p(i,-w),p(i,w),p(i+1,w),p(i+1,-w),i&1?'#6a6274':'#655d6f');for(const d of[-1,1]){quad(A,p(i,d*(w-.5),.08),p(i,d*(w-.25),.08),p(i+1,d*(w-.25),.08),p(i+1,d*(w-.5),.08),'#f6e6d2');quad(A,p(i,d*w,.02),p(i,d*(w+1.8),.02),p(i+1,d*(w+1.8),.02),p(i+1,d*w,.02),'#cdbbae')}
      if(i&1)quad(A,p(i,-.12,.08),p(i,.12,.08),p(i+1,.12,.08),p(i+1,-.12,.08),'#f6e6d2');
      // Hecke am Stadtrand
      const q=p(i,24),q2=p(i+1,24),mx=(q.x+q2.x)/2,mz=(q.z+q2.z)/2;place(mx,mz,0,Math.atan2(q2.x-q.x,q2.z-q.z))('box',[0,.7,0],[1.6,1.5,q.distanceTo(q2)+.3],i&1?'#4f7f4a':'#568751')} }
  // Mittelstreifen
  for(const [x0,x1,z0,z1,k] of P.ROAD)if(k==='asphalt'){const long=x1-x0>z1-z0,a=long?x0:z0,b=long?x1:z1,m=long?(z0+z1)/2:(x0+x1)/2;if(b-a<50)continue;for(let s=a+3;s<b-4;s+=7){const x=long?s+1.5:m,z=long?m:s+1.5;if(S.soil(x,z)!=='asphalt'||P.onRing(x,z)||Math.abs(x-P.canalX(z))<26)continue;if(long)flat(s,s+3,m-.12,m+.12,.05,'#f6e6d2');else flat(m-.12,m+.12,s,s+3,.05,'#f6e6d2')}}
  // Ein Häuserblock besteht aus mehreren Häusern
  function block(b){const w=b.x1-b.x0,d=b.z1-b.z0,nx=Math.max(1,Math.round(w/13)),nz=Math.max(1,Math.round(d/15)),old=b.z0>40&&b.x1<-30,sq=b.x0>-175&&b.x1<-45&&Math.abs((b.z0+b.z1)/2)<70;
    for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){let f='';if(j===0)f+='n';if(j===nz-1)f+='s';if(i===0)f+='w';if(i===nx-1)f+='o';const h=b.y1*(.78+R()*.42);house(b.x0+i*w/nx,b.x0+(i+1)*w/nx,b.z0+j*d/nz,b.z0+(j+1)*d/nz,h,pick(R,PAL),{face:f,shop:sq||R()<.3})}}
  for(const b of S.SOLID){const w=b.x1-b.x0,d=b.z1-b.z0,x=(b.x0+b.x1)/2,z=(b.z0+b.z1)/2,f=place(x,z,0),h=b.y1;
    if(B.kasten(b,f,w,d,h,x,z))continue;
    if(b.k==='haus')block(b);
    else if(b.k==='office'){f('box',[0,h/2-1,0],[w,h+2,d],'#4d7f8c');for(let j=0;j<14;j++){f('box',[0,2.6+j*3.2,0],[w+.4,.4,d+.4],'#e8dcc6');for(let i=0;i<11;i++){const t=-d/2+1.8+i*3.45;f('box',[w/2+.05,4.2+j*3.2,t],[.1,2.2,2.6],R()<.55?'#ffe39c':'#7fb9c4',[0,0,0],1);if(i<5)for(const s of[-1,1])f('box',[-w/2+2+i*3.2,4.2+j*3.2,s*(d/2+.05)],[2.4,2.2,.1],R()<.55?'#ffe39c':'#7fb9c4',[0,0,0],1)}}board('BÜRO',b.x1+.35,14.4,0,13,3.4,'#e02b20','#fff6e6',WEST);f('box',[w/2+1.5,3.4,0],[3.4,.4,14],'#e8dcc6')}
    else if(b.k==='rathaus'){house(b.x0,b.x1,b.z0,b.z1,h,'#e6d3ad',{roof:'#5f7f73',shop:0});f('box',[-w/2+3,h/2+6,0],[7,h+12,7],'#d8c196');f('cone',[-w/2+3,h+15.5,0],[11,8,11],'#5f7f73');for(const [a,y] of[[[-w/2-.6,h+8,0],WEST*-1]]){f('cyl',a,[4.4,.2,4.4],'#fff6e6',FLAT);f('box',[a[0]-.15,a[1]+.7,0],[.1,1.7,.24],'#2a1c2b');f('box',[a[0]-.15,a[1],.5],[.1,.24,1.2],'#2a1c2b')}board('RATHAUS',b.x0-.2,4.6,0,9,1.6,'#5f7f73','#fff6e6',EAST)}
    else if(b.k==='parkhaus'){f('box',[0,-.5,0],[w-2,1.2,d-2],'#8d877e');f('box',[0,h/2,0],[w-3,h-1,d-3],'#4a4552');for(const y of[2.6,5.3,h-.25])f('box',[0,y,0],[w,.5,d],'#d3cabb');for(let i=0;i<=Math.round(w/9);i++)for(const s of[-1,1])f('box',[-w/2+.6+i*(w-1.2)/Math.round(w/9),h/2,s*(d/2-.5)],[.9,h,.9],'#c3b9a8');for(let i=0;i<=5;i++)for(const s of[-1,1])if(!(s<0&&i>0&&i<3))f('box',[s*(w/2-.5),h/2,-d/2+.6+i*(d-1.2)/5],[.9,h,.9],'#c3b9a8');
      for(const s of[-1,1])f('box',[0,h+.35,s*(d/2-.15)],[w,.7,.3],'#e8622a');for(let i=0;i<13;i++)for(const s of[-1,1])flat(b.x0+8+i*6,b.x0+8.2+i*6,z+s*(d/2-1)-(s>0?6:0),z+s*(d/2-1)+(s>0?0:6),h+.03,'#fff6e6');board('P',b.x0-.1,5,z+16,3.4,3.4,'#2a5a8a','#fff',EAST)}
    else if(b.k==='bruecke'){f('box',[0,(b.y0+h)/2,0],[w,h-b.y0,d],b.z0<0?'#b9b0a2':'#a8743f');for(const s of[-1,1]){f('box',[0,h+.5,s*(d/2+.1)],[w+20,.14,.14],b.z0<0?'#8b949c':'#7a4b32');for(let i=-3;i<=3;i++)f('box',[i*w/6.4,h+.1,s*(d/2+.1)],[.18,.9,.18],b.z0<0?'#8b949c':'#7a4b32')}for(const s of[-1,1])f('box',[s*7.4,-.9,0],[1.2,4,d-.6],'#8d877e')}
    else if(b.k==='zaun'){const L=Math.max(w,d),n=Math.max(1,Math.round(L/3.4)),lx=w>d;for(let i=0;i<n;i++){const t=(i+.5)*L/n-L/2;f('box',lx?[t,1.05,0]:[0,1.05,t],lx?[L/n-.1,1.9,.12]:[.12,1.9,L/n-.1],i&1?'#d9a441':'#e9e2d3');f('box',lx?[t-L/n/2,1.1,0]:[0,1.1,t-L/n/2],[.16,2.2,.16],'#8b949c')}}
    else if(b.k==='decke'){f('box',[0,h-.2,0],[w,.4,d],'#b9b3a8');for(let i=0;i<4;i++)for(let j=0;j<3;j++)f('box',[-w/2+1+i*(w-2)/3,h/2-.3,-d/2+1+j*(d-2)/2],[.9,h,.9],'#a39d93');f('box',[0,h/2,0],[w-6,h-.6,d-6],'#6f6862')}
    else if(b.k==='balken'){f('box',[0,h-.05,0],[w,.1,d],'#c4553a');f('box',[0,h-.22,0],[w,.3,.5],'#8a3320');for(let i=0;i<4;i++)f('box',[-w/2+3+i*10,h/2-.2,0],[.4,h,1.2],'#f3b21c')}
    else if(b.k==='wand'){f('box',[0,3,0],[w,6,d],'#f4efe6');const lx=w>d;f('box',[0,.5,0],[w+.1,1,d+.1],'#d9382c');if(lx)f('box',[0,5.2,0],[w+.1,.7,d+.12],'#d9382c');else f('box',[0,5.2,0],[w+.12,.7,d+.1],'#d9382c')}
    else if(b.k==='dach'){f('box',[0,6.1,0],[w,.6,d],'#c9d0d4');for(let i=0;i<8;i++)for(let j=0;j<3;j++)f('box',[-w/2+8+i*13,5.76,-d/2+12+j*20],[7,.08,1],'#fffbe9',[0,0,0],1);board('SUPERMARKT',b.x0-.1,7.7,93.5,17,2.4,'#d9382c','#fff6e6',EAST);board('SUPERMARKT',94,7.7,b.z0-.1,17,2.4,'#d9382c','#fff6e6',Math.PI);for(const s of[-1,1])f('box',[-w/2,6.7,1.5+s*8],[.3,2,.3],'#8b949c')}
    else if(b.k==='regal'){f('box',[0,1.1,0],[w,2.2,.3],'#8a7b6c');for(let j=0;j<4;j++){f('box',[0,.12+j*.55,0],[w,.07,d],'#fff6e6');let q=-w/2+.2;while(q<w/2-.6){const u=.4+R()*.8;for(const s of[-1,1])f('box',[q+u/2,.36+j*.55,s*(d/2-.35)],[u-.06,.36,.5],pick(R,GOODS));q+=u}}for(const s of[-1,1])f('box',[s*w/2,1.1,0],[.2,2.3,d],'#d9382c')}
    else if(b.k==='kasse'){f('box',[0,.5,0],[w,1,d],'#8b949c');f('box',[-.4,1.04,0],[w-1.2,.08,d-.3],'#2a2433');f('box',[w/2-.5,1.5,0],[.5,.6,.5],'#2a2433');f('cyl',[w/2-.5,2.6,.4],[.1,2,.1],'#8b949c');f('box',[w/2-.5,3.7,.4],[.2,.8,.8],'#f3c23c',[0,0,0],1)}
  }
  B.ramps(RT,{rampe:'#fff6e6',erde:'#f3c23c'});
  /* ----- Rundes: Bäume, Laternen, Brunnen, Kran ----- */
  for(const o of S.ROUND){const f=place(o.x,o.z),s=o.s||1;
    if(B.rund(o,f,s))continue;
    if(o.k==='brunnen'){f('cyl',[0,.5,0],[2*o.r,1,2*o.r],'#c9bfae');f('cyl',[0,1.02,0],[2*o.r-1.2,.06,2*o.r-1.2],'#6fbfda',[0,0,0],1);f('cyl',[0,1.06,0],[2*o.r,.12,2*o.r],'#b5aa98');f('cyl',[0,1.09,0],[2*o.r-1.2,.12,2*o.r-1.2],'#63b6d2',[0,0,0],1)}
    if(o.k==='saeule'){f('cyl',[0,1.6,0],[1.6,2.4,1.6],'#b5aa98');f('box',[0,3,0],[2,.4,2],'#c9bfae');f('box',[0,3.6,0],[.9,.16,.9],'#f3c23c');f('box',[-.4,4.1,0],[.14,1,.8],'#f3c23c',[0,0,.12]);for(let i=0;i<5;i++)f('box',[Math.cos(i*1.257)*.4,3.3,Math.sin(i*1.257)*.4],[.6,.1,.14],'#f3c23c',[0,-i*1.257,0])} // Bürostuhl in Gold
    if(o.k==='mischer')DRAW.mixer(place(o.x,o.z,0,2),R);
    if(o.k==='kran'){const Yc='#f3b21c';f('box',[0,.6,0],[3.4,1.2,3.4],'#a39d93');for(let i=0;i<13;i++){for(const a of[-1,1])for(const b of[-1,1])f('box',[a*.8,2.4+i*2.4,b*.8],[.2,2.4,.2],Yc);f('box',[0,2.4+i*2.4,.8],[.14,2.7,.14],Yc,[0,0,i&1?.6:-.6]);f('box',[.8,2.4+i*2.4,0],[.14,2.7,.14],Yc,[i&1?.6:-.6,0,0])}
      f('box',[1.2,33.4,0],[1.6,2,1.6],'#fff6e6');f('box',[14,34.6,0],[42,.5,1.2],Yc);f('box',[12,36.2,0],[34,.24,.24],Yc);for(let i=0;i<12;i++)f('box',[-4+i*3,35.4,0],[.16,2,.16],Yc,[0,0,i&1?.7:-.7]);f('box',[-7,33.8,0],[3,1.8,1.8],'#8b8494');f('box',[24,26,0],[.08,17,.08],'#2a2433');f('box',[24,17.4,0],[4,.4,1],'#c4553a')}}
  // Häuser hinter dem Stadtrand
  for(let a=0;a<TAU;){const w=11+R()*9,x=372*Math.cos(a),z=250*Math.sin(a),h=9+R()*20,f=place(x,z,0,-a+Math.PI/2+(Math.abs(Math.sin(a))>.7?0:0)),c=pick(R,D.houses);f('box',[0,h/2,0],[w,h,11],c);f('box',[0,h+.3,0],[w+.8,.6,11.8],'#5b2f4d');for(let i=0;i<Math.floor(w/3.2);i++)for(let j=0;j<Math.floor(h/3.4);j++){const s=Math.sin(a)*Math.cos(-a+Math.PI/2)+0>0?-1:-1;f('box',[-w/2+2+i*3,2.2+j*3.2,s*5.55],[1.3,1.5,.1],R()<.45?'#ffe39c':D.dark||'#5f3558',[0,0,0],1)}a+=(w+2)/Math.hypot(372*Math.sin(a),250*Math.cos(a))}
  B.tor();
  post(-171,-13.6,[['◀ Parkhaus, Nordbrücke'],['▲ Marktplatz'],['Altstadt, Südbrücke ▶']]);post(-77,17,[['◀ Kanalsprung ▶'],['Zuhause ▲','#e02b20']]);post(-250,-14,[['◀ Ringstraße ▶'],['Zuhause ▲','#e02b20']]);post(18,-56,[['◀ Baustelle'],['▲ Allee'],['Stadtpark ▶']]);post(20,83,[['▲ Supermarkt'],['◀ Stadtpark']]);post(179,-54,[['Zuhause ▶','#e02b20']]);post(179,57,[['◀ Zuhause','#e02b20']]);post(-176,82.5,[['▲ Altstadtgasse']]);
  return{menu:t=>[[-288+Math.sin(t)*10,30,46+Math.cos(t)*10],[-150,-2,-10]],
  plan(c,{sx,sz,k,rc,MW,MH}){const el=(a,b,f)=>{c.fillStyle=f;c.beginPath();c.ellipse(MW/2,MH/2,a*k,b*k,0,0,TAU);c.fill()};
    el(340,216,'#fff6e6');el(333,211,'#8db668');c.save();c.beginPath();c.ellipse(MW/2,MH/2,333*k,211*k,0,0,TAU);c.clip();
    const M={asphalt:'#6a6274',pflaster:'#cbb191',erde:'#b98455',weg:'#dcc59a',fliesen:'#f4efe6'};for(const r of P.ROAD)rc(r,M[r[4]]);
    c.strokeStyle='#5cafcc';c.lineWidth=17;c.beginPath();for(let z=-152;z<=152;z+=8)c.lineTo(sx(P.canalX(z)),sz(z));c.stroke();
    c.strokeStyle='#6a6274';c.lineWidth=16;c.beginPath();c.ellipse(MW/2,MH/2,P.RING[0]*k,P.RING[1]*k,0,0,TAU);c.stroke();
    const g=c.createRadialGradient(sx(P.HILL.x),sz(P.HILL.z),4,sx(P.HILL.x),sz(P.HILL.z),46);g.addColorStop(0,'rgba(255,246,230,.55)');g.addColorStop(1,'rgba(255,246,230,0)');c.fillStyle=g;c.fillRect(sx(50),sz(-52),94,94);
    for(const o of S.ROUND)if(o.k==='baum'){c.fillStyle='#4f7f4a';c.beginPath();c.arc(sx(o.x),sz(o.z),3,0,TAU);c.fill()}
    const B={haus:'#c9694f',office:'#2a5a8a',rathaus:'#d8c196',parkhaus:'#a39d93',bruecke:'#e8dcc6',decke:'#b9b3a8',balken:'#c4553a',wand:'#d9382c',hecke:'#3f6b3c',heim:'#e02b20',container:'#4a7fa5',deck:'#dcc59a',regal:'#8a7b6c'};for(const b of S.SOLID)if(B[b.k])rc([b.x0,b.x1,b.z0,b.z1],B[b.k]);for(const r of S.RAMP)rc([r.x0,r.x1,r.z0,r.z1],r.k==='rampe'?'#f3a13c':'#d3cabb');c.restore()}}}
