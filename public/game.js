// Das Spiel: Bild, Ton, Steuerung, Menüs. Strecke und Physik stehen in sim.js.
import {ROOMS,START,LEN,GLASS,FINISH,at,roomAt,blend,hwAt,yAt,HALL,STAIR,CANT,SERV,STR,BR,outer,laneOf,lim,PANES,deckH,WAYS,DT,G,newRun,floorAt,ids,drive,enc,cx,cz,ch,C,setCourse,courseOf,botRun,resim,clamp,lerp,ease,rng} from './sim.js';
import {OPT,LOCK,FEAT,LK,owns} from './items.js';
import * as T from './three.module.min.js';
/* ---------- Helfer ---------- */
const $=i=>document.getElementById(i);
const fmt=t=>t.toFixed(2).replace('.',',');
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const coarse=matchMedia('(pointer:coarse)').matches;
const num=d=>d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate();
const P=(s,x,y,o=new T.Vector3())=>{const h=at(ch,s);return o.set(at(cx,s)-Math.cos(h)*x,y,at(cz,s)+Math.sin(h)*x)};
const read=(k,d=null)=>{try{return localStorage.getItem(k)??d}catch(e){return d}},write=(k,v)=>{try{v===null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch(e){}};

/* ---------- Verbindung zum Server ---------- */
let CODE=read('feierabend:code');
async function api(path,{method='GET',body,ms=9000}={}){const a=new AbortController,t=setTimeout(()=>a.abort(),ms);
  try{const q=await fetch('/api'+path,{method,signal:a.signal,cache:'no-store',headers:{...(CODE?{authorization:'Bearer '+CODE}:{}),...(body?{'content-type':'application/json'}:{})},body:body?JSON.stringify(body):undefined}),o=await q.json().catch(()=>({}));
    if(!q.ok)throw Object.assign(new Error(o.why||q.status),{status:q.status,why:o.why});return o}finally{clearTimeout(t)}}
// Der Tag kommt vom Server, damit alle dieselbe Strecke fahren. Ohne Netz zählt die Berliner Uhrzeit.
const berlin=()=>{const p=Object.fromEntries(new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Berlin',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date()).map(x=>[x.type,+x.value]));return p.year*1e4+p.month*100+p.day};
// Reel-Studio: /?reel zeigt heute, /?reel=gestern den Vortag
const REEL=new URLSearchParams(location.search).get('reel');
const [first]=await Promise.all([api(REEL==='gestern'?'/yesterday':'/day',{ms:5000}).catch(()=>null),Promise.race([Promise.all(['800 40px "Barlow Condensed"','700 16px Barlow'].map(f=>document.fonts.load(f))).catch(()=>{}),new Promise(r=>setTimeout(r,2500))])]);
const DAY=first?.day||berlin(),ENDS=first?Date.now()+first.left*1000:0,over=()=>ENDS?Date.now()>ENDS+1500:berlin()!==DAY;
const TRACK=courseOf(DAY),bot=botRun(DAY,TRACK);setCourse(TRACK.c);

/* ---------- Speicher nur in diesem Browser ---------- */
const KEY='feierabend:3:'+DAY;let save={tries:0,best:null,rec:null,splits:null,ways:[],up:null};
try{save=Object.assign(save,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){}
try{for(const k of Object.keys(localStorage)){const m=/^feierabend:\d:(\d{8})$/.exec(k);if(m&&k!==KEY&&REEL===null)localStorage.removeItem(k)}}catch(e){}
const store=()=>{try{localStorage.setItem(KEY,JSON.stringify(save))}catch(e){}};

const FOAM=[['#ffffff'],['#fff6e0','#c99a6a','#8a5532'],['#d9772e','#e0a83a','#7f9a45','#b5502a'],['#dd2a1e','#c41f16'],['#ff5fa2','#ffd23f','#4fc3f7','#7ed957','#b388ff','#ffffff'],['#e8352a','#f58a2e','#ffd93b','#5cc26a','#4a9be0','#7a5fd0','#d966b0']];
// Fortschritt: an welchen Tagen gefahren, längste Serie, Leistungen
let prog={days:[],max:0,bot:0,ways:0,boss:0};
const asDay=n=>new Date(n/1e4|0,(n/100|0)%100-1,n%100,12),before=n=>{const d=asDay(n);d.setDate(d.getDate()-1);return num(d)};
const runTo=d=>{let n=0;const S=new Set(prog.days);while(S.has(d)){n++;d=before(d)}return n};
const streak=()=>runTo(prog.days.includes(DAY)?DAY:before(DAY));
function merge(o){if(!o||typeof o!=='object')return;const ok=n=>Number.isInteger(n)&&n>20260101&&n<=DAY;prog.days=[...new Set([...prog.days,...(Array.isArray(o.days)?o.days:[])])].filter(ok).sort((a,b)=>a-b).slice(-90);
  for(const k of['max','bot','ways','boss'])prog[k]=Math.max(prog[k],Number.isFinite(o[k])?o[k]:0);for(const d of prog.days)prog.max=Math.max(prog.max,runTo(d))}
try{merge(JSON.parse(localStorage.getItem('feierabend:prog')||'{}'))}catch(e){}if(save.tries>0)merge({days:[DAY]});
const keepProg=()=>{try{localStorage.setItem('feierabend:prog',JSON.stringify(prog))}catch(e){}};
const owned=(k,i)=>owns(prog,k,i),YDAY=before(DAY);
// Der Server hat das letzte Wort über den Fortschritt
const adopt=m=>{if(!m)return;prog={days:m.days,max:m.max,boss:m.boss,bot:m.bot,ways:m.ways};keepProg()};
if(first?.me)adopt(first.me);else if(first&&CODE&&REEL===null){CODE=null;write('feierabend:code',null)}
const ITEMS=Object.entries(LOCK).flatMap(([k,v])=>Object.entries(v).map(([i,l])=>({k,i:+i,name:OPT[k][i],...l})));
let news=[];function earn(o){const had=ITEMS.filter(x=>owned(x.k,x.i));merge({...o,days:[...prog.days,DAY]});news.push(...ITEMS.filter(x=>owned(x.k,x.i)&&!had.includes(x)));keepProg()}
let rival=null;const PLAIN=Object.fromEntries(LK.map(k=>[k,0])),INTERN={...PLAIN,extra:2,shirt:1,face:0};
let look={name:'',...PLAIN};
if(first?.me&&!read('feierabend:look')){LK.forEach((k,i)=>look[k]=first.me.look[i]||0);look.name=first.me.name}
try{const l=JSON.parse(localStorage.getItem('feierabend:look')||'{}');for(const k in OPT)if(l[k]>=0&&l[k]<OPT[k].length&&owned(k,l[k]|0))look[k]=l[k]|0;if(typeof l.name==='string')look.name=l.name.slice(0,14)}catch(e){}
const keepLook=()=>{try{localStorage.setItem('feierabend:look',JSON.stringify(look))}catch(e){}};

/* ---------- 3D-Aufbau ---------- */
const rend=new T.WebGLRenderer({canvas:$('view'),antialias:true,powerPreference:'high-performance'});
rend.outputColorSpace=T.SRGBColorSpace;
const scene=new T.Scene(),cam=new T.PerspectiveCamera(70,1,.1,420);
scene.fog=new T.Fog('#f2c79a',28,125);
const hemi=new T.HemisphereLight('#fff6e8','#b98f86',2.1),sun=new T.DirectionalLight('#ffe2b8',1.7);sun.position.set(-.5,1,-.65);scene.add(hemi,sun);
const solid=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),glow=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
const base={box:new T.BoxGeometry(1,1,1),cyl:new T.CylinderGeometry(.5,.5,1,10),cone:new T.ConeGeometry(.5,1,7),ball:new T.IcosahedronGeometry(.5,1),taper:new T.CylinderGeometry(.35,.5,1,8)};
for(const k in base)if(base[k].index)base[k]=base[k].toNonIndexed();
const col={};const rgb=c=>col[c]||(col[c]=new T.Color(c));
const va=new T.Vector3(),vb=new T.Vector3(),vc=new T.Vector3(),vn=new T.Vector3();
class Acc{constructor(){this.p=[];this.n=[];this.c=[]}
  tri(a,b,c,k1,k2=k1,k3=k1){vn.copy(b).sub(a).cross(vb.copy(c).sub(a)).normalize();
    this.p.push(a.x,a.y,a.z,b.x,b.y,b.z,c.x,c.y,c.z);for(let i=0;i<3;i++)this.n.push(vn.x,vn.y,vn.z);for(const k of[k1,k2,k3])this.c.push(k.r,k.g,k.b)}
  geo(g,m,c){const q=g.attributes.position,k=rgb(c),v=[new T.Vector3,new T.Vector3,new T.Vector3];
    for(let i=0;i<q.count;i+=3){for(let j=0;j<3;j++)v[j].fromBufferAttribute(q,i+j).applyMatrix4(m);this.tri(v[0],v[1],v[2],k)}}
  mesh(mat){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(this.n,3));g.setAttribute('color',new T.Float32BufferAttribute(this.c,3));return new T.Mesh(g,mat)}}
const chunks={};const acc=(s,g)=>{const k=(s/45|0)+(g?'g':'s');return chunks[k]||(chunks[k]=new Acc)};
const quad=(A,a,b,c,d,lo,hi=lo)=>{A.tri(a,b,c,rgb(lo),rgb(lo),rgb(hi));A.tri(a,c,d,rgb(lo),rgb(hi),rgb(hi))};
const mk=()=>new T.Matrix4(),eu=new T.Euler(),qq=new T.Quaternion();
const mat4=(p,s,r=[0,0,0])=>mk().compose(new T.Vector3(...p),qq.setFromEuler(eu.set(...r)),new T.Vector3(...s)).clone();
// Teil in lokalen Koordinaten (x nach links, z nach vorn) an Streckenpunkt setzen
function placer(s,x,y,yaw=0){const o=P(s,x,y),F=mk().makeRotationY(at(ch,s)+yaw).setPosition(o);
  return (g,p,sz,c,r,gl)=>acc(s,gl).geo(base[g],F.clone().multiply(mat4(p,sz,r)),c)}
function text(str,w,h,bg,fg,size=.62){const c=document.createElement('canvas');c.height=128;c.width=Math.round(128*w/h);const g=c.getContext('2d');
  if(bg){g.fillStyle=bg;g.fillRect(0,0,c.width,c.height)}g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';let f=128*size;do{g.font=`800 ${f}px "Barlow Condensed","Arial Narrow",sans-serif`;f-=3}while(g.measureText(str).width>c.width*.92&&f>10);g.fillText(str,c.width/2,68);
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:t,transparent:!bg}))}
function sign(str,s,x,y,w,h,bg,fg,face){const m=text(str,w,h,bg,fg);P(s,x,y,m.position);m.rotation.y=at(ch,s)+(face==='wallR'?Math.PI/2:face==='wallL'?-Math.PI/2:Math.PI);scene.add(m);return m}

function chev(s,x,h,c,w=1.1){const A=acc(s);for(const m of[-1,1])quad(A,P(s,x,h(s)),P(s+.5,x,h(s+.5)),P(s-.1,x+m*w,h(s-.1)),P(s-.6,x+m*w,h(s-.6)),c)}
function buildRooms(){
  const R=rng(DAY);
  for(const r of ROOMS){const out=r.id==='street',st=r.id==='stairs';
    for(let s=r.s0;s<Math.min(r.s1,LEN-3);s+=2){const e=Math.min(s+2,r.s1),w0=hwAt(s),w1=hwAt(e),y0=yAt(s),y1=yAt(e),A=acc(s);
      // Boden
      const n=out?1:Math.max(4,Math.round(r.hw)),flat=y0===y1;
      if(st&&!flat||out&&!flat){ if(!out)for(let q=s;q<e;q++){const t=yAt(q+.5)+.02;quad(A,P(q,-w0,t),P(q,w0,t),P(q+1,w0,t),P(q+1,-w0,t),r.a);quad(A,P(q+1,-w0,t),P(q+1,w0,t),P(q+1,w0,yAt(q+1.5)),P(q+1,-w0,yAt(q+1.5)),'#7d6a63');quad(A,P(q+.82,-w0,t+.01),P(q+.82,w0,t+.01),P(q+1,w0,t+.01),P(q+1,-w0,t+.01),'#f3c23c')} }
      else for(let i=0;i<n;i++){const a=-1+2*i/n,b=-1+2*(i+1)/n,c=(i+(s>>1))%2?r.a:r.b,ext=out?1.0:1;
        quad(A,P(s,a*w0*ext,y0),P(s,b*w0*ext,y0),P(e,b*w1*ext,y1),P(e,a*w1*ext,y1),c)}
      if(out){ if(!flat)continue;
        for(const d of[-1,1]){quad(A,P(s,d*w0,y0),P(s,d*w0,y0+.22),P(e,d*w1,y1+.22),P(e,d*w1,y1),'#cdbbae');quad(A,P(s,d*w0,y0+.22),P(s,d*(w0+34),y0+.22),P(e,d*(w1+34),y1+.22),P(e,d*w1,y1+.22),'#c9a793')}
        if((s>>1)%4<2)for(const d of[-1,1])quad(A,P(s,d*2.5-.09,y0+.02),P(s,d*2.5+.09,y0+.02),P(e,d*2.5+.09,y1+.02),P(e,d*2.5-.09,y1+.02),'#f6e6d2');
        continue}
      // Wände und Decke
      const t0=blend(s,'top')||r.top,t1=blend(e,'top')||r.top,h0=r.id==='lobby'&&s>r.s1-10?r.top:t0,h1=r.id==='lobby'&&e>r.s1-10?r.top:t1;
      for(const d of[-1,1]){
        const br=BR.find(b=>b.side===d&&s>=b.s0&&s<b.s1);
        if(br&&(s<br.a||s>=br.b)){quad(A,P(s,d*w0,y0+br.top),P(e,d*w1,y1+br.top),P(e,d*w1,y1+h1),P(s,d*w0,y0+h0),r.wall);continue}
        quad(A,P(s,d*w0,y0),P(e,d*w1,y1),P(e,d*w1,y1+.55),P(s,d*w0,y0+.55),r.base);
        quad(A,P(s,d*w0,y0+.55),P(e,d*w1,y1+.55),P(e,d*w1,y1+h1),P(s,d*w0,y0+h0),r.wall);
        if(br)continue;
        const win=(r.id==='office'&&d<0)||r.id==='lobby'||(r.id==='canteen'&&d>0);
        if(win&&(s-r.s0)%6<4&&s>r.s0+8&&e<r.s1-8){const i=.05,lo=.9,hi=r.top-.7,g=acc(s,1);
          quad(g,P(s,d*(w0-i),y0+lo),P(e,d*(w1-i),y1+lo),P(e,d*(w1-i),y1+hi),P(s,d*(w0-i),y0+hi),'#ff8d5c','#ffe0a0');
          const b=lo+.5+R()*(hi-lo)*.5,i2=.08;quad(g,P(s+.2,d*(w0-i2),y0+lo),P(s+1.5,d*(w0-i2),y0+lo),P(s+1.5,d*(w0-i2),y0+b),P(s+.2,d*(w0-i2),y0+b),'#b9596a')}
        if(r.id==='server'&&s>r.s0+8&&e<r.s1-6){const g=acc(s,1);quad(A,P(s+.1,d*(w0-.12),y0+.1),P(e-.1,d*(w1-.12),y1+.1),P(e-.1,d*(w1-.12),y1+3.2),P(s+.1,d*(w0-.12),y0+3.2),'#16223d');
          for(let j=0;j<5;j++){const q=s+.3+R()*1.2,h=.5+j*.55;quad(g,P(q,d*(w0-.16),y0+h),P(q+.35,d*(w0-.16),y0+h),P(q+.35,d*(w0-.16),y0+h+.08),P(q,d*(w0-.16),y0+h+.08),R()<.75?'#59f0d2':'#ff6a4a')}}
        if(r.id==='hall'&&(s-r.s0)%14===6){const g=(m,n,h,c,i)=>quad(A,P(s+m,d*(w0-i),y0),P(s+n,d*(w0-i),y0),P(s+n,d*(w0-i),y0+h),P(s+m,d*(w0-i),y0+h),c);g(0,1.9,2.7,'#c98b52',.05);g(.15,1.75,2.55,'#e2a566',.08);g(.3,.45,1.25,'#5b3a26',.1)}
        if(st)quad(A,P(s,d*(w0-.12),y0+1.1),P(e,d*(w1-.12),y1+1.1),P(e,d*(w1-.12),y1+1.25),P(s,d*(w0-.12),y0+1.25),'#fff1d8')}
      quad(A,P(s,-w0,y0+h0),P(s,w0,y0+h0),P(e,w1,y1+h1),P(e,-w1,y1+h1),r.id==='server'?'#1b2948':'#e8d8c4');
      if((s-r.s0)%8===2){const g=acc(s,1),c=r.id==='server'?'#7fd9ff':'#fffbe9';for(const d of r.hw>5?[-.5,.5]:[0])quad(g,P(s,d*w0-1,y0+h0-.04),P(s,d*w0+1,y0+h0-.04),P(e,d*w1+1,y1+h1-.04),P(e,d*w1-1,y1+h1-.04),c)}
    }
    // Türrahmen und Raumschild
    if(r.s0>0&&!out){const s=r.s0,w=hwAt(s),t=blend(s,'top'),f=placer(s,0,yAt(s));f('box',[w-.1,t/2,0],[.35,t,.5],r.base);f('box',[-w+.1,t/2,0],[.35,t,.5],r.base);f('box',[0,t-.35,0],[2*w,.7,.5],r.base);sign(r.name,s-.3,0,yAt(s)+t-.36,3.4,.56,r.base,r.id==='canteen'||r.id==='server'?'#2a1c2b':'#fff6e6')}
  }
  // Seitenräume
  for(const b of BR){const d=b.side,w=hwAt(b.a),mid=w+.2+b.W/2;
    for(let s=b.s0;s<b.s1;s+=2){const e=s+2,A=acc(s),y0=yAt(s),y1=yAt(e),sep=s>=b.a&&s<b.b,i=sep?w+.4:w,o0=w+outer(b,s),o1=w+(e>=b.s1?0:outer(b,e)),n=3;
      for(let j=0;j<n;j++){const u=j/n,v=(j+1)/n,X=(o,t)=>d*lerp(i,Math.max(i,o),t);quad(A,P(s,X(o0,u),y0),P(s,X(o0,v),y0),P(e,X(o1,v),y1),P(e,X(o1,u),y1),(j+(s>>1))%2?b.fa:b.fb)}
      quad(A,P(s,d*o0,y0),P(e,d*o1,y1),P(e,d*o1,y1+.5),P(s,d*o0,y0+.5),b.base);quad(A,P(s,d*o0,y0+.5),P(e,d*o1,y1+.5),P(e,d*o1,y1+b.top),P(s,d*o0,y0+b.top),b.wall);
      quad(A,P(s,d*i,y0+b.top),P(s,d*o0,y0+b.top),P(e,d*o1,y1+b.top),P(e,d*i,y1+b.top),'#d9c6b2');
      if(sep){quad(A,P(s,d*i,y0),P(e,d*i,y1),P(e,d*i,y1+b.top),P(s,d*i,y0+b.top),b.wall);if((s-b.a)%8===4)quad(acc(s,1),P(s,d*mid-.8,y0+b.top-.04),P(s,d*mid+.8,y0+b.top-.04),P(e,d*mid+.8,y1+b.top-.04),P(e,d*mid-.8,y1+b.top-.04),'#fffbe9');
        if(b.boost&&(s-b.a)%4===0)chev(s+1,d*mid,q=>yAt(q)+.04,'#f39a2c',.9)}}
    for(const q of[b.a,b.b]){const y=yAt(q);quad(acc(q),P(q,d*w,y),P(q,d*(w+.4),y),P(q,d*(w+.4),y+b.top),P(q,d*w,y+b.top),'#f3c23c')}
    const q=b.s0+9;sign(b.name,q,d*(w+outer(b,q)/2),yAt(q)+b.top-.32,Math.min(3,b.W-.5),.56,'#f3c23c','#2a1c2b');
    for(const k of[15,10,5]){const q=b.s0-k,A=acc(q),y=yAt(q)+.03,x=w-1.5;for(const m of[-1,1])quad(A,P(q,d*(x+.9),y),P(q,d*(x+.45),y),P(q+m*.9,d*(x-.45),y),P(q+m*.9,d*x,y),'#e02b20')}}
  { const f=placer(BR[0].a+31,ROOMS[1].hw+BR[0].W-.3,0);f('box',[0,1.9,0],[.1,1.1,2.4],'#fff6e6');f('box',[.06,1.9,0],[.06,.8,2],'#e0793f') }
  { const w=hwAt(0);quad(acc(0),P(0,-w,0),P(0,w,0),P(0,w,4.8),P(0,-w,4.8),'#f0a05f');
    const f=placer(0,0,0);f('box',[0,1.5,.1],[5,2.2,.1],'#fffaf0');f('box',[-1.2,1.7,.17],[1.6,.9,.04],'#8fc7b0');f('box',[1,1.9,.17],[1.4,.12,.04],'#e02b20');f('box',[1,1.6,.17],[1.4,.12,.04],'#5b2436');f('box',[1,1.3,.17],[.9,.12,.04],'#5b2436') }
  // Stockwerkszahlen
  [['7',ROOMS[0].s0+30],['6',ROOMS[2].s0+5],['4',ROOMS[2].s0+38],['2',ROOMS[2].s0+74]].forEach(([n,s])=>sign(n,s,hwAt(s)-.07,yAt(s)+2.6,2.6,2.6,'',n==='7'?'#e0793f':'#ffe3c4','wallR'));
  { const s=ROOMS[2].s0+111;sign('Noch 1 Stock',s,hwAt(s)-.09,yAt(s)+2.6,4,1.1,'','#ffe3c4','wallR') }
  sign('Heute: Gemüseauflauf',ROOMS[3].s0+30,-hwAt(ROOMS[3].s0+30)+.08,yAt(ROOMS[3].s0+30)+2.7,6,1.2,'#2a3b38','#fff6e6','wallL');
  // Fassade, Häuser, Himmel
  { const s=GLASS+1.2,y=yAt(GLASS),w=ROOMS[5].hw,f=placer(s,0,y);
    f('box',[0,20,0],[60,24,.6],'#c96a4b');for(const d of[-1,1]){f('box',[d*(w+11.6),4,0],[23,8,.6],'#c96a4b');f('box',[d*18.5,-4,0],[23+0,9,.6],'#a94f3a')}f('box',[0,-3.6,0],[60,7.2,.5],'#a94f3a');
    for(let i=-5;i<6;i++)for(let j=0;j<4;j++)f('box',[i*4.6,11+j*4,.35],[2.6,2.2,.1],(i*j)%3?'#ffd98f':'#7d3f4c',[0,0,0],1) }
  const S=ROOMS[6],y=yAt(S.s0+10);
  for(const d of[-1,1])for(let s=S.s0+6;s<LEN-6;){const w=11+R()*9,h=10+R()*18,c=['#b8596a','#d9785a','#8a4d6b','#e59a6a'][R()*4|0],f=placer(s+w/2,d*(20+R()*3),y);f('box',[0,h/2,0],[12,h,w-1],c);f('box',[0,h+.3,0],[12.8,.6,w-.4],'#5b2f4d');
    for(let a=0;a<(w/3.2|0);a++)for(let b=0;b<(h/3.4|0);b++)f('box',[d*6.05,2.2+b*3.2,-w/2+2.2+a*3],[.1,1.5,1.3],R()<.45?'#ffe39c':'#5f3558',[0,0,0],1);s+=w}
  for(let s=S.s0+20;s<LEN-10;s+=24)for(const d of[-1,1]){const f=placer(s,d*9.2,y+.2);f('cyl',[0,2.6,0],[.16,5.2,.16],'#4a3550');f('box',[d*.8,5.2,0],[1.7,.14,.2],'#4a3550');f('box',[d*1.4,5.08,0],[.7,.12,.3],'#fff3c4',[0,0,0],1);
    const g=placer(s+12,d*10,y+.2);g('cyl',[0,1,0],[.3,2,.3],'#6b4038');g('ball',[0,3.1,0],[2.8,3,2.8],'#5d8a5a');g('ball',[.6,3.9,.3],[1.8,1.8,1.8],'#78a566')}
  { const f=placer(FINISH,0,y);for(const d of[-1,1])f('box',[d*8,3.2,0],[.8,6.4,.8],'#e02b20');f('box',[0,6,0],[17,1.9,.5],'#e02b20');sign('FEIERABEND',FINISH-.3,0,y+6,11,1.7,'#e02b20','#fff6e6');
    for(let i=0;i<16;i++)for(let j=0;j<2;j++){const x=-7.6+i*.95;quad(acc(FINISH),P(FINISH+j,x,y+.03),P(FINISH+j,x+.95,y+.03),P(FINISH+j+1,x+.95,y+.03),P(FINISH+j+1,x,y+.03),(i+j)%2?'#fff6e6':'#2a1c2b')} }
  { const g=new T.SphereGeometry(390,24,14),c=[],q=g.attributes.position,a=rgb('#ff9a63'),b=rgb('#ffd08a'),t=rgb('#c77aa0');for(let i=0;i<q.count;i++){const h=clamp(q.getY(i)/390,0,1),k=h<.16?a.clone().lerp(b,h/.16):b.clone().lerp(t,clamp((h-.16)/.6,0,1));c.push(k.r,k.g,k.b)}
    g.setAttribute('color',new T.Float32BufferAttribute(c,3));sky=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.BackSide,fog:false,depthWrite:false}));sky.renderOrder=-1;scene.add(sky);
    const d=new T.Mesh(new T.CircleGeometry(26,28),new T.MeshBasicMaterial({color:'#fff0bd',fog:false,depthWrite:false})),h=at(ch,FINISH);d.position.set(Math.sin(h)*370,52,Math.cos(h)*370);d.rotation.y=h+Math.PI;sky.add(d) }
}
let sky;
const human=(f,x,z,suit,shirt,hair,arms=1)=>{f('box',[x-.14,.42,z],[.2,.84,.24],suit);f('box',[x+.14,.42,z],[.2,.84,.24],suit);f('box',[x,1.13,z],[.54,.62,.3],suit);f('box',[x,1.2,z-.16],[.18,.46,.02],shirt);f('box',[x,1.14,z-.18],[.07,.4,.02],'#e02b20');f('box',[x,1.62,z],[.28,.32,.28],'#f0b48c');f('box',[x,1.8,z+.02],[.32,.12,.32],hair);if(arms){f('box',[x,1.16,z-.22],[.7,.15,.16],suit);for(const d of[-1,1])f('box',[x+d*.33,1.28,z-.06],[.15,.34,.2],suit)}};
const DRAW={
 desk(f,R){f('box',[0,.74,0],[2.3,.09,1.2],'#e9b878');for(const d of[-1,1])f('box',[d*1.05,.36,0],[.08,.72,1.1],'#fff4e2');f('box',[0,.95,.58],[2.3,.75,.06],R()<.5?'#e0793f':'#5b7fa6');f('box',[.3,1.03,.2],[.72,.44,.05],'#2a2433');f('box',[.3,1.03,.17],[.64,.36,.02],'#a8e4ef',[0,0,0],1);f('box',[.3,.82,.2],[.1,.12,.1],'#2a2433');f('box',[.3,.8,-.18],[.6,.03,.2],'#fff4e2');f('cyl',[-.6,.86,-.1],[.14,.16,.14],'#e02b20');f('box',[-.7,.82,.25],[.4,.08,.3],'#fff')},
 plant(f){f('taper',[0,.3,0],[.75,.6,.75],'#fff1dc',[Math.PI,0,0]);f('cyl',[0,.8,0],[.1,.6,.1],'#7a4b32');for(let i=0;i<7;i++){const a=i*.9;f('cone',[Math.cos(a)*.3,1.15+i%3*.2,Math.sin(a)*.3],[.36,.95,.14],i%2?'#4f8f56':'#3c7a4c',[Math.sin(a)*.7,a,-Math.cos(a)*.7])}},
 copier(f){f('box',[0,.5,0],[1.35,1,1.05],'#f4ece0');f('box',[0,1.08,0],[1.4,.16,1.1],'#8b8494');f('box',[0,1.2,.1],[1.2,.1,.8],'#f4ece0');f('box',[-.45,1.19,-.42],[.4,.06,.2],'#7fe0c8',[0,0,0],1);f('box',[0,.35,-.54],[1.1,.2,.03],'#c9bfb6');f('box',[0,.68,-.54],[1.1,.2,.03],'#c9bfb6');f('box',[.85,.8,0],[.45,.05,.6],'#c9bfb6');f('box',[.85,.85,0],[.32,.05,.44],'#fff')},
 cooler(f){f('box',[0,.5,0],[.62,1,.62],'#fff4e6');f('box',[0,.72,-.32],[.36,.3,.03],'#8b8494');f('cyl',[0,1.32,0],[.54,.6,.54],'#7cc7e8');f('cyl',[0,1.02,0],[.3,.08,.3],'#4a9cc4')},
 cart(f){f('box',[0,.35,0],[.85,.5,1.5],'#f3c23c');f('box',[0,.95,.45],[.8,.7,.5],'#4a7fb5');f('cyl',[-.2,.85,-.35],[.42,.5,.42],'#e02b20');f('cyl',[.15,1.05,-.3],[.05,1.5,.05],'#c98b52',[.2,0,.1]);f('box',[.02,1.75,-.45],[.5,.16,.14],'#fff')},
 boss(f){human(f,0,0,'#3b3350','#fff6e6','#9a8f9c')},
 table(f,R){f('cyl',[0,.76,0],[1.9,.08,1.9],'#fff8ea');f('cyl',[0,.38,0],[.16,.76,.16],'#6d5d70');f('cyl',[0,.04,0],[.9,.06,.9],'#6d5d70');f('box',[.3,.83,-.2],[.62,.05,.42],'#e0793f');f('cyl',[.3,.88,-.2],[.32,.05,.32],'#fff');f('cyl',[-.4,.92,.2],[.15,.24,.15],'#7cc7e8');for(const a of[.6,2.6,4.6])f('cyl',[Math.cos(a)*.95,.25,Math.sin(a)*.95],[.42,.5,.42],'#e02b20')},
 trolley(f){for(const d of[-1,1])f('box',[d*.75,.95,0],[.08,1.7,1],'#a9a3b0');for(let i=0;i<4;i++){f('box',[0,.4+i*.42,0],[1.5,.05,1],'#cfc8d2');f('box',[0,.47+i*.42,-.1],[1.1,.08,.7],i%2?'#e0793f':'#3f8f86')}},
 rack(f,R){f('box',[0,1.2,0],[2,2.4,1.2],'#101a31');for(let i=0;i<6;i++){f('box',[0,.35+i*.34,-.61],[1.8,.24,.04],'#273a61');for(let j=0;j<4;j++)f('box',[-.7+j*.24,.35+i*.34,-.64],[.1,.07,.02],R()<.7?'#59f0d2':'#ffb04a',[0,0,0],1)}},
 box(f){f('box',[0,.36,0],[1.2,.72,1.1],'#d39a5c');f('box',[0,.73,0],[.2,.02,1.12],'#f0d3a0');f('box',[.1,1,.05],[.9,.55,.8],'#c4884b',[0,.3,0]);f('box',[-.1,.4,-.56],[.5,.2,.02],'#8a5a2f')},
 sofa(f){f('box',[0,.35,0],[2.6,.42,1.1],'#3f8f86');f('box',[0,.72,.42],[2.6,.6,.3],'#347a72');for(const d of[-1,1])f('box',[d*1.2,.5,0],[.25,.6,1.1],'#347a72');f('box',[.5,.68,.1],[.5,.4,.2],'#f3c23c',[.3,0,.2])},
 desk2(f){f('box',[0,.55,0],[3.1,1.1,1.1],'#5b2436');f('box',[0,1.13,0],[3.3,.1,1.35],'#fff4e2');f('box',[0,.6,-.57],[2.4,.12,.03],'#ffb35c');f('box',[-.8,1.4,.1],[.6,.42,.05],'#2a2433');f('cyl',[.9,1.25,-.2],[.2,.1,.2],'#f3c23c')},
 car(f,R){const c=['#e7b13a','#4a8f9c','#f4ece0','#7c4f86'][R()*4|0];f('box',[0,.58,0],[1.9,.55,4.2],c);f('box',[0,1.08,.15],[1.6,.55,2.1],'#3a3048');f('box',[0,1.38,.15],[1.62,.08,1.9],c);for(const d of[-1,1])for(const e of[-1.3,1.3])f('cyl',[d*.88,.33,e],[.66,.24,.66],'#231a28',[0,0,Math.PI/2]);for(const d of[-1,1])f('box',[d*.68,.66,-2.12],[.4,.16,.04],'#ff4a3a',[0,0,0],1);f('box',[0,.5,-2.12],[.55,.16,.04],'#fff')},
 bin(f){f('cyl',[0,.5,0],[.72,1,.72],'#3f8f86');f('cyl',[0,1.04,0],[.8,.12,.8],'#2f6f68');f('box',[0,.75,-.35],[.4,.14,.06],'#1d3b39')},
 scooter(f){f('box',[0,.2,0],[.2,.08,1.2],'#59c77a');for(const e of[-.65,.65])f('cyl',[0,.15,e],[.3,.09,.3],'#231a28',[0,0,Math.PI/2]);f('cyl',[0,.7,.62],[.07,1.1,.07],'#231a28');f('box',[0,1.22,.6],[.6,.06,.06],'#231a28')}
};
const shade='#2b2030';
function buildObstacles(){const R=rng(DAY+7);
  const dark=new Acc;
  for(const o of C.obs){const y=yAt(o.s),yaw=['desk','table','plant','boss','copier','box'].includes(o.k)?(R()-.5)*.25:0;DRAW[o.k](placer(o.s,o.x,y,yaw),R);
    const a=o.hs+.22,b=o.hx+.18,h=y+.012;quad(dark,P(o.s-a,o.x-b,h),P(o.s-a,o.x+b,h),P(o.s+a,o.x+b,h),P(o.s+a,o.x-b,h),shade);
    if(o.k==='boss'&&R()<.75){const m=text(['Kurz Zeit?','Meeting?','Schon weg?','Nur 5 Minuten!'][R()*4|0],1.9,.52,'#fff',"#2a1c2b",.7);P(o.s,o.x,y+2.35,m.position);m.rotation.y=at(ch,o.s)+Math.PI;scene.add(m)}}
  const dm=dark.mesh(new T.MeshBasicMaterial({color:shade,transparent:true,opacity:.28,side:T.DoubleSide,depthWrite:false}));scene.add(dm);
  const ST={table:['#d49a5e','#8a5a34'],racks:['#48689f','#1a2947'],truck:['#d3dadd','#2f7f8f'],ramp:['#d98a45','#a5663a'],rail:['#f3c23c','#c08d1c']};
  for(const d of C.decks){const w=Math.min(d.hw,hwAt(d.s0)),[ct,cs]=ST[d.style],rail=d.style==='rail',H=q=>yAt(q)+deckH(d,Math.min(q,d.s1))+.02;
    for(let q=d.s0;q<d.s1-.01;q+=1){const e=Math.min(q+1,d.s1),A=acc(q),thin=rail&&q>=d.s0+d.r,i=thin?.3:w,lo=(t,h)=>thin?h-.16:yAt(t);
      quad(A,P(q,d.x-i,H(q)),P(q,d.x+i,H(q)),P(e,d.x+i,H(e)),P(e,d.x-i,H(e)),ct);
      for(const m of[-1,1])quad(A,P(q,d.x+m*i,lo(q,H(q))),P(e,d.x+m*i,lo(e,H(e))),P(e,d.x+m*i,H(e)),P(q,d.x+m*i,H(q)),cs);
      if(thin&&(q-d.s0)%4===2)placer(q,d.x,yAt(q))('cyl',[0,.4,0],[.12,.8,.12],'#8b8494');
      if(d.style==='racks'&&d.side)for(let j=0;j<2;j++){const z=q+R()*.6,h=yAt(q)+.25+R()*.6,x=d.x-d.side*(w+.02);quad(acc(q,1),P(z,x,h),P(z+.3,x,h),P(z+.3,x,h+.08),P(z,x,h+.08),R()<.7?'#59f0d2':'#ffb04a')}
      if(d.style==='truck'&&q>=d.s0+d.r&&(q-d.s0)%5===2)placer(q,d.x-d.side*(w+.02),yAt(q))('cyl',[0,.45,0],[.9,.2,.9],'#231a28',[0,0,Math.PI/2])}
    const e=d.s1;if(!rail)quad(acc(e),P(e,d.x-w,H(e)),P(e,d.x+w,H(e)),P(e,d.x+w,yAt(e)),P(e,d.x-w,yAt(e)),cs);
    for(let q=d.s0+.8;q<d.s0+d.r-.4;q+=1.5)chev(q,d.x,t=>H(Math.max(d.s0,t))+.02,'#fff6e6',Math.min(1.1,w*.8));
    if(d.k)chev(d.s1-1.2,d.x,t=>H(t)+.02,'#e02b20',Math.min(1.1,w*.8))}
  for(const q of C.puddles){const y=yAt(q.s)+.02,A=acc(q.s,1),n=14;for(let i=0;i<n;i++){const a=i/n*6.283,b=(i+1)/n*6.283,w=t=>1+.12*Math.sin(t*3);A.tri(P(q.s,q.x,y),P(q.s+Math.cos(a)*q.hs*w(a),q.x+Math.sin(a)*q.hx*w(a),y),P(q.s+Math.cos(b)*q.hs*w(b),q.x+Math.sin(b)*q.hx*w(b),y),rgb('#c4ecf5'),rgb('#7cc7e8'),rgb('#7cc7e8'))}
    const f=placer(q.s-q.hs-.4,q.x+q.hx*.9,y);f('box',[0,.35,-.1],[.42,.75,.04],'#f3c23c',[.25,0,0]);f('box',[0,.35,.1],[.42,.75,.04],'#e0ac2a',[-.25,0,0])}
}
buildRooms();buildObstacles();
for(const k in chunks)scene.add(chunks[k].mesh(k.endsWith('g')?glow:solid));

/* ---------- Glas, Löscher zum Einsammeln ---------- */
const panes=PANES.map(g=>{const G0=new T.Group(),w=g.w,h=g.h,big=h>5,a=new T.Mesh(new T.PlaneGeometry(2*w,h),new T.MeshBasicMaterial({color:big?'#ffd9a8':'#cfeef2',transparent:true,opacity:.34,side:T.DoubleSide,depthWrite:false}));a.position.y=h/2;G0.add(a);const m=new T.MeshLambertMaterial({color:'#5b2436'});
  for(let i=-2;i<3;i+=big?1:2){const b=new T.Mesh(base.box,m);b.scale.set(.12,h,.12);b.position.set(i*w/2,h/2,0);G0.add(b)}for(const y of big?[2.7,5.4]:[1.1]){const b=new T.Mesh(base.box,m);b.scale.set(2*w,.12,.12);b.position.y=y;G0.add(b)}P(g.s,g.x,yAt(g.s),G0.position);G0.rotation.y=at(ch,g.s);scene.add(G0);return G0});
function part(G,list,mat=solid){const A=new Acc;for(const [g,p,s,c,r] of list)A.geo(base[g],mat4(p,s,r),c);const m=A.mesh(mat);G.add(m);return m}
const CAN=[['cyl',[0,.55,0],[.42,.85,.42],'#e02b20'],['ball',[0,.96,0],[.42,.3,.42],'#e02b20'],['cyl',[0,1.12,0],[.14,.18,.14],'#2a2433'],['box',[0,1.22,.08],[.1,.06,.34],'#2a2433'],['box',[0,.6,-.21],[.24,.3,.02],'#fff6e6']];
const canM=C.cans.map(c=>{const g=new T.Group();part(g,CAN);P(c.s,c.x,yAt(c.s)+c.h+.25,g.position);scene.add(g);return g});

/* ---------- Fahrer und Stuhl (Blick nach +z) ---------- */
function makeRacer(L){
  const G=()=>new T.Group(),g=G(),piv=G(),inner=G(),chair=G(),man=G(),mov=[];g.add(piv);piv.position.y=.8;piv.add(inner);inner.position.y=-.8;inner.add(chair,man);
  const is=k=>OPT[k][L[k]]??OPT[k][0],skin=is('skin'),hair=is('hair'),shirt=is('shirt'),sc=is('chair'),cut=is('cut'),ex=is('extra'),face=is('face'),fit=is('fit'),seat=is('seat'),fuel=is('fuel');
  const sub=(to,x,y,z,list,fn,mat)=>{const q=G();part(q,list,mat);q.position.set(x,y,z);to.add(q);mov.push([q,fn]);return q};
  const DK='#2f2a3d',W='#f7f4ee',GOLD='#f3c23c',GR='#aab2ba',H=Math.PI/2,both=f=>[-1,1].flatMap(f),wheels=(x,z)=>both(a=>both(b=>[['ball',[a*x,.08,b*z],[.16,.16,.16],'#15121c']]));
  /* ----- Sitz ----- */
  let gx=-.5;const c=[];
  if(seat==='Bürostuhl'){c.push(['cyl',[0,.36,0],[.1,.36,.1],'#8b8494'],['box',[0,.56,0],[.62,.12,.6],DK],['box',[0,.95,-.3],[.56,.6,.1],sc,[-.12,0,0]],['box',[0,.66,-.3],[.12,.3,.08],DK]);
    for(let i=0;i<5;i++){const a=i*Math.PI*2/5+.3;c.push(['box',[Math.sin(a)*.2,.17,Math.cos(a)*.2],[.08,.06,.42],DK,[0,a,0]],['ball',[Math.sin(a)*.4,.08,Math.cos(a)*.4],[.16,.16,.16],'#15121c'])}
    for(const d of[-1,1])c.push(['box',[d*.36,.78,0],[.07,.05,.4],DK],['box',[d*.36,.67,0],[.05,.22,.06],DK])}
  if(seat==='Klo'){c.push(['box',[0,.15,0],[.66,.06,1.15],'#c98b52'],...wheels(.26,.44),['taper',[0,.37,.05],[.5,.4,.62],W,[Math.PI,0,0]],['cyl',[0,.58,.05],[.62,.07,.74],sc],['box',[0,.86,-.42],[.6,.52,.2],W],['box',[0,1.14,-.42],[.64,.06,.25],W],['cyl',[0,1.19,-.42],[.13,.05,.13],'#8b8494'],['box',[0,.9,-.29],[.5,.56,.05],sc],['cyl',[.42,.66,-.2],[.2,.16,.2],'#fff',[0,0,H]]);
    sub(chair,.42,.58,-.28,[['box',[0,-.12,0],[.15,.34,.01],'#fff']],(q,t)=>q.rotation.x=.7+Math.sin(t*15)*.3)}
  if(seat==='Einkaufswagen'){gx=-.62;c.push(['box',[0,.44,.05],[.74,.04,1.15],GR],['cyl',[0,1.06,-.64],[.09,.86,.09],sc,[0,0,H]],...wheels(.3,.46));
    for(const d of[-1,1]){for(const y of[.56,.72,.88])c.push(['box',[d*.38,y,.05],[.03,.03,1.15],GR]);for(let i=0;i<6;i++)c.push(['box',[d*.38,.66,-.5+i*.22],[.03,.44,.03],GR]);c.push(['box',[d*.38,.98,-.6],[.04,.2,.04],GR],['box',[d*.3,.26,.46],[.05,.34,.05],GR],['box',[d*.3,.26,-.46],[.05,.34,.05],GR])}
    for(const z of[-.52,.62])for(let i=0;i<5;i++)c.push(['box',[-.3+i*.15,.66,z],[.03,.44,.03],GR]);c.push(['box',[0,.88,-.52],[.76,.03,.03],GR],['box',[0,.72,-.52],[.76,.03,.03],GR])}
  if(seat==='Omas Sessel'){gx=-.68;c.push(['box',[0,.4,0],[.9,.36,.84],sc],['box',[0,1.02,-.4],[.9,1,.2],sc],['cyl',[0,1.52,-.4],[.2,.9,.2],sc,[0,0,H]],['box',[0,1.36,-.29],[.44,.3,.03],'#fff8ea'],...wheels(.34,.32));for(const d of[-1,1])c.push(['box',[d*.44,.62,.02],[.16,.4,.8],sc],['cyl',[d*.44,.84,.02],[.22,.82,.22],sc,[H,0,0]],['box',[d*.42,1.2,-.26],[.12,.5,.24],sc],['cyl',[d*.44,.84,.44],[.14,.03,.14],'#fff8ea',[H,0,0]])}
  if(seat==='Gymnastikball'){c.push(['cyl',[0,.13,0],[.7,.08,.7],DK],...wheels(.26,.26));sub(chair,0,.42,0,[['ball',[0,0,0],[.84,.7,.84],sc],['box',[0,0,0],[.12,.69,.7],'#fff'],['ball',[-.12,0,0],[.7,.69,.82],sc],['ball',[.12,0,0],[.7,.69,.82],sc]],(q,t)=>{q.rotation.y=t*3;q.scale.y=1+Math.sin(t*16)*.05})}
  if(seat==='Badewanne'){gx=-.72;c.push(['box',[0,.3,.2],[.98,.1,1.8],W],['box',[0,.62,-.72],[1.06,.62,.1],sc,[-.15,0,0]],['box',[0,.56,1.12],[1.02,.46,.1],sc,[.15,0,0]],['cyl',[0,.8,1.2],[.07,.4,.07],GOLD],['box',[0,.98,1.12],[.07,.07,.22],GOLD]);for(const d of[-1,1]){c.push(['box',[d*.5,.56,.2],[.08,.46,1.86],sc],['cyl',[d*.52,.81,.2],[.12,1.92,.12],W,[H,0,0]]);for(const z of[-.5,.9])c.push(['ball',[d*.42,.14,z],[.24,.26,.24],GOLD])}
    c.push(['ball',[.5,.95,.75],[.18,.16,.22],GOLD],['ball',[.5,1.06,.82],[.13,.13,.13],GOLD],['cone',[.5,1.05,.91],[.07,.08,.07],'#e0793f',[H,0,0]]);
    for(let i=0;i<9;i++)c.push(['ball',[Math.sin(i*2.4)*.33,.76+i%3*.05,-.4+i*.17],[.26,.22,.26],'#fff'])}
  if(seat==='Goldthron'){gx=-.66;c.push(['box',[0,.38,0],[.86,.34,.8],GOLD],['box',[0,.6,.02],[.66,.1,.64],sc],['box',[0,1.2,-.38],[.84,1.5,.12],GOLD],['box',[0,1.15,-.31],[.6,1,.05],sc],...wheels(.34,.32));for(const x of[-.34,0,.34])c.push(['cone',[x,2.08+(x?0:.1),-.38],[.24,x?.34:.54,.16],GOLD],['ball',[x,x?2.28:2.5,-.38],[.12,.12,.12],'#e02b20']);for(const d of[-1,1])c.push(['box',[d*.42,.78,.02],[.13,.12,.76],GOLD],['ball',[d*.42,.84,.4],[.2,.2,.2],GOLD],['box',[d*.42,.6,.36],[.11,.3,.11],GOLD])}
  if(seat==='Gummiente'){gx=-.72;const Y='#ffd23f';c.push(['ball',[0,.42,.05],[1.24,.8,1.6],Y],['cone',[0,.72,-.82],[.5,.5,.24],Y,[-.8,0,0]],['cyl',[0,.7,.85],[.4,.5,.4],Y],...wheels(.34,.4));for(const d of[-1,1])c.push(['ball',[d*.6,.5,-.05],[.22,.44,.8],'#f7be1c',[.25,0,0]]);
    sub(chair,0,1.06,1.02,[['ball',[0,0,0],[.62,.58,.62],Y],['box',[0,-.05,.34],[.34,.07,.26],'#f0812f'],['box',[0,-.12,.32],[.26,.05,.2],'#d9661d'],...both(d=>[['ball',[d*.2,.1,.2],[.12,.14,.1],'#1c1720']])],(q,t)=>q.rotation.z=Math.sin(t*8)*.14)}
  part(chair,c);
  /* ----- Outfit ----- */
  let arm=shirt,thigh='#4a4468',shin='#4a4468',shoe='#5b2a1c',hatY=0,hood=false;const m=[],body=(col,s=[.46,.62,.28])=>m.push(['box',[0,.98,-.1],s,col,[.12,0,0]]);
  const tie=col=>sub(man,.12,1.3,-.12,[['box',[0,0,-.22],[.11,.03,.44],col],['box',[0,0,-.5],[.15,.03,.16],col]],(q,t)=>q.rotation.set(.35+Math.sin(t*22)*.16,Math.sin(t*17)*.25,0));
  if(fit==='Krawatte'){body(shirt);tie('#e02b20')}
  if(fit==='Hawaiihemd'){body(shirt,[.52,.64,.34]);thigh='#e9d3a2';shin=skin;shoe='#c98b52';for(const [x,y,k] of[[-.15,1.15,0],[.13,1.02,1],[-.08,.86,2],[.17,.78,0],[.02,1.22,2],[-.2,.98,1]])for(const z of[-.29,.09])m.push(['ball',[x,y,z+(1-y)*.1],[.13,.13,.04],['#ff6f61','#ffe08a','#ffffff'][k]],['ball',[x+.05,y+.05,z+(1-y)*.1],[.08,.08,.05],'#4f9a5a'])}
  if(fit==='Bademantel'){body(shirt,[.58,.68,.38]);thigh=skin;shin=skin;shoe='#f29ac0';m.push(['box',[0,.72,.02],[.6,.26,.56],shirt],['box',[.1,1.12,.1],[.07,.44,.04],'#fff',[0,0,-.4]],['box',[-.1,1.12,.1],[.07,.44,.04],'#fff',[0,0,.4]],['box',[0,.84,-.08],[.6,.07,.4],'#fff']);sub(man,.12,.84,-.3,[['box',[0,0,-.2],[.06,.03,.42],'#fff'],['box',[.1,-.04,-.16],[.06,.03,.34],'#fff']],(q,t)=>q.rotation.set(Math.sin(t*19)*.2,Math.sin(t*13)*.3,0))}
  if(fit==='Superheld'){body(shirt);thigh=shin=shirt;shoe='#e02b20';m.push(['box',[0,.72,.05],[.46,.13,.44],'#e02b20'],['ball',[0,1.08,.06],[.24,.24,.06],GOLD]);sub(man,0,1.3,-.36,[['box',[0,-.3,0],[.56,.62,.03],'#e02b20'],['box',[0,-.74,-.03],[.68,.34,.03],'#c8211a',[.12,0,0]]],(q,t)=>q.rotation.x=1.05+Math.sin(t*14)*.16)}
  if(fit==='Strickpulli'){body(shirt,[.54,.64,.36]);for(const z of[-.29,.09]){for(let i=0;i<5;i++)m.push(['box',[-.2+i*.1,1.14,z],[.07,.07,.02],i%2?'#fff':'#3f8f56',[0,0,.78]],['box',[-.2+i*.1,.84,z+.03],[.07,.07,.02],i%2?'#e02b20':'#fff',[0,0,.78]]);m.push(['cone',[0,1,z+.02],[.2,.2,.03],'#3f8f56'])}m.push(['cyl',[0,1.3,-.05],[.36,.12,.34],'#fff'])}
  if(fit==='Chefanzug'){arm=thigh=shin=DK;shoe='#15121c';body(DK,[.52,.64,.34]);m.push(['box',[0,1.08,.08],[.16,.4,.02],'#fff'],['box',[.15,1.18,.09],[.08,.05,.02],'#e02b20']);tie(GOLD)}
  if(fit==='Banane'){const Y='#ffd93b';arm=thigh=shin=skin;shoe='#fff';hood=true;hatY=.62;m.push(['cyl',[0,1.02,-.16],[.62,.86,.5],Y],['cyl',[0,1.6,-.2],[.54,.5,.44],Y,[-.1,0,0]],['cone',[0,1.98,-.27],[.46,.44,.38],Y,[-.25,0,0]],['cyl',[0,2.2,-.34],[.1,.2,.1],'#6b4a1e',[-.3,0,0]],['box',[0,1.1,-.415],[.03,.8,.02],'#d9a91f'],['box',[.2,1.1,-.35],[.03,.8,.02],'#d9a91f'],['box',[-.2,1.1,-.35],[.03,.8,.02],'#d9a91f'])}
  if(fit==='Dino'){const D='#5fae57',S='#f0812f';arm=thigh=shin=shoe=D;hood=true;hatY=.16;body(D,[.58,.7,.42]);m.push(['box',[0,.96,.12],[.34,.5,.03],'#d9e8a8'],['box',[0,1.52,-.12],[.44,.42,.36],D],['box',[0,1.72,.08],[.42,.12,.34],D],...both(d=>[['ball',[d*.14,1.82,.08],[.13,.13,.13],'#fff'],['ball',[d*.14,1.83,.13],[.06,.07,.06],'#15121c']]));for(let i=0;i<5;i++)m.push(['cone',[-.16+i*.08,1.63,.24],[.06,.1,.05],'#fff',[Math.PI,0,0]]);for(let i=0;i<4;i++)m.push(['cone',[0,1.78-i*.26,-.32],[.2,.2,.1],S,[-1.1,0,0]]);
    sub(man,0,.78,-.42,[['box',[0,0,-.2],[.3,.28,.46],D],['box',[0,.05,-.56],[.2,.2,.4],D,[.1,0,0]],['box',[0,.12,-.86],[.12,.12,.32],D,[.2,0,0]],['cone',[0,.22,-.2],[.16,.18,.08],S],['cone',[0,.22,-.54],[.13,.15,.07],S]],(q,t)=>q.rotation.y=Math.sin(t*9)*.45)}
  m.push(['box',[0,.68,.05],[.44,.2,.42],thigh]);
  for(const d of[-1,1])m.push(['box',[d*.13,.72,.42],[.17,.17,.62],thigh,[-.12,0,0]],['box',[d*.15,.72,.88],[.15,.15,.5],shin,[.1,0,0]],['box',[d*.16,.72,1.14],[.16,.28,.15],shoe,[-.2,0,0]]);
  m.push(['box',[.3,1.06,.05],[.13,.14,.42],arm,[.5,0,0]],['box',[-.32,1.04,0],[.13,.42,.14],arm,[.2,0,-.3]],['box',[-.4,.86,-.06],[.13,.13,.3],skin],['box',[.3,.95,.26],[.12,.12,.12],skin]);
  /* ----- Kopf, Haare, Gesicht ----- */
  m.push(['box',[0,1.46,-.02],[.28,.3,.28],skin],['box',[0,1.45,.14],[.08,.08,.06],skin]);
  if(!hood){const cap=()=>m.push(['box',[0,1.6,-.05],[.33,.16,.33],hair]),back=()=>m.push(['box',[0,1.47,-.18],[.32,.24,.08],hair]);
    if(!['Glatze','Irokese','Mönch','Afro'].includes(cut)){cap();back()}
    if(cut==='Lang')m.push(['box',[0,1.27,-.2],[.36,.5,.1],hair],['box',[.17,1.4,-.06],[.06,.36,.24],hair],['box',[-.17,1.4,-.06],[.06,.36,.24],hair]);
    if(cut==='Dutt')m.push(['ball',[0,1.76,-.12],[.24,.24,.24],hair]);
    if(cut==='Locken')for(const [x,y,z] of[[-.13,1.66,.04],[.13,1.66,.04],[0,1.74,-.06],[-.17,1.54,-.12],[.17,1.54,-.12],[0,1.58,-.22],[-.1,1.42,-.21],[.1,1.42,-.21]])m.push(['ball',[x,y,z],[.24,.22,.24],hair]);
    if(cut==='Irokese')for(let i=0;i<6;i++){const a=-.55+i*.42;m.push(['cone',[0,1.58+Math.cos(a)*.22,-.04-Math.sin(a)*.24],[.09,.34,.2],hair,[-a,0,0]])}
    if(cut==='Vokuhila'){m.push(['box',[0,1.24,-.22],[.36,.44,.08],hair],['box',[0,1.04,-.26],[.28,.14,.08],hair,[.4,0,0]])}
    if(cut==='Afro')m.push(['ball',[0,1.72,-.1],[.86,.74,.76],hair]);
    if(cut==='Antennen')for(const d of[-1,1])m.push(['cone',[d*.24,1.84,-.06],[.13,.46,.13],hair,[0,0,-d*.5]],['ball',[d*.17,1.68,-.06],[.12,.1,.12],'#e02b20']);
    if(cut==='Mönch'){back();m.push(['box',[.16,1.5,-.06],[.05,.16,.28],hair],['box',[-.16,1.5,-.06],[.05,.16,.28],hair],['box',[0,1.57,.13],[.3,.05,.04],hair])}}
  const eyes=()=>m.push(...both(d=>[['box',[d*.07,1.5,.145],[.05,.05,.012],'#2a1c2b']]));
  if(!['Riesenaugen','Gurkenmaske'].includes(face))eyes();
  if(face==='Schnauzer')m.push(['box',[0,1.385,.165],[.2,.06,.05],hair]);
  if(face==='Zwirbelbart')m.push(['box',[0,1.39,.165],[.24,.045,.04],hair],...both(d=>[['box',[d*.15,1.42,.16],[.05,.1,.04],hair,[0,0,-d*.5]],['ball',[d*.18,1.48,.16],[.07,.07,.05],hair]]));
  if(face==='Vollbart')m.push(['box',[0,1.33,.07],[.32,.16,.2],hair],['box',[0,1.22,.09],[.2,.14,.12],hair],['box',[0,1.4,.155],[.2,.04,.03],hair]);
  if(face==='Clownsnase')m.push(['ball',[0,1.45,.21],[.17,.17,.17],'#e02b20'],...both(d=>[['ball',[d*.1,1.4,.135],[.09,.07,.03],'#f29ac0']]));
  if(face==='Riesenaugen'){m.push(...both(d=>[['ball',[d*.1,1.55,.15],[.22,.24,.14],'#fff']]));for(const d of[-1,1])sub(man,d*.1,1.55,.215,[['ball',[0,0,0],[.09,.1,.04],'#15121c']],(q,t)=>{q.position.x=d*.1+Math.sin(t*(11+d*3))*.045;q.position.y=1.55+Math.cos(t*(13-d*2))*.045})}
  if(face==='Monokel')m.push(['cyl',[-.07,1.5,.155],[.14,.03,.14],GOLD,[H,0,0]],['cyl',[-.07,1.5,.165],[.1,.03,.1],'#dff3f6',[H,0,0]],['box',[-.07,1.5,.185],[.04,.04,.01],'#2a1c2b'],['box',[-.15,1.36,.14],[.012,.24,.012],GOLD,[0,0,.25]],['box',[.07,1.57,.15],[.08,.02,.02],hair,[0,0,.3]]);
  if(face==='Gurkenmaske')m.push(['box',[0,1.46,.125],[.29,.29,.04],'#a9dba0'],['box',[0,1.45,.16],[.09,.09,.05],'#a9dba0'],['box',[0,1.37,.15],[.1,.03,.01],'#d9727a'],...both(d=>[['cyl',[d*.075,1.51,.16],[.13,.03,.13],'#3f8f46',[H,0,0]],['cyl',[d*.075,1.51,.172],[.1,.02,.1],'#e2f2c4',[H,0,0]]]));
  if(face==='Entenschnabel')m.push(['box',[0,1.42,.22],[.2,.045,.2],'#f0812f'],['box',[0,1.375,.2],[.16,.035,.15],'#d9661d']);
  part(man,m);
  /* ----- Auf dem Kopf ----- */
  const hat=G();hat.position.y=cut==='Afro'&&!hood&&!['Headset','Käppi'].includes(ex)?.36:hatY;man.add(hat);const h=[];
  if(ex==='Käppi')h.push(['box',[0,1.68,-.04],[.36,.14,.36],'#e02b20'],['box',[0,1.63,.22],[.3,.04,.2],'#8f1510']);
  if(ex==='Headset')h.push(['box',[0,1.7,-.03],[.38,.05,.07],'#2a2433'],...both(d=>[['cyl',[d*.18,1.48,-.02],[.14,.07,.14],'#2a2433',[0,0,H]]]),['box',[.15,1.38,.12],[.03,.03,.22],'#2a2433',[0,-.4,0]]);
  if(ex==='Partyhut')h.push(['cone',[0,1.88,-.04],[.28,.44,.28],GOLD],['ball',[0,2.12,-.04],[.12,.12,.12],'#e02b20']);
  if(ex==='Brille'){hat.position.y=0;h.push(...both(q=>[['box',[q*.075,1.5,.15],[.12,.09,.02],'#2a2433'],['box',[q*.145,1.5,.02],[.02,.03,.26],'#2a2433']]))}
  if(ex==='Klorolle'){h.push(['cyl',[0,1.82,-.04],[.38,.28,.38],'#fff'],['cyl',[0,1.965,-.04],[.14,.02,.14],'#a8794a']);sub(hat,0,1.9,-.23,[['box',[0,0,-.28],[.26,.01,.56],'#fff']],(q,t)=>q.rotation.set(.25+Math.sin(t*16)*.22,Math.sin(t*11)*.2,0))}
  if(ex==='Lampenschirm')h.push(['taper',[0,1.72,-.02],[.74,.44,.74],'#f3cf8c'],['cyl',[0,1.51,-.02],[.75,.03,.75],'#c98b52'],['cyl',[0,1.94,-.02],[.53,.03,.53],'#c98b52'],['ball',[0,1.98,-.02],[.09,.09,.09],GOLD]);
  if(ex==='Topfpflanze'){h.push(['taper',[0,1.8,-.04],[.38,.28,.38],'#c9693f',[Math.PI,0,0]],['cyl',[0,1.94,-.04],[.4,.06,.4],'#b55a33']);const v=[];for(let i=0;i<6;i++){const a=i*1.05;v.push(['cone',[Math.cos(a)*.14,.22,Math.sin(a)*.14],[.2,.52,.07],i%2?'#4f8f56':'#3c7a4c',[Math.sin(a)*.6,a,-Math.cos(a)*.6]])}sub(hat,0,1.94,-.04,v,(q,t)=>q.rotation.x=-.2+Math.sin(t*12)*.1)}
  if(ex==='Taube'){h.push(['ball',[0,1.8,-.08],[.26,.24,.42],'#98a2b8'],['box',[0,1.8,-.34],[.16,.03,.2],'#7d879c',[-.3,0,0]],...both(d=>[['box',[d*.05,1.68,-.04],[.02,.1,.02],'#e0793f'],['ball',[d*.12,1.82,-.12],[.07,.16,.3],'#7d879c']]));sub(hat,0,1.96,.08,[['ball',[0,0,0],[.17,.18,.17],'#6b7fa0'],['cone',[0,-.01,.11],[.05,.09,.05],'#e0a04f',[H,0,0]],...both(d=>[['ball',[d*.075,.03,.03],[.04,.04,.04],'#e02b20']])],(q,t)=>q.position.z=.08+Math.max(0,Math.sin(t*9))*.08)}
  if(ex==='Leitkegel')h.push(['box',[0,1.69,-.04],[.5,.04,.5],'#e8622a'],['cone',[0,1.98,-.04],[.38,.58,.38],'#f0702f'],['cyl',[0,1.92,-.04],[.27,.1,.27],'#fff']);
  if(ex==='Nudelsieb'){h.push(['ball',[0,1.62,-.03],[.5,.42,.5],'#c5ccd4'],['cyl',[0,1.6,-.03],[.54,.04,.54],'#a9b1ba'],...both(d=>[['box',[d*.32,1.6,-.03],[.12,.03,.14],'#a9b1ba']]));sub(hat,.12,1.82,.08,[['box',[0,0,-.1],[.03,.03,.34],'#ffe08a'],['box',[.05,0,-.16],[.03,.03,.3],'#ffe08a',[0,.3,0]]],(q,t)=>q.rotation.x=Math.sin(t*18)*.3)}
  if(ex==='Propeller'){h.push(['box',[.09,1.68,-.04],[.18,.14,.36],'#e02b20'],['box',[-.09,1.68,-.04],[.18,.14,.36],'#4a6fb5'],['box',[0,1.63,.2],[.28,.03,.16],GOLD],['cyl',[0,1.8,-.04],[.04,.14,.04],'#8b8494']);sub(hat,0,1.88,-.04,[['box',[.17,0,0],[.32,.025,.1],GOLD,[.35,0,0]],['box',[-.17,0,0],[.32,.025,.1],GOLD,[-.35,0,0]],['ball',[0,.02,0],[.08,.08,.08],'#e02b20']],(q,t)=>q.rotation.y=t*24)}
  if(ex==='Toaster'){h.push(['box',[0,1.82,-.04],[.52,.3,.32],'#d5dbe1'],['box',[0,1.975,-.04],[.42,.01,.2],'#2a2433'],['box',[.28,1.84,-.04],[.05,.05,.1],'#e02b20'],['box',[0,1.69,-.04],[.54,.05,.34],'#2a2433']);sub(hat,0,1.9,-.04,both(d=>[['box',[0,.02,d*.06],[.32,.3,.05],'#d99a4e'],['box',[0,.02,d*.06],[.26,.24,.056],'#f3cf8c']]),(q,t,air)=>{q.position.y=lerp(q.position.y,air?2.34:1.93,air?.3:.12);q.rotation.x=air?t*7:0})}
  if(ex==='Kaffeetasse'){h.push(['cyl',[0,1.84,-.04],[.4,.34,.4],'#fff'],['cyl',[0,2.005,-.04],[.34,.02,.34],'#5a3420'],['box',[.25,1.92,-.04],[.12,.04,.06],'#fff'],['box',[.25,1.77,-.04],[.12,.04,.06],'#fff'],['box',[.3,1.845,-.04],[.04,.19,.06],'#fff'],['ball',[0,1.86,.15],[.14,.13,.04],'#e02b20']);for(const k of[0,1,2])sub(hat,0,2.1,-.04,[['ball',[0,0,0],[.12,.12,.12],'#fff']],(q,t)=>{const u=(t*1.3+k/3)%1;q.position.set(Math.sin(k*2+t*3)*.07,2.02+u*.36,-.04-u*.3);q.scale.setScalar(1-u*.8)})}
  if(ex==='Discokugel'){h.push(['cyl',[0,1.7,-.04],[.12,.08,.12],DK]);const v=[['ball',[0,0,0],[.56,.56,.56],'#8f9bb3']],K=['#ffffff','#ff7ab8','#7fe3ff','#ffe36b','#c3a6ff'];for(let i=0;i<34;i++){const y=1-2*(i+.5)/34,r=Math.sqrt(1-y*y),a=i*2.4;v.push(['box',[Math.cos(a)*r*.27,y*.27,Math.sin(a)*r*.27],[.075,.075,.075],K[i%5],[0,-a,0]])}sub(hat,0,2,-.04,v,(q,t)=>q.rotation.y=t*2.6,glow)}
  if(h.length)part(hat,h);
  /* ----- Antrieb unterm Arm, Düse nach hinten ----- */
  const f=[],cy=(z,d,l,col)=>f.push(['cyl',[gx,.82,z],[d,l,d],col,[H,0,0]]),nose=col=>f.push(['ball',[gx,.82,.41],[.34,.34,.26],col]);
  if(fuel==='Feuerlöscher'||fuel==='Regenbogen'){if(fuel==='Regenbogen'){['#e02b20','#f0812f','#ffd23f','#5fae57','#4a8fd0','#6a55b5','#c95fa8'].forEach((k,i)=>cy(.36-i*.115,.345,.116,k));nose('#e02b20')}else{cy(.02,.34,.78,'#e02b20');nose('#e02b20');cy(.1,.355,.16,'#fff6e6')}cy(-.42,.16,.14,'#2a2433');f.push(['cone',[gx,.8,-.62],[.32,.42,.32],'#2a2433',[H,0,0]])}
  if(fuel==='Colaflasche'){cy(.08,.32,.62,'#4a2115');nose('#4a2115');cy(.1,.335,.26,'#e02b20');cy(.1,.34,.06,'#fff');f.push(['taper',[gx,.82,-.34],[.32,.26,.32],'#4a2115',[-H,0,0]]);cy(-.54,.12,.18,'#4a2115');cy(-.62,.15,.05,'#fff')}
  if(fuel==='Laubbläser'){f.push(['box',[gx,.84,.16],[.34,.36,.46],'#f0812f'],['box',[gx,1.06,.12],[.08,.06,.36],'#2a2433'],['cyl',[gx,.84,.42],[.26,.06,.26],'#2a2433',[H,0,0]]);cy(-.34,.17,.62,'#2a2433');f.push(['taper',[gx,.82,-.68],[.26,.16,.26],'#2a2433',[H,0,0]])}
  if(fuel==='Ketchup'){cy(.08,.34,.64,'#d3231b');nose('#d3231b');cy(.1,.35,.3,'#fff6e6');f.push(['ball',[gx,.99,.1],[.18,.05,.18],'#d3231b']);cy(-.28,.26,.1,'#fff');f.push(['cone',[gx,.82,-.5],[.24,.4,.24],'#fff',[-H,0,0]])}
  if(fuel==='Konfetti'){cy(.05,.3,.86,'#6a4fb0');for(const [z,k] of[[.38,GOLD],[.12,'#ff7ab8'],[-.14,GOLD]])cy(z,.33,.07,k);f.push(['taper',[gx,.82,-.52],[.5,.32,.5],GOLD,[H,0,0]])}
  part(man,f);
  return {g,piv,inner,chair,man,mov,gx,top:new T.Box3().setFromObject(g).max.y};
}
let worn=look,me=makeRacer(look);scene.add(me.g);
const blob=new T.Mesh(new T.CircleGeometry(.62,18),new T.MeshBasicMaterial({color:shade,transparent:true,opacity:.36,depthWrite:false}));blob.rotation.x=-Math.PI/2;scene.add(blob);
function makeGhost(color,label,l){const mt=new T.MeshBasicMaterial({color,transparent:true,opacity:.34,depthWrite:false}),r={};
  r.dress=l=>{const key=JSON.stringify(LK.map(k=>l[k]));if(r.key===key)return;r.key=key;const vis=r.g?.visible||false;if(r.g){scene.remove(r.g);r.g.traverse(o=>{if(o!==r.l)o.geometry?.dispose()})}Object.assign(r,makeRacer(l));r.g.traverse(o=>{if(o.isMesh)o.material=mt});if(r.l)r.g.add(r.l);r.g.visible=vis;scene.add(r.g)};
  r.tag=s=>{if(r.txt===s)return;r.txt=s;if(r.l){r.g.remove(r.l);r.l.material.map.dispose();r.l.material.dispose();r.l.geometry.dispose()}r.l=text(s,1.8,.4,'',"#ffffff",.8);r.l.position.y=2.5;r.l.rotation.y=Math.PI;r.g.add(r.l)};r.dress(l);r.tag(label);return r}
const gBot=makeGhost('#6d5a80','Praktikant (Bot)',INTERN),gOwn=makeGhost('#2fae9c','Dein Bestlauf',look);

/* ---------- Partikel ---------- */
class Pool{constructor(geo,mat,n){this.m=new T.InstancedMesh(geo,mat,n);this.m.frustumCulled=false;this.a=Array.from({length:n},()=>({l:0}));this.i=0;this.o=new T.Object3D;for(let i=0;i<n;i++)this.m.setColorAt(i,rgb('#fff'));scene.add(this.m)}
  add(p,v,l,s0,s1,g,c='#ffffff'){const i=this.i=(this.i+1)%this.a.length,q=this.a[i];Object.assign(q,{p:p.clone(),v:v.clone(),l,L:l,s0,s1,g,r:Math.random()*6,w:(Math.random()-.5)*14});if(c){this.m.setColorAt(i,rgb(c));this.m.instanceColor.needsUpdate=true}}
  tick(dt,fy){this.a.forEach((q,i)=>{if(q.l>0){q.l-=dt;q.v.y-=q.g*dt;q.p.addScaledVector(q.v,dt);if(q.p.y<fy+.06){q.p.y=fy+.06;q.v.multiplyScalar(.7)}q.r+=q.w*dt;const t=1-Math.max(0,q.l)/q.L;this.o.position.copy(q.p);this.o.rotation.set(q.r,q.r*.7,0);this.o.scale.setScalar(Math.max(.001,lerp(q.s0,q.s1,t)*(t>.7?(1-t)/.3:1)))}else this.o.scale.setScalar(.0001);this.o.updateMatrix();this.m.setMatrixAt(i,this.o.matrix)});this.m.instanceMatrix.needsUpdate=true}}
const foam=new Pool(new T.IcosahedronGeometry(.5,0),new T.MeshLambertMaterial({color:'#fff',emissive:'#4d4a54',flatShading:true}),220);
const bits=new Pool(new T.BoxGeometry(1,.06,.7),new T.MeshLambertMaterial({color:'#fff',emissive:'#444',side:T.DoubleSide}),160);
const rnd=a=>(Math.random()-.5)*2*a;
const fwd=(s,o)=>{const h=at(ch,s);return o.set(Math.sin(h),0,Math.cos(h))};
function burst(pos,n,cols,sp,dir,sz=.28){for(let i=0;i<n;i++)bits.add(pos.clone().add(new T.Vector3(rnd(.7),Math.random()*1.2,rnd(.7))),dir.clone().multiplyScalar(.3+Math.random()*.7).add(new T.Vector3(rnd(sp),Math.random()*sp*1.1,rnd(sp))),1.1+Math.random(),sz*(.5+Math.random()),sz*.7,9,cols[i%cols.length])}

/* ---------- Ton ---------- */
let AC,hiss,roll,mute=false;try{mute=localStorage.getItem('feierabend:mute')==='1'}catch(e){}
function audio(){if(AC){AC.resume();return}try{AC=new (window.AudioContext||window.webkitAudioContext)();const b=AC.createBuffer(1,AC.sampleRate*2,AC.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;AC.nb=b;AC.out=AC.createGain();AC.out.gain.value=mute?0:.8;AC.out.connect(AC.destination);
  const loop=(type,f,q)=>{const s=AC.createBufferSource(),fl=AC.createBiquadFilter(),g=AC.createGain();s.buffer=b;s.loop=true;fl.type=type;fl.frequency.value=f;fl.Q.value=q;g.gain.value=0;s.connect(fl).connect(g).connect(AC.out);s.start();return{g:g.gain,f:fl.frequency}};hiss=loop('bandpass',3200,.6);roll=loop('lowpass',180,1)}catch(e){AC=null}}
function noise(f,t,v,type='lowpass'){if(!AC)return;const s=AC.createBufferSource(),fl=AC.createBiquadFilter(),g=AC.createGain(),n=AC.currentTime;s.buffer=AC.nb;fl.type=type;fl.frequency.value=f;g.gain.setValueAtTime(v,n);g.gain.exponentialRampToValueAtTime(.001,n+t);s.connect(fl).connect(g).connect(AC.out);s.start(n,Math.random());s.stop(n+t)}
function tone(f,t,v,to=f,type='triangle',wait=0){if(!AC)return;const o=AC.createOscillator(),g=AC.createGain(),n=AC.currentTime+wait;o.type=type;o.frequency.setValueAtTime(f,n);o.frequency.exponentialRampToValueAtTime(to,n+t);g.gain.setValueAtTime(v,n);g.gain.exponentialRampToValueAtTime(.001,n+t);o.connect(g).connect(AC.out);o.start(n);o.stop(n+t)}
const mix=(v,fire,air)=>{if(!AC)return;const n=AC.currentTime;hiss.g.setTargetAtTime(fire?.34:0,n,.03);roll.g.setTargetAtTime(air?0:v/46*.7,n,.05);roll.f.setTargetAtTime(90+v*9,n,.05)};

/* ---------- Spielzustand ---------- */
let mode='menu',p=newRun(),botI=0,shake=0,slow=1,crash=null,film=null,last=null,endAt=0,camY=0,camX=0,camS=0,spin=0,time=0;
const inp={dir:0,d0:0,tx:null,ct:0,sp:0,cx:0,raw:0,tk:false,l:false,r:false,f:false,ff:false,drag:0,id:null,ax:0};
const LINES={desk:['Schreibtisch','Der war höhenverstellbar. Du nicht.'],plant:['Büropflanze','Sie lebt noch. Knapp.'],copier:['Papierstau','Der Kopierer hat gewonnen.'],cooler:['Wasserspender','Immerhin viel getrunken heute.'],cart:['Putzwagen','Und es war frisch gewischt.'],boss:['Der Chef','„Hätten Sie noch kurz Zeit?“'],table:['Mahlzeit','Der Gemüseauflauf klebt überall.'],trolley:['Tablettwagen','Bitte abräumen.'],rack:['Server down','Haben Sie es mit einem Neustart versucht?'],box:['Umzugskarton','Voll mit Aktenordnern, natürlich.'],sofa:['Besuchersofa','So war „Platz nehmen“ nicht gemeint.'],desk2:['Empfang','Bitte erst anmelden.'],car:['Dienstwagen','Das gibt eine Mail an alle.'],bin:['Mülltonne','Falsch getrennt.'],scooter:['E-Roller','Wer stellt die auch immer so hin?']};
const show=(...ids)=>{for(const i of['hud','menu','end','film','how'])$(i).hidden=!ids.includes(i);$('hud').classList.remove('how')};
function resetLook(){me.g.visible=blob.visible=true;for(const o of[me.chair,me.man]){o.position.set(0,0,0);o.rotation.set(0,0,0)}me.inner.add(me.chair,me.man);me.piv.rotation.set(0,0,0);panes.forEach(g=>g.visible=true);canM.forEach(c=>c.visible=true);crash=null;slow=1}
let fresh0=false;function start(){if(paused)return;news=[];if(over()&&!fresh0){fresh0=true;location.reload();return}if(coarse&&!how){showHow();return}audio();p=newRun();resetLook();mode='run';shake=0;camY=p.y;camX=0;save.tries++;tries++;store();show('hud');inp.drag=inp.raw=0;inp.tx=null;press(0);inp.ff=inp.tk=false;$('split').textContent='';$('tricktext').className='num';gOwn.tag(look.name?look.name+' (Bestlauf)':'Dein Bestlauf');gBot.tag(rival?rival.name:'Praktikant (Bot)');gBot.dress(rival?rival.look:INTERN);gOwn.dress(look);gBot.g.visible=true;gOwn.g.visible=!!save.rec;$('way').querySelector('.own').hidden=!save.rec;room();tone(520,.12,.25);tone(780,.2,.25,780,'triangle',.12)}
let roomT;function room(n){const e=$('room');e.textContent=n||ROOMS[p.room].name;e.classList.add('on');clearTimeout(roomT);roomT=setTimeout(()=>e.classList.remove('on'),1100)}
function events(live){const pos=P(p.s,p.x,p.y+.5),f=fwd(p.s,new T.Vector3);
  for(const e of p.ev){const [k,a]=e.split(':');
    if(k==='crash')doCrash(p.hit,p.v,live);
    else if(k==='wall'||k==='bump'){shake=Math.max(shake,.35);noise(700,.18,.6);tone(150,.15,.4,70);burst(pos,6,['#fff6e6','#f3c23c'],3,f.clone().multiplyScalar(p.v*.7),.16)}
    else if(k==='land'){shake=Math.max(shake,.15+a*.5);noise(300,.2,.3+a*.6);if(a>.3)burst(P(p.s,p.x,p.y),8,['#fff6e6'],2.5,f.clone().multiplyScalar(p.v*.6),.14)}
    else if(k==='glass')doGlass(+a);
    else if(k==='whoosh')noise(1400,.22,.35,'bandpass');
    else if(k==='way'){tone(700,.1,.22);tone(1050,.16,.22,1050,'triangle',.07);if(live){room(WAYS[a]);if(!save.ways.includes(a)){save.ways.push(a);p.found=true;store()}}}
    else if(k==='trick'){const n=a.length,sp=[...a].filter(c=>c==='1').length,fl=n-sp;if(live)trickSay([sp?sp*360+'°':'',fl?(fl>1?fl+'× ':'')+'Salto':''].filter(Boolean).join(' + '),true);for(let i=0;i<n;i++)tone(600+i*200,.16,.3,900+i*250,'triangle',i*.08);for(let i=0;i<10;i++)foam.add(P(p.s,p.x,p.y+.1),f.clone().multiplyScalar(p.v*.8).add(new T.Vector3(rnd(5),Math.random()*3,rnd(5))),.45,.1,.4,5)}
    else if(k==='fumble'){shake=Math.max(shake,.6);tone(260,.3,.4,90,'square');if(live)trickSay('Verdreht!',false)}
    else if(k==='can'){canM[a].visible=false;tone(660,.1,.3);tone(990,.18,.3,990,'triangle',.08);for(let i=0;i<14;i++)foam.add(pos,f.clone().multiplyScalar(p.v).add(new T.Vector3(rnd(4),Math.random()*4,rnd(4))),.5,.1,.35,4)}
    else if(k==='slip')tone(900,.35,.18,400,'sine');
    else if(k==='empty')tone(220,.2,.25,110,'square');
    else if(k==='room'&&live){room();const i=p.splits.length-1,ref=rival?rival.run.splits:save.splits||bot.splits,d=p.splits[i]-ref[i],s=$('split');s.textContent=(d<0?'−':'+')+fmt(Math.abs(d))+(rival?' zu '+rival.name:save.splits?' zum Bestlauf':' zum Bot');s.className='num '+(d<0?'good':'bad')}
    else if(k==='done'&&live)finish()}
  p.ev=[]}
let trickT;function trickSay(s,ok){const e=$('tricktext');e.textContent=s;e.className='num on'+(ok?'':' bad');clearTimeout(trickT);trickT=setTimeout(()=>e.className='num',1000)}
function doGlass(g){const GL=PANES[g].s;panes[g].visible=false;shake=.7;noise(5000,.7,.9,'highpass');noise(1500,.3,.6);for(let i=0;i<5;i++)tone(1800+Math.random()*2600,.25,.1,1200,'triangle',Math.random()*.25);
  const f=fwd(GL,new T.Vector3);for(let i=0;i<(g?50:90);i++){const q=P(GL,p.x+rnd(g?2.4:4.5),yAt(GL)+Math.random()*(g?3.2:4.5));bits.add(q,f.clone().multiplyScalar(p.v*(.5+Math.random()*.75)).add(new T.Vector3(rnd(4),Math.random()*5,rnd(4))),1.6,.12+Math.random()*.4,.2,14,['#ffe9c9','#cfeef2','#ffffff'][i%3])}}
function doCrash(o,v,live){shake=1;slow=calm?1:.3;noise(500,.5,1.1);noise(2500,.25,.5);tone(110,.35,.6,40,'square');
  const pos=P(p.s,p.x,p.y+.6),f=fwd(p.s,new T.Vector3);burst(pos,60,['#ffffff','#fff6e6','#f3c23c','#e02b20'],6,f.clone().multiplyScalar(v*.35),.34);for(let i=0;i<40;i++)foam.add(pos,new T.Vector3(rnd(7),Math.random()*7,rnd(7)),1,.15,.6,6);
  scene.attach(me.man);scene.attach(me.chair);
  crash={t:0,pop:true,a:[[me.man,{s:p.s,x:p.x,y:p.y,vs:v*.62,vx:p.vx*.4+rnd(2),vy:7.5,rx:9,rz:rnd(3),h:.35}],[me.chair,{s:p.s-.4,x:p.x,y:p.y,vs:-v*.12,vx:rnd(4),vy:4.5,rx:-7,rz:rnd(8),h:.15}]]};
  if(live){const why=p.found||!prog.days.includes(DAY)||o.k==='boss'&&prog.boss<10;earn({boss:prog.boss+(o.k==='boss'?1:0),ways:save.ways.length>=ids.length?1:0});mode='crash';gBot.g.visible=gOwn.g.visible=false;last=pack();endAt=1.15;$('split').textContent='';if(why)report()}}
const pack=()=>({rec:p.rec.slice(),end:p.end,hit:p.hit,v:p.v,t:p.t,s:p.s,x:p.x,y:p.y,tricks:p.tricks});
function tickCrash(dt){crash.t+=dt;if(crash.t>.22)slow=Math.min(1,slow+dt*2.2);
  for(const [m,c] of crash.a){c.vy-=G*dt;c.s=clamp(c.s+c.vs*dt,1,LEN-3);c.x+=c.vx*dt;c.y+=c.vy*dt;const [lo,hi]=lim(c.s,p.lane);if(c.x>hi-.4||c.x<lo+.4){c.x=clamp(c.x,lo+.4,hi-.4);c.vx*=-.5}const f=yAt(c.s)+c.h*.3;if(c.y<f){c.y=f;if(c.vy<-2){noise(350,.12,.35);shake=Math.max(shake,.2)}c.vy*=-.38;c.vs*=.62;c.vx*=.6;c.rx*=.55;c.rz*=.55}
    P(c.s,c.x,c.y,m.position);m.rotateX(c.rx*dt);m.rotateZ(c.rz*dt)}}
function finish(){const why=p.found||!prog.days.includes(DAY)||!prog.bot&&p.t<bot.t;earn({bot:p.t<bot.t?1:0,ways:save.ways.length>=ids.length?1:0});last=pack();mode='done';gBot.g.visible=gOwn.g.visible=false;endAt=1.3;const old=save.best;p.isBest=old===null||p.t<old;p.old=old;if(p.isBest){save.best=p.t;save.rec=p.rec;save.splits=p.splits}
  if(!save.up||p.t<save.up.t-1e-9){save.up={t:p.t,log:enc(p.log)};board.rank='prüfe';report()}else if(why)report();store();
  [523,659,784,1047].forEach((f,i)=>tone(f,.3,.3,f,'triangle',i*.11));const f=fwd(p.s,new T.Vector3);for(let i=0;i<3;i++)burst(P(FINISH+6+i*7,rnd(5),p.y+3),40,['#e02b20','#ffffff','#f3c23c','#3f8f86'],7,f,.3)}
function results(){const L=[],done=last.end==='done',opp=rival?rival.name:'Der Praktikant',ot=rival?rival.run.t:bot.t;
  if(done){$('etitle').textContent=p.isBest&&p.old!==null?'Neuer Bestlauf':look.name?look.name+' hat Feierabend!':'Feierabend!';$('ebig').textContent=fmt(last.t)+' s';
    const d=last.t-ot;$('etext').textContent=d<0?opp+' ist noch im Büro.':opp+' war '+fmt(d)+' s früher weg.'}
  else{const l=LINES[last.hit.k];$('etitle').textContent=l[0];$('etext').textContent=l[1];$('ebig').textContent=Math.floor((last.s-START)/(FINISH-START)*100)+' %'}
  L.push(['Platz heute',''],['Dein Bestlauf heute',save.best===null?'noch offen':fmt(save.best)+' s'],['Tricks in diesem Lauf',last.tricks],['Wege heute entdeckt',save.ways.length+' von '+ids.length],['Versuche heute',save.tries]);
  $('elist').replaceChildren(...L.flatMap(([a,b],i)=>{const t=document.createElement('dt'),d=document.createElement('dd');t.textContent=a;d.textContent=b;if(!i)d.id='rank';return[t,d]}));
  $('sign').hidden=!(done&&!look.name&&save.up);$('share').hidden=!done;$('nick2').value='';show('end');$('end').classList.add('lock');setTimeout(()=>$('end').classList.remove('lock'),380);drawRank();drawNews()}
function wear(l){scene.remove(me.g);me.g.traverse(o=>o.geometry?.dispose());worn=l;me=makeRacer(l);scene.add(me.g)}
function startFilm(L=last,who=null){if(!L)return;audio();if(who)wear(who.look);p=newRun();resetLook();mode='film';film={t:0,cut:-1,L,over:0,who};gBot.g.visible=gOwn.g.visible=false;$('fname').textContent=who?who.name:look.name;show('film')}
function endFilm(){const w=film.who;film=null;mix(0,false,true);if(w){wear(look);toPanel('board')}else{mode='rest';show('end')}}
function toPanel(n){resetLook();mode='menu';show('menu');panel(n)}

/* ---------- Bestenliste ---------- */
const lookOf=a=>Object.fromEntries(LK.map((k,i)=>[k,Number.isInteger(a?.[i])&&a[i]>=0&&a[i]<OPT[k].length?a[i]:0]));
const board={state:first?'on':'off',tab:DAY,sel:null,day:{[DAY]:first,[YDAY]:null},uid:first?.me?.id||null,rank:first?.rank||null,runs:new Map,busy:''};
function rowsOf(day){const d=board.day[day],today=day===DAY,L=(d?.top||[]).map((e,i)=>({id:e.id,t:e.t,name:e.name||'Namenlos',look:lookOf(e.look),no:i+1,mine:e.id===board.uid}));
  if(today&&save.up&&!L.some(e=>e.mine))L.push({id:'me',t:save.up.t,name:look.name||'Du',look,no:Number.isInteger(board.rank)?board.rank:'–',mine:true});
  if(d||today)L.push({id:'bot',t:today?bot.t:d.bot,name:'Praktikant',no:'Bot',look:INTERN});return L.sort((a,b)=>a.t-b.t)}
function drawRank(){const e=$('rank');if(!e)return;const h=board.day[DAY]?.home||0;e.textContent=board.rank==='prüfe'?'wird geprüft …':board.rank==='abgelehnt'?'nicht bestätigt':Number.isInteger(board.rank)?board.rank+' von '+Math.max(h,board.rank):!save.up?'noch offen':'gerade offline'}
function drawBoard(){drawRank();if($('board').hidden)return;const day=board.tab,today=day===DAY,rows=rowsOf(day);
  if(!rows.some(x=>x.id===board.sel))board.sel=null;
  $('list').replaceChildren(...rows.map(e=>{const li=document.createElement('li'),b=document.createElement('button');b.className=(e.mine?'mine ':'')+(e.id===board.sel?'sel':'');b.disabled=!today;b.setAttribute('aria-pressed',e.id===board.sel);for(const [t,k] of[[e.no,'no'],[e.name,'nm'],[fmt(e.t)+' s','tm']]){const q=document.createElement('span');q.className=k;q.textContent=t;b.append(q)}b.onclick=()=>{board.sel=board.sel===e.id?null:e.id;drawBoard()};li.append(b);return li}));
  $('tday').setAttribute('aria-pressed',today);$('yday').setAttribute('aria-pressed',!today);
  const s=rows.find(x=>x.id===board.sel);$('pick').hidden=!s;if(s){$('duel').textContent=board.busy||(s.id==='bot'?'Gegen den Bot':s.mine?'Selbst schlagen':'Gegen '+s.name);
    $('duel').onclick=()=>{audio();if(s.id==='bot'||s.mine){rival=null;start()}else fetchRun(s,run=>{rival={name:s.name,run,look:s.look};start()})};
    $('watch').onclick=()=>{audio();fetchRun(s,run=>startFilm({rec:run.rec,end:'done',t:run.t,s:run.s,x:run.x,y:run.y,v:run.v},s))}}
  const d=board.day[day];$('bnote').textContent=board.note||(board.state==='off'?'Keine Verbindung. Du siehst nur deine eigene Zeit.':!d?'Zeiten werden geladen …':rows.length<2?(today?'Noch niemand im Ziel. Wer zuerst ankommt, steht ganz oben.':'Gestern kam niemand ins Ziel.'):today?(d.tries?'Heute '+d.tries.toLocaleString('de')+' Versuche, '+d.home+' im Ziel. ':'')+'Tippe auf eine Zeit, um gegen sie zu fahren oder den Lauf anzusehen.':'Gestern: '+d.tries.toLocaleString('de')+' Versuche, '+d.home+' im Ziel.')}
// Geister lädt das Spiel erst, wenn jemand sie sehen will, und rechnet sie hier nach
async function fetchRun(e,then){if(e.id==='bot')return then(bot);const k=e.id+e.t;if(board.busy)return;
  if(!board.runs.has(k)){let log=e.mine?save.up?.log:null;if(!log||Math.abs(save.up.t-e.t)>1e-6){board.busy='Lädt …';drawBoard();try{log=(await api('/log?id='+encodeURIComponent(e.id))).log}catch(x){log=null}board.busy=''}const run=log&&resim(log,TRACK.c);if(!run){board.note='Dieser Lauf lässt sich gerade nicht laden.';drawBoard();board.note='';return}board.runs.set(k,run)}
  if(mode==='menu')then(board.runs.get(k))}
async function refresh(){try{const o=await api('/day');if(o.day!==DAY)return;board.day[DAY]=o;board.state='on';if(o.me){adopt(o.me);board.uid=o.me.id;board.rank=o.rank}}catch(e){if(!board.day[DAY])board.state='off'}drawBoard();if(!$('main').hidden)drawStreak()}
async function loadY(){if(board.day[YDAY])return;try{board.day[YDAY]=await api('/yesterday')}catch(e){board.state='off'}drawBoard()}

/* ---------- Läufe melden: nur die, die etwas ändern. Ohne Netz wartet die Meldung ---------- */
let tries=0,sending=false,queue=[];try{queue=JSON.parse(read('feierabend:queue','[]')).filter(q=>q.day>=YDAY).slice(-6)}catch(e){}
const keepQueue=()=>write('feierabend:queue',JSON.stringify(queue));
function report(){queue.push({day:DAY,log:enc(p.log)});if(queue.length>6)queue.shift();keepQueue();send()}
async function ensure(){if(CODE)return;const o=await api('/player',{method:'POST',body:{name:look.name,look:LK.map(k=>look[k])}});CODE=o.code;board.uid=o.id;write('feierabend:code',CODE)}
async function send(){if(sending||!queue.length)return;sending=true;const n=tries;let again=false;
  try{await ensure();const o=await api('/run',{method:'POST',body:{...queue[0],tries:n}});tries-=n;queue.shift();adopt(o.me);board.uid=o.me.id;if(o.rank)board.rank=o.rank;again=true}
  catch(e){if([400,409,413,422].includes(e.status)){queue.shift();again=true;if(board.rank==='prüfe')board.rank='abgelehnt'}else if(e.status===401){CODE=null;write('feierabend:code',null);again=e.why==='code'&&!send.once;send.once=true}else if(board.rank==='prüfe')board.rank=null}
  sending=false;keepQueue();if(again&&queue.length)send();else if(again)refresh();else drawBoard()}
async function post(){if(!CODE)return;try{const o=await api('/me',{method:'POST',body:{name:look.name,look:LK.map(k=>look[k])}});adopt(o.me);if(look.name&&!o.me.name){look.name='';$('nick').value='';keepLook();$('lnote').textContent=''}refresh()}catch(e){}}
// Zählt nur, wie oft heute insgesamt gefahren wurde
document.addEventListener('visibilitychange',()=>{if(document.hidden&&tries>0&&first){navigator.sendBeacon?.('/api/tries',JSON.stringify({n:tries}));tries=0}else if(!document.hidden)send()});
addEventListener('online',send);

/* ---------- Spielstand mitnehmen ---------- */
function drawSync(){$('mycode').textContent=CODE||'Fahr erst einen Lauf, dann bekommst du einen Code.';$('copy').hidden=$('wipe').hidden=!CODE;$('snote').textContent='';$('wipe').textContent='Meine Daten löschen';$('other').value=''}
$('copy').onclick=async()=>{try{await navigator.clipboard.writeText(CODE);$('snote').textContent='Kopiert.'}catch(e){$('snote').textContent='Kopieren klappt hier nicht. Schreib dir den Code ab.'}};
$('take').onclick=async()=>{const c=$('other').value.trim(),old=CODE;if(!c)return $('other').focus();CODE=c;$('snote').textContent='Wird geprüft …';try{const o=await api('/day');if(!o.me)throw 0;write('feierabend:code',c);write('feierabend:look',null);write('feierabend:prog',null);write('feierabend:queue',null);write(KEY,null);location.reload()}catch(e){CODE=old;$('snote').textContent=e?.status||e===0?'Diesen Code gibt es nicht. Prüf ihn noch einmal.':'Keine Verbindung. Versuch es gleich noch einmal.'}};
let sure=0;$('wipe').onclick=async()=>{if(Date.now()-sure>6000){sure=Date.now();$('wipe').textContent='Wirklich alles löschen?';return}try{await api('/me',{method:'DELETE'})}catch(e){if(e.status!==401){$('snote').textContent='Keine Verbindung. Es wurde nichts gelöscht.';return}}try{for(const k of Object.keys(localStorage))if(k.startsWith('feierabend:'))localStorage.removeItem(k)}catch(e){}location.reload()};
$('share').onclick=async e=>{e.currentTarget.blur();const o={title:document.title,text:'Ich hatte heute in '+fmt(last.t)+' s Feierabend. Schaffst du das schneller?',url:location.origin};try{if(navigator.share)await navigator.share(o);else{await navigator.clipboard.writeText(o.text+' '+o.url);$('share').textContent='Link kopiert';setTimeout(()=>$('share').textContent='Teilen',1800)}}catch(x){}};

/* ---------- Eingabe ---------- */
// Lenkart "joy" (Joystick), "drag" (Stuhl folgt dem Daumen) oder "btn" (Pfeiltasten), feel 0 ruhig, 1 normal, 2 direkt
const pref={m:'joy',feel:1};try{const v=JSON.parse(localStorage.getItem('feierabend:steer')||'{}');if(v.m==='drag'||v.m==='btn')pref.m=v.m;if([0,1,2].includes(v.feel))pref.feel=v.feel}catch(e){}
const JOY=[93,82,54],PULL=[.036,.043,.058],SWIPE=[.6,0,0]; // Joystick: Pixel bis Vollausschlag. Ziehen: Meter pro Pixel, Zuschlag bei zügigem Wischen
const soft=d=>{const a=Math.abs(d);return a<.06?0:Math.sign(d)*Math.pow((a-.06)/.94,1.7)}; // kleine Wege lenken fein
// Pfeiltasten: Antippen lenkt wenig, Halten steigert sich bis zum vollen Einschlag [Anfang, Sekunden]
const RAMP=[[.3,.5],[.42,.3],[.62,.14]];
const press=d=>{if(d!==inp.dir){inp.dir=d;inp.d0=p.t}for(const [i,b] of[...$('pad').children].entries())b.classList.toggle('on',d===(i?1:-1))};
const push=()=>{const [a,t]=RAMP[pref.feel];return inp.dir*Math.min(1,a+(1-a)*Math.max(0,p.t-inp.d0)/t)};
function follow(){if(inp.tx===null)return 0;const [lo,hi]=lim(p.s,p.lane),t=clamp(inp.tx,lo+.62,hi-.62);inp.tx=t;return clamp((t-p.x-p.vx*.1)*1.3,-1,1)}
const steer=()=>{const k=(inp.r?1:0)-(inp.l?1:0);return k||(coarse&&pref.m==='drag'?follow():coarse&&pref.m==='btn'?push():clamp(inp.drag,-1,1))};
const ready=()=>mode==='rest'||(mode==='crash'&&endAt<.55)||(mode==='done'&&endAt<.2);
addEventListener('keydown',e=>{const k=e.code;if(e.target.tagName==='INPUT'){if(k==='Enter'){e.target.blur();if(e.target.id==='nick2')$('signgo').click();if(e.target.id==='other')$('take').click()}return}if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(k)||k==='Space'&&e.target.tagName!=='BUTTON')e.preventDefault();if(e.repeat)return;
  if(mode!=='run'&&(k==='Space'||k==='Enter')&&e.target.tagName==='BUTTON'&&!['start','again'].includes(e.target.id))return;
  if(k==='ArrowLeft'||k==='KeyA')inp.l=true;else if(k==='ArrowRight'||k==='KeyD')inp.r=true;
  else if(k==='Space'||k==='ArrowUp'||k==='KeyW'||k==='Enter'){if(mode==='menu'&&!$('start').disabled&&!$('main').hidden&&!['open','toBoard','howto','toSync'].includes(e.target.id)||ready()){if(e.target.id==='replay')return;e.preventDefault();start()}else if(mode==='film')endFilm();if(k!=='Enter')inp.f=true}
  else if(k==='ArrowDown'||k==='KeyS'||k==='ShiftLeft'||k==='ShiftRight')inp.tk=true;
  else if(k==='KeyR'&&['run','crash','done','rest'].includes(mode))start()});
addEventListener('keyup',e=>{const k=e.code;if(k==='ArrowLeft'||k==='KeyA')inp.l=false;else if(k==='ArrowRight'||k==='KeyD')inp.r=false;else if(k==='Space'||k==='ArrowUp'||k==='KeyW'){inp.f=false;if(e.target.tagName==='BUTTON'&&mode!=='menu')e.preventDefault()}});
addEventListener('blur',()=>{inp.l=inp.r=inp.f=inp.ff=false;inp.drag=0;inp.id=null;press(0)});
const fb=$('fire'),tb=$('trick'),S=$('stick');
// Daumen links: halten = zünden, vom Knopf nach oben schieben = Trick. Knapp daneben zählt auch.
const fireOn=e=>{inp.ff=true;inp.fid=e.pointerId;inp.slid=false};
fb.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();fireOn(e);try{fb.setPointerCapture(e.pointerId)}catch(_){}});
tb.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();inp.tk=true});
const side=e=>{const b=$('pad').getBoundingClientRect();return e.clientX<b.left+b.width/2?-1:1}; // zählt überall rechts, auch knapp daneben
const stick=()=>{if(!coarse)return;const on=inp.id!==null;S.classList.toggle('on',on);S.style.left=on?(pref.m==='drag'?inp.cx:inp.ax)-56+'px':'';S.style.top=on?inp.ay-56+'px':'';S.style.bottom=S.style.right=on?'auto':'';S.firstElementChild.style.transform=`translateX(${(on?inp.raw:0)*46}px)`};
addEventListener('pointerdown',e=>{if(e.target.closest('button,input,.card'))return;if(mode==='film'){endFilm();return}if(mode==='crash'&&ready()){start();return}if(mode==='menu'){inp.tid=e.pointerId;inp.lx=e.clientX;return}if(mode!=='run')return;
  if(e.pointerType==='touch'&&e.clientX<innerWidth*.4){const b=tb.getBoundingClientRect();if(e.clientY<b.bottom+4&&e.clientY>b.top-50)inp.tk=true;else if(e.clientY>b.bottom)fireOn(e);return}
  if(inp.id!==null)return;inp.id=e.pointerId;inp.ax=inp.cx=e.clientX;inp.ay=e.clientY;inp.drag=inp.raw=0;inp.tx=p.x;inp.ct=e.timeStamp;inp.sp=0;if(pref.m==='btn')press(side(e));stick()});
addEventListener('pointermove',e=>{if(mode==='menu'&&e.pointerId===inp.tid){turn-=(e.clientX-inp.lx)*.012;inp.lx=e.clientX;return}if(inp.ff&&e.pointerId===inp.fid){const up=e.clientY<fb.getBoundingClientRect().top-4;if(up&&!inp.slid)inp.tk=true;inp.slid=up}
  if(e.pointerId!==inp.id)return;if(pref.m==='btn'){press(side(e));return}const mx=e.clientX-inp.cx,ms=Math.max(4,e.timeStamp-inp.ct);inp.cx=e.clientX;inp.ct=e.timeStamp;if(pref.m==='drag'){inp.ay=e.clientY;inp.sp=lerp(inp.sp,Math.abs(mx)/ms,.5);inp.tx+=mx*PULL[pref.feel]*(1+SWIPE[pref.feel]*clamp((inp.sp-.25)/.55,0,1))}
  else{const R=JOY[pref.feel],d=e.clientX-inp.ax;if(Math.abs(d)>R)inp.ax=e.clientX-Math.sign(d)*R;inp.raw=clamp(d/R,-1,1);inp.drag=soft(inp.raw)}stick()});
for(const t of['pointerup','pointercancel'])addEventListener(t,e=>{if(e.pointerId===inp.tid)inp.tid=null;if(e.pointerId===inp.fid){inp.ff=false;inp.fid=null}if(e.pointerId===inp.id){inp.id=null;inp.drag=inp.raw=0;press(0);stick()}});
addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener('touchmove',e=>{if(!e.target.closest?.('#list,#tiles,#cats,#reel'))e.preventDefault()},{passive:false});
/* Look: jeder Knopf schaltet eine Stufe weiter */
const CATS=[['Haare','cut','hair'],['Gesicht','face','skin'],['Kopf','extra'],['Outfit','fit','shirt'],['Sitz','seat','chair'],['Antrieb','fuel']];
let cat=0,tryOn=null;const need=l=>l.d?l.d+' Tage in Folge mitfahren':FEAT[l.a];
const LOCKSVG='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 11V8a5 5 0 0110 0v3" fill="none" stroke="currentColor" stroke-width="2.6"/><rect x="4.5" y="10.5" width="15" height="10.5" rx="2" fill="currentColor"/></svg>';
$('cats').innerHTML=CATS.map(([n],i)=>`<button data-c="${i}">${n}</button>`).join('');
for(const b of $('cats').children)b.onclick=()=>{cat=+b.dataset.c;tryOn=null;$('tiles').scrollTop=0;drawLook()};
function drawLook(){const [,k,ck]=CATS[cat],top=$('tiles').scrollTop;for(const b of $('cats').children)b.setAttribute('aria-pressed',+b.dataset.c===cat);
  $('tiles').innerHTML=OPT[k].map((n,i)=>{const l=LOCK[k]?.[i],o=owned(k,i);return`<button data-i="${i}" class="${o?'':'shut'}" aria-pressed="${tryOn?tryOn.i===i:look[k]===i}"><span>${n}</span>${o?'':`<small>${LOCKSVG}${l.d?l.d+' Tage':'Aufgabe'}</small>`}</button>`}).join('');$('tiles').scrollTop=top;
  for(const b of $('tiles').children)b.onclick=()=>{const i=+b.dataset.i;if(owned(k,i)){look[k]=i;tryOn=null;keepLook()}else tryOn={k,i};drawLook()};
  $('dots').innerHTML=ck?OPT[ck].map((v,i)=>`<button data-i="${i}" aria-label="Farbe ${i+1}" aria-pressed="${look[ck]===i}" style="background:${v}"></button>`).join(''):'';$('dots').hidden=!ck;
  for(const b of $('dots').children)b.onclick=()=>{look[ck]=+b.dataset.i;keepLook();drawLook()};
  const l=tryOn&&LOCK[tryOn.k][tryOn.i];$('lnote').textContent=l?'Nur anprobiert. So schaltest du „'+OPT[tryOn.k][tryOn.i]+'“ frei: '+need(l)+(l.a==='boss'?' (bisher '+prog.boss+')':'')+'.':'Wische über die Figur, um sie zu drehen.';
  wear(tryOn?{...look,[tryOn.k]:tryOn.i}:look)}
$('dice').onclick=()=>{tryOn=null;for(const k of LK){const f=OPT[k].map((_,i)=>i).filter(i=>owned(k,i));look[k]=f[Math.random()*f.length|0]}keepLook();drawLook()};
// Serie im Menü: die letzten 7 Tage und die nächste Belohnung
const days=n=>n===1?'1 Tag':n+' Tage';
function drawStreak(){const n=streak(),today=prog.days.includes(DAY),next=ITEMS.filter(x=>x.d>prog.max).sort((a,b)=>a.d-b.d)[0];let d=DAY,L=[];for(let i=0;i<7;i++){L.unshift(d);d=before(d)}
  $('week').innerHTML=L.map(d=>`<i class="${prog.days.includes(d)?'hit':''}${d===DAY?' now':''}">${['So','Mo','Di','Mi','Do','Fr','Sa'][asDay(d).getDay()]}</i>`).join('');
  $('serie').textContent=(n?days(n)+' in Folge. ':'')+(!today?(n?'Fahr heute mit, sonst reißt deine Serie.':'Fahr heute mit und starte eine Serie.'):next?'Noch '+days(next.d-n)+' bis „'+next.name+'“.':'Du hast alles freigeschaltet.')}
function drawNews(){const e=$('news');e.hidden=!news.length;if(!news.length)return;$('newst').textContent='Neu freigeschaltet: '+news.map(x=>x.name).join(' und ')}
$('newsgo').onclick=e=>{e.currentTarget.blur();for(const x of news)look[x.k]=x.i;cat=Math.max(0,CATS.findIndex(c=>c[1]===news[0]?.k));news=[];keepLook();post();toPanel('look')};
$('nick').value=look.name;$('nick').oninput=e=>{look.name=e.target.value.trim().slice(0,14);keepLook()};
let turn=0;const panel=n=>{for(const i of['main','look','board','sync'])$(i).hidden=i!==n;$('head').hidden=n!=='main';tryOn=null;turn=0;drawLook();drawStreak();if(n==='sync')drawSync();if(n==='board'){board.tab=DAY;drawBoard();refresh()}};
$('open').onclick=()=>panel('look');$('ok').onclick=()=>{tryOn=null;panel('main');post()};$('toBoard').onclick=()=>panel('board');$('bback').onclick=()=>panel('main');$('toSync').onclick=()=>panel('sync');$('sback').onclick=()=>panel('main');
$('tday').onclick=()=>{board.tab=DAY;drawBoard()};$('yday').onclick=()=>{board.tab=YDAY;drawBoard();loadY()};
$('toMenu').onclick=e=>{e.currentTarget.blur();toPanel('look')};$('endBoard').onclick=e=>{e.currentTarget.blur();toPanel('board')};
$('nick2').oninput=e=>{look.name=e.target.value.trim().slice(0,14);keepLook()};$('signgo').onclick=()=>{if(!look.name){$('nick2').focus();return}$('nick').value=look.name;$('sign').hidden=true;post();drawBoard()};
$('start').onclick=e=>{e.currentTarget.blur();start()};$('again').onclick=e=>{e.currentTarget.blur();start()};$('replay').onclick=e=>{e.currentTarget.blur();startFilm()};
$('sound').classList.toggle('off',mute);$('sound').onclick=e=>{e.currentTarget.blur();mute=!mute;$('sound').classList.toggle('off',mute);if(AC)AC.out.gain.value=mute?0:.8;try{localStorage.setItem('feierabend:mute',mute?'1':'0')}catch(_){}};
let how=false;try{how=localStorage.getItem('feierabend:how')==='1'}catch(e){}
function showHow(){show('hud','how');$('hud').classList.add('how');drawPref()}
function drawPref(){for(const b of document.querySelectorAll('#how [data-m]'))b.setAttribute('aria-pressed',b.dataset.m===pref.m);for(const b of document.querySelectorAll('#how [data-f]'))b.setAttribute('aria-pressed',+b.dataset.f===pref.feel);
  S.classList.toggle('pull',pref.m==='drag');S.hidden=!coarse||pref.m==='btn';$('pad').hidden=!coarse||pref.m!=='btn';$('howtxt').textContent=pref.m==='btn'?'Pfeil antippen lenkt ein wenig, halten lenkt immer stärker':pref.m==='drag'?'Auflegen und schieben. Der Stuhl folgt deinem Daumen, Loslassen hält die Spur':'Irgendwo auflegen, dann nach links oder rechts ziehen'}
for(const b of document.querySelectorAll('#how .seg button'))b.onclick=()=>{if(b.dataset.m)pref.m=b.dataset.m;else pref.feel=+b.dataset.f;try{localStorage.setItem('feierabend:steer',JSON.stringify(pref))}catch(e){}drawPref()};
$('endHow').onclick=e=>{e.currentTarget.blur();showHow()};$('endHow').hidden=!coarse;drawPref();
$('howgo').onclick=e=>{e.currentTarget.blur();how=true;try{localStorage.setItem('feierabend:how','1')}catch(_){}start()};$('howto').onclick=()=>showHow();$('howto').hidden=!coarse;$('keys').hidden=coarse;

/* ---------- Bild ---------- */
const sample=(rec,t)=>{const i=t*20,a=rec[Math.min(i|0,rec.length-1)],b=rec[Math.min((i|0)+1,rec.length-1)],k=i%1;return[0,1,2,3,5,6].map(j=>{let u=a[j]||0,v=b[j]||0;if(j>4){if(Math.abs(u)>.01&&Math.abs(v)<.01)v=Math.sign(u)*6.283}return lerp(u,v,k)})};
function pose(r,s,x,y,vx,fire,air,ghost,spin=0,flip=0,vy=0){r.piv.rotation.set(-flip,-spin,0);P(s,x,y,r.g.position);const sl=clamp((floorAt(s+.7,x)-floorAt(s-.7,x))/1.4,-.5,.4);r.g.rotation.order='YXZ';r.pt=lerp(r.pt||0,air?clamp(-vy*.03,-.32,.3):-Math.atan(sl),.2);r.g.rotation.set(r.pt-(fire?.07:0),at(ch,s)-vx*.045,vx*.022);
  for(const [q,f] of r.mov)f(q,time,air);if(!ghost){r.chair.rotation.y=Math.sin(time*7)*.05-vx*.02}}
const nz=new T.Vector3,dv=new T.Vector3;let foamT=0;
function spray(dt,s,v){foamT+=dt*95;fwd(s,dv);me.g.updateMatrixWorld(true);nz.set(me.gx,0,-.85).applyMatrix4(me.piv.matrixWorld);
  while(foamT>1){foamT--;const w=dv.clone().multiplyScalar(v-15-Math.random()*8);w.x+=rnd(2.2);w.z+=rnd(2.2);w.y=-1.5+rnd(1.6);const K=FOAM[worn.fuel]||FOAM[0];foam.add(nz,w,.24+Math.random()*.2,.12,.62,-1,worn.fuel===5?K[(time*16|0)%7]:K[Math.random()*K.length|0])}}
let camL=null;const tgt=new T.Vector3,cpos=new T.Vector3;
function chase(dt,s,x,y,v){const port=innerHeight>innerWidth;const ln=laneOf(s,x);camX=lerp(camX,ln||Math.abs(x)>hwAt(s)?x:x*.82,1-Math.exp(-(ln?14:9)*dt));camY=lerp(camY,y,1-Math.exp(-(p.air?y<camY?7:3.5:y<camY?7:11)*dt));if(ln)camL=ln;
  const back=port?5.6:4.7,cs=Math.max(1,s-back);let h=Math.max(camY,yAt(cs))+(port?2.65:2.15)+clamp(me.top-1.95,0,.8)*.8;const r=roomAt(cs);const cl=camL&&cs>=camL.a&&cs<camL.b&&(ln||Math.abs(x)>hwAt(s)-1)?camL:laneOf(cs,camX),[cl0,cl1]=lim(cs,cl);if(r.top)h=Math.min(h,yAt(cs)+(cl?cl.top:blend(cs,'top'))-.35);
  P(cs,clamp(camX,cl0+.5,cl1-.5),h,cpos);P(s+9,ln?camX:lerp(camX,0,.18),lerp(camY,yAt(s+9),.55)+(port?.35:.9),tgt);
  const sh=calm?0:shake*.22;cpos.x+=rnd(sh);cpos.y+=rnd(sh);cam.position.copy(cpos);cam.up.set(0,1,0);cam.lookAt(tgt);cam.rotateZ(calm?0:-p.vx*.004);
  fov((port?80:62)+(calm?0:clamp((v-16)*.55,0,14)));camS=cs}
let zoom=4.3,aim=1.02,F=70;function fov(f){F=lerp(F,f,.12);if(Math.abs(cam.fov-F)>.05){cam.fov=F;cam.updateProjectionMatrix()}}
function filmCam(dt,s,x,y,v){let n=Math.floor(film.t/2.4)%5;if(n===2&&laneOf(s,x))n=1;if(n!==film.cut){film.cut=n;film.s=Math.min(s+v*1.35,LEN-4);film.d=x>0?-1:1;F=60}
  const [l0,l1]=lim(s,laneOf(s,x)),cw=v=>clamp(v,l0+.6,l1-.6);let cs,cxx,h,f=62;
  if(n===0){cs=s+1.2;cxx=cw(x+film.d*4.2);h=1.15;f=66}else if(n===1){cs=s+4.6;cxx=cw(x+film.d*1.1);h=1.05;f=62}else if(n===2){cs=film.s;cxx=film.d*(hwAt(cs)-.7);h=1.7;f=58}else if(n===3){cs=s-3.4;cxx=cw(x+film.d*.9);h=.75;f=76}else{cs=s+2.8;cxx=cw(x-film.d*2.6);h=2.9;f=66}
  cs=clamp(cs,1,LEN-4);P(cs,cxx,(n===2?yAt(cs):Math.max(y,yAt(cs)))+h,cpos);const sh=calm?0:shake*.15;cpos.y+=rnd(sh);cam.position.copy(cpos);P(s+(n===3?5:0),x,y+.95,tgt);cam.lookAt(tgt);fov(innerHeight>innerWidth?f+8:f-6);camS=cs}
const fogC=new T.Color;
function mood(s){const r=roomAt(s+6);fogC.lerp(rgb(r.fog),.06);scene.fog.color.copy(fogC);scene.background=null;hemi.intensity=lerp(hemi.intensity,2.1*r.light,.06);sun.intensity=lerp(sun.intensity,1.7*r.light,.06);sky.position.copy(cam.position)}
fogC.set(ROOMS[0].fog);
function size(){const w=innerWidth,h=innerHeight;rend.setPixelRatio(Math.min(devicePixelRatio||1,coarse?1.75:2));rend.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}
addEventListener('resize',size);size();
const ways=[...$('way').children],wpos=(e,s)=>e.style.left=clamp((s-START)/(FINISH-START),0,1)*100+'%';
let lift=0;function raise(on){lift=lerp(lift,innerHeight>innerWidth?on:0,.1);if(lift>.002)cam.setViewOffset(innerWidth,innerHeight,0,innerHeight*lift,innerWidth,innerHeight);else if(cam.view)cam.clearViewOffset()}
let paused=false;function pause(on){paused=on;$('pause').hidden=!on;if(on){inp.l=inp.r=inp.f=inp.ff=false;inp.drag=inp.raw=0;inp.id=inp.fid=null;press(0);stick()}}
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(mode==='run')pause(true);mix(0,false,true);AC?.suspend?.()}else AC?.resume?.()});
$('goon').onclick=e=>{e.currentTarget.blur();audio();prev=performance.now();pause(false)};$('redo').onclick=e=>{e.currentTarget.blur();pause(false);start()};
let acu=0,prev=performance.now();
function frame(t){requestAnimationFrame(frame);let real=Math.min(.05,(t-prev)/1000);prev=t;if(!paused)tick(real)}
function tick(real){
  const dt=real*slow;time+=dt;shake=Math.max(0,shake-real*2.2);
  if(mode==='menu'){pose(me,START,0,yAt(START),Math.sin(time*1.4)*1.2,false,false);blob.position.copy(me.g.position);blob.position.y+=.03;const a=Math.sin(time*.35)*.5+.55+turn,port=innerHeight>innerWidth,ed=!$('look').hidden,big=ed&&cat>2;zoom=lerp(zoom,big?(cat===3?5.3:6.2):port?4.3:4.6,.12);P(START+Math.cos(a)*zoom,clamp(Math.sin(a)*zoom,-5.8,5.8),1.75,cam.position);P(START,0,(aim=lerp(aim,ed&&!big?1.4+clamp(me.top-1.9,0,.8)*.35:1.02,.12)),tgt);cam.lookAt(tgt);F=port?58:52;cam.fov=F;cam.updateProjectionMatrix();camS=2}
  else if(mode==='run'){acu+=dt;const st=steer(),fi=inp.f||inp.ff;while(acu>=DT&&mode==='run'){acu-=DT;if(p.n%2===0){p.code=(Math.round(st*20)+20)*4+(fi?2:0)+(inp.tk?1:0);inp.tk=false;p.log.push(p.code)}drive(p,p.code);if(p.ev.length)events(true)}
    {const q=p.tr?ease(p.tr.t/p.tr.d)*6.283:0;if(mode!=='crash')pose(me,p.s,p.x,p.y,p.vx,p.fire,p.air,false,p.tr?q*p.tr.k:0,p.tr&&!p.tr.k?q:0,p.vy)}$('trick').classList.toggle('on',p.air);if(p.fire&&mode==='run')spray(dt,p.s,p.v);
    $('clock').textContent=fmt(p.t);$('kmhv').textContent=Math.round(p.v*3.6);fb.style.setProperty('--p',p.pr.toFixed(0));fb.classList.toggle('on',p.fire);fb.classList.toggle('empty',p.empty);mix(p.v,p.fire,p.air);
    for(const [g,r,w] of[[gBot,rival?rival.run.rec:bot.rec,ways[0]],[gOwn,save.rec,ways[1]]])if(r&&g.g.visible){const q=sample(r,p.t);pose(g,q[0],q[1],q[2],q[3],false,false,true,q[4],q[5]);wpos(w,q[0]);const near=Math.abs(q[0]-p.s)<2.2&&Math.abs(q[1]-p.x)<1.6||q[0]<p.s-1.5;g.g.children.forEach(c=>c.visible=!near)}
    wpos(ways[2],p.s);chase(real,p.s,p.x,p.y,p.v)}
  else if(mode==='crash'||mode==='done'||mode==='rest'){
    if(crash){tickCrash(dt);const c=crash.a[0][1];mix(0,false,true);blob.visible=false;chase(real,lerp(p.s,c.s,.5),lerp(p.x,c.x,.6),p.y,8)}
    else{p.v=Math.max(0,p.v-13*dt);p.s=Math.min(p.s+p.v*dt,LEN-12);p.x*=1-dt;p.vy-=G*dt;p.y=Math.max(yAt(p.s),p.y+p.vy*dt);if(p.y===yAt(p.s))p.vy=0;pose(me,p.s,p.x,p.y,0,false,p.y>yAt(p.s)+.05);me.g.rotation.y+=(spin=p.v>0?spin+dt*p.v*.4:spin);mix(p.v,false,false);chase(real,p.s,p.x,p.y,p.v)}
    if(mode!=='rest'){endAt-=real;if(endAt<=0){mode='rest';results()}}}
  else if(mode==='film'){const L=film.L;film.t+=dt;const end=(L.rec.length-1)/20;
    if(film.t<end){const q=sample(L.rec,film.t),i=Math.min(film.t*20|0,L.rec.length-1),n=L.rec[Math.min(i+1,L.rec.length-1)],v=Math.max(4,(n[0]-L.rec[i][0])*20);[p.s,p.x,p.y,p.vx]=q;p.v=lerp(p.v,v,.3);p.fire=!!L.rec[i][4];const air=p.y>floorAt(p.s,p.x,p.y)+.12;p.vy=(n[2]-L.rec[i][2])*20;pose(me,p.s,p.x,p.y,p.vx,p.fire,air,false,q[4],q[5],p.vy);if(p.fire)spray(dt,p.s,p.v);PANES.forEach((g,j)=>{if(panes[j].visible&&p.s>g.s&&p.s<g.s+6&&Math.abs(p.x-g.x)<g.w)doGlass(j)});
      C.cans.forEach((c,j)=>{if(canM[j].visible&&Math.abs(c.s-p.s)<1&&Math.abs(c.x-p.x)<1.15)canM[j].visible=false});mix(p.v,p.fire,air);filmCam(real,p.s,p.x,p.y,p.v)}
    else{if(L.end==='crash'){if(!crash){[p.s,p.x,p.y]=[L.s,L.x,L.y];doCrash(L.hit,L.v,false);blob.visible=false;mix(0,false,true)}tickCrash(dt);const c=crash.a[0][1];filmCam(real,lerp(p.s,c.s,.6),c.x,Math.max(c.y,p.y),3)}
      else{p.v=Math.max(0,p.v-13*dt);p.s+=p.v*dt;p.fire=false;pose(me,p.s,p.x,yAt(p.s),0,false,false);mix(p.v,false,false);filmCam(real,p.s,p.x,p.y,p.v)}
      film.over+=real;if(film.over>2.4)endFilm()}
    $('ftime').textContent=fmt(Math.min(film.t,L.t))+' s'}
  spin=mode==='run'?0:spin;
  if(mode==='run'||mode==='done'||mode==='film'&&!crash||mode==='rest'&&!crash){const f=floorAt(p.s,p.x,p.y);P(p.s,p.x,f+.035,blob.position);blob.scale.setScalar(clamp(1-(p.y-f)*.12,.4,1))}
  canM.forEach((c,i)=>{if(Math.abs(C.cans[i].s-p.s)<120){c.rotation.y=time*2.4;c.position.y=yAt(C.cans[i].s)+C.cans[i].h+.22+Math.sin(time*4+i)*.1}});
  const fy=yAt(mode==='menu'?START:p.s+(crash?1:0));foam.tick(dt,fy);bits.tick(dt,fy);mood(camS);raise(mode==='done'||mode==='rest'||mode==='crash'?.31:mode==='menu'?(!$('main').hidden?.07:!$('look').hidden?.3:.2):0);rend.render(scene,cam)}

/* ---------- Start ---------- */
$('keys').innerHTML=(coarse?[]:[['← → oder A, D','Lenken'],['Leertaste halten','Löscher gibt Schub'],['↓ in der Luft','Trick, sauber landen gibt Tempo']]).map(([a,b])=>`<div><b>${a}</b>${b}</div>`).join('');
$('day').textContent=`Strecke vom ${DAY%100}.${(DAY/100|0)%100}. Bot-Zeit: ${fmt(bot.t)} s`+(first?.tries>9?`. Heute ${first.tries.toLocaleString('de')} Versuche, ${first.home} im Ziel`:'');
drawLook();drawStreak();$('start').textContent='Ausstempeln';$('start').disabled=false;
if(location.hostname==='localhost')window.feierabend={get p(){return p},get mode(){return mode},get prog(){return prog},get look(){return look},board,inp,pref,tick,start,bot,enc,DAY,wear,setTurn:v=>{turn=v}};
if(REEL===null){send();requestAnimationFrame(t=>{prev=t;frame(t)})}
else (await import('./reel.js')).studio({T,scene,cam,rend,solid,sky,hemi,sun,fogC,rgb,me,blob,gBot,gOwn,panes,canM,foam,bits,makeRacer,pose,sample,fwd,P,FOAM,INTERN,lookOf,bot,first,DAY,REEL,TRACK,api,fmt,asDay,setTime:v=>{time=v}});
