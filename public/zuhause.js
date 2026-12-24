// Das Finale: Hinter der Ziellinie steht das eigene Haus. Der Fahrer kracht durch die Tür, fliegt auf die Couch,
// fängt sein Bier und schaut fern. Alles hängt nur von der Zeit seit dem Ziel ab, deshalb sieht es im Spiel,
// in der Wiederholung und im Reel gleich aus. Auf die gewertete Zeit hat es keinen Einfluss.
import {G,clamp,lerp,ease} from './sim.js';
import {puppe,REST,SR,PL,HD,SL,PR,EL,ER,WL,WR,KL,KR,FL,FR} from './puppe.js';
// Sekunden: Flug von der Tür bis zur Couch, Aufprall bis die gekippte Couch zurückkracht, Aufprall bis die Flasche gefangen ist
export const FLUG=.76,KIPP=.86,FANG=1.5;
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
  const couch=new T.Group;couch.add(sofa,...seat);seat.forEach((q,i)=>q.position.set((i-1)*.8,.55,-.02));dyn.add(couch);
  // Deckenlampe: der Fahrer erwischt sie im Flug
  const lampe=new T.Group;part(lampe,[['cyl',[0,-.3,0],[.03,.62,.03],'#2a2433'],['taper',[0,-.74,0],[.72,.34,.72],'#e0793f']]);part(lampe,[['ball',[0,-.88,0],[.26,.2,.26],'#fff2c0']],K.glow);dyn.add(lampe);
  const pouf=grp([['cyl',[0,.2,0],[.95,.4,.95],'#e0a83a'],['cyl',[0,.41,0],[.9,.04,.9],'#f3c23c']]),table=grp([['cyl',[0,.6,0],[.7,.06,.7],'#8a5a34'],['cyl',[0,.3,0],[.1,.6,.1],'#5b3a26'],['cyl',[0,.03,0],[.44,.06,.44],'#5b3a26']]);
  // Bierflasche: Ursprung am Boden, die Hand hält sie bei GRIFF, oben bei HALS ist die Öffnung
  const GRIFF=.22,HALS=.52,BG='#7a4312',beer=grp([['cyl',[0,.15,0],[.2,.3,.2],BG],['cyl',[0,.012,0],[.21,.024,.21],'#5e320c'],['taper',[0,.345,0],[.2,.09,.2],BG],['cyl',[0,.44,0],[.085,.15,.085],BG],['cyl',[0,.5,0],[.1,.03,.1],'#5e320c'],['cyl',[0,.15,0],[.207,.15,.207],'#fff6e6'],['cyl',[0,.15,0],[.21,.05,.21],'#e02b20'],['cyl',[0,.44,0],[.092,.05,.092],'#f3c23c'],['box',[.07,.17,.07],[.02,.22,.02],'#c98a4a',[0,.78,0]]]),korken=new T.Group;part(korken,[['cyl',[0,.525,0],[.115,.035,.115],'#f3c23c']]);beer.add(korken);
  const cat=grp([['box',[0,.2,0],[.24,.24,.5],'#e0812f'],['ball',[0,.36,.3],[.28,.26,.26],'#e0812f'],...[-1,1].flatMap(d=>[['cone',[d*.08,.5,.3],[.1,.14,.08],'#c96a20'],['box',[d*.06,.38,.42],[.05,.06,.02],'#1c1720'],['box',[d*.08,.05,.16],[.07,.16,.08],'#fff'],['box',[d*.08,.05,-.18],[.07,.16,.08],'#e0812f']]),['cyl',[0,.38,-.32],[.07,.5,.07],'#c96a20',[-.5,0,0]],['ball',[0,.33,.42],[.1,.07,.06],'#fff']]);
  const tvc=document.createElement('canvas');tvc.width=512;tvc.height=288;const c2=tvc.getContext('2d'),tex=new T.CanvasTexture(tvc);tex.colorSpace=T.SRGBColorSpace;
  const tv=grp([['box',[0,.28,0],[2.1,.5,.5],'#5b3a26'],['box',[0,1.22,0],[2.1,1.24,.1],'#1c1720'],['box',[0,.57,0],[.5,.1,.3],'#1c1720']]),scr=new T.Mesh(new T.PlaneGeometry(1.96,1.1),new T.MeshBasicMaterial({map:tex}));scr.position.set(0,1.22,.06);tv.add(scr);put(tv,HS+4.5,-2.75,.05,-.52);
  // Tür: erst ganz, danach mit einem Loch in Form des Fahrers
  const DW=1.42,DH=3.12,D='#8f3b2a',door=grp([['box',[0,DH/2,0],[2*DW,DH,.1],D],...[-1,1].flatMap(d=>[.8,2.2].map(y=>['box',[d*.68,y,-.07],[1,1.1,.04],'#a84a36'])),['ball',[-.12,1.45,-.1],[.14,.14,.14],'#f3c23c'],['box',[0,2.0,-.1],[.34,.05,.04],'#f3c23c']]);
  const sh=new T.Shape;sh.moveTo(-DW,0);sh.lineTo(DW,0);sh.lineTo(DW,DH);sh.lineTo(-DW,DH);const hole=new T.Path,hp=[[-.5,.12],[-.56,.75],[-.42,.98],[-.95,1.75],[-1.1,2.35],[-.84,2.42],[-.66,1.88],[-.3,1.72],[-.22,1.92],[-.3,2.2],[-.2,2.48],[0,2.56],[.2,2.48],[.3,2.2],[.22,1.92],[.3,1.72],[.66,1.88],[.84,2.42],[1.1,2.35],[.95,1.75],[.42,.98],[.56,.75],[.5,.12]];hp.forEach(([x,y],i)=>i?hole.lineTo(x,y):hole.moveTo(x,y));hole.closePath();sh.holes.push(hole);
  const broken=new T.Mesh(new T.ExtrudeGeometry(sh,{depth:.1,bevelEnabled:false}),new T.MeshLambertMaterial({color:D,side:T.DoubleSide}));dyn.add(broken);put(door,HS+.1,0,.02);put(broken,HS+.05,0,.02);broken.visible=false;
  /* ----- Fotos über der Couch: nur auf Karten mit Foto-Checkpoints ----- */
  const rahmen=[[-2.85,2.42,1.62],[.74,2.62,1.46]].map(([x,y,w])=>{const g=new T.Group;part(g,[['box',[0,0,-.03],[w+.16,w*5/6+.16,.05],'#5b3a26']]);const m=new T.Mesh(new T.PlaneGeometry(w,w*5/6),new T.MeshBasicMaterial({color:'#fff'}));g.add(m);P(HS+11.44,x,y0+y,g.position);g.rotation.y=at()+Math.PI;g.rotation.z=x<0?.03:-.04;g.visible=false;scene.add(g);return{g,m}});
  function fotos(L){rahmen.forEach(({g,m},i)=>{const c=L[i];g.visible=!!c;m.material.map?.dispose();m.material.map=null;if(c){m.material.map=new T.CanvasTexture(c);m.material.map.colorSpace=T.SRGBColorSpace}m.material.needsUpdate=true})}
  /* ----- Fernsehbild ----- */
  function screen(big,small,col){c2.fillStyle=col||'#2a5a8a';c2.fillRect(0,0,512,288);c2.textAlign='center';c2.fillStyle='#fff6e6';let f=92;do{c2.font=`800 ${f}px "Barlow Condensed","Arial Narrow",sans-serif`;f-=4}while(c2.measureText(big).width>470);c2.fillText(big,256,150);c2.fillStyle='#ffc93c';f=50;do{c2.font=`700 ${f}px Barlow,sans-serif`;f-=3}while(c2.measureText(small).width>470);c2.fillText(small,256,226);tex.needsUpdate=true}
  function idle(){c2.fillStyle='#14202c';c2.fillRect(0,0,512,288);tex.needsUpdate=true}idle();
  /* ----- Haltungen: Schultern, Hüften, Kopf, Ellbogen, Hände, Knie, Füße; Blick nach +z, Sitzhöhe wie auf der Couch ----- */
  const pose=l=>l.map(v=>new V(...v)),SITZ=pose([[.25,1.2,-.24],[-.25,1.2,-.24],[.14,.68,.02],[-.14,.68,.02],[0,1.45,-.2],[.44,.98,-.12],[-.5,1.06,-.28],[.44,1,.18],[-.74,1.16,-.34],[.19,.72,.62],[-.17,.74,.62],[.24,.5,1.06],[-.2,.56,1.06]]);
  const STUHL=pose(REST),
    STERN=pose([[.25,1.36,0],[-.25,1.36,0],[.14,.86,0],[-.14,.86,0],[0,1.6,.04],[.48,1.5,.04],[-.48,1.5,.04],[.68,1.74,.1],[-.68,1.74,.1],[.32,.3,.1],[-.28,.34,.3],[.42,-.1,-.08],[-.36,-.04,.02]]),   // platt durch die Tür
    HOCKE=pose([[.23,1.16,-.06],[-.23,1.16,-.06],[.13,.7,-.18],[-.13,.7,-.18],[0,1.38,.08],[.4,1,.08],[-.4,1,.08],[.22,.9,.32],[-.22,.9,.32],[.17,1.1,.3],[-.17,1.1,.3],[.15,.68,.38],[-.15,.68,.38]]),   // eng gerollt
    OFFEN=pose([[.25,1.18,-.02],[-.25,1.18,-.02],[.14,.7,.02],[-.14,.7,.02],[0,1.43,.06],[.5,1.3,.04],[-.5,1.3,.04],[.72,1.46,.1],[-.72,1.46,.1],[.24,.9,.6],[-.2,.96,.58],[.32,1.02,1.04],[-.26,1.14,1]]),   // Beine voraus, Arme auf
    KERZE=pose([[.25,1.06,-.3],[-.25,1.06,-.3],[.14,.7,.0],[-.14,.7,.0],[0,1.3,-.22],[.52,1.14,-.26],[-.52,1.14,-.26],[.76,1.3,-.14],[-.76,1.3,-.14],[.26,1.28,.2],[-.2,1.24,.26],[.4,1.7,.02],[-.26,1.7,.16]]),   // Schwung reißt die Beine hoch
    SATZ=pose([[.25,1.22,-.16],[-.25,1.22,-.16],[.14,.7,.02],[-.14,.7,.02],[0,1.48,-.1],[.46,1.42,-.06],[-.46,1.42,-.06],[.6,1.68,0],[-.6,1.68,0],[.24,.8,.62],[-.24,.8,.62],[.34,.78,1.08],[-.34,.78,1.08]]);   // hopst noch einmal
  // Glieder behalten beim Überblenden ihre Länge
  const GLIED=[[SL,EL],[EL,WL],[SR,ER],[ER,WR],[PL,KL],[KL,FL],[PR,KR],[KR,FR]].map(([a,b])=>[a,b,STUHL[a].distanceTo(STUHL[b])]),pts=SITZ.map(()=>new V),M=new T.Matrix4,M2=new T.Matrix4,v=new V,w3=new V,hand=new V,auf=new V(0,1,0),EIN=new V(1,1,1),QQ=new T.Quaternion;
  const strecken=()=>{for(const [a,b,l] of GLIED){v.subVectors(pts[b],pts[a]).setLength(l);pts[b].addVectors(pts[a],v)}},mixv=(i,x,y,z,u)=>pts[i].lerp(v.set(x,y,z),u);
  const FILM=[[0,STUHL],[.07,STERN],[.15,STERN],[.27,HOCKE],[.57,HOCKE],[.7,OFFEN],[FLUG,OFFEN],[FLUG+.16,KERZE],[FLUG+KIPP-.2,KERZE],[FLUG+KIPP,OFFEN],[FLUG+KIPP+.14,SATZ],[FLUG+KIPP+.38,SITZ]];
  function haltung(t){let i=1;while(i<FILM.length-1&&t>FILM[i][0])i++;const [a,A1]=FILM[i-1],[b,B1]=FILM[i],q=sm((t-a)/(b-a));pts.forEach((p,n)=>p.lerpVectors(A1[n],B1[n],q))}
  // Doppelter Salto vorwärts mit halber Schraube im zweiten. Wer sich klein macht, dreht schneller: die Drehung folgt der Haltung
  const TEMPO=u=>.34+.66*sm((u-.16)/.2)*(1-sm((u-.72)/.24)),DREH=[0];for(let i=0;i<100;i++)DREH.push(DREH[i]+TEMPO((i+.5)/100));const salto=u=>{const i=Math.min(99,u*100|0);return 4*Math.PI*lerp(DREH[i],DREH[i+1],u*100-i)/DREH[100]};
  const HOCH=G*FLUG*FLUG/8,THETA=.56; // Scheitel der Flugbahn, Kippwinkel der Couch
  // Couch: rutscht vom Aufprall nach hinten, kippt auf die Hinterbeine und kracht zurück
  const RUTSCH=.85,kippen=k=>k<=0?0:k<.44?THETA*Math.sin(k/.44*Math.PI/2):k<KIPP?THETA*(1-((k-.44)/(KIPP-.44))**2):k<KIPP+.2?.05*Math.sin((k-KIPP)/.2*Math.PI):0;
  const federn=k=>(k<0?0:Math.exp(-6*k)*Math.cos(19*k))+(k<KIPP?0:.8*Math.exp(-6*(k-KIPP))*Math.cos(20*(k-KIPP)));
  function begin(r,o){if(o.rag)return beginRag(r,o);r.doll||=puppe(K,r);const sp=Math.max(26,o.v*.98);return{r,o,sp,door:(HS-1-o.s)/sp,get land(){return this.door+FLUG},get rumms(){return this.land+KIPP},get beer(){return this.land+FANG},p:new V,mund:new V}}
  // Zeitlupe vom Türkrachen bis zum Aufprall, danach echtes Tempo, damit es richtig scheppert
  const slow=(f,t)=>f.flug?(t<f.door-.02||t>f.land+.12?1:.38):t<f.door-.02||t>f.land+.03?1:t<f.door+.12?.3:t<f.land-.16?.5:.34;
  const hop=(k,T0,h,a=0)=>k<a||k>a+T0?0:4*h*((k-a)/T0)*(1-(k-a)/T0),teil=(k,a,b)=>clamp((k-a)/(b-a),0,1);
  function moebel(k,t){const cs=SO+(k<0?0:RUTSCH*(1-Math.exp(-7*k))),th=kippen(k),bed=federn(k),z=k-KIPP;
    put(couch,cs+.45*(1-Math.cos(th)),0,.45*Math.sin(th),Math.PI,-th);sofa.rotation.x=bed*.03;seat[1].position.y=.55-bed*.17;for(const i of[0,2])seat[i].position.y=.55+Math.max(0,bed)*.1;
    // Erster Stoß: Kissen und Katze gehen hoch. Zweiter Stoß: Hocker und Tisch machen einen Satz
    const a=teil(k,0,1.15),b=teil(k,0,1.05),c=teil(k,0,1.2);
    put(pill[0],lerp(SO+.1,SO+RUTSCH+.08,a),1.02,.92+hop(k,1.15,1.75),Math.PI+a*6.283,-.2,a<1?a*12.566:0);
    put(pill[1],lerp(SO+.1,SO-2.2,b),lerp(-1,-1.5,b),lerp(.92,.1,b)+hop(k,1.05,1.5),Math.PI,lerp(-.2,-7.85,b));
    put(cat,lerp(SO-.1,SO+RUTSCH-.05,c),lerp(.78,-1.36,c),lerp(.66,1,c)+hop(k,1.2,1.6),Math.PI+c*6.283+(c===1?Math.sin(k*1.3)*.25:0),c>0&&c<1?Math.sin(k*20)*.4:0);
    put(pouf,SO-1.05+(RUTSCH-.02)*teil(z,.02,.42),0,hop(z,.4,.34,.02));
    put(table,SO+.2,-1.95,hop(k,.16,.05)+hop(z,.24,.14),0,0,z>0&&z<.24?Math.sin(z*26)*.12:0);
    // Lampe pendelt, sobald die Füße sie erwischt haben
    const p=k+FLUG*.42;P(HS+4.7,.25,y0+TOP,lampe.position);lampe.rotation.set(0,at(),0,'YXZ');lampe.rotateX(p>0&&t!==undefined?-1.05*Math.exp(-.55*p)*Math.sin(4.3*p):0);
    return{cs,th,bed}}
  function step(f,t){if(f.flug)return stepRag(f,t);const {r,o}=f,d=r.doll,c=t-f.door,k=t-f.land,{cs,th,bed}=moebel(k,t);
    door.visible=t<f.door+.02;broken.visible=!door.visible;f.drink=0;
    if(t<f.door){ // noch auf dem Stuhl unterwegs zur Haustür
      if(d.live){d.off();r.chair.position.set(0,0,0);r.chair.rotation.set(0,0,0)}
      const e=t/f.door;f.s=o.s+f.sp*t;f.x=o.x*(1-sm(e*1.05));f.y=Math.max(yAt(f.s),o.y+(o.vy||0)*t-G*t*t/2);f.vx=-o.x*(sm(e*1.05+.02)-sm(e*1.05-.02))/.04/f.door;
      K.haltung(r,f.s,f.x,f.y,clamp(f.vx,-9,9),false,f.y>yAt(f.s)+.05);flasche(f,k,null);P(f.s,f.x,f.y+1,f.p);return f}
    if(!d.live){d.on();d.root.position.set(0,0,0)}
    // Der Stuhl bleibt an der Schwelle hängen, überschlägt sich hinterher und bleibt neben der Tür liegen
    r.piv.rotation.set(0,0,0);{const w=teil(c,0,1.45),e=1-(1-w)**2,a=e*(12.566+1.5);P(HS-.7+3.1*e,2.1*e,y0-.2*e+.05+hop(c,.56,1.05)+hop(c,.42,.5,.56)+hop(c,.26,.16,.98),r.g.position);r.g.rotation.set(0,at()+e*2.2,0,'YXZ');r.chair.rotation.set(a,0,e*.35,'YXZ');r.chair.position.copy(v.set(0,.55,0).applyEuler(r.chair.rotation)).multiplyScalar(-1);r.chair.position.y+=.55}
    haltung(c);r.mimik?.set(k<0?'flip':k<KIPP?'angst':k<FANG?'luft':(k-FANG-1.6)%4.2<1.9&&k>FANG+1.6?'genuss':'froh',t);
    if(k<0){ // Flug: echte Wurfbahn. Gedreht wird immer um dieselbe Querachse durch den Schwerpunkt, die Schraube um die Körperachse
      const u=clamp(c/FLUG,0,1),y=.02*(1-u)+4*HOCH*u*(1-u),s=lerp(HS-1,SO-.02,u),j=Math.sin(t*38),q=sm(c/.08)*(1-sm((c-.15)/.08));
      for(const [i,g] of[[WL,1],[WR,-1],[FL,-1],[FR,1]])pts[i].y+=j*g*.1*q;strecken();
      M.makeRotationY(at()).setPosition(P(s,0,y0+y,v)).multiply(M2.makeTranslation(0,.93,0)).multiply(M2.makeRotationX(salto(u))).multiply(M2.makeRotationY(Math.PI*sm((u-.5)/.36))).multiply(M2.makeTranslation(0,-.93,0));f.s=s;f.y=y0+y;P(s,0,y0+y+.95,f.p)}
    else{ // auf der Couch: alles in ihren Koordinaten, damit er mitkippt
      const z=k-KIPP,rud=sm((k-.12)/.12)*(1-sm((k-KIPP+.22)/.16)),a=k*17;
      for(const [i,e,g] of[[WL,EL,1],[WR,ER,-1]]){pts[i].y+=Math.sin(a+(g>0?0:1.4))*.26*rud;pts[i].z+=Math.cos(a+(g>0?0:1.4))*.26*rud;pts[e].y+=Math.sin(a+(g>0?0:1.4))*.1*rud} // rudert ums Gleichgewicht
      for(const [i,g] of[[FL,0],[FR,2.2]]){pts[i].z+=Math.sin(k*15+g)*.16*rud;pts[i].y+=Math.cos(k*15+g)*.08*rud}
      pts[HD].z+=bed*.1;
      // Hand hoch, Flasche fangen, dann alle paar Sekunden ein Schluck
      const up=sm((k-FANG+.42)/.26)*(1-sm((k-FANG-.3)/.5)),q=(k-FANG-1.6)%4.2,dr=k>FANG+1.6?sm(q/.5)*(1-sm((q-1.5)/.5)):0;
      mixv(EL,.5,1.36,-.06,up);mixv(WL,.58,1.62,.06,up);if(up>.01)pts[HD].x+=.04*up;mixv(EL,.42,1.24,.02,dr);mixv(WL,.1,1.47,.17,dr);pts[HD].z-=dr*.05;f.drink=dr;strecken();
      const y=hop(z,.36,.36)-bed*.15;couch.updateMatrixWorld(true);M.copy(couch.matrixWorld).multiply(M2.makeTranslation(0,y,.02));f.s=cs;f.y=y0+y}
    f.x=0;pts.forEach(q=>q.applyMatrix4(M));d.set(pts);hand.copy(pts[WL]);if(k>=0)f.p.addVectors(pts[PL],pts[SR]).multiplyScalar(.5);
    // Flaschenachse: beim Trinken zeigt die Öffnung zum Mund
    auf.set(.06,1,.12);if(f.drink)auf.lerp(v.set(-.1,-.09,-.19).normalize(),f.drink);auf.normalize().transformDirection(M);flasche(f,k,hand);
    for(const [q,fn] of r.mov)fn(q,t*(k>0?.35:1),k<0);return f}
  // Die Flasche steht auf dem Beistelltisch. Der zweite Stoß wirft sie hoch, sie fliegt eine echte Wurfbahn bis in die Hand
  function flasche(f,k,h){const z=k-KIPP,TF=FANG-KIPP;korken.visible=k<FANG;P(SO+.2,-1.95,y0+.63+hop(k,.16,.05),beer.position);beer.rotation.set(0,2.4,k>0&&k<.5?Math.sin(k*40)*.1*(1-k/.5):0);
    if(z<=0||!h){f.mund.copy(beer.position);return}const u=clamp(z/TF,0,1);w3.copy(h).addScaledVector(auf,-GRIFF);
    if(u<1){beer.position.lerp(w3,u);beer.position.y+=4*(G*TF*TF/8)*u*(1-u);QQ.setFromUnitVectors(v.set(0,1,0),auf);beer.quaternion.slerpQuaternions(beer.quaternion.clone(),QQ,sm(u));beer.rotateX(12.566*u)}else{beer.position.copy(w3);beer.quaternion.setFromUnitVectors(v.set(0,1,0),auf)}
    f.mund.copy(beer.position).add(v.set(0,HALS,0).applyQuaternion(beer.quaternion))}
  /* ----- Zweites Finale: Er kommt ohne Stuhl. Kopfüber durch die Tür, Bauchrutscher über den Teppich, Kopf an den Hocker, und da bleibt er dann liegen ----- */
  // Haltungen liegen um das Becken herum: y zeigt zum Kopf, z nach vorn
  const BAUCH=pose([[.25,.46,-.14],[-.25,.46,-.14],[.14,-.02,-.12],[-.14,-.02,-.12],[0,.74,-.26],[.36,.68,-.1],[-.36,.68,-.1],[.28,.94,-.08],[-.28,.94,-.08],[.18,-.64,-.12],[-.18,-.64,-.12],[.24,-1.06,-.3],[-.24,-1.06,-.22]]),
    LIEGE=pose([[.25,.46,.4],[-.25,.46,.4],[.14,0,.16],[-.14,0,.16],[0,.72,.62],[.5,.6,.5],[-.46,.24,.24],[.24,.78,.46],[-.62,.04,.4],[.18,-.5,.52],[-.16,-.46,.58],[.2,-.8,.12],[.2,-.86,.7]]);
  const FALL=.31,BONK=1.12,PROST=BONK+1.42,sN=HS+3.1,sB=HS+5.45,sL=HS+6.05,vor=new V;
  function beginRag(r,o){r.doll||=puppe(K,r);const c0=o.rag.reduce((a,q)=>a.add(q),new V).multiplyScalar(1/o.rag.length),sp=Math.max(24,o.v),f={r,o,sp,flug:true,c0,s0:c0.x-X0,x0:c0.z-Z0,h0:c0.y-y0,p:c0.clone(),mund:new V};f.door=Math.max(.35,(HS-.6-f.s0)/sp);f.land=f.door+FALL;f.bonk=f.door+BONK;f.beer=f.door+PROST;return f}
  function stepRag(f,t){const {r,o}=f,d=r.doll,c=t-f.door,b=c-BONK;moebel(-9);f.drink=0;door.visible=c<.02;broken.visible=!door.visible;if(!d.live){d.on();d.root.position.set(0,0,0)}
    // Hocker bekommt einen Stoß, die Katze flüchtet und macht es sich danach auf seinem Bauch bequem
    put(pouf,SO-1.05+.2*sm(teil(b,0,.3)),0,hop(b,.26,.16),0,b>0&&b<.26?-Math.sin(b/.26*Math.PI)*.25:0);put(table,SO+.2,-1.95,0,0,0,b>0&&b<.6?Math.sin(b*24)*.13*(1-b/.6):0);
    {const u=teil(b,.02,.5),w=teil(b,1.75,2.3),atm=Math.sin(t*2.1)*.012;r.mimik?.set(c<FALL?'flip':b<0?'angst':b<1?'x':f.beer<t?'froh':'ruhig',t);put(cat,lerp(lerp(SO-.1,SO+.1,u),sL+.16,w),lerp(lerp(.78,1.02,u),0,w),lerp(lerp(.66,1,u),.36+atm,w)+hop(b,.48,.7,.02)+hop(b,.55,.5,1.75),Math.PI+u*6.283,0)}
    // Der Stuhl kommt nach, ganz gemütlich
    const w=teil(c,2.5,4.3),e=1-(1-w)**2;r.chair.visible=w>0;r.piv.rotation.set(0,0,0);r.chair.rotation.set(0,0,0);r.chair.position.set(0,0,0);P(lerp(HS-2,HS+6.5,e),-1.95*sm(e*1.25-.2),y0+.06,r.g.position);r.g.rotation.set(0,at()+e*7.2,0,'YXZ');
    let s,x=0,h,phi=Math.PI/2,tau=0;
    if(c<0){const u=t/f.door;s=lerp(f.s0,HS-.6,u);x=f.x0*(1-sm(u*1.05));h=Math.max(.75,lerp(f.h0,1.35,u)+3.2*u*(1-u));phi=Math.PI/2+6.283*(u-1);pts.forEach((q,i)=>q.copy(BAUCH[i]));for(const [i,g] of[[WL,0],[WR,2],[FL,1],[FR,3.4]]){pts[i].z+=Math.sin(t*19+g)*.3;pts[i].x+=Math.cos(t*17+g)*.18}strecken()}
    else if(b<0){const u=teil(c,0,FALL),q=c<FALL?0:1-(1-teil(c,FALL,BONK))**2;s=c<FALL?lerp(HS-.6,sN,u):lerp(sN,sB,q);h=Math.max(.1,1.35-G*c*c/2)+hop(c,.2,.16,FALL);phi=Math.PI/2+.12*Math.sin(u*Math.PI);pts.forEach((p,i)=>p.copy(BAUCH[i]));
      const z=c>FALL?1-q*.6:.5;pts[FL].z-=(.35+.2*Math.sin(t*24))*z;pts[FR].z-=(.35-.2*Math.sin(t*24))*z;strecken()}
    else{ // Kopf angestoßen, rollt sich auf den Rücken, nimmt den Hocker als Kissen
      const u=sm(teil(b,.34,.95));s=lerp(sB,sL,u)-hop(b,.24,.1);h=.1+hop(b,.6,.24,.34);tau=Math.PI*u;pts.forEach((p,i)=>p.lerpVectors(BAUCH[i],LIEGE[i],u));pts[HD].z-=hop(b,.3,.22);
      const greif=sm(teil(b,.8,1.05))*(1-sm(teil(b,1.1,1.36))),k=c-PROST,q=(k-1.7)%4.4,dr=k>1.7?sm(q/.5)*(1-sm((q-1.5)/.5)):0;
      mixv(ER,-.5,.2,.2,greif);mixv(WR,-.74,.06,.06,greif);mixv(ER,-.46,.42,.66,dr);mixv(WR,-.12,.5,.95,dr);f.drink=dr;if(u===1){pts[FR].z+=Math.sin(t*3)*.05;pts[FR].x+=Math.cos(t*3)*.04}strecken()}
    M.makeRotationY(at()).setPosition(P(s,x,y0+h,v)).multiply(M2.makeRotationX(phi)).multiply(M2.makeRotationY(tau));pts.forEach(q=>q.applyMatrix4(M));
    if(c<0&&t<.3){const u=sm(t/.3);P(s,x,y0+h,vor).sub(f.c0);pts.forEach((q,i)=>q.lerp(v.copy(o.rag[i]).add(vor),1-u));strecken()}
    d.set(pts);hand.copy(pts[WR]);P(s,x,y0+h+.12,f.p);f.s=s;f.x=x;f.y=y0+h;
    // Die Flasche kippt vom Tisch, kullert zu ihm und wird gegriffen
    korken.visible=c<PROST;const S0=SO+.05,xT=-1.58,fa=.24,tf=teil(b,.3,.3+fa),ro=teil(b,.3+fa,1.05);
    if(b<.3){P(SO+.2,-1.95+.37*teil(b,0,.3),y0+.63,beer.position);beer.rotation.set(0,2.4,b>0?Math.sin(b*30)*.2:0)}
    else if(b<1.05){const y=lerp(.63,.11,tf*tf)+hop(b,.2,.1,.3+fa),e=1-(1-ro)**1.6;P(lerp(lerp(SO+.2,S0,tf),sL-.1,e),lerp(lerp(xT,-1.4,tf),-.86,e),y0+y,beer.position);QQ.setFromUnitVectors(v.set(0,1,0),w3.set(1,0,0));beer.quaternion.identity().slerp(QQ,tf);beer.rotateY(-e*14);beer.position.x-=.2*tf}
    else{const u=sm(teil(b,1.05,1.3));auf.set(.1,1,.05);if(f.drink){v.set(0,.62,.72).applyMatrix4(M);w3.subVectors(v,hand).normalize();auf.lerp(w3,f.drink)}auf.normalize();w3.set(1,0,0).lerp(auf,u).normalize();beer.quaternion.setFromUnitVectors(v.set(0,1,0),w3);v.copy(hand).addScaledVector(w3,-GRIFF);P(sL-.1,-.86,y0+.11,beer.position);beer.position.x-=.2;beer.position.lerp(v,u)}
    f.mund.copy(beer.position).add(v.set(0,HALS,0).applyQuaternion(beer.quaternion));
    for(const [q,fn] of r.mov)fn(q,t*(b>0?.35:1),c<FALL);return f}
  const WEGR=[[0,HS+3.3,3.4,1.1],[FALL,HS+4.4,3.5,.95],[BONK,HS+4.7,3.1,1.05],[PROST-.3,HS+4.3,2.5,1.45],[PROST+1,HS+4.35,1.9,1.6]],EVR=[['tür',f=>f.door],['platsch',f=>f.land],['bonk',f=>f.bonk],['rollt',f=>f.bonk+.54],['bier',f=>f.beer]];
  function camRag(f,t,port,out,tgt){const c=t-f.door;let i=1;while(i<WEGR.length-1&&c>WEGR[i][0])i++;const A=WEGR[i-1],B=WEGR[i],g=sm((c-A[0])/(B[0]-A[0])),n=sm((c-BONK)/1.4);P(lerp(A[1],B[1],g),lerp(A[2],B[2],g),y0+lerp(A[3],B[3],g),out);tgt.copy(f.p);if(c<0)P(HS,0,y0+1.25,tgt);else tgt.y+=lerp(.25,.3,n);return lerp(port?72:54,port?64:48,n)}
  const EV=[['tür',f=>f.door],['salto',f=>f.door+FLUG*.3],['salto',f=>f.door+FLUG*.56],['couch',f=>f.land],['rumms',f=>f.rumms],['bier',f=>f.beer]],events=(f,a,b)=>(f.flug?EVR:EV).filter(([,g])=>a<g(f)&&b>=g(f)).map(e=>e[0]);
  // Splitter, Federn und Bierschaum zu den Ereignissen; q = {foam, bits, rnd}
  function fx(e,f,{foam,bits,rnd}){const fw=new V(Math.sin(at(ch,HS)),0,Math.cos(at(ch,HS))),ab=n=>(rnd(1)+1)/2*n;
    if(e==='tür')for(let i=0;i<56;i++)bits.add(P(HS+.3,rnd(1),y0+.3+ab(2.2)),fw.clone().multiplyScalar(3+ab(9)).add(new V(rnd(3),ab(4),rnd(3))),1.3,.08+ab(.2),.1,10,['#8f3b2a','#a84a36','#c98b52'][i%3]);
    if(e==='couch')for(let i=0;i<46;i++)bits.add(f.p.clone().add(new V(rnd(1),rnd(.3),rnd(1))),new V(rnd(3.4),1.5+ab(3.6),rnd(3.4)),1.5+ab(1),.12,.1,4.5,['#ffffff','#fff6e0','#ffe9a8'][i%3]);
    if(e==='platsch'||e==='bonk')for(let i=0;i<26;i++){const a=i*.5;(e==='bonk'?bits:foam).add(f.p.clone().add(new V(e==='bonk'?.7:0,.05,0)),new V(Math.cos(a)*(1+ab(3)),.6+ab(e==='bonk'?3:1),Math.sin(a)*(1+ab(3))),.5+ab(.5),.1,e==='bonk'?.06:.34,e==='bonk'?6:-.4,['#efe2cb','#fff6e0','#ffd23f'][i%(e==='bonk'?3:2)])}
    if(e==='rumms'){for(let i=0;i<34;i++){const a=i*.37;foam.add(P(SO+RUTSCH+Math.cos(a)*.7,Math.sin(a)*1.5,y0+.1),new V(Math.sin(a)*(2+ab(2)),.5+ab(1),-Math.cos(a)*(2+ab(2))),.5+ab(.4),.1,.42,-.6,['#efe2cb','#e2cfb0'][i&1])}for(let i=0;i<22;i++)bits.add(P(SO+RUTSCH+rnd(.5),rnd(1.1),y0+1),new V(rnd(3),2+ab(3.4),rnd(3)),1.6+ab(1),.12,.1,4.5,['#ffffff','#fff6e0'][i&1])}
    if(e==='bier'){for(let i=0;i<30;i++)foam.add(f.mund.clone(),new V(rnd(.8),2.4+ab(2.6),rnd(.8)),.45+ab(.3),.05,.15,8);bits.add(f.mund.clone(),new V(1.4,5.4,1),1.2,.13,.12,12,'#f3c23c')}}
  // Kamera ab der Haustür: Flug von der Seite, damit man die Saltos sieht, dann die kippende Couch, dann nah heran. Danach abwechselnd von vorn und über die Schulter zum Fernseher
  const WEG=[[0,HS+3.6,3.5,1.15],[FLUG*.55,HS+4.4,3.95,1.35],[FLUG,HS+5.5,3.7,1.4],[FLUG+KIPP*.5,SO-1.9,3.5,1.35],[FLUG+KIPP+.2,SO-2.1,2.9,1.35],[FLUG+FANG+.7,SO-1.95,1.35,1.5]],Cc={s:SO+3.25,x:.3,h:1.95},look=new V,ruhig=new V;
  function cam(f,t,port,out,tgt,front=false){if(f.flug)return camRag(f,t,port,out,tgt);const c=t-f.door,k=t-f.land,z=Math.max(0,k-FANG-.2),near=sm((k-KIPP-.1)/1.2),per=11,q=Math.max(0,z-3.6)%per,b=front?0:q<1.8?sm(q/1.8):q<per-3.8?1:1-sm((q-per+3.8)/1.8);
    let i=1;while(i<WEG.length-1&&c>WEG[i][0])i++;const A=WEG[i-1],B=WEG[i],g=sm((c-A[0])/(B[0]-A[0])),s0=lerp(lerp(A[1],B[1],g),Cc.s,b),x0=lerp(lerp(A[2],B[2],g),Cc.x,b)+Math.sin(b*Math.PI)*2.7,h0=lerp(lerp(A[3],B[3],g),Cc.h,b);P(s0,Math.min(x0,W-.5),y0+h0,out);
    tgt.copy(f.p);if(c<0)P(HS,0,y0+1.25,tgt);else if(k<0)tgt.y=lerp(tgt.y,y0+1.3,.3);else{P(SO+RUTSCH,0,y0+1.02,look);tgt.lerp(look,lerp(.55,1,sm(k*2)));P(SO-1.1,-.85,y0+.95,look);tgt.lerp(look,b)}
    return lerp(port?72:54,port?60:46,near)+b*(port?6:4)}
  const reset=()=>{door.visible=true;broken.visible=false;idle();step0()};
  const still={door:9e9,land:9e9,mund:new V};function step0(){moebel(-9);flasche(still,-9,null)};
  step0();scene.add(teile.s.mesh(K.solid),teile.g.mesh(K.glow));
  return{HS,SO,FINISH,P,begin,step,cam,slow,events,fx,reset,screen,fotos,hand,end(f){f.r.doll.off();f.r.chair.visible=true;f.r.chair.position.set(0,0,0);f.r.chair.rotation.set(0,0,0);f.r.piv.rotation.set(0,0,0)}}}
