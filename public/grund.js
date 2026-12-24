// Grundformen, Farben und Schilder für alles, was gezeichnet wird. Spiel und Rundflug benutzen dieselben
import * as T from './three.module.min.js';
import {t} from './sprache.js';
export function grund(scene){
  const solid=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),glow=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
  const base={box:new T.BoxGeometry(1,1,1),cyl:new T.CylinderGeometry(.5,.5,1,10),cone:new T.ConeGeometry(.5,1,7),ball:new T.IcosahedronGeometry(.5,1),taper:new T.CylinderGeometry(.35,.5,1,8)};
  for(const k in base)if(base[k].index)base[k]=base[k].toNonIndexed();
  const col={};const rgb=c=>col[c]||(col[c]=new T.Color(c));
  const va=new T.Vector3(),vb=new T.Vector3(),vc=new T.Vector3(),vn=new T.Vector3();
  class Acc{constructor(){this.p=[];this.n=[];this.c=[]}
    tri(a,b,c,k1,k2=k1,k3=k1){vn.copy(b).sub(a).cross(vb.copy(c).sub(a)).normalize();
      this.p.push(a.x,a.y,a.z,b.x,b.y,b.z,c.x,c.y,c.z);for(let i=0;i<3;i++)this.n.push(vn.x,vn.y,vn.z);for(const k of[k1,k2,k3])this.c.push(k.r,k.g,k.b)}
    // Dreieck mit eigener Farbe und Richtung je Ecke: wirkt rund statt kantig
    weich(a,b,c,na,nb,nc,k1,k2,k3){if((b.z-a.z)*(c.x-a.x)-(b.x-a.x)*(c.z-a.z)<0){[b,c]=[c,b];[nb,nc]=[nc,nb];[k2,k3]=[k3,k2]}this.p.push(a.x,a.y,a.z,b.x,b.y,b.z,c.x,c.y,c.z);for(const n of[na,nb,nc])this.n.push(n.x,n.y,n.z);for(const k of[k1,k2,k3])this.c.push(k.r,k.g,k.b)}
    geo(g,m,c){const q=g.attributes.position,k=rgb(c),v=[new T.Vector3,new T.Vector3,new T.Vector3];
      for(let i=0;i<q.count;i+=3){for(let j=0;j<3;j++)v[j].fromBufferAttribute(q,i+j).applyMatrix4(m);this.tri(v[0],v[1],v[2],k)}}
    mesh(mat){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(this.n,3));g.setAttribute('color',new T.Float32BufferAttribute(this.c,3));return new T.Mesh(g,mat)}}
  const quad=(A,a,b,c,d,lo,hi=lo)=>{A.tri(a,b,c,rgb(lo),rgb(lo),rgb(hi));A.tri(a,c,d,rgb(lo),rgb(hi),rgb(hi))};
  const mk=()=>new T.Matrix4(),eu=new T.Euler(),qq=new T.Quaternion();
  const mat4=(p,s,r=[0,0,0])=>mk().compose(new T.Vector3(...p),qq.setFromEuler(eu.set(...r)),new T.Vector3(...s)).clone();
  function text(str,w,h,bg,fg,size=.62){if(bg)str=t(str);const c=document.createElement('canvas');c.height=128;c.width=Math.round(128*w/h);const g=c.getContext('2d');
    if(bg){g.fillStyle=bg;g.fillRect(0,0,c.width,c.height)}g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';let f=128*size;do{g.font=`800 ${f}px "Barlow Condensed","Arial Narrow",sans-serif`;f-=3}while(g.measureText(str).width>c.width*.92&&f>10);g.fillText(str,c.width/2,68);
    const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;return new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:!bg}))}
  // Teile zu einem Netz zusammenfassen
  function part(G,list,mat=solid){const A=new Acc;for(const [g,p,s,c,r] of list)A.geo(base[g],mat4(p,s,r),c);const m=A.mesh(mat);G.add(m);return m}
  return{T,scene,part,base,mat4,solid,glow,rgb,Acc,quad,text}}
