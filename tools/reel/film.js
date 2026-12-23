// Reel-Studio: lässt mehrere Läufe gleichzeitig fahren und filmt sie hochkant. Läuft nur im Testserver, gesteuert von reel.py
import {clamp,lerp,ease} from './sim.js';
import {LK,OPT} from './items.js';
const W=1080,H=1920,FPS=30,TAU=6.283185307179586,RED='#e02b20',DEEP='#8f1510',PAPER='#fff6e6',INK='#2a1c2b',SUN='#ffc93c';
export function film(cfg){
  const g=spiel,{S,T,K,scene,cam,rend,welt,home,foam,bits,inside,FOAM,fmt}=g,V=T.Vector3,HOME=S.HOME,ZZ=HOME.z||0;
  document.querySelectorAll('body>*:not(canvas):not(script)').forEach(e=>e.style.display='none');
  rend.setPixelRatio(1);rend.setSize(W,H,false);cam.aspect=W/H;g.ich.visible=false;g.blob.visible=false;welt.aufstellen();
  const comp=document.createElement('canvas');comp.width=W;comp.height=H;const c=comp.getContext('2d',{alpha:false});
  const R=S.rng(365),rnd=a=>(R()-.5)*2*a;
  /* ---------- Fahrten nachrechnen ---------- */
  // Aufgenommene Tricks sind alle vorwärts. Wo es an der Fahrt nichts ändert, wird etwa jeder zweite ein Backflip
  const bunt=(log,i)=>{const L=S.dec(log),p=S.newRun(),z=S.rng(77+i);for(let j=0;j<L.length&&!p.end;j++){if(L[j]&1&&p.air&&z()<.5)L[j]|=2;S.drive(p,L[j]);if(!p.end)S.drive(p,L[j])}const r=S.resim(S.enc(L));return r&&Math.abs(r.t-S.resim(log).t)<1e-9?L:S.dec(log)};
  const cast=cfg.laeufe.map((l,i)=>{const p=S.newRun(),L=bunt(l.log,i),st=[],ev=[];const merk=()=>{const s=p.tr?ease(p.tr.t/p.tr.d)*TAU:0;st.push({x:p.x,y:p.y,z:p.z,h:p.h,vx:p.vx,vy:p.vy,vz:p.vz,w:p.w,air:p.air,fire:p.fire,brake:p.brake,spin:p.tr?s*p.tr.k:0,flip:p.tr&&!p.tr.k?s:0,art:p.tr?.art||0});for(const e of p.ev)ev.push([p.t,e]);p.ev.length=0};merk();
      for(const k of L){if(p.end)break;S.drive(p,k);merk();if(!p.end){S.drive(p,k);merk()}}
      const look=Object.fromEntries(LK.map((k,j)=>[k,l.look[j]])),r=g.makeRacer(look);scene.add(r.g);const blob=g.blob.clone();blob.visible=true;scene.add(blob);
      return{...l,look,r,blob,st,ev,t:p.t,tricks:p.tricks,lane:(i-(cfg.laeufe.length-1)/2),fo:0,ab:new Map}});
  const erster=cast.reduce((a,b)=>a.t<b.t?a:b);
  const roh=(a,t)=>{const q=Math.max(0,t)*120,n=a.st.length-1;
    if(q>=n){const e=a.st[n],d=t-n/120,x=Math.min(e.x+e.vx*d*(1-Math.min(.45,d*.45)),HOME.x-3.5);return{...e,x,z:lerp(e.z+e.vz*Math.min(d,.3),ZZ+a.lane*1.5,Math.min(1,d*1.6)),y:Math.max(S.floor(x,ZZ,3),e.y+e.vy*d-15*d*d),fire:false,spin:0,flip:0,ziel:true}}
    const i=q|0,u=q-i,A=a.st[i],B=a.st[Math.min(n,i+1)],o={...A};for(const k of['x','y','z','h','vx','vy','vz','w'])o[k]=lerp(A[k],B[k],u);for(const k of['spin','flip'])o[k]=Math.abs(B[k]-A[k])>2?A[k]:lerp(A[k],B[k],u);return o};
  // Am Start stehen sie nebeneinander. Unterwegs dürfen sie sich nicht durchdringen: dann rücken beide etwas zur Seite
  { const end=Math.ceil((erster.t+3)*60),V0=cast.map(()=>[]);for(let i=0;i<=end;i++){const t=i/60,P=cast.map(a=>roh(a,t)),o=cast.map(a=>a.lane*1.55*(1-ease(clamp((t-.7)/2.2,0,1))));
      for(let k=0;k<6;k++)for(let a=0;a<P.length;a++)for(let b=a+1;b<P.length;b++){const dx=P[a].x-P[b].x,dy=P[a].y-P[b].y,dz=P[a].z+o[a]-P[b].z-o[b],n=1.5*Math.sqrt(Math.max(0,1-(dx/2.2)**2-(dy/2.4)**2));if(Math.abs(dz)<n){const s=(Math.abs(dz)<.05?cast[a].lane-cast[b].lane:dz)>0?1:-1,m=(n-Math.abs(dz))/2*s;o[a]+=m;o[b]-=m}}
      o.forEach((v,j)=>V0[j].push(v))}
    cast.forEach((a,j)=>{const v=V0[j];a.seit=v.map((_,i)=>{let s=0,g=0;for(let k=-14;k<=14;k++){const w=1+Math.cos(k/15*Math.PI);s+=v[clamp(i+k,0,v.length-1)]*w;g+=w}return s/g})}) }
  const at=(a,t)=>{const s=roh(a,t),q=clamp(t*60,0,a.seit.length-1.001),i=q|0;s.z+=lerp(a.seit[i],a.seit[i+1],q-i);if(!s.air)s.y=Math.max(s.y,S.floor(s.x,s.z,s.y+.5));return s};
  /* ---------- Uhr: Bild -> Rennzeit, danach das Finale ---------- */
  const uhr=[];{let t=0;const Z=erster.t;while(t<Z+cfg.nachZiel){uhr.push(t);t+=(t>Z-cfg.vorZiel?cfg.lupe:1)/FPS}}const F1=uhr.length,N=Math.round(cfg.dauer*FPS);
  let fin=null;const finT=[];
  const starteFinale=()=>{const s=at(erster,erster.t+1/120),v=Math.hypot(s.vx,s.vz);fin=home.begin(erster.r,{s:home.HS+s.x-HOME.x,x:s.z-ZZ,y:s.y,v,vy:s.vy});fin.t=0;home.screen(fmt(erster.t)+' s',cfg.tv);let t=cfg.finStart;for(let i=F1;i<=N;i++){finT.push(t);t+=home.slow(fin,t)/FPS}};starteFinale();
  /* ---------- Kamera ---------- */
  const dir=(a,t)=>{let x=0,z=0;for(let k=-8;k<=8;k++){const s=roh(a,clamp(t+k*.07,0,a.t));const w=1+Math.cos(k/9*Math.PI);x+=s.vx*w;z+=s.vz*w}return Math.atan2(x,z)};
  const mitte=(a,t)=>{let x=0,y=0,z=0,n=0;for(let k=-5;k<=5;k++){const s=at(a,Math.max(0,t+k*.035)),w=1+Math.cos(k/6*Math.PI);x+=s.x*w;y+=s.y*w;z+=s.z*w;n+=w}return[x/n,y/n,z/n]};
  const frei=(e,x,y,z)=>{const d=Math.hypot(x-e[0],y-e[1],z-e[2]),n=Math.min(50,Math.ceil(d/.7));for(let i=0;i<n;i++){const u=i/n;if(inside(e[0]+(x-e[0])*u,e[1]+(y-e[1])*u,e[2]+(z-e[2])*u,i?.05:.45))return false}return true};
  const probe=new T.PerspectiveCamera(70,W/H,.25,1100),pv=new V;
  // Stelle die Einstellung q im Bild i (0..n): Auge, Blickpunkt, Blickwinkel
  function auge(q,i,k=q.k){const u=ease(clamp(i/q.n,0,1)),t=uhr[Math.min(F1-1,q.f0+i)],m=q.M[i],h=q.D[i];if(k.fest){const f=k.fest;return{e:[f[0],f[1],f[2]],l:[m[0]+(k.vor||0),m[1]+1,m[2]],f:lerp(k.f0,k.f1,u)}}
    const a=h+lerp(k.a0,k.a1,u)*Math.PI/180,r=lerp(k.r0,k.r1,u),x=m[0]+Math.sin(a)*r,z=m[2]+Math.cos(a)*r;let y=m[1]+lerp(k.h0,k.h1,u);return{e:[x,Math.max(y,S.ground(x,z)+.45),z],l:[m[0],m[1]+.95,m[2]],f:lerp(k.f0,k.f1,u)}}
  function note(q,k,vor){let w=0,n=0,sicht=0;const fo=cast[q.wer];
    for(let i=0;i<=q.n;i+=4){n++;const A=auge(q,i,k),t=uhr[Math.min(F1-1,q.f0+i)];if(inside(...A.e,.4)){w-=14;continue}
      const s=at(fo,t);if(!frei(A.e,s.x,s.y+1,s.z)){w-=9;continue}sicht++;
      probe.position.set(...A.e);probe.lookAt(...A.l);probe.fov=A.f;probe.updateProjectionMatrix();probe.updateMatrixWorld();
      {const h=1;pv.set(s.x,s.y+h,s.z);const d=pv.distanceTo(probe.position);pv.project(probe);if(pv.z>=1||Math.abs(pv.x)>.78||pv.y<-.62||pv.y>.7)w-=q.alle?5:8;if(d<2.7)w-=3}
      cast.forEach((o,j)=>{if(j===q.wer)return;const z=at(o,t);pv.set(z.x,z.y+1,z.z);const d=pv.distanceTo(probe.position);pv.project(probe);if(pv.z<1&&Math.abs(pv.x)<.86&&pv.y>-.75&&pv.y<.85&&d<48&&frei(A.e,z.x,z.y+1,z.z))w+=(q.alle?2.2:1.5)*Math.min(1,9/d+.12)})}
    w/=n;if(sicht/n<.93)w-=(1-sicht/n)*22;const am=Math.abs(((k.a0+k.a1)/2+540)%360-180);w+=am<62?1.5:am<100?.6:am>155?-.6:0;if(vor){let d=Math.abs((((k.a0+k.a1)/2-(vor.a0+vor.a1)/2)+540)%360-180);w-=d<55?(1-d/55)*1.1:0;if(Math.abs(k.r0-vor.r0)<.5)w-=.15}return w}
  let vor=null;const shots=cfg.schnitte.map((q,j)=>({...q,f0:Math.round(q.t*FPS),f1:Math.round((cfg.schnitte[j+1]?.t??1e9)*FPS)}));
  for(const q of shots){q.f1=Math.min(q.f1,q.innen?N:F1);q.n=Math.max(1,q.f1-q.f0);if(q.innen)continue;const a=cast[q.wer];q.M=[];q.D=[];let h0=null;for(let i=0;i<=q.n;i++){const t=uhr[Math.min(F1-1,q.f0+i)];if(q.alle){const Q=cast.map(o=>mitte(o,t)),m=Q[q.wer],N=Q.filter(o=>Math.hypot(o[0]-m[0],o[2]-m[2])<11);q.M.push([0,1,2].map(k=>.35*m[k]+.65*N.reduce((s,o)=>s+o[k],0)/N.length))}else q.M.push(mitte(a,t));let h=dir(a,t);if(h0!==null)h+=Math.round((h0-h)/TAU)*TAU;h0=h;q.D.push(h)}
    if(q.fest){q.k=q.fest;continue}
    let best=null;for(const a0 of q.a||[12,30,55,80,105,135,160])for(const sg of[1,-1])for(const da of[-42,-20,20,42])for(const [r0,r1] of q.r||[[3.3,4],[4.6,3.6],[6.2,4.6]])for(const [h0,h1] of q.h||[[.5,1],[1.5,1.1],[2.7,1.8]])for(const f of q.f||[78,88]){const k={a0:a0*sg,a1:(a0+da)*sg,r0,r1,h0,h1,f0:f,f1:f+4},w=note(q,k,vor);if(!best||w>best.w)best={w,k}}
    q.k=best.k;q.w=best.w;vor=best.k}
  /* ---------- Was unterwegs passiert ---------- */
  const fliegt=[],dv=new V,noz=new V;let letzt=-1,zeit=0,gemalt=-9;
  function ereignisse(t0,t1){cast.forEach(a=>{for(const [t,e] of a.ev)if(t>t0&&t<=t1){const [n,x]=e.split(':'),s=at(a,t);
      if(n==='prop'&&!fliegt.some(f=>f.i===+x))fliegt.push({i:+x,m:welt.props[x],v:new V(s.vx*1.1+rnd(3),5+R()*4,s.vz*1.1+rnd(3)),w:new V(rnd(9),rnd(9),rnd(9)),t:0});
      if(n==='can'&&welt.cans[x])welt.cans[x].visible=false;
      if(n==='land'&&+x>.25)for(let i=0;i<7;i++)bits.add(pv.set(s.x+rnd(.6),s.y+.1,s.z+rnd(.6)),new V(s.vx*.5+rnd(2.5),R()*2.4,s.vz*.5+rnd(2.5)),.8,.12,.08,9,PAPER);
      if(n==='sprung')for(let i=0;i<9;i++){const w=i/9*TAU;foam.add(pv.set(s.x+Math.cos(w)*.4,s.y+.1,s.z+Math.sin(w)*.4),new V(s.vx*.8+Math.cos(w)*4,-.5+rnd(.6),s.vz*.8+Math.sin(w)*4),.2,.12,.38,-1,'#ffffff')}}})}
  function stelle(f){const t=f<F1?uhr[f]:uhr[F1-1],dt=f<F1?Math.min(.05,(uhr[f+1]??t+1/FPS)-t):0;g.zeit=zeit=f/FPS;welt.fahren(t);
    if(f<F1){ereignisse(letzt<0?-1:uhr[letzt]??t,t);cast.forEach(a=>{const s=at(a,t),r=a.r;r.g.visible=true;g.pose(r,s.x,s.y,s.z,s.h,{spin:s.spin,flip:s.flip,art:s.art,fire:s.fire,air:s.air,vy:s.vy,w:s.w,v:Math.hypot(s.vx,s.vz),brake:s.brake});const b=S.floor(s.x,s.z,s.y);a.blob.position.set(s.x,b+.05,s.z);a.blob.scale.setScalar(clamp(1-(s.y-b)*.12,.35,1));
        if(s.fire){a.fo+=dt*80;r.g.updateMatrixWorld(true);noz.set(r.gx,0,-.85).applyMatrix4(r.piv.matrixWorld);dv.set(Math.sin(s.h),0,Math.cos(s.h));const L=FOAM[a.look.fuel]||FOAM[0];while(a.fo>1){a.fo--;foam.add(noz,new V(s.vx-dv.x*(15+R()*8)+rnd(2.2),-1.5+rnd(1.6),s.vz-dv.z*(15+R()*8)+rnd(2.2)),.24+R()*.2,.13,.55,-1,L[R()*L.length|0])}}});
      for(const q of fliegt){if(q.t>2.5){q.m.visible=false;continue}q.t+=dt;q.v.y-=20*dt;q.m.position.addScaledVector(q.v,dt);q.m.rotation.x+=q.w.x*dt;q.m.rotation.z+=q.w.z*dt}
      const s=at(cast[0],t);foam.tick(dt,-99);bits.tick(dt,S.floor(s.x,s.z,s.y))}
    else{const j=f-F1,a=j?finT[j-1]:finT[0]-.02,b=finT[j];cast.forEach(q=>{q.r.g.visible=q===erster;q.blob.visible=false});home.step(fin,b);fin.t=b;for(const e of home.events(fin,a,b))home.fx(e,fin,{foam,bits,rnd});foam.tick(b-a,(HOME.y||0)+.05);bits.tick(b-a,(HOME.y||0)+.05)}
    letzt=f}
  function kamera(f){const q=shots.find(q=>f>=q.f0&&f<q.f1)||shots.at(-1),i=f-q.f0;cam.up.set(0,1,0);
    if(q.innen){const e=new V,l=new V,j=finT[f-F1];cam.fov=home.cam(fin,j,true,e,l,true)+4;cam.position.copy(e);cam.lookAt(l);cam.setViewOffset(W,H,0,H*lerp(0,cfg.innenHoch,ease(clamp((j-fin.beer)/1.2,0,1))),W,H)}
    else{let e=[0,0,0],l=[0,0,0],n=0,fv=0;for(let k=-7;k<=7;k++){const A=auge(q,clamp(i+k,0,q.n)),w=1+Math.cos(k/8*Math.PI);for(let m=0;m<3;m++){e[m]+=A.e[m]*w;l[m]+=A.l[m]*w}fv+=A.f*w;n+=w}
      // Ränder der Einstellung nicht einfrieren: dort zählt der echte Wert
      const A=auge(q,i),z=ease(clamp(Math.min(i,q.n-i)/7,0,1));e=e.map((v,m)=>lerp(A.e[m],v/n,z));l=l.map((v,m)=>lerp(A.l[m],v/n,z));const nah=Math.max(0,1-i/7)*.0;cam.position.set(...e);cam.lookAt(...l);cam.fov=A.f+nah;cam.rotateZ(Math.sin(zeit*7)*.006+Math.sin(zeit*11.3)*.004);cam.setViewOffset(W,H,0,H*.05,W,H)}
    cam.updateProjectionMatrix();return q}
  /* ---------- Schrift ---------- */
  const font=(s,w=800,n='"Barlow Condensed"')=>c.font=`${w} ${s}px ${n},"Arial Narrow",sans-serif`,pill=(x,y,w,h,r,k)=>{c.fillStyle=k;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()},pop=(f,a,d=6)=>1-Math.pow(1-clamp((f-a)/d,0,1),3);
  const titel=(s,x,y,size,{col='#fff',sh=DEEP,off=.06,al='center'}={})=>{font(size);c.textAlign=al;c.lineJoin='round';c.lineWidth=size*.07;c.strokeStyle='rgba(42,28,43,.35)';c.strokeText(s,x,y+size*off);c.fillStyle=sh;c.fillText(s,x,y+size*off);c.fillStyle=col;c.fillText(s,x,y)};
  function zeilen(s,max,size){font(size,700,'Barlow');const o=[''];for(const w of s.split(' ')){const n=(o.at(-1)+' '+w).trim();if(c.measureText(n).width>max&&o.at(-1))o.push(w);else o[o.length-1]=n}return o}
  function schrift(f,q){c.textBaseline='alphabetic';let v=c.createLinearGradient(0,0,0,430);v.addColorStop(0,'rgba(42,28,43,.45)');v.addColorStop(1,'rgba(42,28,43,0)');c.fillStyle=v;c.fillRect(0,0,W,430);
    if(f<F1){const t=uhr[f],L=[];cast.forEach((a,j)=>{const s=at(a,t),e=[cam.position.x,cam.position.y,cam.position.z];pv.set(s.x,s.y+a.r.top*(s.flip?.8:1)+.45,s.z);const d=pv.distanceTo(cam.position);pv.project(cam);const sicht=pv.z<1&&Math.abs(pv.x)<1.05&&Math.abs(pv.y)<1&&d<70&&frei(e,s.x,s.y+1.1,s.z),k=a.sicht=clamp((a.sicht||0)+(sicht?.25:-.25),0,1);if(f===q.f0||f!==gemalt+1)a.sicht=sicht?1:0;if(a.sicht>0&&pv.z<1)L.push({a,d,x:(pv.x+1)/2*W,y:(1-pv.y)/2*H,me:j===q.wer&&!q.alle})});gemalt=f;
      // Schilder dürfen sich nicht überdecken: das nähere bleibt, das andere rückt hoch
      L.sort((a,b)=>a.d-b.d);const da=[];for(const e of L){e.sz=e.me?52:clamp(330/e.d,26,44);font(e.sz);e.w=c.measureText(e.a.name).width+e.sz*.9;e.hh=e.sz*1.32;e.x=clamp(e.x,e.w/2+16,W-e.w/2-16);e.y=clamp(e.y,390,1500);for(let k=0;k<6;k++){const z=da.find(z=>Math.abs(z.x-e.x)<(z.w+e.w)/2+6&&Math.abs(z.y-e.y)<(z.hh+e.hh)/2+4);if(!z)break;e.y=z.y-(z.hh+e.hh)/2-5}da.push(e)}
      for(const e of L.reverse()){c.globalAlpha=e.a.sicht*(e.me?1:.92);pill(e.x-e.w/2,e.y-e.hh/2,e.w,e.hh,e.sz*.28,e.me?SUN:'rgba(42,28,43,.82)');c.fillStyle=e.me?INK:'#fff';font(e.sz);c.textAlign='center';c.fillText(e.a.name,e.x,e.y+e.sz*.34);c.globalAlpha=1}}
    titel(cfg.titel,W/2,282,124);
    const T0=cfg.tafel;if(f>=T0*FPS){const L=[...cast].sort((a,b)=>a.t-b.t);L.forEach((a,j)=>{const u=pop(f,T0*FPS+j*4,8),y=352+j*84,x=110+(1-u)*-260;c.globalAlpha=u;pill(x,y,W-220,74,12,j?'rgba(255,246,230,.94)':SUN);c.fillStyle=j?RED:INK;font(52);c.textAlign='left';c.fillText(j+1,x+26,y+55);c.fillStyle=INK;c.fillText(a.name,x+82,y+55);const w=c.measureText(a.name).width;if(a.bot){font(28,700,'Barlow');c.fillStyle='#8a7668';c.fillText('Bot',x+98+w,y+53)}c.fillStyle=INK;font(52);c.textAlign='right';c.fillText(j?'+'+fmt(a.t-L[0].t):fmt(a.t)+' s',x+W-220-26,y+55);c.globalAlpha=1})}
    const z=cfg.text.find(z=>f>=z.t*FPS&&f<z.bis*FPS);if(z){const size=z.gross||66,L=zeilen(z.s,840,size),u=pop(f,z.t*FPS,5),y=cfg.textY-(L.length-1)*size*.6;font(size,700,'Barlow');c.textAlign='center';c.lineJoin='round';c.save();c.translate(W/2-18,y);c.scale(.9+.1*u,.9+.1*u);c.globalAlpha=u;L.forEach((s,i)=>{const yy=i*size*1.2;c.lineWidth=size*.2;c.strokeStyle='rgba(24,14,26,.92)';c.strokeText(s,0,yy);c.fillStyle='#fff';c.fillText(s,0,yy)});c.restore();c.globalAlpha=1}}
  const bild=f=>{for(let i=letzt+1;i<f;i++)stelle(i);stelle(f);const q=kamera(f);for(const o of[foam,bits]){o.a.forEach((z,i)=>{if(z.l>0&&z.p.distanceToSquared(cam.position)<(f<F1?9:.5)){z.l=0;o.o.position.set(0,-99,0);o.o.scale.setScalar(.0001);o.o.updateMatrix();o.m.setMatrixAt(i,o.o.matrix)}});o.m.instanceMatrix.needsUpdate=true}welt.sky.position.copy(cam.position);rend.render(scene,cam);c.drawImage(rend.domElement,0,0,W,H);schrift(f,q);return comp.toDataURL('image/jpeg',.93)};
  // Zeiten für den Ton: Video-Sekunde und Lautstärke nach Entfernung zur gezeigten Person
  const video=t=>{let i=uhr.findIndex(u=>u>=t);return(i<0?F1:i)/FPS},ton=[];cast.forEach((a,j)=>a.ev.forEach(([t,e])=>{if(t<erster.t+.1){const f=Math.round(video(t)*FPS),q=shots.find(q=>f>=q.f0&&f<q.f1);ton.push([video(t),e,j===q?.wer?1:.35,j])}}));
  for(let i=1;i<finT.length;i++)for(const e of home.events(fin,finT[i-1],finT[i]))ton.push([(F1+i)/FPS,'finale:'+e,1,0]);
  const schub=uhr.map((t,f)=>{const q=shots.find(q=>f>=q.f0&&f<q.f1),s=at(cast[q?.wer??0],t);return[s.fire?1:0,Math.hypot(s.vx,s.vz),s.air?1:0]});
  return{N,F1,bild,info:{N,F1,ziel:video(erster.t),ton,schub,zeiten:cast.map(a=>[a.name,a.t,a.tricks]),shots:shots.map(q=>[q.f0/FPS,cast[q.wer]?.name,q.w&&+q.w.toFixed(2),q.k])}};
}
