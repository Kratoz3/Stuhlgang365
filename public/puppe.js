// Gliederpuppe: Der Fahrer besteht hier aus 13 Gelenkpunkten. Beim Crash fallen sie frei durch die Gegend (Ragdoll),
// auf der Couch werden sie von Hand gesetzt. Hut, Stuhl und Löscher fliegen beim Crash als eigene Teile mit.
// Reine Darstellung: Auf Zeiten und Protokolle hat hier nichts Einfluss.
import {G} from './sim.js';
import * as T from './three.module.min.js';
const V=T.Vector3,H=1/120;
// Reihenfolge der Punkte: Schultern, Hüften, Kopf, Ellbogen, Hände, Knie, Füße (jeweils links = +x, rechts = -x)
export const [SL,SR,PL,PR,HD,EL,ER,WL,WR,KL,KR,FL,FR]=[0,1,2,3,4,5,6,7,8,9,10,11,12];
export const REST=[[.25,1.24,-.12],[-.25,1.24,-.12],[.13,.74,-.04],[-.13,.74,-.04],[0,1.48,-.02],[.34,.99,-.02],[-.36,.99,-.04],[.32,.95,.25],[-.41,.86,.2],[.14,.72,.6],[-.14,.72,.6],[.17,.72,1.07],[-.17,.72,1.07]];
const BONE=[[SL,EL,'arm'],[SR,ER,'arm'],[EL,WL,'low'],[ER,WR,'low'],[PL,KL,'thigh'],[PR,KR,'thigh'],[KL,FL,'shin'],[KR,FR,'shin']];
const X=new V,Y=new V,Z=new V,O=new V,a=new V,b=new V;
// Achsenkreuz aus Ursprung, Längsrichtung und ungefährer Querrichtung
function frame(m,o,y,x){Y.copy(y).normalize();Z.crossVectors(x,Y);if(Z.lengthSq()<1e-6)Z.set(0,0,1).cross(Y);Z.normalize();X.crossVectors(Y,Z);return m.makeBasis(X,Y,Z).setPosition(o)}
const torsoF=(m,p)=>{a.addVectors(p[SL],p[SR]).multiplyScalar(.5);O.addVectors(p[PL],p[PR]).multiplyScalar(.5);b.subVectors(p[SL],p[SR]).add(p[PL]).sub(p[PR]);return frame(m,O,a.sub(O),b)};
const headF=(m,p)=>{a.addVectors(p[SL],p[SR]).multiplyScalar(-.5).add(p[HD]);b.subVectors(p[SL],p[SR]);return frame(m,p[HD],a,b)};
const rest=REST.map(v=>new V(...v)),invT=torsoF(new T.Matrix4,rest).invert(),invH=headF(new T.Matrix4,rest).invert(),len=BONE.map(([i,j])=>rest[i].distanceTo(rest[j]));
export function puppe(K,r){
  const k=r.kit,root=new T.Group,mk=l=>{const q=new T.Group;q.matrixAutoUpdate=false;K.part(q,l);root.add(q);return q};
  const torso=mk([...k.body.filter(i=>i[1][1]<=1.38),['box',[0,.7,-.02],[.42,.2,.34],k.thigh]]),head=mk([...k.head,...k.body.filter(i=>i[1][1]>1.38)]);
  const limbs=BONE.map(([,,n],i)=>{const l=len[i];return mk(n==='arm'?[['box',[0,l/2,0],[.14,l+.06,.15],k.arm]]:n==='low'?[['box',[0,l*.42,0],[.12,l*.85,.13],k.arm],['box',[0,l+.02,0],[.12,.14,.13],k.skin]]:n==='thigh'?[['box',[0,l/2,0],[.17,l+.08,.18],k.thigh]]:[['box',[0,l/2,0],[.145,l+.04,.155],k.shin],['box',[0,l+.03,-.07],[.16,.15,.3],k.shoe]])});
  const loose=r.man.children.filter(q=>q!==k.mesh&&q!==k.tool&&q!==k.hat).map(q=>[q,q.position.y>1.38?head:torso]);
  const d={root,head,torso,live:false,
    on(hat=true){if(d.live)return;d.live=true;K.scene.add(root);r.man.visible=false;for(const [q,to] of loose)to.add(q);if(hat)head.add(k.hat);r.chair.add(k.tool)},
    off(){root.removeFromParent();if(!d.live)return;d.live=false;r.man.visible=true;for(const [q] of loose)r.man.add(q);r.man.add(k.hat,k.tool);for(const q of[k.hat,k.tool]){q.matrixAutoUpdate=true;q.position.set(0,q===k.hat?k.hatY:0,0);q.quaternion.identity();q.scale.set(1,1,1)}},
    set(p){torsoF(torso.matrix,p);b.setFromMatrixColumn(torso.matrix,0);const side=b.clone();torso.matrix.multiply(invT);headF(head.matrix,p).multiply(invH);
      BONE.forEach(([i,j],n)=>frame(limbs[n].matrix,p[i],a.subVectors(p[j],p[i]),side))},
    material(m){root.traverse(o=>{if(o.isMesh&&o.material===K.solid)o.material=m})}};
  return d}

/* ---------- Weiche Körper: Punkte mit festen Abständen ---------- */
class Rag{
  constructor(pts,links,mins,rad){this.p=pts;this.q=pts.map(v=>v.clone());this.l=links;this.m=mins;this.r=rad;this.hit=0;this.down=0}
  // Anfangstempo: f(Punkt, Nummer) liefert die Geschwindigkeit
  kick(f){this.p.forEach((v,i)=>this.q[i].copy(v).addScaledVector(f(v,i),-H))}
  step(env,force){const g=G*H*H;
    this.p.forEach((p,i)=>{const q=this.q[i],vx=(p.x-q.x)*.9985,vy=(p.y-q.y)*.9985,vz=(p.z-q.z)*.9985;q.copy(p);p.x+=vx;p.y+=vy-g;p.z+=vz});
    if(force)force(this);
    for(let n=0;n<7;n++){for(const [i,j,d,k] of this.l){a.subVectors(this.p[j],this.p[i]);const e=a.length()||1e-6;a.multiplyScalar((e-d)/e*.5*(k||1));this.p[i].add(a);this.p[j].sub(a)}
      for(const [i,j,d] of this.m){a.subVectors(this.p[j],this.p[i]);const e=a.length()||1e-6;if(e<d){a.multiplyScalar((e-d)/e*.5);this.p[i].add(a);this.p[j].sub(a)}}}
    this.down=0;this.p.forEach((p,i)=>this.touch(p,this.q[i],i,env))}
  // Berührung mit der Welt: die Karte sagt, was im Weg ist
  touch(p,q,i,env){env.touch(this,p,q,typeof this.r==='number'?this.r:this.r[i])}
}
const bbox=g=>{const p=g.parent,m=[g.matrixAutoUpdate,g.matrix.clone()];g.removeFromParent();g.updateMatrixWorld(true);const inv=g.matrixWorld.clone().invert(),B=new T.Box3().setFromObject(g).applyMatrix4(inv);p?.add(g);return B};
// Festes Teil (Stuhl, Hut, Löscher): acht Ecken, alle miteinander verbunden
function brick(g,M,shrink=.8){const B=bbox(g),c=B.getCenter(new V),e=B.getSize(new V).multiplyScalar(.5*shrink).max(new V(.06,.06,.06)),loc8=[];for(const i of[-1,1])for(const j of[-1,1])for(const l of[-1,1])loc8.push(new V(c.x+i*e.x,c.y+j*e.y,c.z+l*e.z));
  const L=[];for(let i=0;i<8;i++)for(let j=i+1;j<8;j++)L.push([i,j,loc8[i].distanceTo(loc8[j])]);
  const F=(m,p)=>{const y=new V,xx=new V,o=new V;p.forEach((v,i)=>{o.add(v);y.addScaledVector(v,i&2?1:-1);xx.addScaledVector(v,i&4?1:-1)});return frame(m,o.multiplyScalar(1/8),y,xx)},inv=F(new T.Matrix4,loc8).invert(),rag=new Rag(loc8.map(v=>v.clone().applyMatrix4(M)),L,[],.07);
  rag.show=()=>F(g.matrix,rag.p).multiply(inv);return rag}

/* ---------- Der Crash ---------- */
// o = Hindernis {h: Höhe, k: Art}, v = Tempo, U = Umgebung {h: Fahrtrichtung, y: Bodenhöhe, touch: Berührungsprüfung}
export function crash(K,r,o,v,U){
  r.g.updateMatrixWorld(true);const M=r.man.matrixWorld.clone(),Mc=r.chair.matrixWorld.clone(),Mh=r.kit.hat.matrixWorld.clone(),k=r.kit,d=r.doll||=puppe(K,r),hd=U.h,fw=new V(Math.sin(hd),0,Math.cos(hd)),side=new V(-Math.cos(hd),0,Math.sin(hd)),rnd=n=>(Math.random()-.5)*2*n;
  d.on(false);
  const env={t:0,slide:.05,touch:U.touch},pts=REST.map(q=>new V(...q).applyMatrix4(M));
  const L=[[SL,SR],[PL,PR],[SL,PL],[SR,PR],[SL,PR],[SR,PL],[HD,SL],[HD,SR],...BONE].map(([i,j])=>[i,j,rest[i].distanceTo(rest[j])]);
  const N=[[HD,PL,.7],[HD,PR,.7],[WL,SL,.26],[WR,SR,.26],[FL,PL,.5],[FR,PR,.5],[KL,SL,.42],[KR,SR,.42],[KL,KR,.2],[FL,FR,.2],[HD,KL,.45],[HD,KR,.45],[WL,PR,.2],[WR,PL,.2]];
  const man=new Rag(pts,L,N,[.13,.13,.12,.12,.17,.08,.08,.08,.08,.09,.09,.09,.09]);
  // Was über die Kante ragt, fliegt weiter, der Rest wird ausgebremst: daraus entsteht der Überschlag
  const tall=o.h>1.6,edge=U.y+(tall?.9:o.h),up=tall?7.6:5.2+Math.min(3,v*.06),wob=rnd(3.2);
  man.kick((q,i)=>{const over=q.y>edge-.08||i===HD,z=v*(over?(tall?.42:.68):.3);return new V().addScaledVector(fw,z+rnd(1)).addScaledVector(side,wob+rnd(1.2)).setY(up+(over?0:2.6)+rnd(.8))});
  k.hat.updateMatrixWorld();const bodies=[man];
  const chair=r.chair,tool=k.tool;K.scene.add(chair,tool);chair.matrixAutoUpdate=tool.matrixAutoUpdate=false;
  const c1=brick(chair,Mc),spin=(rag,lin,w)=>{const m=rag.p.reduce((s,q)=>s.add(q),new V).multiplyScalar(1/rag.p.length);rag.kick(q=>new V().crossVectors(w,new V().subVectors(q,m)).add(lin))};
  spin(c1,new V().addScaledVector(fw,-v*.1).addScaledVector(side,rnd(3)).setY(4.6),new V().addScaledVector(side,(Math.random()<.5?-1:1)*7).addScaledVector(fw,rnd(6)));bodies.push(c1);
  const c2=brick(tool,M,.9);spin(c2,new V().addScaledVector(fw,v*.3).addScaledVector(side,rnd(4)).setY(6),new V(rnd(6),rnd(16),rnd(6)));bodies.push(c2);
  let c3=null;if(k.hat.children.length){K.scene.add(k.hat);k.hat.matrixAutoUpdate=false;c3=brick(k.hat,Mh,.9);spin(c3,new V().addScaledVector(fw,v*.45).addScaledVector(side,rnd(3)).setY(9),new V(rnd(14),rnd(9),rnd(14)));bodies.push(c3)}else d.head.add(k.hat);
  const flail=[WL,WR,FL,FR].map(i=>[i,Math.random()*9,7+Math.random()*7]);let acc=0,quiet=0;
  const muscle=R=>{const t=env.t;if(t<1.1&&R.down<2)for(const [i,ph,w] of flail){R.p[i].y+=Math.sin(t*w*2+ph)*.0055;R.p[i].addScaledVector(side,Math.cos(t*w*2+ph)*.004)}
    // Nach dem Aufprall: ein Arm geht noch einmal hoch und winkt ab
    if(t>2.1&&t<3.7){R.p[WR].y+=.0052;R.p[ER].y+=.0022;R.p[WR].addScaledVector(side,Math.sin(t*15)*.0016)}};
  // Der Löscher hat noch Druck und saust allein weiter
  const jet=new V,rocket=R=>{const t=env.t;jet.set(0,0,0);for(let i=0;i<8;i++)jet.addScaledVector(R.p[i],i&1?.25:-.25);jet.normalize();if(t<1.9)for(let i=0;i<8;i++)R.p[i].addScaledVector(jet,.0026*(1-t/2.4)).addScaledVector(side,Math.sin(t*9)*.0005)};
  const w={man,ziel:null,pos:new V,t:0,hit:0,jet:null,
    tick(dt){acc+=dt;let n=0;while(acc>=H&&n++<14){acc-=H;env.t+=H;env.slide=env.t<1?.045:.09;man.step(env,muscle);if(w.ziel){b.set(0,0,0);for(const q of man.p)b.add(q);b.multiplyScalar(-1/man.p.length).add(w.ziel);b.x*=.12;b.z*=.12;b.y*=.05;for(let i=0;i<man.p.length;i++){man.p[i].add(b);man.q[i].add(b)}}c1.step(env);c2.step(env,rocket);c3?.step(env)}if(n>13)acc=0;w.t=env.t;
      w.hit=Math.max(man.hit,c1.hit*.6,c2.hit*.4);for(const q of bodies)q.hit=0;if(man.down>2)w.liegt=true;r.mimik?.set(w.liegt?'x':'flip',env.t);d.set(man.p);c1.show();c2.show();c3?.show();
      w.pos.addVectors(man.p[PL],man.p[SR]).multiplyScalar(.5);
      w.jet=env.t<1.9?{p:c2.p[0].clone().add(c2.p[2]).add(c2.p[4]).add(c2.p[6]).multiplyScalar(.25),v:jet.clone().multiplyScalar(-9)}:null},
    end(){d.off();r.inner.add(chair);for(const q of[chair]){q.matrixAutoUpdate=true;q.position.set(0,0,0);q.quaternion.identity();q.scale.set(1,1,1)}}};
  w.tick(0);man.p.length&&d.set(man.p);return w}
