// Werkzeugkasten für Baupläne: Häuser, Haufen, Rampenketten, Streugut. K = Kartenmodul (public/karten/<id>.js)
import {TAU,clamp,lerp,rng,box,ramp,pick,MASS} from '../../public/sim.js';
export function werk(K,{seed=1,haufen='haus',schwer=[]}={}){
  const SOLID=[],RAMP=[],ROUND=[],PROP=[],CAN=[],PAD=[],HAUFEN=[],DREH=[],R=rng(seed),R2=rng(seed+7),g=K.kahl,SPERR=[],{START,HOME,CPS}=K;
  const sperr=(a,b,c,d,m=1)=>SPERR.push([a-m,b+m,c-m,d+m]),zu=(x,z,m=1.2)=>SPERR.some(q=>x>q[0]-m&&x<q[1]+m&&z>q[2]-m&&z<q[3]+m);
  const put=(k,x,z,y,a=R2()*TAU,r)=>PROP.push({k,x,z,r:r||.6,m:MASS[k]??.06,a,...(y===undefined?{}:{y})});
  const ecken=(a,b,c,d)=>[g(a,c),g(b,c),g(a,d),g(b,d),g((a+b)/2,(c+d)/2)],low=(...q)=>Math.min(...ecken(...q)),high=(...q)=>Math.max(...ecken(...q));
  const ketteX=(x0,x1,n,z0,z1,H,k,o={})=>{for(let i=0;i<n;i++){const a=lerp(x0,x1,i/n),b=lerp(x0,x1,(i+1)/n);RAMP.push({...ramp(a,b,z0,z1,H(a),H(b),'x',k),y0:Math.min(H(a),H(b))-(o.dick||1),c:i,...o})}};
  const ketteZ=(z0,z1,n,x0,x1,H,k,o={})=>{for(let i=0;i<n;i++){const a=lerp(z0,z1,i/n),b=lerp(z0,z1,(i+1)/n);RAMP.push({...ramp(x0,x1,a,b,H(a),H(b),'z',k),y0:Math.min(H(a),H(b))-(o.dick||1),c:i,...o})}};
  // Haufen mit Grat von a nach b, hoch = Höhe des Grats, r = Auslauf (sonst passend zur Höhe). art = wie er gezeichnet wird, rund = Kuppel
  const haufenAn=(ax,az,bx,bz,hoch,r,o={})=>{const h=hoch-Math.min(g(ax,az),g(bx,bz),g((ax+bx)/2,(az+bz)/2));r??=clamp(h*2.75,10,20);HAUFEN.push({ax,az,bx,bz,r,y:hoch,k:haufen,...o});sperr(Math.min(ax,bx)-r,Math.max(ax,bx)+r,Math.min(az,bz)-r,Math.max(az,bz)+r,0)};
  const tempo=(x,z,dx,dz,y)=>{const l=Math.hypot(dx,dz);PAD.push({x,z,r:3.2,dx:dx/l,dz:dz/l,...(y===undefined?{}:{y})})},loescher=(x,z,y=g(x,z))=>CAN.push({x,z,y}),feder=(x,z,h,y)=>PAD.push({x,z,r:2.6,dx:1,dz:0,hoch:h,...(y===undefined?{}:{y})});
  const rundes=(k,x,z,r,h,o={})=>{ROUND.push({x,z,r,h,k,...o});sperr(x-r,x+r,z-r,z+r)};
  for(const c of CPS)sperr(c.x-c.r,c.x+c.r,c.z-c.r,c.z+c.r,3);
  let nr=0;
  // Haus: h über dem höchsten Eckpunkt. first 'x' oder 'z' = Satteldach
  function haus(x0,x1,z0,z1,h,first,o={}){const y=high(x0,x1,z0,z1)+h;SOLID.push({...box(x0,x1,z0,z1,y,o.k||'haus',low(x0,x1,z0,z1)-3),c:nr++,first:first||'flach'});sperr(x0,x1,z0,z1);
    if(first){const e=.5,q=first==='x'?(z1-z0)/2+e:(x1-x0)/2+e,r=q*(o.steil||.42),a=y-.25;if(first==='x')RAMP.push({...ramp(x0-e,x1+e,z0-e,(z0+z1)/2,a,a+r,'z','giebel'),y0:a-.35,c:nr-1},{...ramp(x0-e,x1+e,(z0+z1)/2,z1+e,a+r,a,'z','giebel'),y0:a-.35,c:nr-1});
      else RAMP.push({...ramp(x0-e,(x0+x1)/2,z0-e,z1+e,a,a+r,'x','giebel'),y0:a-.35,c:nr-1},{...ramp((x0+x1)/2,x1+e,z0-e,z1+e,a+r,a,'x','giebel'),y0:a-.35,c:nr-1})}return y}
  // Viertel aus Blöcken: Reihen von Häusern, in einer Blockecke lehnt ein Haufen an zwei Häusern zugleich. ab = +1: Haufen am südlichen Rand, -1: am nördlichen
  function viertel(XB,ZB,{offen=new Set,breite=16,luecke=.1,first=()=>'',hoehe=()=>6,ab=1,spalt=5,k}={}){const plaetze=[];
    XB.forEach(([a,b],i)=>ZB.forEach(([c,d],j)=>{if(offen.has(i+','+j)){plaetze.push([a,b,c,d]);return}const n=d-c>70?3:2,t=(d-c-(n-1)*spalt)/n,m=Math.max(2,Math.round((b-a)/breite)),w=(b-a)/m,B={},ecke=new Set([(i+j)%2?0:m-1,...(R()<.4&&m>2?[(i+j)%2?m-1:0]:[])]),lz=ab>0?n-1:0,vz=ab>0?n-2:1;
      for(let q=0;q<n;q++){const r=ab>0?q:n-1-q,z0=c+r*(t+spalt),z1=z0+t;for(let s=0;s<m;s++){const frei=r===lz&&ecke.has(s),hinten=r===vz&&ecke.has(s),neben=r===lz&&(ecke.has(s-1)||ecke.has(s+1));if(frei||R()<luecke&&!hinten&&!neben)continue;const f=hinten||neben?'':first(R()),x0=a+s*w,x1=a+(s+1)*w-(R()<.3&&!neben?2.6:.02),q0=z0+R()*1.2,q1=z1-R()*1.2,e=hinten?g((x0+x1)/2,ab>0?q1+1:q0-1):neben?g(ecke.has(s-1)?x0-1:x1+1,ab>0?q0+4:q1-4):0;
        const y=haus(x0,x1,q0,q1,hinten||neben?Math.max(3.1,e+4.5+R()*.9-high(x0,x1,q0,q1)):hoehe(R()),f,{k});B[r+','+s]={x0,x1,z0:q0,z1:q1,y}}}
      for(const s of ecke){const li=s===0,h=B[vz+','+s],q=B[lz+','+(li?1:s-1)],xi=li?a+w:a+s*w,xa=li?a:b;if(h){const z=ab>0?h.z1+.7:h.z0-.7;haufenAn(xi+(li?-1:1),z,xa+(li?6.5:-6.5),z,h.y+.3)}if(q){const x=li?q.x0-.7:q.x1+.7;ab>0?haufenAn(x,q.z0+.5,x,Math.max(q.z0+8,q.z1-9),q.y+.3):haufenAn(x,q.z1-.5,x,Math.min(q.z1-8,q.z0+9),q.y+.3)}}}));return plaetze}
  const imWeg=(x,z)=>K.aufWeg?.(x,z),frei=(x,z,m=1.2)=>!zu(x,z,m)&&!ROUND.some(o=>Math.hypot(o.x-x,o.z-z)<o.r+m+.6);
  const streu=(n,x0,x1,z0,z1,L,{weg=false,m=1.4}={})=>{for(let i=0,v=0;i<n&&v<n*14;v++){const x=lerp(x0,x1,R2()),z=lerp(z0,z1,R2());if(!frei(x,z,m)||!weg&&imWeg(x,z)||PROP.some(p=>Math.abs(p.x-x)<2.4&&Math.abs(p.z-z)<2.4))continue;put(pick(R2,L),x,z);i++}};
  const saat=(k,n,x0,x1,z0,z1,r,h,{m=2,o=()=>({}),wo=()=>true}={})=>{for(let i=0,v=0;i<n&&v<n*20;v++){const x=lerp(x0,x1,R()),z=lerp(z0,z1,R()),s=.8+R()*.7;if(!frei(x,z,r*s+m)||imWeg(x,z)||imWeg(x+3,z)||imWeg(x-3,z)||imWeg(x,z+3)||imWeg(x,z-3)||!wo(x,z))continue;ROUND.push({x,z,r:r*s,h:h*s,k,s,...o(s,x,z)});i++}};
  // Haus am Ende: Tor, Hecken, Zwerge. Rundherum bleibt es frei
  const zuhause=()=>{const Z=HOME.z;ROUND.push({x:595,z:Z-9.4,r:.6,h:6,k:'tor'},{x:595,z:Z+9.4,r:.6,h:6,k:'tor'});SOLID.push(box(620,632.4,Z-7.9,Z+7.9,8,'heim'),box(600,634,Z-10.6,Z-9.3,1.5,'hecke'),box(600,634,Z+9.3,Z+10.6,1.5,'hecke'));sperr(556,640,Z-12,Z+12);for(const [x,z] of[[607,5.8],[608.6,-6],[611,6.8]])put('zwerg',x,Z+z,0);for(const s of[-1,1])ROUND.push({x:588,z:Z+s*6.2,r:.65,h:.95,k:'kuebel'});loescher(572,Z,0)};
  // Zum Schluss: spitze Winkel unter flach aufliegenden Platten füllen, Löscher auf Haufen heben
  const fertig=(rampen=[],ohne=[])=>{for(const r of RAMP){if(!rampen.includes(r.k))continue;const X=r.d==='x',auf=r.b>r.a,e=X?(auf?r.x0:r.x1):(auf?r.z0:r.z1),L=X?[r.z0,(r.z0+r.z1)/2,r.z1]:[r.x0,(r.x0+r.x1)/2,r.x1],y=Math.min(...L.map(q=>X?g(e,q):g(q,e)))-.05;if(auf)r.a=y;else r.b=y}
    for(const r of RAMP.filter(r=>r.dick!==undefined&&!ohne.includes(r.k))){const n=16,X=r.d==='x',l0=X?r.x0:r.z0,l1=X?r.x1:r.z1,at=q=>[lerp(l0,l1,q),lerp(r.a,r.b,q)],quer=X?[r.z0,(r.z0+r.z1)/2,r.z1]:[r.x0,(r.x0+r.x1)/2,r.x1],eng=q=>{const [u,y]=at(q);return Math.max(...quer.map(v=>y-r.dick-(X?g(u,v):g(v,u))))<3.1};
      for(let i=0;i<n;){if(!eng((i+.5)/n)){i++;continue}let j=i;while(j<n&&eng((j+.5)/n))j++;const [u0,y0]=at(i/n),[u1,y1]=at(j/n),q=X?[u0,u1,r.z0+.02,r.z1-.02]:[r.x0+.02,r.x1-.02,u0,u1];RAMP.push({...ramp(...q,y0-.3,y1-.3,r.d,'fuell'),y0:low(...q)-3});i=j}}
    const alt=K.haufen(HAUFEN);for(const c of CAN)if(Math.abs(c.y-g(c.x,c.z))<.01)c.y=K.ground(c.x,c.z);K.haufen(alt)};
  return{SOLID,RAMP,ROUND,PROP,CAN,PAD,HAUFEN,DREH,R,R2,g,sperr,zu,put,low,high,ketteX,ketteZ,haufenAn,tempo,loescher,feder,rundes,haus,viertel,frei,streu,saat,zuhause,fertig}}
