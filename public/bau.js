// Baukasten: macht aus Plan (karten/<id>.js) und Kulisse (karten/<id>-bild.js) die sichtbare Welt. Nur Darstellung, keine Physik
import * as S from './sim.js';
import {clamp,lerp,ease,rng} from './sim.js';
import {zuhause} from './zuhause.js';
import {DRAW,GOODS,human} from './bauteile.js';
const TAU=6.283185307179586,FLAT=[0,0,Math.PI/2],LAY=[Math.PI/2,0,0];
const pick=(R,L)=>L[R()*L.length|0],shade=(c,k)=>'#'+[1,3,5].map(i=>Math.round(clamp(parseInt(c.slice(i,i+2),16)*k,0,255)).toString(16).padStart(2,'0')).join('');
export function bauen(K,bild0,licht){
  const {T,scene,part,base,mat4,solid,glow,rgb,Acc,text}=K,V=T.Vector3,R=rng(2412),LOOK=bild0.LOOK,low=LOOK.low??0;
  const sky=dome(LOOK);scene.add(sky);const [near,far]=LOOK.range||[150,640],sight=far+30;{const c=rgb(LOOK.sky[0]).clone().lerp(rgb('#ffffff'),.18);if(LOOK.fog)c.set(LOOK.fog);scene.fog.color.copy(c);scene.fog.near=near;scene.fog.far=far}
  [licht.hemi.intensity,licht.sun.intensity]=LOOK.light||[2.1,1.7];if(LOOK.farben){licht.hemi.color.set(LOOK.farben[0]);licht.hemi.groundColor.set(LOOK.farben[1]);licht.sun.color.set(LOOK.farben[2])}

  // Himmel: Verlauf, Sonne und was am Horizont steht
  function dome({sky:c,sun}){const r=960,g=new T.SphereGeometry(r,24,18),q=g.attributes.position,[ca,cb,ct,cs]=c.map(rgb),col=[];for(let i=0;i<q.count;i++){const h=clamp(q.getY(i)/r,0,1),u=h<.16?ca.clone().lerp(cb,h/.16):cb.clone().lerp(ct,clamp((h-.16)/.6,0,1));col.push(u.r,u.g,u.b)}g.setAttribute('color',new T.Float32BufferAttribute(col,3));
    const mat=o=>new T.MeshBasicMaterial({side:T.DoubleSide,fog:false,depthWrite:false,...o}),m=new T.Mesh(g,mat({vertexColors:true,side:T.BackSide}));m.renderOrder=-3;const d=new T.Mesh(new T.CircleGeometry(sun[0],28),mat({color:cs}));d.position.set(Math.sin(sun[2])*900,sun[1],Math.cos(sun[2])*900);d.lookAt(0,0,0);d.renderOrder=-2;m.add(d);
    const A=new Acc;bild0.horizont?.((g2,p,s,c2,ro)=>A.geo(base[g2],mat4(p,s,ro),c2),rng(5));if(A.p.length){const h=A.mesh(mat({vertexColors:true}));h.renderOrder=-1;h.frustumCulled=false;m.add(h)}return m}

  /* ---------- Bauen: alles landet in Kacheln ---------- */
  // Fassaden bekommen eine gezeichnete Fensterfläche statt einzelner Fenster: ein Haus braucht so nur eine Handvoll Dreiecke
  class Fassade{constructor(){this.p=[];this.n=[];this.c=[];this.u=[]}
    wand(a,b,c,d,u,v,col){const n=new V().subVectors(b,a).cross(new V().subVectors(d,a)).normalize(),k=rgb(col);for(const [q,s,t] of[[a,0,0],[b,u,0],[c,u,v],[a,0,0],[c,u,v],[d,0,v]]){this.p.push(q.x,q.y,q.z);this.n.push(n.x,n.y,n.z);this.c.push(k.r,k.g,k.b);this.u.push(s,-v+t)}}
    mesh(m){const g=new T.BufferGeometry();for(const [k,q,n] of[['position',this.p,3],['normal',this.n,3],['color',this.c,3],['uv',this.u,2]])g.setAttribute(k,new T.Float32BufferAttribute(q,n));return new T.Mesh(g,m)}}
  const GLAS={},glas=k=>GLAS[k]||=(()=>{const c=document.createElement('canvas');c.width=c.height=256;bild0.fenster(k,c.getContext('2d'),rng(k.charCodeAt(0)));const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return new T.MeshLambertMaterial({map:t,vertexColors:true,side:T.DoubleSide})})();
  const KA=LOOK.kachel||64,chunks={},acc=(x,z,g)=>chunks[Math.floor(x/KA)+','+Math.floor(z/KA)+(g?typeof g==='string'?g:'g':'s')]||=typeof g==='string'&&g!=='d'?new Fassade:new Acc,W=(x,y,z)=>new V(x,y,z),quad=K.quad;
  const gy=S.ground,place=(x,z,y=gy(x,z),yaw=0)=>{const F=new T.Matrix4().makeRotationY(yaw).setPosition(x,y,z);return(g,p,s,c,r,gl)=>acc(x,z,gl).geo(base[g],F.clone().multiply(mat4(p,s,r)),c)};
  const flat=(x0,x1,z0,z1,y,c,g)=>quad(acc((x0+x1)/2,(z0+z1)/2,g),W(x0,y,z0),W(x0,y,z1),W(x1,y,z1),W(x1,y,z0),c);
  const board=(str,x,y,z,w,h,bg,fg,yaw)=>{const m=text(str,w,h,bg,fg);m.position.set(x,y,z);m.rotation.y=yaw;scene.add(m);return m}; // yaw -90°: lesbar für alle, die nach Osten fahren
  const EAST=-Math.PI/2,WEST=Math.PI/2;
  // Gelände: Gitter aus xs und zs. Felder mit Feinheit n werden n-mal unterteilt, am Rand zu gröberen Nachbarn passt sich die Kante an
  function gelaende(xs,zs,fein,ton,weg=()=>false){const nx=xs.length-1,nz=zs.length-1,N=new Uint8Array(nx*nz),at2=(i,j)=>i<0||j<0||i>=nx||j>=nz?99:N[j*nx+i];
    for(let j=0;j<nz;j++)for(let i=0;i<nx;i++)N[j*nx+i]=weg(xs[i],xs[i+1],zs[j],zs[j+1])?0:fein(xs[i],xs[i+1],zs[j],zs[j+1]);
    for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const n=N[j*nx+i];if(!n)continue;const x0=xs[i],x1=xs[i+1],z0=zs[j],z1=zs[j+1],[l,r,o,u]=[at2(i-1,j),at2(i+1,j),at2(i,j-1),at2(i,j+1)];
      const H=(a,b)=>{const x=lerp(x0,x1,a),z=lerp(z0,z1,b),kante=(m,t,f)=>{const q=Math.min(m-1,Math.floor(t*m+1e-6));return lerp(f(q/m),f((q+1)/m),t*m-q)};let y;
        if(a===0&&l&&l<n)y=kante(l,b,t=>gy(x0,lerp(z0,z1,t)));else if(a===1&&r&&r<n)y=kante(r,b,t=>gy(x1,lerp(z0,z1,t)));else if(b===0&&o&&o<n)y=kante(o,a,t=>gy(lerp(x0,x1,t),z0));else if(b===1&&u&&u<n)y=kante(u,a,t=>gy(lerp(x0,x1,t),z1));else y=gy(x,z);return W(x,y,z)};
      for(let q=0;q<n;q++)for(let w=0;w<n;w++){const xm=lerp(x0,x1,(w+.5)/n),zm=lerp(z0,z1,(q+.5)/n);quad(acc(xm,zm),H(w/n,q/n),H(w/n,(q+1)/n),H((w+1)/n,(q+1)/n),H((w+1)/n,q/n),ton(xm,zm))}}}
  // Langes in Stücke teilen, damit es in die richtigen Kacheln kommt und Tempo zeigt
  const stueck=(a,b,l,fn)=>{const n=Math.max(1,Math.round((b-a)/l));for(let i=0;i<n;i++)fn(a+(b-a)*i/n,a+(b-a)*(i+1)/n,i)};
  const PAL=['#e9c48a','#d98f6a','#c9694f','#e8d9b8','#8fa9a0','#b98aa0','#d8a25c','#a9b98a','#cf7f7a'],ROOF=['#8f3f30','#7a4a3a','#5b4a58','#a0523a'],LIT=['#ffe39c','#ffe39c','#5a5068','#6a5f78'];
  function house(x0,x1,z0,z1,h,c,o={}){const w=x1-x0,d=z1-z0,x=(x0+x1)/2,z=(z0+z1)/2,Y=o.y||0,f=place(x,z,Y),roof=o.roof||pick(R,ROOF),along=w>=d;f('box',[0,h/2-.5,0],[w,h+1,d],c);f('box',[0,.35,0],[w+.16,.9,d+.16],shade(c,.72));
    if(o.gable!==false){const A=acc(x,z),y=h,r=Math.min(w,d)*.42,u=.5,p=(a,b,yy)=>W(x+a,yy+Y,z+b);if(along){const X=w/2+u,Z=d/2+u;quad(A,p(-X,-Z,y),p(X,-Z,y),p(X,0,y+r),p(-X,0,y+r),roof);quad(A,p(-X,Z,y),p(X,Z,y),p(X,0,y+r),p(-X,0,y+r),shade(roof,.88));for(const s of[-1,1])A.tri(p(s*w/2,-d/2,y),p(s*w/2,d/2,y),p(s*w/2,0,y+r),rgb(c))}
      else{const X=w/2+u,Z=d/2+u;quad(A,p(-X,-Z,y),p(-X,Z,y),p(0,Z,y+r),p(0,-Z,y+r),roof);quad(A,p(X,-Z,y),p(X,Z,y),p(0,Z,y+r),p(0,-Z,y+r),shade(roof,.88));for(const s of[-1,1])A.tri(p(-w/2,s*d/2,y),p(w/2,s*d/2,y),p(0,s*d/2,y+r),rgb(c))}}
    else f('box',[0,h+.6,0],[w+.6,.5,d+.6],roof);
    const face=o.face||'nsow',pane=(X,py,Z,ry,ww,hh,c,g)=>{const A=acc(x,z,g),Yp=py+Y;if(ry)quad(A,W(x+X,Yp-hh/2,z+Z-ww/2),W(x+X,Yp-hh/2,z+Z+ww/2),W(x+X,Yp+hh/2,z+Z+ww/2),W(x+X,Yp+hh/2,z+Z-ww/2),c);else quad(A,W(x+X-ww/2,Yp-hh/2,z+Z),W(x+X+ww/2,Yp-hh/2,z+Z),W(x+X+ww/2,Yp+hh/2,z+Z),W(x+X-ww/2,Yp+hh/2,z+Z),c)},rows=Math.max(1,Math.floor((h-1.5)/3)),win=(px,pz,ry,L)=>{const n=Math.max(1,Math.floor(L/3.2));for(let j=0;j<rows;j++)for(let i=0;i<n;i++){const t=(i-(n-1)/2)*(L/n),shop=j===0&&o.shop,ww=shop?L/n-.7:1.25,hh=shop?1.9:1.55,X=ry?px:t,Z=ry?t:pz,lit=shop?'#fff0c0':pick(R,LIT);const o1=Math.sign(ry?px:pz)*.03;pane(X+(ry?o1:0),1.9+j*3,Z+(ry?0:o1),ry,ww,hh,lit,1);if(!shop)pane(X+(ry?o1*1.6:0),1.9+j*3-hh/2-.08,Z+(ry?0:o1*1.6),ry,ww+.24,.14,'#fff6e6')}
      if(o.shop){const c2=pick(R,['#e02b20','#3f8f86','#4a6fb5','#d9772e']),m=Math.max(2,Math.floor(L/1.1));for(let i=0;i<m;i++){const t=(i-(m-1)/2)*(L/m),s=ry?Math.sign(px):Math.sign(pz);f('box',ry?[px+s*.7,3.2,t]:[t,3.2,pz+s*.7],ry?[1.5,.1,L/m]:[L/m,.1,1.5],i&1?'#fff6e6':c2,ry?[0,0,-s*.25]:[s*.25,0,0])}}};
    if(face.includes('n'))win(0,-d/2-.03,0,w);if(face.includes('s'))win(0,d/2+.03,0,w);if(face.includes('w'))win(-w/2-.03,0,1,d);if(face.includes('o'))win(w/2+.03,0,1,d)}
  const ramps=(TINTS,ARROW)=>{for(const r of S.RAMP){const q0=TINTS[r.k];if(!q0)continue;const TINT=typeof q0==='function'?q0(r):q0,xm=(r.x0+r.x1)/2,zm=(r.z0+r.z1)/2,A=acc(xm,zm),y=x=>r.a+(r.b-r.a)*(x-r.x0)/(r.x1-r.x0)+.02,b0=x=>Math.min(gy(x,zm),low)-.3,n=Math.ceil((r.x1-r.x0)/6);
    for(let i=0;i<n;i++){const x0=lerp(r.x0,r.x1,i/n),x1=lerp(r.x0,r.x1,(i+1)/n);quad(A,W(x0,y(x0),r.z0),W(x0,y(x0),r.z1),W(x1,y(x1),r.z1),W(x1,y(x1),r.z0),i&1?TINT[0]:shade(TINT[0],.96));for(const z of[r.z0,r.z1])quad(A,W(x0,b0(x0),z),W(x1,b0(x1),z),W(x1,y(x1),z),W(x0,y(x0),z),TINT[1])}
    for(const x of[r.x0,r.x1])if(y(x)>.3)quad(A,W(x,b0(x),r.z0),W(x,b0(x),r.z1),W(x,y(x),r.z1),W(x,y(x),r.z0),TINT[1]);
    const c=ARROW[r.k];if(c&&r.b>r.a){for(let x=r.x0+1.5;x<r.x1-1;x+=2.6)for(const m of[-1,1])quad(A,W(x+.9,y(x+.9)+.03,zm),W(x+.3,y(x+.3)+.03,zm),W(x-1,y(x-1)+.03,zm+m*2.4),W(x-.4,y(x-.4)+.03,zm+m*2.4),c)}}};
  function rund(o,f,s){if(o.k==='baum'){const g=pick(R,['#5d8a5a','#6b9a5c','#4f7f52','#7aa35a']);f('cyl',[0,1.7*s,0],[.42*s,3.6*s,.42*s],'#6b4038');f('ball',[0,4.6*s,0],[3.6*s,3.2*s,3.6*s],g);f('ball',[.8*s,5.7*s,.4*s],[2.4*s,2.2*s,2.4*s],shade(g,1.14));return true}
    if(o.k==='laterne'){f('cyl',[0,2.6,0],[.16,5.2,.16],'#4a3550');f('ball',[0,5.3,0],[.6,.6,.6],'#fff3c4',[0,0,0],1);return true}return false}
  // Kästen, die es auf mehreren Karten gibt. Gibt zurück, ob gezeichnet wurde
  function kasten(b,f,w,d,h,x,z){switch(b.k){
    case'hecke':f('box',[0,h/2-.1,0],[w,h+.2,d],'#4f7f4a');f('box',[0,h+.02,0],[w-.25,.14,d-.25],'#6a9c5c');return true;
    case'container':{f('box',[0,b.y1/2,0],[w,b.y1,d],pick(R,['#4a7fa5','#d9593a','#3f8f86']));for(let i=0;i<14;i++)for(const s of[-1,1])f('box',[-w/2+.6+i*.85,b.y1/2,s*(d/2+.02)],[.2,b.y1-.4,.06],'#2f4a5a')}return true;
    case'auto':DRAW.car(place(x,z,gy(x,z),b.q?Math.PI/2:0),R);return true;
    case'deck':{f('box',[0,h/2,0],[w,h,d],'#cbb191');f('box',[0,h+.01,0],[w-.6,.05,d-.6],'#dcc59a');for(const s of[-1,1])f('box',[0,h+.45,s*(d/2-.1)],[w,.9,.18],'#3f8f86')}return true;
    case'heim':case'unsichtbar':return true}return false}
  const tor=()=>{ const f=place(S.HOME.gate,0,0);for(const d of[-1,1])f('box',[0,3.2,d*9.4],[.8,6.4,.8],'#e02b20');f('box',[0,6,0],[.5,1.9,20],'#e02b20');board('FEIERABEND',S.HOME.gate-.3,6,0,12,1.7,'#e02b20','#fff6e6',EAST);for(let i=0;i<18;i++)for(let j=0;j<2;j++)flat(S.HOME.gate+j,S.HOME.gate+j+1,-8.55+i*.95,-7.6+i*.95,.06,(i+j)&1?'#fff6e6':'#2a1c2b')};
  const post=(x,z,L)=>{const f=place(x,z),y=gy(x,z);f('cyl',[0,2.2,0],[.2,4.4,.2],'#5b3a26');L.forEach(([t,c],i)=>{board(t,x-.16,y+4.1-i*.72,z,4.4,.62,c||'#f3c23c',c?'#fff6e6':'#2a1c2b',EAST);f('box',[0,4.1-i*.72,0],[.12,.62,4.4],'#c08d1c')})};
  const B={S,K,T,V,mat4,base,R,W,acc,place,flat,board,quad,gy,shade,pick,house,PAL,DRAW,GOODS,human,EAST,WEST,FLAT,LAY,post,ramps,rund,kasten,tor,gelaende,stueck,rgb,scene,rng,lerp,clamp};
  const bild=bild0.bild(B);
  for(const q of S.PAD){if(q.hoch)continue;const n=q.r?3:Math.floor((q.x1-q.x0)/2.6),cxx=q.r?q.x:(q.x0+q.x1)/2,czz=q.r?q.z:(q.z0+q.z1)/2,wd=q.r?3.2:(q.z1-q.z0)/2-.4;for(let i=0;i<n;i++){const t=(i-(n-1)/2)*2.6,P=(a,b)=>{const x=cxx+q.dx*(t+a)-q.dz*b,z=czz+q.dz*(t+a)+q.dx*b;return W(x,LOOK.hang?S.floor(x,z,(q.y??gy(cxx,czz))+2)+.09:S.floor(x,z,LOOK.padY??12)+.1,z)};for(const m of[-1,1])quad(acc(cxx,czz,1),P(1,0),P(.1,0),P(-1.4,m*wd),P(-.5,m*wd),LOOK.pad||'#ffb02e')}}
  const tiles=[];for(const k in chunks){const e=k.at(-1),m=chunks[k].mesh(e==='g'?glow:e==='s'||e==='d'?solid:glas(e)),[a,b]=k.split(',').map(parseFloat);m.userData.at=[(a+.5)*KA,(b+.5)*KA];m.userData.weit=e==='d'?250:sight; // Kleinteile (d) sieht man nur aus der Nähe
    tiles.push(m);scene.add(m)}

  /* ---------- Bewegliches ---------- */
  const listOf=fn=>{const L=[];fn((g,p,s,c,r)=>L.push([g,p,s,c,r]));return L},group=(L,m)=>{const g=new T.Group;part(g,L,m);scene.add(g);return g};
  const kinds={};const props=S.PROP.map(o=>{const v=o.k+(R()*3|0);let g=kinds[v];if(!g){const t=new T.Group;part(t,listOf(f=>bild.props?.[o.k]?bild.props[o.k](f,R):o.k==='zwerg'?(f('taper',[0,.32,0],[.5,.6,.5],pick(R,['#4a6fb5','#3f8f86'])),f('ball',[0,.72,0],[.36,.36,.36],'#f0b48c'),f('ball',[0,.6,-.14],[.32,.34,.2],'#fff'),f('cone',[0,1.08,0],[.4,.6,.4],'#e02b20')):DRAW[o.k](f,R)));g=kinds[v]=t.children[0].geometry}const m=new T.Mesh(g,solid);m.position.set(o.x,o.y??gy(o.x,o.z),o.z);m.rotation.y=o.a;scene.add(m);return m});
  const CANL=[['cyl',[0,.55,0],[.42,.85,.42],'#e02b20'],['ball',[0,.96,0],[.42,.3,.42],'#e02b20'],['cyl',[0,1.12,0],[.14,.18,.14],'#2a2433'],['box',[0,1.22,.08],[.1,.06,.34],'#2a2433'],['box',[0,.6,-.21],[.24,.3,.02],'#fff6e6']],cans=S.CAN.map(c=>{const g=group(CANL);g.scale.setScalar(1.4);g.position.set(c.x,c.y+.25,c.z);return g});
  const cars=S.CARS.map((c,i)=>group(listOf(f=>{if(bild.mover?.[c.k])bild.mover[c.k](f,i);else if(c.k==='car'){DRAW.car(f,rng(i+3));for(const d of[-1,1])f('box',[d*.66,.66,2.12],[.4,.2,.04],'#fff6d0')}else{const col=i&1?'#e0a83a':'#3f8f86';f('box',[0,1.6,0],[2.5,2.5,8.4],col);f('box',[0,2.9,0],[2.4,.14,8.2],'#fff6e6');for(const s of[-1,1])for(let j=0;j<5;j++)f('box',[s*1.27,1.95,-3+j*1.5],[.04,1,1.2],'#ffe9b0');f('box',[0,1.9,4.22],[2.1,1.3,.04],'#cfeef2');f('box',[0,2.75,4.24],[1.6,.3,.04],'#2a1c2b');for(const s of[-1,1])for(const e of[-2.6,2.6])f('cyl',[s*1.15,.45,e],[.9,.3,.9],'#231a28',FLAT)}})));
  const home=zuhause(K,S.HOME,LOOK.garten);

  /* ---------- Karte ---------- */
  const [GX,GZ]=S.M.size,[QX,QZ]=S.M.mitte||[0,0],MW=680,k0=MW/GX,MH=Math.round(GZ*k0),sx=x=>MW/2+(x-QX)*k0,sz=z=>MH/2+(z-QZ)*k0,base2=document.createElement('canvas'),SW=336,SH=Math.round(SW*MH/MW);base2.width=MW;base2.height=MH;
  { const c=base2.getContext('2d');bild.plan(c,{sx,sz,k:k0,MW,MH,rc:(b,f)=>{c.fillStyle=f;c.fillRect(sx(b[0]),sz(b[2]),(b[1]-b[0])*k0,(b[3]-b[2])*k0)}});c.restore() }
  // Verkehr und Kleinkram an ihren Platz
  const fahren=t=>S.CARS.forEach((c,i)=>{const q=c.at(t),m=cars[i];m.position.set(q.x,(c.hang?gy(q.x,q.z):q.y||0)+.05,q.z);if(c.hang){const e=2;m.rotation.order='YXZ';m.rotation.x=-Math.atan((gy(q.x+q.dx*e,q.z+q.dz*e)-gy(q.x-q.dx*e,q.z-q.dz*e))/(2*e))}m.rotation.y=Math.atan2(q.dx,q.dz)});
  const aufstellen=()=>{props.forEach((m,i)=>{const o=S.PROP[i];m.visible=true;m.position.set(o.x,o.y??gy(o.x,o.z),o.z);m.rotation.set(0,o.a,0)});cans.forEach(c=>c.visible=true)};
  return{LOOK,sky,sight,tiles,props,cans,cars,home,bild,gy,fahren,aufstellen,plan:{bild:base2,MW,MH,SW,SH,sx,sz,GX}}}
