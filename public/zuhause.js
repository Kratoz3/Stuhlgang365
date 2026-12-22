// Das Finale: Hinter der Ziellinie steht das eigene Haus. Der Fahrer kracht durch die Tür, fliegt auf die Couch,
// fängt sein Bier und schaut fern. Alles hängt nur von der Zeit seit dem Ziel ab, deshalb sieht es im Spiel,
// in der Wiederholung und im Reel gleich aus. Auf die gewertete Zeit hat es keinen Einfluss.
import {G,clamp,lerp,ease} from './sim.js';
import {puppe,SL,SR,PL,PR,HD,EL,ER,WL,WR,KL,KR,FL,FR} from './puppe.js';
export const FLUG=.66,FANG=.78; // Sekunden von der Tür bis zur Couch und vom Aufprall bis zum Bier
// ort = {x, y, z} der Haustür. Man kommt von Westen. garten tauscht Farben der Wiese aus, etwa gegen Schnee
export function zuhause(K,ort,garten={}){
  // Eigene Koordinaten: s nach vorn (Osten), x nach links, FINISH ist die Ziellinie 24 Meter vor der Tür
  const {T,scene,part,base,mat4,Acc,rgb,text}=K,V=T.Vector3,FINISH=0,HS=FINISH+24,LEN=HS+20,ch=0,at=()=>Math.PI/2,yAt=()=>ort.y||0,X0=ort.x-HS,Z0=ort.z||0;
  const P=(s,x,y,o=new V)=>o.set(X0+s,y,Z0+x),teile={},acc=(s,g)=>teile[g?'g':'s']||=new Acc,quad=(A,a,b,c,d,lo,hi)=>K.quad(A,a,b,c,d,garten[lo]||lo,garten[hi]||hi);
  const placer=(s,x,y,yaw=0)=>{const F=new T.Matrix4().makeRotationY(at()+yaw).setPosition(P(s,x,y));return(g,p,sz,c,r,gl)=>acc(s,gl).geo(base[g],F.clone().multiply(mat4(p,sz,r)),c)};
  const sign=(str,s,x,y,w,h,bg,fg)=>{const m=text(str,w,h,bg,fg);P(s,x,y,m.position);m.rotation.y=at()+Math.PI;scene.add(m)};
  const SO=HS+8,W=4.7,TOP=3.7,y0=yAt(HS),H=Math.PI/2,dyn=new T.Group;scene.add(dyn);
  const sm=u=>ease(clamp(u,0,1)),grp=(l,mat)=>{const q=new T.Group;part(q,l,mat);dyn.add(q);return q};
  // Objekt in Streckenkoordinaten setzen; yaw = 0 schaut in Fahrtrichtung
  const put=(o,s,x,y,yaw=0,rx=0,rz=0)=>{P(s,x,y0+y,o.position);o.rotation.set(rx,at(ch,s)+yaw,rz,'YXZ')};
  /* ----- Haus und Garten ----- */
  for(let s=FINISH+9;s<HS;s+=2){const e=Math.min(s+2,HS),y=y0+.03;for(const d of[-1,1])quad(acc(s),P(s,d*1.7,y),P(s,d*9,y),P(e,d*9,y),P(e,d*1.7,y),(s>>1)%2?'#7fae62':'#76a559');quad(acc(s),P(s,-1.7,y),P(s,1.7,y),P(e,1.7,y),P(e,-1.7,y),(s>>1)%2?'#d9c3a0':'#cfb692')}
  { const f=placer(FINISH+9.4,0,y0);for(const d of[-1,1])for(let i=0;i<13;i++)f('box',[d*(2.3+i*.5),.5,0],[.16,.9+(i%2)*.12,.08],'#fffaf0');for(const d of[-1,1])f('box',[d*5.3,.55,.05],[6.2,.1,.06],'#fffaf0');
    f('box',[-2.6,1.2,-.2],[.5,.36,.6],'#e02b20');f('cyl',[-2.6,.5,-.2],[.12,1.1,.12],'#5b3a26') }
  const gnome=(s,x,c)=>{const f=placer(s,x,y0,x>0?-.5:.5);f('taper',[0,.32,0],[.5,.6,.5],c);f('ball',[0,.72,0],[.36,.36,.36],'#f0b48c');f('ball',[0,.6,-.14],[.32,.34,.2],'#fff');f('cone',[0,1.08,0],[.4,.6,.4],'#e02b20')};
  gnome(FINISH+13,3.4,'#4a6fb5');gnome(FINISH+14.6,-4.2,'#3f8f86');gnome(FINISH+17,4.9,'#7c4f86');
  { const f=placer(HS,0,y0),wall='#f6d27a',side='#e9bd5c',roof='#a8432f',FW=7.4,FH=4.3;
    for(const d of[-1,1]){f('box',[d*(1.55+(FW-1.55)/2),FH/2,.12],[FW-1.55,FH,.24],wall);
      f('box',[d*4.6,1.9,-.04],[2.5,1.6,.12],'#fffaf0');f('box',[d*4.6,1.9,-.09],[2.2,1.3,.08],'#ffd98a',[0,0,0],1);f('box',[d*4.6,1.9,-.14],[.09,1.3,.05],'#fffaf0');f('box',[d*4.6,1.02,-.22],[2.5,.3,.36],'#8a5a34');for(let i=0;i<6;i++)f('ball',[d*4.6-1+i*.4,1.26,-.24],[.34,.3,.32],i%2?'#e0483a':'#5d8a5a');
      f('box',[d*FW,FH/2,6],[.24,FH,12],side)}
    f('box',[0,FH-.55,.12],[3.1,1.1,.24],wall);for(const d of[-1,1])f('box',[d*1.5,1.6,-.04],[.18,3.2,.16],'#fffaf0');f('box',[0,3.24,-.04],[3.2,.18,.16],'#fffaf0');f('box',[0,.06,-1],[2.3,.08,1.3],'#7a4b32');
    // Satteldach
    const A=acc(HS),R=(z,x,y)=>P(HS+z,x,y0+y),ov=.5,h=FH+3.4;for(const z of[0,12]){A.tri(R(z,-FW,FH),R(z,FW,FH),R(z,0,h),rgb(wall))}
    for(const d of[-1,1]){quad(A,R(-ov,d*(FW+.5),FH-.25),R(12+ov,d*(FW+.5),FH-.25),R(12+ov,0,h+.12),R(-ov,0,h+.12),roof);quad(A,R(-ov-.01,d*(FW+.5),FH-.5),R(-ov-.01,d*(FW+.5),FH-.15),R(-ov-.01,0,h+.22),R(-ov-.01,0,h-.2),'#fffaf0')}
    f('box',[3.4,h-.4,5],[.9,2.4,.9],'#8a4d3a');f('cyl',[0,FH+1.5,-.02],[1.5,.1,1.5],'#ffe39c',[H,0,0],1);
    sign('365',HS-.18,2.35,y0+2.75,.9,.5,'#2a5a8a','#fff6e6') }
  /* ----- Wohnzimmer ----- */
  { const E=HS+11.6,A=acc(HS+4),Q=(s,x,y)=>P(s,x,y0+y);
    for(let s=HS;s<E-.1;s+=1.16)for(let i=0;i<6;i++)quad(A,Q(s,-W+i*W/3,.05),Q(s,-W+(i+1)*W/3,.05),Q(s+1.16,-W+(i+1)*W/3,.05),Q(s+1.16,-W+i*W/3,.05),['#c08a55','#b67f4b','#c89460'][(i*2+Math.round(s-HS))%3]);
    for(const d of[-1,1]){for(let i=0;i<10;i++){const s=HS+i*1.16;quad(A,Q(s,d*W,0),Q(s+1.16,d*W,0),Q(s+1.16,d*W,TOP),Q(s,d*W,TOP),i%2?'#5f9a94':'#69a49d')}quad(A,Q(HS,d*(W-.03),0),Q(E,d*(W-.03),0),Q(E,d*(W-.03),.2),Q(HS,d*(W-.03),.2),'#fff6e6');
      quad(A,Q(HS+.26,d*1.55,0),Q(HS+.26,d*W,0),Q(HS+.26,d*W,TOP),Q(HS+.26,d*1.55,TOP),'#69a49d')}
    quad(A,Q(HS+.26,-1.55,3.2),Q(HS+.26,1.55,3.2),Q(HS+.26,1.55,TOP),Q(HS+.26,-1.55,TOP),'#69a49d');
    for(let i=0;i<8;i++){const x=-W+i*W/4;quad(A,Q(E,x,0),Q(E,x+W/4,0),Q(E,x+W/4,TOP),Q(E,x,TOP),i%2?'#e9b44a':'#e2a93c')}
    quad(A,Q(HS,-W,TOP),Q(HS,W,TOP),Q(E,W,TOP),Q(E,-W,TOP),'#fbeed8');
    const f=placer(E-.06,0,y0),pic=(x,y,w,h,c1,c2)=>{f('box',[x,y,0],[w,h,.08],'#5b3a26');f('box',[x,y,-.05],[w-.18,h-.18,.03],c1);f('box',[x-w*.12,y-h*.12,-.07],[w*.4,h*.3,.02],c2)};
    pic(-2.9,2.25,1.1,1.3,'#7cc7e8','#5d8a5a');pic(2.9,2.4,1.3,1,'#f29ac0','#e02b20');pic(-1.55,2.75,.8,.7,'#fff6e6','#3f8f86');
    f('box',[1.1,2.35,-.02],[1.5,1.5,.06],'#fffaf0');f('box',[1.1,2.35,-.06],[1.3,1.3,.04],'#ffb98a',[0,0,0],1);f('box',[1.1,2.35,-.1],[.07,1.3,.04],'#fffaf0');f('box',[1.1,2.35,-.1],[1.3,.07,.04],'#fffaf0');
    // Regal, Stehlampe, Pflanze, Teppich
    const g=placer(HS+10.6,W-.4,y0);g('box',[0,1.1,0],[.6,2.2,1.6],'#7a4b32');for(let j=0;j<4;j++)for(let i=0;i<7;i++)g('box',[-.28,.32+j*.52,-.66+i*.21],[.16,.3+((i*7+j*3)%4)*.04,.15],['#e02b20','#f3c23c','#3f8f86','#fff6e6','#4a6fb5'][(i*3+j)%5]);
    const l=placer(HS+10.3,-3.6,y0);l('cyl',[0,.9,0],[.06,1.8,.06],'#2a2433');l('cyl',[0,.03,0],[.5,.06,.5],'#2a2433');l('taper',[0,1.95,0],[.8,.5,.8],'#ffe9a8',[0,0,0],1);
    const t=placer(HS+5.4,0,y0+.06);t('cyl',[0,.01,0],[5,.03,5],'#b8433a');t('cyl',[0,.02,0],[4.2,.03,4.2],'#f3cf8c');t('cyl',[0,.03,0],[3.6,.03,3.6],'#b8433a');
    const q=placer(HS+1.4,-3.9,y0);q('taper',[0,.3,0],[.75,.6,.75],'#fff1dc',[Math.PI,0,0]);for(let i=0;i<8;i++){const a=i*.8;q('cone',[Math.cos(a)*.3,1.1+i%3*.25,Math.sin(a)*.3],[.34,1.1,.12],i%2?'#4f8f56':'#3c7a4c',[Math.sin(a)*.7,a,-Math.cos(a)*.7])} }
  /* ----- Bewegliche Teile ----- */
  const SC='#c8432f',SD='#a83322',sofa=grp([['box',[0,.3,0],[2.7,.34,1.1],SD],['box',[0,.86,-.5],[2.7,.9,.28],SC,[-.1,0,0]],...[-1,1].flatMap(d=>[['box',[d*1.3,.5,.02],[.3,.66,1.16],SC],['cyl',[d*1.3,.84,.02],[.34,1.16,.34],SC,[H,0,0]],['cyl',[d*1.15,.07,.4],[.1,.14,.1],'#2a2433'],['cyl',[d*1.15,.07,-.4],[.1,.14,.1],'#2a2433']])]);
  const seat=[-1,0,1].map(i=>grp([['box',[0,0,0],[.76,.22,.94],i?'#d9553f':'#d24b36']])),pill=['#f3c23c','#3f8f86'].map(c=>grp([['box',[0,0,0],[.5,.5,.2],c]]));
  const pouf=grp([['cyl',[0,.2,0],[.95,.4,.95],'#e0a83a'],['cyl',[0,.41,0],[.9,.04,.9],'#f3c23c']]),table=grp([['cyl',[0,.6,0],[.7,.06,.7],'#8a5a34'],['cyl',[0,.3,0],[.1,.6,.1],'#5b3a26'],['cyl',[0,.03,0],[.44,.06,.44],'#5b3a26']]);
  const beer=grp([['cyl',[0,.15,0],[.22,.3,.22],'#f0a52a'],['cyl',[0,.02,0],[.235,.05,.235],'#e8eef0'],['cyl',[0,.31,0],[.24,.08,.24],'#fffdf6'],['ball',[.04,.36,.02],[.2,.13,.2],'#fffdf6'],['ball',[-.05,.37,-.03],[.17,.12,.17],'#fff'],['box',[.17,.24,0],[.12,.04,.05],'#e8eef0'],['box',[.17,.08,0],[.12,.04,.05],'#e8eef0'],['box',[.22,.16,0],[.04,.2,.05],'#e8eef0']]);
  const cat=grp([['box',[0,.2,0],[.24,.24,.5],'#e0812f'],['ball',[0,.36,.3],[.28,.26,.26],'#e0812f'],...[-1,1].flatMap(d=>[['cone',[d*.08,.5,.3],[.1,.14,.08],'#c96a20'],['box',[d*.06,.38,.42],[.05,.06,.02],'#1c1720'],['box',[d*.08,.05,.16],[.07,.16,.08],'#fff'],['box',[d*.08,.05,-.18],[.07,.16,.08],'#e0812f']]),['cyl',[0,.38,-.32],[.07,.5,.07],'#c96a20',[-.5,0,0]],['ball',[0,.33,.42],[.1,.07,.06],'#fff']]);
  const tvc=document.createElement('canvas');tvc.width=512;tvc.height=288;const c2=tvc.getContext('2d'),tex=new T.CanvasTexture(tvc);tex.colorSpace=T.SRGBColorSpace;
  const tv=grp([['box',[0,.28,0],[2.1,.5,.5],'#5b3a26'],['box',[0,1.22,0],[2.1,1.24,.1],'#1c1720'],['box',[0,.57,0],[.5,.1,.3],'#1c1720']]),scr=new T.Mesh(new T.PlaneGeometry(1.96,1.1),new T.MeshBasicMaterial({map:tex}));scr.position.set(0,1.22,.06);tv.add(scr);put(tv,HS+4.5,-2.75,.05,-.52);
  // Tür: erst ganz, danach mit einem Loch in Form des Fahrers
  const DW=1.42,DH=3.12,D='#8f3b2a',door=grp([['box',[0,DH/2,0],[2*DW,DH,.1],D],...[-1,1].flatMap(d=>[.8,2.2].map(y=>['box',[d*.68,y,-.07],[1,1.1,.04],'#a84a36'])),['ball',[-.12,1.45,-.1],[.14,.14,.14],'#f3c23c'],['box',[0,2.0,-.1],[.34,.05,.04],'#f3c23c']]);
  const sh=new T.Shape;sh.moveTo(-DW,0);sh.lineTo(DW,0);sh.lineTo(DW,DH);sh.lineTo(-DW,DH);const hole=new T.Path,hp=[[-.5,.12],[-.56,.75],[-.42,.98],[-.95,1.75],[-1.1,2.35],[-.84,2.42],[-.66,1.88],[-.3,1.72],[-.22,1.92],[-.3,2.2],[-.2,2.48],[0,2.56],[.2,2.48],[.3,2.2],[.22,1.92],[.3,1.72],[.66,1.88],[.84,2.42],[1.1,2.35],[.95,1.75],[.42,.98],[.56,.75],[.5,.12]];hp.forEach(([x,y],i)=>i?hole.lineTo(x,y):hole.moveTo(x,y));hole.closePath();sh.holes.push(hole);
  const broken=new T.Mesh(new T.ExtrudeGeometry(sh,{depth:.1,bevelEnabled:false}),new T.MeshLambertMaterial({color:D,side:T.DoubleSide}));dyn.add(broken);put(door,HS+.1,0,.02);put(broken,HS+.05,0,.02);broken.visible=false;
  /* ----- Fernsehbild ----- */
  function screen(big,small,col){c2.fillStyle=col||'#2a5a8a';c2.fillRect(0,0,512,288);c2.textAlign='center';c2.fillStyle='#fff6e6';let f=92;do{c2.font=`800 ${f}px "Barlow Condensed","Arial Narrow",sans-serif`;f-=4}while(c2.measureText(big).width>470);c2.fillText(big,256,150);c2.fillStyle='#ffc93c';f=50;do{c2.font=`700 ${f}px Barlow,sans-serif`;f-=3}while(c2.measureText(small).width>470);c2.fillText(small,256,226);tex.needsUpdate=true}
  function idle(){c2.fillStyle='#14202c';c2.fillRect(0,0,512,288);tex.needsUpdate=true}idle();
  /* ----- Haltung auf der Couch, Blick nach +z ----- */
  const sit=[[.25,1.2,-.24],[-.25,1.2,-.24],[.14,.68,.02],[-.14,.68,.02],[0,1.45,-.2],[.44,.98,-.12],[-.5,1.06,-.28],[.44,1,.18],[-.74,1.16,-.34],[.19,.72,.62],[-.17,.74,.62],[.24,.5,1.06],[-.2,.56,1.06]].map(v=>new V(...v)),pts=sit.map(()=>new V),M=new T.Matrix4,v=new V,hand=new V;
  const mixv=(i,x,y,z,u)=>pts[i].lerp(v.set(x,y,z),u);
  function begin(r,o){r.doll||=puppe(K,r);const sp=Math.max(26,o.v*.98);return{r,o,sp,door:(HS-1-o.s)/sp,get land(){return this.door+FLUG},get beer(){return this.land+FANG},p:new V,shown:-1}}
  // Zeitlupe vom Türkrachen bis kurz nach dem Aufprall
  const slow=(f,t)=>t>f.door-.02&&t<f.land+.05?.4:1;
  function step(f,t){const {r,o}=f,d=r.doll,u=(t-f.door)/FLUG,k=t-f.land;
    const bed=k<0?0:Math.exp(-5*k)*Math.cos(19*k),back=k<0?0:.75*(1-Math.exp(-7*k)),cs=SO+back;
    door.visible=t<f.door+.02;broken.visible=!door.visible;
    put(sofa,cs,0,0,Math.PI,bed*.1);seat.forEach((q,i)=>put(q,cs+.02,-(i-1)*.8,.55-(i===1?bed*.16:-Math.max(0,bed)*.1),Math.PI,bed*.06*(i-1)));put(pouf,cs-1.05,0,0);put(table,SO+.2,-1.95,0);
    // Kissen und Katze machen einen Satz
    const hop=(T0,h)=>k<0||k>T0?0:4*h*(k/T0)*(1-k/T0);
    put(pill[0],cs+.1-hop(.9,.4),1.02,.92+hop(.9,1.3),Math.PI+(k>0?Math.min(k/.9,1)*6.283:0),-.2,k>0&&k<.9?k*7:0);put(pill[1],cs+(k>0?.1-Math.min(k/1.1,1)*2.3:.1),k>0?lerp(-1,-1.5,Math.min(1,k/1.1)):-1,k>0?Math.max(.1,.92*(1-k/1.1)+hop(1.1,1.7)):.92,Math.PI,k>0?-Math.min(k/1.1,1)*7.85:-.2);
    {const T0=.95,w=clamp(k/T0,0,1);put(cat,lerp(SO-.1,cs-.05,w),lerp(.78,-1.36,w),lerp(.66,1,w)+hop(T0,1.35),Math.PI+(k>0?w*6.283:0)+(k>T0?Math.sin(k*1.3)*.25:0),k>0&&k<T0?Math.sin(k*20)*.4:0)}
    if(t<f.door){ // noch auf dem Stuhl unterwegs zur Haustür
      if(d.live){d.off();r.chair.position.set(0,0,0);r.chair.rotation.set(0,0,0)}
      const e=t/f.door;f.s=o.s+f.sp*t;f.x=o.x*(1-sm(e*1.05));f.y=Math.max(yAt(f.s),o.y+(o.vy||0)*t-G*t*t/2);f.vx=-o.x*(sm(e*1.05+.02)-sm(e*1.05-.02))/.04/f.door;
      K.haltung(r,f.s,f.x,f.y,clamp(f.vx,-9,9),false,f.y>yAt(f.s)+.05);beerAt(f,t,null);P(f.s,f.x,f.y+1,f.p);return f}
    if(!d.live){d.on();d.root.position.set(0,0,0)}
    // Der Stuhl bleibt an der Fußmatte hängen, überschlägt sich und bleibt neben dem Loch liegen
    r.piv.rotation.set(0,0,0);{const c=t-f.door,w=clamp(c/1.15,0,1),z=clamp((c-1.15)/.45,0,1);P(HS-.7+ease(Math.min(1,w*1.1))*2.7,1.75*w,y0+4*1.25*w*(1-w)+4*.18*z*(1-z)+.05,r.g.position);r.g.rotation.set(0,at(ch,HS)+w*2.2,0,'YXZ');r.chair.rotation.set(w*(6.283+1.45),0,w*.35);r.chair.position.set(0,.42*w,0)}
    // Fahrer: Salto mit halber Schraube, Landung mit Blick zum Fernseher
    pts.forEach((q,i)=>q.copy(sit[i]));const w=clamp(u,0,1);let s,x=0,y,yaw,flip=0;
    if(k<0){const j=Math.sin(t*34),air=sm(w*5)*(1-sm((w-.84)/.16));s=lerp(HS-1,cs-.02,w);y=lerp(.02,-.02,w)+4*1.02*w*(1-w);yaw=Math.PI*sm((w-.15)/.7);flip=6.283*sm(w*1.02);
      mixv(WL,.62+j*.06,1.75,-.05,air);mixv(EL,.46,1.42,-.1,air);mixv(WR,-.62+j*.06,1.72,-.05,air);mixv(ER,-.46,1.42,-.1,air);mixv(KL,.2,.78+j*.14,.6,air);mixv(FL,.26,.66+j*.3,1.02,air);mixv(KR,-.2,.78-j*.14,.6,air);mixv(FR,-.26,.66-j*.3,1.02,air)}
    else{s=cs-.02;y=-bed*.16-.02;yaw=Math.PI;const b=Math.max(0,bed),g=Math.exp(-3.4*k);
      for(const i of[KL,KR,FL,FR])pts[i].y+=(i>8?.7:.3)*Math.max(0,Math.sin(Math.min(k*7,Math.PI)))*(i%2?1:.8)*(k<.5?1:0);pts[HD].y-=b*.1;pts[HD].z+=bed*.14;
      mixv(WR,-.7,1.72,-.1,g*sm(1-k));mixv(ER,-.5,1.42,-.15,g*sm(1-k));
      // Hand hoch, Bier fangen, dann alle paar Sekunden ein Schluck
      const up=sm((k-.22)/.3)*(1-sm((k-FANG-.25)/.5)),q=(k-FANG-1.5)%4.2,dr=k>FANG+1.5?sm(q/.45)*(1-sm((q-1.35)/.45)):0;mixv(WL,.6,1.5,.16,up);mixv(EL,.52,1.2,-.02,up);mixv(WL,.1,1.34,.13,dr);mixv(EL,.42,1.12,.06,dr);pts[HD].z-=dr*.07;f.drink=dr;f.raise=up}
    const h=at(ch,s);M.makeRotationFromEuler(new T.Euler(0,h+yaw,0));P(s,x,y0+y,v);M.setPosition(v);
    if(flip){const c=new T.Matrix4().makeTranslation(0,.95,0).multiply(new T.Matrix4().makeRotationX(flip)).multiply(new T.Matrix4().makeTranslation(0,-.95,0));M.multiply(c)}
    pts.forEach(q=>q.applyMatrix4(M));d.set(pts);hand.copy(pts[WL]);f.p.addVectors(pts[PL],pts[SR]).multiplyScalar(.5);f.s=s;f.x=x;f.y=y0+y;beerAt(f,t,hand);
    for(const [q,fn] of r.mov)fn(q,t*(k>0?.35:1),k<0);return f}
  function beerAt(f,t,h){const k=t-f.land;put(beer,SO+.2,-1.95,.64,2.4);if(k<=.05||!h)return;const u=clamp((k-.05)/(FANG-.05),0,1);v.copy(h);v.y-=.1;
    if(u<1){beer.position.lerp(v,u);beer.position.y+=4*.75*u*(1-u);beer.rotation.set(0,at(ch,SO)+u*9,Math.sin(u*Math.PI)*.5,'YXZ')}else{beer.position.copy(v);beer.rotation.set(-(f.drink||0)*1.05,at(ch,SO)+Math.PI,0,'YXZ');if(f.drink)beer.position.y+=f.drink*.02}}
  const EV=[['tür',f=>f.door],['couch',f=>f.land],['bier',f=>f.beer]],events=(f,a,b)=>EV.filter(([,g])=>a<g(f)&&b>=g(f)).map(e=>e[0]);
  // Splitter, Federn und Bierschaum zu den Ereignissen; q = {foam, bits, rnd}
  function fx(e,f,{foam,bits,rnd}){const fw=new V(Math.sin(at(ch,HS)),0,Math.cos(at(ch,HS))),ab=n=>(rnd(1)+1)/2*n;
    if(e==='tür')for(let i=0;i<56;i++)bits.add(P(HS+.3,rnd(1),y0+.3+ab(2.2)),fw.clone().multiplyScalar(3+ab(9)).add(new V(rnd(3),ab(4),rnd(3))),1.3,.08+ab(.2),.1,10,['#8f3b2a','#a84a36','#c98b52'][i%3]);
    if(e==='couch')for(let i=0;i<46;i++)bits.add(f.p.clone().add(new V(rnd(1),rnd(.3),rnd(1))),new V(rnd(3.4),1.5+ab(3.6),rnd(3.4)),1.5+ab(1),.12,.1,4.5,['#ffffff','#fff6e0','#ffe9a8'][i%3]);
    if(e==='bier')for(let i=0;i<16;i++)foam.add(hand.clone().add(new V(0,.3,0)),new V(rnd(1),1.6+ab(1.4),rnd(1)),.5,.05,.13,7)}
  // Kamera ab der Haustür: erst von der Seite mitschwenken, dann abwechselnd von vorn und über die Schulter zum Fernseher
  const A={s:HS+3.1,x:2.7,h:1.45},B={s:SO-2.75,x:1.35,h:1.5},Cc={s:SO+3.15,x:.3,h:1.95},look=new V;
  function cam(f,t,port,out,tgt,front=false){const k=t-f.land,z=Math.max(0,k-.35),near=sm(z/1.3),per=11,q=Math.max(0,z-3.6)%per,b=front?0:q<1.8?sm(q/1.8):q<per-3.8?1:1-sm((q-per+3.8)/1.8);
    const s0=lerp(lerp(A.s,B.s,near),Cc.s,b),x0=lerp(lerp(A.x,B.x,near),Cc.x,b)+Math.sin(b*Math.PI)*2.7,h0=lerp(lerp(A.h,B.h,near),Cc.h,b);P(s0,Math.min(x0,W-.5),y0+h0,out);
    tgt.copy(f.p);if(t<f.door)P(HS,0,y0+1.25,tgt);else if(k<0)tgt.y=lerp(tgt.y,y0+1.1,.35);else{P(SO+.75,0,y0+1,look);tgt.lerp(look,sm(k*3));P(SO-1.1,-.85,y0+.95,look);tgt.lerp(look,b)}
    return lerp(port?74:56,port?62:46,near)+b*(port?6:4)}
  const reset=()=>{door.visible=true;broken.visible=false;idle();step0()};
  const still={door:9e9,land:9e9};function step0(){const k=-1;put(sofa,SO,0,0,Math.PI);seat.forEach((q,i)=>put(q,SO+.02,-(i-1)*.8,.55,Math.PI));put(pouf,SO-1.05,0,0);put(table,SO+.2,-1.95,0);put(pill[0],SO+.1,1.02,.92,Math.PI,-.2);put(pill[1],SO+.1,-1,.92,Math.PI,-.2);put(cat,SO-.1,.78,.66,Math.PI);beerAt(still,0,null)}
  step0();scene.add(teile.s.mesh(K.solid),teile.g.mesh(K.glow));
  return{HS,SO,FINISH,P,begin,step,cam,slow,events,fx,reset,screen,hand,end(f){f.r.doll.off();f.r.chair.position.set(0,0,0);f.r.chair.rotation.set(0,0,0);f.r.piv.rotation.set(0,0,0)}}}
