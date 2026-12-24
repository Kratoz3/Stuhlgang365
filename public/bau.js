// Baukasten: macht aus Plan (karten/<id>.js) und Kulisse (karten/<id>-bild.js) die sichtbare Welt. Nur Darstellung, keine Physik
import * as S from './sim.js';
import {clamp,lerp,ease,rng} from './sim.js';
import {zuhause} from './zuhause.js';
import {DRAW,GOODS,human} from './bauteile.js';
import {Fassade,Schatten,DUNKEL,glas,wandbau,abend} from './fassaden.js';
const TAU=6.283185307179586,FLAT=[0,0,Math.PI/2],LAY=[Math.PI/2,0,0];
const pick=(R,L)=>L[R()*L.length|0],shade=(c,k)=>'#'+[1,3,5].map(i=>Math.round(clamp(parseInt(c.slice(i,i+2),16)*k,0,255)).toString(16).padStart(2,'0')).join('');
export function bauen(K,bild0,licht){
  const {T,scene,part,base,mat4,solid,glow,rgb,Acc,text}=K,V=T.Vector3,R=rng(2412),LOOK=bild0.LOOK,low=LOOK.low??0;abend(LOOK.nacht||0);
  const sky=dome(LOOK);if(LOOK.neige||LOOK.nick)sky.quaternion.setFromUnitVectors(new V(0,1,0),new V(-(LOOK.nick||0),1,-(LOOK.neige||0)).normalize());scene.add(sky);const [near,far]=LOOK.range||[150,640],sight=far+30;{const c=rgb(LOOK.sky[0]).clone().lerp(rgb('#ffffff'),.18);if(LOOK.fog)c.set(LOOK.fog);scene.fog.color.copy(c);scene.fog.near=near;scene.fog.far=far}
  [licht.hemi.intensity,licht.sun.intensity]=LOOK.light||[2.1,1.7];if(LOOK.farben){licht.hemi.color.set(LOOK.farben[0]);licht.hemi.groundColor.set(LOOK.farben[1]);licht.sun.color.set(LOOK.farben[2])}if(LOOK.strahl)licht.sun.position.set(...LOOK.strahl);

  // Himmel: Verlauf, Sonne und was am Horizont steht
  // himmel = Farbstufen von unten nach oben [Höhe 0 bis 1, Farbe], sonst drei Farben aus sky. schein = Farbe des Lichthofs um die Sonne
  function dome({sky:c,sun,himmel,schein}){const r=960,g=new T.SphereGeometry(r,36,48),q=g.attributes.position,L=(himmel||[[0,c[0]],[.16,c[1]],[.76,c[2]]]).map(([h,f])=>[h,rgb(f)]),col=[];
    for(let i=0;i<q.count;i++){const h=clamp(q.getY(i)/r,0,1);let k=1;while(k<L.length-1&&h>L[k][0])k++;const [a,u]=L[k-1],[b,v]=L[k],f=u.clone().lerp(v,clamp((h-a)/(b-a),0,1));col.push(f.r,f.g,f.b)}g.setAttribute('color',new T.Float32BufferAttribute(col,3));
    const mat=o=>new T.MeshBasicMaterial({side:T.DoubleSide,fog:false,depthWrite:false,...o}),m=new T.Mesh(g,mat({vertexColors:true,side:T.BackSide}));m.renderOrder=-4;const an=(k,d,o)=>{k.position.set(Math.sin(sun[2])*d,sun[1]*d/900,Math.cos(sun[2])*d);k.lookAt(0,0,0);k.renderOrder=o;m.add(k)};
    if(schein){const C=document.createElement('canvas');C.width=C.height=256;const z=C.getContext('2d'),v=z.createRadialGradient(128,128,0,128,128,128);for(const [p,o] of[[0,1],[.16,.75],[.36,.34],[.65,.1],[1,0]])v.addColorStop(p,schein+Math.round(o*255).toString(16).padStart(2,'0'));z.fillStyle=v;z.fillRect(0,0,256,256);const t=new T.CanvasTexture(C);t.colorSpace=T.SRGBColorSpace;an(new T.Mesh(new T.PlaneGeometry(sun[0]*11,sun[0]*11),mat({map:t,transparent:true})),910,-3)}
    an(new T.Mesh(new T.CircleGeometry(sun[0],36),mat({color:rgb(c[3])})),900,-2);
    // Bergkette am Horizont: von Winkel a0 bis a1, hoehe(Anteil, Winkel) über der Linie, unten u, Farbe unten und oben
    const W=(x,y,z)=>new V(x,y,z),quad=K.quad,A=new Acc,ring=(a,d,y)=>W(Math.sin(a)*d,y,Math.cos(a)*d),kette=(a0,a1,n,d,hoehe,u,lo,hi,kappe)=>{for(let i=0;i<n;i++){const a=a0+(a1-a0)*i/n,b=a0+(a1-a0)*(i+1)/n,h=hoehe(i/n,a),k=hoehe((i+1)/n,b);quad(A,ring(a,d,u),ring(b,d,u),ring(b,d,k),ring(a,d,h),lo,hi);if(kappe){const [gr,f]=kappe,z=(q,i)=>q>gr?q-(q-gr)*(.62+.3*((i*7)%3)/2):q;if(h>gr||k>gr)quad(A,ring(a,d-2,z(h,i)),ring(b,d-2,z(k,i+1)),ring(b,d-2,k),ring(a,d-2,h),f)}}};
    bild0.horizont?.((g2,p,s,c2,ro)=>A.geo(base[g2],mat4(p,s,ro),c2),rng(5),kette);if(A.p.length){const h=A.mesh(mat({vertexColors:true}));h.renderOrder=-1;h.frustumCulled=false;m.add(h)}return m}

  /* ---------- Bauen: alles landet in Kacheln ---------- */
  const KA=LOOK.kachel||64,chunks={},acc=(x,z,g)=>chunks[Math.floor(x/KA)+','+Math.floor(z/KA)+(g?typeof g==='string'?g:'g':'s')]||=g==='k'?new Schatten:typeof g==='string'&&!'dsg'.includes(g)?new Fassade:new Acc,W=(x,y,z)=>new V(x,y,z),quad=K.quad;
  const gy=S.M.kahl||S.ground,place=(x,z,y=gy(x,z),yaw=0)=>{const F=new T.Matrix4().makeRotationY(yaw).setPosition(x,y,z);return(g,p,s,c,r,gl)=>acc(x,z,gl).geo(base[g],F.clone().multiply(mat4(p,s,r)),c)};
  const flat=(x0,x1,z0,z1,y,c,g)=>quad(acc((x0+x1)/2,(z0+z1)/2,g),W(x0,y,z0),W(x0,y,z1),W(x1,y,z1),W(x1,y,z0),c);
  const board=(str,x,y,z,w,h,bg,fg,yaw)=>{const m=text(str,w,h,bg,fg);m.position.set(x,y,z);m.rotation.y=yaw;scene.add(m);return m}; // yaw -90°: lesbar für alle, die nach Osten fahren
  const EAST=-Math.PI/2,WEST=Math.PI/2;
  // Gelände: Gitter aus xs und zs. Felder mit Feinheit n werden n-mal unterteilt, am Rand zu gröberen Nachbarn passt sich die Kante an
  // boden() ist die Höhe des gezeichneten Geländes. Es besteht aus Dreiecken und weicht deshalb etwas vom gerechneten Boden ab. Linien und Schatten liegen damit immer sauber auf
  // wie.glatt(x,z,n) = Farbe je Ecke, dann wird weich schattiert. wie.tiefer(x,z) = so weit liegt das gezeichnete Gelände unter dem echten Boden, wo Eis darüberliegt
  let gitter=null,tiefer=()=>0;const hy=(x,z)=>gy(x,z)-tiefer(x,z);const zelle=(L,v)=>{let a=0,b=L.length-1;while(b-a>1){const m=(a+b)>>1;if(L[m]<=v)a=m;else b=m}return a};
  const boden=(x,z)=>{if(!gitter)return hy(x,z);const {xs,zs,N}=gitter,i=zelle(xs,x),j=zelle(zs,z);let x0=xs[i],x1=xs[i+1],z0=zs[j],z1=zs[j+1];const n=N?N[j*(xs.length-1)+i]:1;if(n>1){const p=(x1-x0)/n,q=(z1-z0)/n;x0+=p*clamp(Math.floor((x-x0)/p),0,n-1);z0+=q*clamp(Math.floor((z-z0)/q),0,n-1);x1=x0+p;z1=z0+q}const u=(x-x0)/(x1-x0),w=(z-z0)/(z1-z0),a=hy(x0,z0),c=hy(x1,z1);if(w>=u){const b=hy(x0,z1);return a+w*(b-a)+u*(c-b)}const d=hy(x1,z0);return a+u*(d-a)+w*(c-d)};
  // Zerlegt eine Strecke an den Gitterlinien, liefert Abstände vom Anfang
  const teile=(ax,az,bx,bz,l)=>{const o=[0],q=Math.abs(bx-ax)>Math.abs(bz-az),a=q?ax:az,b=q?bx:bz;if(gitter)for(const v of q?gitter.xs:gitter.zs){const t=(v-a)/(b-a);if(t*l>.4&&t*l<l-.4)o.push(t*l)}o.push(l);return o.sort((m,n)=>m-n)};
  const wand=wandbau({acc,quad,boden,teile,rgb,shade,place});
  // Weiche Fläche aus einem Raster: ort(i,j) liefert die Ecke, farbe(x,z,n,i,j) ihre Farbe. hoehe = Fläche, an der sich die Richtung ausrichtet
  const richtung=(x,z,f=gy,e=1.4)=>W(f(x-e,z)-f(x+e,z),2*e,f(x,z-e)-f(x,z+e)).normalize();
  function decke(ni,nj,ort,farbe,t='s',hoehe=gy,weg=()=>false){const P=[];for(let j=0;j<=nj;j++)for(let i=0;i<=ni;i++){const p=ort(i,j),n=richtung(p.x,p.z,hoehe);P.push([p,n,farbe(p.x,p.z,n,i,j)])}
    for(let j=0;j<nj;j++)for(let i=0;i<ni;i++){const a=P[j*(ni+1)+i],b=P[(j+1)*(ni+1)+i],c=P[(j+1)*(ni+1)+i+1],d=P[j*(ni+1)+i+1],xm=(a[0].x+c[0].x)/2,zm=(a[0].z+c[0].z)/2;if(weg(xm,zm,i,j))continue;const A=acc(xm,zm,t);A.weich(a[0],b[0],c[0],a[1],b[1],c[1],a[2],b[2],c[2]);A.weich(a[0],c[0],d[0],a[1],c[1],d[1],a[2],c[2],d[2])}}
  function gelaende(xs,zs,fein,ton,weg=()=>false,wie={}){tiefer=wie.tiefer||tiefer;gitter={xs,zs};const nx=xs.length-1,nz=zs.length-1,N=new Uint8Array(nx*nz),at2=(i,j)=>i<0||j<0||i>=nx||j>=nz?99:N[j*nx+i];
    for(let j=0;j<nz;j++)for(let i=0;i<nx;i++)N[j*nx+i]=weg(xs[i],xs[i+1],zs[j],zs[j+1])?0:fein(xs[i],xs[i+1],zs[j],zs[j+1]);gitter.N=N;const EN=new Map,ecke=(x,z)=>{const k=Math.round(x*50)*1e6+Math.round(z*50);let e=EN.get(k);if(!e){const n=richtung(x,z);EN.set(k,e=[n,wie.glatt(x,z,n)])}return e};
    for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const n=N[j*nx+i];if(!n)continue;const x0=xs[i],x1=xs[i+1],z0=zs[j],z1=zs[j+1],[l,r,o,u]=[at2(i-1,j),at2(i+1,j),at2(i,j-1),at2(i,j+1)];
      const H=(a,b)=>{const x=lerp(x0,x1,a),z=lerp(z0,z1,b),kante=(m,t,f)=>{const q=Math.min(m-1,Math.floor(t*m+1e-6));return lerp(f(q/m),f((q+1)/m),t*m-q)};let y;
        if(a===0&&l&&l<n)y=kante(l,b,t=>hy(x0,lerp(z0,z1,t)));else if(a===1&&r&&r<n)y=kante(r,b,t=>hy(x1,lerp(z0,z1,t)));else if(b===0&&o&&o<n)y=kante(o,a,t=>hy(lerp(x0,x1,t),z0));else if(b===1&&u&&u<n)y=kante(u,a,t=>hy(lerp(x0,x1,t),z1));else y=hy(x,z);return W(x,y,z)};
      for(let q=0;q<n;q++)for(let w=0;w<n;w++){const xm=lerp(x0,x1,(w+.5)/n),zm=lerp(z0,z1,(q+.5)/n);if(wie.glatt&&(!wie.weich||wie.weich(xm,zm))){const E=[H(w/n,q/n),H(w/n,(q+1)/n),H((w+1)/n,(q+1)/n),H((w+1)/n,q/n)],F=E.map(e=>ecke(e.x,e.z)),A=acc(xm,zm);A.weich(E[0],E[1],E[2],F[0][0],F[1][0],F[2][0],F[0][1],F[1][1],F[2][1]);A.weich(E[0],E[2],E[3],F[0][0],F[2][0],F[3][0],F[0][1],F[2][1],F[3][1]);continue}quad(acc(xm,zm),H(w/n,q/n),H(w/n,(q+1)/n),H((w+1)/n,(q+1)/n),H((w+1)/n,q/n),ton(xm,zm))}}}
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
  const ramps=(TINTS,ARROW)=>{for(const r of S.RAMP){const q0=TINTS[r.k];if(!q0)continue;const TINT=typeof q0==='function'?q0(r):q0;if(!TINT)continue;const xm=(r.x0+r.x1)/2,zm=(r.z0+r.z1)/2,A=acc(xm,zm),y=x=>r.a+(r.b-r.a)*(x-r.x0)/(r.x1-r.x0)+.02,b0=x=>Math.min(gy(x,zm),low)-.3,n=Math.ceil((r.x1-r.x0)/6);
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
    case'deck':{f('box',[0,h/2,0],[w,h,d],'#cbb191');f('box',[0,h+.01,0],[w-.6,.05,d-.6],'#dcc59a');for(const s of[-1,1])f('box',[0,h+.08,s*(d/2-.15)],[w,.16,.3],'#3f8f86')}return true;
    case'heim':case'unsichtbar':return true}return false}
  // Zuhause: eine Einfahrt mit gemauerten Pfosten, offenem Tor, Lichterkette und Briefkasten. Wer über die Schwelle rollt, ist da
  const einfahrt=()=>{const {gate:X,z:Z=0,y:Y=0}=S.HOME,f=place(X,Z,Y),stein=['#dccfb9','#d2c4ac','#e4d8c4'];
    for(let i=0;i<8;i++){const a=X-5+i*2,h=u=>lerp(9.2,1.75,clamp((u-X-1)/8,0,1)),n=6;for(let k=0;k<n;k++){const p=(x,q)=>W(x,Y+.05,Z+h(x)*(q/n*2-1));quad(acc(a,Z),p(a,k),p(a,k+1),p(a+2,k+1),p(a+2,k),stein[(i*2+k*5)%3])}}
    for(let k=0;k<23;k++)f('box',[0,.03,(k-11)*.8],[.62,.12,.72],k&1?'#9a8f88':'#a89d95');
    for(const d of[-1,1]){f('box',[0,1.35,d*9.4],[1.25,2.9,1.25],'#b5644a');for(const y of[.5,1.1,1.7,2.3])f('box',[0,y,d*9.4],[1.28,.06,1.28],'#d9a58c');f('box',[0,2.9,d*9.4],[1.6,.24,1.6],'#f3e8d6');f('box',[0,3.3,d*9.4],[.46,.62,.46],'#ffe2a0',[0,0,0],1);for(const a of[-1,1])for(const b of[-1,1])f('box',[a*.24,3.3,d*9.4+b*.24],[.07,.68,.07],'#2a2433');f('cone',[0,3.82,d*9.4],[.86,.44,.86],'#2a2433');
      f('box',[2.9,.5,d*9.8],[4.8,1.2,.5],'#b5644a');f('box',[2.9,1.14,d*9.8],[4.9,.14,.7],'#f3e8d6');for(let i=0;i<3;i++)f('ball',[1.4+i*1.6,1.45,d*9.8],[1,.7,.8],['#5d8a5a','#6a9c5c','#4f7f52'][i]);
      for(let i=0;i<7;i++)f('box',[1+i*.55,.95,d*(8.75-i*.03)],[.14,1.5+(i%2)*.14,.1],'#fffaf0');for(const y of[.6,1.3])f('box',[2.65,y,d*8.7],[3.7,.12,.08],'#fffaf0');
      f('cyl',[.1,4.3,d*9.4],[.1,2.2,.1],'#2a2433');for(let i=0;i<3;i++){const q=3+i*2.6,g=place(X+q,Z+d*(lerp(9.2,1.75,clamp((q-1)/8,0,1))+.5),Y);g('cyl',[0,.3,0],[.09,.6,.09],'#2a2433');g('ball',[0,.68,0],[.3,.3,.3],'#ffe2a0',[0,0,0],1)}}
    // Lichterkette zwischen den Pfosten
    const c=q=>4.35+1.05*q*q;for(let i=0;i<22;i++){const a=(i-11)/11,b=(i-10)/11,q=(a+b)/2;f('box',[.1,c(q),q*9.4],[.04,.04,Math.hypot(.855,c(b)-c(a))],'#3a3040',[-Math.atan2(c(b)-c(a),.855),0,0]);if(i&1)f('ball',[.1,c(q)-.2,q*9.4],[.3,.34,.3],i%4===1?'#ffe2a0':'#ffd27a',[0,0,0],1)}
    // Briefkasten und Namensschild
    f('box',[-1.3,.6,-8.2],[.14,1.2,.14],'#7a4b32');f('box',[-1.3,1.36,-8.2],[.9,.42,.46],'#3f8f86');f('cyl',[-1.3,1.57,-8.2],[.46,.9,.46],'#3f8f86',[0,0,Math.PI/2]);f('box',[-1.1,1.75,-7.93],[.06,.5,.04],'#e02b20');f('box',[-1,1.95,-7.93],[.26,.16,.04],'#e02b20');
    board('Zuhause',X-.68,Y+1.9,Z+9.4,1.12,.42,'#fff6e6','#2a1c2b',EAST);board('365',X-1.76,Y+1.42,Z-8.2,.4,.26,'#3f8f86','#fff6e6',EAST)};
  for(const o of S.ROUND)if(o.k==='kuebel'){const f=place(o.x,o.z);f('taper',[0,.4,0],[1.3,.84,1.3],'#b9aca0',[Math.PI,0,0]);f('cyl',[0,.8,0],[1.36,.12,1.36],'#cfc3b6');for(let i=0;i<9;i++)f('ball',[Math.cos(i*.7)*.4,.95+i%2*.1,Math.sin(i*.7)*.4],[.36,.32,.36],['#5d8a5a','#f06a8a','#f3c23c'][i%3])}
  const post=(x,z,L)=>{const f=place(x,z),y=gy(x,z);f('cyl',[0,2.2,0],[.2,4.4,.2],'#5b3a26');L.forEach(([t,c],i)=>{board(t,x-.16,y+4.1-i*.72,z,4.4,.62,c||'#f3c23c',c?'#fff6e6':'#2a1c2b',EAST);f('box',[0,4.1-i*.72,0],[.12,.62,4.4],'#c08d1c')})};
  const B={S,K,T,boden,teile,wand,V,mat4,base,R,W,acc,place,flat,board,quad,gy,shade,pick,house,PAL,DRAW,GOODS,human,EAST,WEST,FLAT,LAY,post,ramps,rund,kasten,einfahrt,gelaende,decke,richtung,stueck,rgb,scene,rng,lerp,clamp};
  const bild=bild0.bild(B);
  for(const q of S.PAD){if(q.hoch)continue;const n=q.r?3:Math.floor((q.x1-q.x0)/2.6),cxx=q.r?q.x:(q.x0+q.x1)/2,czz=q.r?q.z:(q.z0+q.z1)/2,wd=q.r?3.2:(q.z1-q.z0)/2-.4;for(let i=0;i<n;i++){const t=(i-(n-1)/2)*2.6,P=(a,b)=>{const x=cxx+q.dx*(t+a)-q.dz*b,z=czz+q.dz*(t+a)+q.dx*b;return W(x,LOOK.hang?S.floor(x,z,(q.y??gy(cxx,czz))+2)+.09:S.floor(x,z,LOOK.padY??12)+.1,z)};for(const m of[-1,1])quad(acc(cxx,czz,1),P(1,0),P(.1,0),P(-1.4,m*wd),P(-.5,m*wd),LOOK.pad||'#ffb02e')}}
  const tiles=[];for(const k in chunks){const e=k.at(-1),m=chunks[k].mesh(e==='g'?glow:e==='s'||e==='d'?solid:e==='k'?DUNKEL:glas(e,rng)),[a,b]=k.split(',').map(parseFloat);m.userData.at=[(a+.5)*KA,(b+.5)*KA];m.userData.weit=e==='d'||e==='k'?250:sight; // Kleinteile (d) sieht man nur aus der Nähe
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
  const fahren=t=>S.CARS.forEach((c,i)=>{const q=c.at(t),m=cars[i];m.position.set(q.x,(c.hang?S.ground(q.x,q.z):q.y||0)+.05,q.z);if(c.hang){const e=2;m.rotation.order='YXZ';m.rotation.x=-Math.atan((S.ground(q.x+q.dx*e,q.z+q.dz*e)-S.ground(q.x-q.dx*e,q.z-q.dz*e))/(2*e))}m.rotation.y=Math.atan2(q.dx,q.dz)});
  const aufstellen=()=>{props.forEach((m,i)=>{const o=S.PROP[i];m.visible=true;m.position.set(o.x,o.y??gy(o.x,o.z),o.z);m.rotation.set(0,o.a,0)});cans.forEach(c=>c.visible=true)};
  return{LOOK,boden,sky,sight,tiles,props,cans,cars,home,bild,gy:S.ground,fahren,aufstellen,plan:{bild:base2,MW,MH,SW,SH,sx,sz,GX}}}
