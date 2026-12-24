// Hausfassaden, die sich dem Hang anpassen: Die Stockwerke zählen vom Dach nach unten, jede Fensterachse hört auf, bevor der Boden kommt.
// Was darunter übrig bleibt, wird zum Erdgeschoss mit Haustüren, Läden, Garagen und Kellerfenstern, jedes auf seiner eigenen Höhe.
// Fenster und Türen sind auf ein gemeinsames Bild gemalt, ein Haus braucht so nur wenige Dreiecke.
import {t} from './sprache.js';
import * as T from './three.module.min.js';
const V=T.Vector3,ETAGE=3.3,ACHSE=3.1;
/* ---------- Gemalte Flächen ---------- */
// c = Farbe, m = Maske: weiß übernimmt die Hausfarbe, schwarz behält die gemalte Farbe
const AUS={laden:[[0,512,300,270],[300,512,300,270],[600,512,300,270]],keller:[[904,512,100,60],[904,580,100,60]],lobby:[[904,650,120,130]],tuer:[0,1,2,3].map(i=>[i*140,784,140,240]),garage:[[560,784,230,240],[792,784,230,240]]};
let NACHT=0;export const abend=v=>{NACHT=v}; // Anteil der hellen Fenster auf Abendkarten, 0 = Tag
function malen(k,c,m,R,e){const w=c.canvas.width,r=(x,y,b,h,f,eigen=true)=>{c.fillStyle=f;c.fillRect(x,y,b,h);if(eigen){m.fillStyle='#000';m.fillRect(x,y,b,h)}e.fillStyle='#000';e.fillRect(x,y,b,h)},ton=(x,y,b,h,f)=>r(x,y,b,h,f,false);
  c.fillStyle=m.fillStyle='#fff';c.fillRect(0,0,w,w);m.fillRect(0,0,w,w);e.fillStyle='#000';e.fillRect(0,0,w,w);
  // Scheibe: oben spiegelt sich der Himmel, manche sind warm beleuchtet
  const scheibe=(x,y,b,h,licht,vorhang)=>{const g=c.createLinearGradient(0,y,0,y+h);for(const [p,f] of licht?[[0,'#ffe9b8'],[1,'#f0b768']]:[[0,'#a9ccd6'],[.45,'#5f879b'],[1,'#36536a']])g.addColorStop(p,f);r(x,y,b,h,g);if(licht){e.fillStyle='#e8a050';e.fillRect(x,y,b,h)}
    if(!licht){c.fillStyle='rgba(255,255,255,.2)';c.beginPath();c.moveTo(x+b*.55,y);c.lineTo(x+b*.9,y);c.lineTo(x+b*.35,y+h);c.lineTo(x,y+h);c.closePath();c.save();c.clip();c.fillRect(x,y,b,h);c.restore()}
    if(vorhang){c.fillStyle=licht?'rgba(255,250,235,.55)':'rgba(255,250,240,.5)';for(const s of[0,1]){c.beginPath();c.moveTo(x+s*b,y);c.lineTo(x+s*b+(s?-1:1)*b*.34,y);c.lineTo(x+s*b+(s?-1:1)*b*.16,y+h);c.lineTo(x+s*b,y+h);c.fill()}}
    c.fillStyle='rgba(35,25,50,.32)';c.fillRect(x,y,b,Math.min(6,h*.12))},W='#fffaf0';
  if(k==='h'){for(let i=0;i<4;i++)for(let j=0;j<4;j++){const x=i*128,y=j*128;ton(x,y,128,18,'#ffffff');ton(x,y+18,128,3,'#b9c3cb');scheibe(x+5,y+21,118,103,R()<.1,false);r(x+62,y+21,4,103,'#d5dfe4');ton(x,y+18,5,110,'#dfe6ea');ton(x+123,y+18,5,110,'#dfe6ea');ton(x,y+124,128,4,'#a9b4bd')}return}
  // Vier Fensterarten, je acht Fenster nebeneinander
  for(let j=0;j<4;j++)for(let i=0;i<8;i++){const x=i*128,y=j*128,licht=R()<(NACHT||.15),vh=R()<.45,[b,h,o]=[[50,76,24],[46,74,24],[48,84,18],[88,70,28]][j],X=x+64-b/2,Y=y+o;
    ton(x,y+124,128,4,'#e3dcd6');ton(X+4,Y+4,b+7,h+10,'#ded4d6');
    if(j===1)for(const s of[-1,1]){const lx=s<0?X-24:X+b+6;ton(lx,Y-2,18,h+4,'#a79ca6');for(let q=0;q<9;q++)ton(lx+3,Y+3+q*8,12,4,'#8d828f')}
    if(j===2){c.fillStyle=W;m.fillStyle='#000';for(const q of[c,m]){q.beginPath();q.arc(x+64,Y+b/2,b/2+6,Math.PI,0);q.fill()}r(X-6,Y+b/2,b+12,h-b/2,W);for(const q of[c,e]){q.save();q.beginPath();q.arc(x+64,Y+b/2,b/2,Math.PI,0);q.lineTo(X+b,Y+h);q.lineTo(X,Y+h);q.closePath();q.clip()}scheibe(X,Y,b,h,licht,vh);c.restore();e.restore();r(x+62,Y,4,h,W);r(X,Y+b/2+2,b,4,W)}
    else{r(X-6,Y-6,b+12,h+12,W);scheibe(X,Y,b,h,licht,vh);if(j===3)for(const q of[1,2])r(X+b*q/3-2,Y,4,h,W);else r(x+62,Y,4,h,W);r(X,Y+h*(j===3?.36:.34),b,4,W);if(j===1)r(X,Y+h*.67,b,3,W)}
    r(X-11,Y+h+4,b+22,7,'#efe6d8');ton(X-9,Y+h+11,b+18,4,'#cfc4c8');
    if(j===2&&i%2===0||j===0&&i%5===1){r(X-5,Y+h-6,b+10,11,'#8a5a3c');for(let q=0;q<9;q++){r(X-6+q*(b+4)/8,Y+h-13+(q%2)*3,8,8,'#5f9a58');if(q%2===0)r(X-4+q*(b+4)/8,Y+h-16,6,6,['#f06a7a','#fff6e6','#f3b53c'][(i+q)%3])}}}
  // Läden
  const F=['#7a3b2e','#2f5f68','#6a4a7a'],N=['BÄCKEREI','BLUMEN','BÜCHER'];AUS.laden.forEach(([x,y,b,h],i)=>{r(x,y,b,h,F[i]);r(x+8,y+8,b-16,44,'#fff3dc');c.fillStyle=F[i];c.textAlign='center';c.font='800 38px "Barlow Condensed","Arial Narrow",sans-serif';c.fillText(t(N[i]),x+b/2,y+43);
    scheibe(x+14,y+64,170,150,true,false);scheibe(x+202,y+64,84,196,i!==1,false);r(x+242,y+64,4,196,F[i]);r(x+14,y+224,170,32,'rgba(0,0,0,.18)');for(let q=0;q<6;q++){const cx=x+30+q*27;if(i===0){r(cx-8,y+186,20,22,'#c98a4a');r(cx-8,y+186,20,7,'#e8b878')}else if(i===1){r(cx-5,y+176,14,16,['#f06a7a','#fff6e6','#f3b53c'][q%3]);r(cx-7,y+192,18,20,'#5f9a58')}else r(cx-6,y+166+(q%3)*6,16,46-(q%3)*6,['#e02b20','#3f8f86','#f3c23c','#4a6fb5'][q%4])}});
  AUS.keller.forEach(([x,y,b,h],i)=>{r(x,y,b,h,W);scheibe(x+6,y+6,b-12,h-12,i===1,false);for(let q=1;q<5;q++)r(x+q*b/5-2,y+6,4,h-12,'#4a4452')});
  AUS.lobby.forEach(([x,y,b,h])=>{r(x,y,b,h,'#4a5a66');scheibe(x+5,y+8,52,h-8,true,false);scheibe(x+63,y+8,52,h-8,false,false);r(x+50,y+66,3,24,'#fffaf0');r(x+67,y+66,3,24,'#fffaf0')});
  AUS.tuer.forEach(([x,y,b,h],i)=>{const f=['#a83322','#2f6f68','#7a4b32','#2a5a8a'][i],d=['#8a2818','#25574f','#603923','#214a72'][i];r(x,y,b,h,W);r(x+14,y+12,b-28,h-12,'#4a3a44');scheibe(x+18,y+16,b-36,32,i%2===0,false);r(x+18,y+54,b-36,h-54,f);for(const q of[0,1])for(const p of[0,1])r(x+28+p*44,y+66+q*84,34,68,d);r(x+b-36,y+140,7,14,'#f3c23c')});
  AUS.garage.forEach(([x,y,b,h],i)=>{r(x,y,b,h,W);const f=['#c9d3d2','#d8b48a'][i],d=['#aebbbb','#c39a6c'][i];r(x+12,y+12,b-24,h-12,f);for(let q=0;q<5;q++)r(x+12,y+12+q*46,b-24,4,d);for(let q=0;q<4;q++)scheibe(x+22+q*49,y+24,38,24,false,false)})}
const TAFEL={f:1024,h:512},BILD={};
export const glas=(k,zufall)=>BILD[k]||=(()=>{const n=TAFEL[k],[a,b,h]=[0,1,2].map(()=>{const c=document.createElement('canvas');c.width=c.height=n;return c});malen(k,a.getContext('2d'),b.getContext('2d'),zufall(k.charCodeAt(0)),h.getContext('2d'));
  const [t,s,l]=[a,b,h].map(c=>{const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t});t.colorSpace=l.colorSpace=T.SRGBColorSpace;const M=new T.MeshLambertMaterial({map:t,vertexColors:true,side:T.DoubleSide,...(NACHT?{emissiveMap:l,emissive:'#ffffff'}:{})});
  M.onBeforeCompile=q=>{q.uniforms.maske={value:s};q.fragmentShader=q.fragmentShader.replace('void main() {','uniform sampler2D maske;\nvoid main() {').replace('#include <color_fragment>','diffuseColor.rgb*=mix(vec3(1.),vColor,texture2D(maske,vMapUv).g);')};return M})();
/* ---------- Netze ---------- */
export class Fassade{constructor(){this.p=[];this.n=[];this.c=[];this.u=[]}
  // Viereck a, b unten, c, d oben, mit Bildausschnitt
  teil(a,b,c,d,u0,v0,u1,v1,k){const n=new V().subVectors(b,a).cross(new V().subVectors(d,a)).normalize();for(const [q,s,t] of[[a,u0,v0],[b,u1,v0],[c,u1,v1],[a,u0,v0],[c,u1,v1],[d,u0,v1]]){this.p.push(q.x,q.y,q.z);this.n.push(n.x,n.y,n.z);this.c.push(k.r,k.g,k.b);this.u.push(s,t)}}
  mesh(m){const g=new T.BufferGeometry();for(const [k,q,n] of[['position',this.p,3],['normal',this.n,3],['color',this.c,3],['uv',this.u,2]])g.setAttribute(k,new T.Float32BufferAttribute(q,n));return new T.Mesh(g,m)}}
// Weicher Schatten in Ecken: durchsichtige Streifen, die zum Rand hin verschwinden
export const DUNKEL=new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2});
export class Schatten{constructor(){this.p=[];this.c=[]}
  streifen(a,b,c,d,s0,s1=0){for(const [q,s] of[[a,s0],[b,s0],[c,s1],[a,s0],[c,s1],[d,s1]]){this.p.push(q.x,q.y,q.z);this.c.push(.045,.02,.05,s)}}
  mesh(){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));g.setAttribute('color',new T.Float32BufferAttribute(this.c,4));return new T.Mesh(g,DUNKEL)}}
/* ---------- Eine Wand ---------- */
// B = {acc, quad, boden, rgb, shade, base-Platzierung place}. Von a nach b, gesehen von außen links nach rechts. u = tief im Boden, y1 = Oberkante
export function wandbau({acc,quad,boden,teile,rgb,shade,place}){
  const weiss=rgb('#ffffff'),P=(x,y,z)=>new V(x,y,z);
  return function wand(ax,az,bx,bz,u,y1,c,o={}){const l=Math.hypot(bx-ax,bz-az);if(y1-u<.05||l<.3)return;
    const ex=(bx-ax)/l,ez=(bz-az)/l,nx=-ez,nz=ex,turm=o.turm,mx=(ax+bx)/2,mz=(az+bz)/2,k=rgb(c),R=o.R||Math.random,
      at=(t,y,d=0)=>P(ax+ex*t+nx*d,y,az+ez*t+nz*d),H=o.auf===undefined?t=>boden(ax+ex*t+nx*.4,az+ez*t+nz*.4):()=>o.auf,hoch=(a,b)=>Math.max(H(a),H((a+b)/2),H(b)),tief=(a,b)=>Math.min(H(a),H((a+b)/2),H(b));
    quad(acc(mx,mz),at(0,u),at(l,u),at(l,y1),at(0,y1),c);
    const n=Math.max(1,Math.round(l/ACHSE)),w=l/n,oben=y1-.38,G=[],N=[];for(let i=0;i<n;i++){G[i]=hoch(i*w+.15,(i+1)*w-.15);N[i]=Math.max(0,Math.floor((oben-G[i]-(turm?2.9:.35))/ETAGE))}
    // Zur Straße hin braucht jedes Haus eine Tür. Fehlt der Platz, weicht dort das unterste Fenster
    const frei=i=>oben-N[i]*ETAGE-G[i];let tuer=-1;if(o.strasse&&!turm){const L=[...N.keys()].filter(i=>oben-G[i]>2.8);if(L.length){tuer=L.reduce((a,b)=>{const p=q=>frei(q)>2.75?0:1;return p(b)<p(a)||p(b)===p(a)&&frei(b)<frei(a)?b:a});if(frei(tuer)<2.75)N[tuer]--}}
    // Fenster: Reihe für Reihe zusammenhängende Achsen
    const F=acc(mx,mz,turm?'h':'f'),du=o.du||0,stil=o.stil||0,max=Math.max(...N);for(let r=0;r<max;){let e=r+1;if(turm)while(e<max&&N.every(q=>q>r===q>e))e++;
      for(let i=0;i<n;i++){if(N[i]<=r)continue;let j=i;while(j<n&&N[j]>r)j++;const y0=oben-e*ETAGE,y=oben-r*ETAGE;
        if(turm)F.teil(at(i*w,y0,.03),at(j*w,y0,.03),at(j*w,y,.03),at(i*w,y,.03),(i+du)/4,-e/4,(j+du)/4,-r/4,k);else F.teil(at(i*w,y0,.03),at(j*w,y0,.03),at(j*w,y,.03),at(i*w,y,.03),(i+du)/8,1-(stil+1)/8,(j+du)/8,1-stil/8,k);i=j}r=e}
    // Erdgeschoss
    const kleben=(t,b,h,[px,py,pw,ph],y)=>acc(mx,mz,'f').teil(at(t-b/2,y,.06),at(t+b/2,y,.06),at(t+b/2,y+h,.06),at(t-b/2,y+h,.06),(px+1)/1024,1-(py+ph-1)/1024,(px+pw-1)/1024,1-(py+1)/1024,weiss),stufe=(t,b,d,y,f='#cdc3b6')=>{const g=tief(t-b/2,t+b/2),q=at(t,0,d/2),h=y-g+.35;place(q.x,q.z,y-h/2,Math.atan2(nx,nz))('box',[0,0,0],[b,h,d],f,[0,0,0],'d')},wahl=L=>L[R()*L.length|0];
    if(o.eg!==false)for(let i=0;i<n;i++){const t=(i+.5)*w,p=frei(i),lad=o.laden!==undefined&&p>2.95&&w>2.9;
      if(turm){const y=hoch(t-1.4,t+1.4)+.05;if(p>2.8)kleben(t,Math.min(2.9,w-.2),2.7,AUS.lobby[0],y);continue}
      if(i===tuer){const y=hoch(t-.7,t+.7)+.08;kleben(t,1.4,2.45,AUS.tuer[(o.farbe||0)&3],y);if(y-tief(t-.9,t+.9)<.5){stufe(t,1.8,.7,y);stufe(t,2.2,1,y-.17,'#bdb2a5')}else stufe(t,1.7,.36,y);continue}
      if(lad){const y=hoch(t-1.4,t+1.4)+.05;kleben(t,2.8,2.6,AUS.laden[o.laden],y);stufe(t,2.8,.14,y);for(let q=0;q<5;q++){const a=t-1.4+q*.56,A=acc(mx,mz,'d');quad(A,at(a,y+2.05,1.1),at(a+.56,y+2.05,1.1),at(a+.56,y+2.5,.08),at(a,y+2.5,.08),q&1?'#fff6e6':['#d9543f','#3f8f86','#7a5aa0'][o.laden]);quad(A,at(a,y+1.86,1.1),at(a+.56,y+1.86,1.1),at(a+.56,y+2.05,1.1),at(a,y+2.05,1.1),q&1?'#efe4d2':shade(['#d9543f','#3f8f86','#7a5aa0'][o.laden],.88))}continue}
      if(p>2.75&&w>2.6&&o.strasse&&R()<.55){const y=hoch(t-1.25,t+1.25)+.05;kleben(t,2.4,2.4,wahl(AUS.garage),y);stufe(t,2.4,.12,y)}
      else if(p>1.25&&R()<.8){const y=G[i]+.35+Math.max(0,p-2.2)*.5;kleben(t,1.05,.62,wahl(AUS.keller),y)}}
    // Weicher Schatten in der Kehle zwischen Wand und Boden
    if(o.schatten!==false){const S=acc(mx,mz,'k'),L=o.auf===undefined?teile(ax,az,bx,bz,l):[0,l];for(let i=1;i<L.length;i++){const a=L[i-1],b=L[i],ga=H(a),gb=H(b);if(Math.min(ga,gb)>y1-.25)continue;const h=1.5,d=o.auf===undefined?1.9:1.1,
        B2=(t,q)=>o.auf===undefined?boden(ax+ex*t+nx*q,az+ez*t+nz*q)+.06:o.auf+.06;S.streifen(at(a,ga-.1,.09),at(b,gb-.1,.09),at(b,Math.min(y1,gb+h),.09),at(a,Math.min(y1,ga+h),.09),.34);S.streifen(at(a,B2(a,.05),.05),at(b,B2(b,.05),.05),at(b,B2(b,d),d),at(a,B2(a,d),d),.4)}}
    // Für Erker: freie Höhe an einer Stelle
    return{at,oben,ETAGE,hoch,teil:(t,b,d,r,i)=>acc(mx,mz,'f').teil(at(t-b/2,oben-(r+1)*ETAGE,d),at(t+b/2,oben-(r+1)*ETAGE,d),at(t+b/2,oben-r*ETAGE,d),at(t-b/2,oben-r*ETAGE,d),(i+.02)/8,1-(stil+1)/8,(i+.98)/8,1-stil/8,k),nx,nz}}}
