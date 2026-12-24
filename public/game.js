// Das Spiel: Bild, Kamera, Steuerung, Menüs, Bestenliste. Fahrphysik steht in sim.js, die Karten in karten/, der Baukasten für die Welt in bau.js.
import * as S from './sim.js';
import {clamp,lerp,ease,enc,dec,resim,ZU_LANG} from './sim.js';
import {KARTEN,TESTPHASE,FASSUNG,fassung,mapOf,nameOf,wahl,zaehlt,botNr} from './karten.js';
import {bauen} from './bau.js';
import {fahrer} from './fahrer.js';
import {crash as ragdoll} from './puppe.js';
import * as snd from './ton.js';
import {t,EN,LOC,FEHLT} from './sprache.js';
import {OPT,LOCK,FEAT,LK,owns} from './items.js';
import * as T from './three.module.min.js';
/* ---------- Helfer ---------- */
const $=i=>document.getElementById(i);
const fmt=z=>EN?z.toFixed(2):z.toFixed(2).replace('.',','),kmh=v=>Math.round(v*3.6);
const QUER=matchMedia('(orientation:landscape) and (max-height:520px)'); // Handy quer
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const coarse=matchMedia('(pointer:coarse)').matches;
const num=d=>d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate();
const read=(k,d=null)=>{try{return localStorage.getItem(k)??d}catch(e){return d}},write=(k,v)=>{try{v===null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch(e){}};
const V=T.Vector3,TAU=6.283185307179586,rnd=a=>(Math.random()-.5)*2*a;

/* ---------- Verbindung zum Server ---------- */
let CODE=read('feierabend:code');
async function api(path,{method='GET',body,ms=9000}={}){const a=new AbortController,t=setTimeout(()=>a.abort(),ms);
  try{const q=await fetch('/api'+path,{method,signal:a.signal,cache:'no-store',headers:{...(CODE?{authorization:'Bearer '+CODE}:{}),...(body?{'content-type':'application/json'}:{})},body:body?JSON.stringify(body):undefined}),o=await q.json().catch(()=>({}));
    if(!q.ok)throw Object.assign(new Error(o.why||q.status),{status:q.status,why:o.why});return o}finally{clearTimeout(t)}}
// Der Tag kommt vom Server, damit alle dieselbe Strecke fahren. Ohne Netz zählt die Berliner Uhrzeit.
const berlin=()=>{const p=Object.fromEntries(new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Berlin',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date()).map(x=>[x.type,+x.value]));return p.year*1e4+p.month*100+p.day};
// /?karte=bergstadt wählt eine Karte. Ohne Wunsch kommt die Karte des Tages
const WUNSCH=new URLSearchParams(location.search).get('karte')||'';
const [first]=await Promise.all([api('/day?karte='+encodeURIComponent(WUNSCH),{ms:5000}).catch(()=>null),Promise.race([Promise.all(['800 40px "Barlow Condensed"','700 16px Barlow'].map(f=>document.fonts.load(f))).catch(()=>{}),new Promise(r=>setTimeout(r,2500))])]);
const DAY=first?.day||berlin(),ENDS=first?Date.now()+first.left*1000:0,over=()=>ENDS?Date.now()>ENDS+1500:berlin()!==DAY;
const KARTE=wahl(WUNSCH,DAY),ZAEHLT=zaehlt(KARTE,DAY),[plan,kulisse]=await Promise.all([import(`./karten/${KARTE}.js`),import(`./karten/${KARTE}-bild.js`)]);S.use(plan);
const bot=resim(plan.BOTS[botNr(DAY,plan.BOTS.length)][0]);

/* ---------- Speicher nur in diesem Browser ---------- */
const KEY='feierabend:5:'+DAY+':'+KARTE+(fassung(KARTE)>FASSUNG?'~'+fassung(KARTE):'');let save={tries:0,best:null,rec:null,ways:[],up:null};
try{save=Object.assign(save,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){}
try{for(const k of Object.keys(localStorage))if(/^feierabend:(\d:|offen:|stadt$|karte$|how$|reelend$)/.test(k)&&!k.startsWith('feierabend:5:'+DAY))localStorage.removeItem(k)}catch(e){}
// Der beste Lauf je Karte bleibt über den Tag hinaus erhalten. Nach einem Umbau der Karte passt er vielleicht nicht mehr, dann fliegt er raus
const REK='feierabend:rekord:'+KARTE;let rekord=null;const passt=o=>{try{const r=o?.log&&resim(o.log);return r&&Math.abs(r.t-o.t)<1e-6?{t:o.t,log:o.log}:null}catch(e){return null}};
try{rekord=passt(JSON.parse(read(REK,'null')))}catch(e){}if(save.up&&(!rekord||save.up.t<rekord.t))rekord=passt(save.up)||rekord;
const merkRekord=(t,log)=>{if(!rekord||t<rekord.t-1e-9){rekord={t,log};write(REK,JSON.stringify(rekord))}};if(rekord)write(REK,JSON.stringify(rekord));
const store=()=>{if(ZAEHLT)write(KEY,JSON.stringify(save))};

const FOAM=[['#ffffff'],['#fff6e0','#c99a6a','#8a5532'],['#d9772e','#e0a83a','#7f9a45','#b5502a'],['#dd2a1e','#c41f16'],['#ff5fa2','#ffd23f','#4fc3f7','#7ed957','#b388ff','#ffffff'],['#e8352a','#f58a2e','#ffd93b','#5cc26a','#4a9be0','#7a5fd0','#d966b0']];
// Fortschritt: an welchen Tagen gefahren, längste Serie, Leistungen
let prog={days:[],max:0,bot:0,ways:0,boss:0};
const asDay=n=>new Date(n/1e4|0,(n/100|0)%100-1,n%100,12),before=n=>{const d=asDay(n);d.setDate(d.getDate()-1);return num(d)},after=n=>{const d=asDay(n);d.setDate(d.getDate()+1);return num(d)};
const runTo=d=>{let n=0;const S=new Set(prog.days);while(S.has(d)){n++;d=before(d)}return n};
const streak=()=>runTo(prog.days.includes(DAY)?DAY:before(DAY));
function merge(o){if(!o||typeof o!=='object')return;const ok=n=>Number.isInteger(n)&&n>20260101&&n<=DAY;prog.days=[...new Set([...prog.days,...(Array.isArray(o.days)?o.days:[])])].filter(ok).sort((a,b)=>a-b).slice(-90);
  for(const k of['max','bot','ways','boss'])prog[k]=Math.max(prog[k],Number.isFinite(o[k])?o[k]:0);for(const d of prog.days)prog.max=Math.max(prog.max,runTo(d))}
try{merge(JSON.parse(localStorage.getItem('feierabend:prog')||'{}'))}catch(e){}
const keepProg=()=>{try{localStorage.setItem('feierabend:prog',JSON.stringify(prog))}catch(e){}};
const owned=(k,i)=>owns(prog,k,i),YDAY=before(DAY);
// Der Server hat das letzte Wort über den Fortschritt
const adopt=m=>{if(!m)return;prog={days:m.days,max:m.max,boss:m.boss,bot:m.bot,ways:m.ways};keepProg()};
if(first?.me)adopt(first.me);else if(first&&CODE){CODE=null;write('feierabend:code',null)}
const ITEMS=Object.entries(LOCK).flatMap(([k,v])=>Object.entries(v).map(([i,l])=>({k,i:+i,name:t(OPT[k][i]),...l})));
// Belohnungen gibt es nur für Läufe, die schneller sind als der Praktikant. sieg = heute auf dieser Karte geschafft
const sieg=()=>save.best!==null&&save.best<bot.t;
let news=[];function earn(o){if(!ZAEHLT)return;const had=ITEMS.filter(x=>owned(x.k,x.i));merge({...o,days:sieg()?[...prog.days,DAY]:prog.days,ways:sieg()&&save.ways.length>=S.IDS.length?1:0});news.push(...ITEMS.filter(x=>owned(x.k,x.i)&&!had.includes(x)));keepProg()}
let rival=null;const PLAIN=Object.fromEntries(LK.map(k=>[k,0])),INTERN={...PLAIN,extra:2,shirt:1,face:0};
let look={name:'',...PLAIN};
if(first?.me&&!read('feierabend:look')){LK.forEach((k,i)=>look[k]=first.me.look[i]||0);look.name=first.me.name}
try{const l=JSON.parse(localStorage.getItem('feierabend:look')||'{}');for(const k in OPT)if(l[k]>=0&&l[k]<OPT[k].length&&owned(k,l[k]|0))look[k]=l[k]|0;if(typeof l.name==='string')look.name=l.name.slice(0,14)}catch(e){}
const keepLook=()=>{try{localStorage.setItem('feierabend:look',JSON.stringify(look))}catch(e){}};

/* ---------- 3D-Aufbau ---------- */
const rend=new T.WebGLRenderer({canvas:$('view'),antialias:true,powerPreference:'high-performance'});
rend.outputColorSpace=T.SRGBColorSpace;
const scene=new T.Scene(),cam=new T.PerspectiveCamera(70,1,.25,1100);scene.fog=new T.Fog('#cfe8ea',150,640);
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
const quad=(A,a,b,c,d,lo,hi=lo)=>{A.tri(a,b,c,rgb(lo),rgb(lo),rgb(hi));A.tri(a,c,d,rgb(lo),rgb(hi),rgb(hi))};
const mk=()=>new T.Matrix4(),eu=new T.Euler(),qq=new T.Quaternion();
const mat4=(p,s,r=[0,0,0])=>mk().compose(new T.Vector3(...p),qq.setFromEuler(eu.set(...r)),new T.Vector3(...s)).clone();
function text(str,w,h,bg,fg,size=.62){if(bg)str=t(str);const c=document.createElement('canvas');c.height=128;c.width=Math.round(128*w/h);const g=c.getContext('2d');
  if(bg){g.fillStyle=bg;g.fillRect(0,0,c.width,c.height)}g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';let f=128*size;do{g.font=`800 ${f}px "Barlow Condensed","Arial Narrow",sans-serif`;f-=3}while(g.measureText(str).width>c.width*.92&&f>10);g.fillText(str,c.width/2,68);
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;return new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:!bg}))}
// Teile zu einem Netz zusammenfassen
function part(G,list,mat=solid){const A=new Acc;for(const [g,p,s,c,r] of list)A.geo(base[g],mat4(p,s,r),c);const m=A.mesh(mat);G.add(m);return m}
class Pool{constructor(geo,mat,n){this.m=new T.InstancedMesh(geo,mat,n);this.m.frustumCulled=false;this.a=Array.from({length:n},()=>({l:0}));this.i=0;this.o=new T.Object3D;for(let i=0;i<n;i++)this.m.setColorAt(i,rgb('#fff'));scene.add(this.m)}
  add(p,v,l,s0,s1,g,c='#ffffff'){const i=this.i=(this.i+1)%this.a.length,q=this.a[i];Object.assign(q,{p:p.clone(),v:v.clone(),l,L:l,s0,s1,g,r:Math.random()*6,w:(Math.random()-.5)*14});if(c){this.m.setColorAt(i,rgb(c));this.m.instanceColor.needsUpdate=true}}
  tick(dt,fy){this.a.forEach((q,i)=>{if(q.l>0){q.l-=dt;q.v.y-=q.g*dt;q.p.addScaledVector(q.v,dt);if(q.p.y<fy+.06){q.p.y=fy+.06;q.v.multiplyScalar(.7)}q.r+=q.w*dt;const t=1-Math.max(0,q.l)/q.L;this.o.position.copy(q.p);this.o.rotation.set(q.r,q.r*.7,0);this.o.scale.setScalar(Math.max(.001,lerp(q.s0,q.s1,t)*(t>.7?(1-t)/.3:1)))}else this.o.scale.setScalar(.0001);this.o.updateMatrix();this.m.setMatrixAt(i,this.o.matrix)});this.m.instanceMatrix.needsUpdate=true}}
const foam=new Pool(new T.IcosahedronGeometry(.5,0),new T.MeshLambertMaterial({color:'#fff',emissive:'#4d4a54',flatShading:true}),220);
const bits=new Pool(new T.BoxGeometry(1,.06,.7),new T.MeshLambertMaterial({color:'#fff',emissive:'#444',side:T.DoubleSide}),160);
const K={T,scene,part,base,mat4,solid,glow,rgb,Acc,quad,text},welt=bauen(K,kulisse,{hemi,sun}),{LOOK,sky,tiles,props,cans,home,bild,gy}=welt;
const {makeRacer,makeGhost}=fahrer({scene,part,text,glow});
let worn=look,me=makeRacer(look);scene.add(me.g);
const shade='#2b2030',blob=new T.Mesh(new T.CircleGeometry(.62,18),new T.MeshBasicMaterial({color:shade,transparent:true,opacity:.36,depthWrite:false}));blob.rotation.x=-Math.PI/2;scene.add(blob);const HOCH=new V(0,0,1);
const gBot=makeGhost('#6d5a80',t('Praktikant (Bot)'),INTERN),gOwn=makeGhost('#2fae9c',t('Dein Bestlauf'),look);

/* ---------- Spielzustand ---------- */
let mode='menu',p=S.newRun(),shake=0,slow=1,crash=null,fin=null,film=null,last=null,endAt=0,time=0,camH=p.h,camD=6,F=70,acu=0,prev=performance.now(),spitze=0,kick=0,where='',flying=[],paused=false;
const inp={l:false,r:false,u:false,dn:false,ff:false,tk:false,rw:false,drag:0,raw:0,ry:0,id:null,fid:null,tid:null,pad:false,lx:0,ax:0,ay:0,cx:0,dir:0,d0:0,th:0};
const st=$('stick'),pad=$('pad'),fb=$('fire'),winke=document.querySelectorAll('.wink'),hud=$('hud');
const show=(...ids)=>{for(const i of['hud','menu','end','film','how'])$(i).hidden=!ids.includes(i);hud.classList.remove('how','home');$('oben').hidden=!(ids.includes('hud')||ids.includes('end'))||ids.includes('how')};
function reset(){$('nochmal').hidden=true;if(crash)crash.end();if(fin)home.end(fin);home.reset();auftrag.reset();crash=fin=null;me.g.visible=blob.visible=true;me.piv.rotation.set(0,0,0);welt.aufstellen();flying=[];slow=1;shake=0;camH=S.START.h;camD=6;camY=null}
let neuTag=false;function start(){if(paused)return;verlassen();news=[];if(over()&&!neuTag){neuTag=true;location.reload();return}if(coarse&&!how){showHow();return}snd.audio();film=null;p=S.newRun();reset();mode='run';save.tries++;tries++;store();show('hud');drawPref();
  Object.assign(inp,{drag:0,raw:0,ry:0,dir:0,th:p.h,id:null,fid:null,ff:false,tk:false});press(0);knob();spitze=0;where='';acu=0;$('tricktext').className='num';say(t(plan.los));
  const ziel=rival?rival.run.t:save.best;$('split').textContent=ziel===null?t('Bot {0}',fmt(bot.t)):rival?rival.name+' '+fmt(ziel):t('Best {0}',fmt(ziel));
  gOwn.tag(look.name?t('{0} (Bestlauf)',look.name):t('Dein Bestlauf'));gBot.tag(rival?rival.name:t('Praktikant (Bot)'));gBot.dress(rival?rival.look:INTERN);gOwn.dress(look);gBot.g.visible=true;gOwn.g.visible=!!save.rec;snd.tone(520,.12,.25);snd.tone(780,.2,.25,780,'triangle',.12);prev=performance.now()}
let ortT;function say(t,sub){const e=$('ort');e.textContent=t;if(sub){const s=document.createElement('small');s.textContent=sub;e.append(s)}e.classList.add('on');clearTimeout(ortT);ortT=setTimeout(()=>e.classList.remove('on'),sub?1700:1200)}
let trT;function trick(t,ok){const e=$('tricktext');e.textContent=t;e.className='num on'+(ok?'':' bad');clearTimeout(trT);trT=setTimeout(()=>e.className='num',1000)}

/* ---------- Was unterwegs passiert ---------- */
// Freie Umgebung für das Ragdoll
function touch(R,p,q,r){for(const b of R.near){const a=[p.x-b.x0+r,b.x1+r-p.x,p.z-b.z0+r,b.z1+r-p.z],top=b.y1+r-p.y;if(top<=0||p.y<b.y0-r||Math.min(...a)<=0)continue;const m=Math.min(...a);if(top<m||top<.3){const vy=p.y-q.y;p.y+=top;q.y=p.y+Math.min(0,vy)*.28;q.x+=(p.x-q.x)*.1;q.z+=(p.z-q.z)*.1;R.down++;continue}
    const i=a.indexOf(m),ax=i<2?'x':'z',s=i&1?1:-1,v=p[ax]-q[ax];p[ax]+=s*m;q[ax]=p[ax]+(v*s<0?v*.25:-v);if(Math.abs(v)*120>4)R.hit=Math.max(R.hit,.4)}
  const f=S.floor(p.x,p.z,p.y)+r;if(p.y<f){const vy=(p.y-q.y)*120;if(vy<-3)R.hit=Math.max(R.hit,Math.min(1,-vy/14));p.y=f;q.y=f+Math.min(0,vy)/120*(vy<-1.5?.34:0);q.x+=(p.x-q.x)*.06;q.z+=(p.z-q.z)*.06;R.down++}}
function doCrash(){const v=S.speed(p),o=p.hit.o,g=gy(p.x,p.z),h=o.k==='hecke'&&o.y1===undefined?1.5:(o.y1??o.h??2)-(o.y1!==undefined?g:0);shake=1;slow=calm?1:.35;snd.noise(500,.5,1.1);snd.noise(2500,.25,.5);snd.tone(110,.35,.6,40,'square');const near=S.SOLID.filter(b=>p.x>b.x0-40&&p.x<b.x1+40&&p.z>b.z0-40&&p.z<b.z1+40);
  crash=ragdoll(K,me,{h,k:o.k},Math.max(14,v),{h:Math.atan2(p.vx,p.vz),y:p.y,touch:(R,a,b,r)=>{R.near=near;touch(R,a,b,r)}});crash.clock=0;crash.bang=0;if(p.wurf&&p.x>S.HOME.gate-75)crash.ziel=new V(p.wurf.x,p.wurf.y+.5,p.wurf.z);const pos=tmp.set(p.x,p.y+.6,p.z);for(let i=0;i<30;i++)bits.add(pos,new V(p.vx*.35+rnd(6),Math.random()*7,p.vz*.35+rnd(6)),1.4,.2,.12,9,['#ffffff','#fff6e6','#f3c23c','#e02b20'][i%4]);blob.visible=false;trick(t(['Autsch!','Aua!','Kurz hingelegt','Das gibt einen blauen Fleck'][p.crashes%4]),false)}
const fmtW=w=>[...w].filter(c=>c==='1').length;
// live = echter Lauf. Im Replay laufen dieselben Ereignisse, nur ohne Speichern
function events(live){for(const e of p.ev){const [n,a]=e.split(':');
  if(n==='crash'){doCrash();if(live)$('nochmal').hidden=false}
  else if(n==='up'){$('nochmal').hidden=true;if(crash){crash.end();crash=null}blob.visible=true;slow=1;camH=p.h;camY=null;inp.th=p.h;snd.tone(520,.1,.2);snd.tone(700,.14,.2,700,'triangle',.08)}
  else if(n==='bump'){shake=Math.max(shake,.2+a*.5);snd.noise(700,.18,.3+a*.5);snd.tone(150,.15,.3,70)}
  else if(n==='land'){shake=Math.max(shake,a*.6);if(a>.12)snd.noise(300,.2,.2+a*.6);if(a>.3)for(let i=0;i<8;i++)bits.add(tmp.set(p.x+rnd(.6),p.y+.1,p.z+rnd(.6)),new V(p.vx*.5+rnd(2.5),Math.random()*2.4,p.vz*.5+rnd(2.5)),.8,.12,.08,9,'#fff6e6')}
    else if(n==='prop'){const m=props[a],o=S.PROP[a];flying.push({m,v:new V(p.vx*1.15+rnd(3),4+Math.random()*4,p.vz*1.15+rnd(3)),w:new V(rnd(9),rnd(9),rnd(9)),t:0});shake=Math.max(shake,.12+o.m);snd.noise(900+Math.random()*900,.16,.45);snd.tone(200+Math.random()*160,.12,.25,90,'square');if(o.k==='customer')trick(t('Entschuldigung!'),true);if(o.k==='boss'){p.chef=(p.chef||0)+1;trick(t(['Schönen Feierabend!','Morgen, Chef!','Hab schon ausgestempelt!'][Math.random()*3|0]),true)}}
  else if(n==='sprung'){snd.noise(1700,.2,.5,'bandpass');snd.tone(240,.16,.3,520,'triangle');for(let i=0;i<9;i++){const w=i/9*TAU;foam.add(tmp.set(p.x+Math.cos(w)*.4,p.y+.1,p.z+Math.sin(w)*.4),new V(p.vx*.8+Math.cos(w)*4,-.5+rnd(.6),p.vz*.8+Math.sin(w)*4),.2,.12,.38,-1,'#ffffff')}}
  else if(n==='kante'){snd.noise(500,.12,.5);shake=Math.max(shake,.25)}
  else if(n==='feder'){snd.tone(180,.4,.45,760,'sine');shake=Math.max(shake,.2);kick=1}
  else if(n==='whoosh'){snd.noise(1400,.22,.35,'bandpass');if(a)trick(t(FLIPS[a]),true)}
  else if(n==='pad'){kick=1;snd.tone(420,.22,.22,900,'sawtooth');shake=Math.max(shake,.15)}
  else if(n==='splash'){snd.noise(900,.6,.8);snd.noise(3000,.4,.4,'highpass');for(let i=0;i<40;i++)bits.add(tmp.set(p.x+rnd(1),S.WATER+.1,p.z+rnd(1)),new V(p.vx*.3+rnd(5),2+Math.random()*7,p.vz*.3+rnd(5)),1,.22,.1,14,['#cfeef7','#7cc7e8','#ffffff'][i%3])}
  else if(n==='can'){cans[a].visible=false;snd.tone(660,.1,.3);snd.tone(990,.18,.3,990,'triangle',.08)}
  else if(n==='empty')snd.tone(220,.2,.25,110,'square');
    else if(n==='way'){if(!live){say(t(S.PLACE[a]));continue}if(!save.ways.includes(a)){save.ways.push(a);p.found=true;store();snd.tone(700,.1,.22);snd.tone(1050,.16,.22,1050,'triangle',.07);say(t(S.PLACE[a]),t('Heute entdeckt: {0} von {1}',save.ways.length,S.IDS.length))}else say(t(S.PLACE[a]))}
  else if(n==='trick'){const sp=fmtW(a),fl=a.length-sp;if(sp||fl>1)trick([sp?sp*360+'°':'',fl?(fl>1?fl+'× ':'')+t('Flip'):''].filter(Boolean).join(' + '),true);for(let i=0;i<a.length;i++)snd.tone(600+i*200,.16,.3,900+i*250,'triangle',i*.08)}
  else if(n==='cp'){auftrag.holen(a-1,live);const c=S.CPS[a-1],g=live&&(rival?rival.run:bot).cpt?.[a-1];say(t(c.name),t(c.spruch,kmh(S.speed(p))));shake=Math.max(shake,.3);[660,880,1175].forEach((f,i)=>snd.tone(f,.2,.28,f,'triangle',i*.09));if(live&&g)trick((p.t<g?'−':'+')+fmt(Math.abs(p.t-g))+' s',p.t<g)}
  else if(n==='zu'){if(live){say(t('Tür zu!'),t(S.M.TUER[p.cp]));snd.tone(180,.3,.4,90,'square');shake=Math.max(shake,.3)}}
  else if(n==='fumble'){shake=Math.max(shake,.6);snd.tone(260,.3,.4,90,'square');trick(t('Verdreht!'),false)}
    else if(n==='done')finish(live)}p.ev.length=0}

/* ---------- Finale: durch die Haustür auf die Couch ---------- */
const NEXT=t('Morgen: {0}',t(nameOf(mapOf(after(DAY)))));
K.haltung=(r,s,x,y,vx,fire,air)=>{home.P(s,x,y,tmp);pose(r,tmp.x,y,tmp.z,Math.PI/2,{fire,air})};
function finish(live){const v=S.speed(p);let rag=null;$('nochmal').hidden=true;if(p.flug&&crash){rag=crash.man.p.map(q=>q.clone());crash.end();crash=null}slow=1;mode=live?'done':'film';hud.classList.add('home');wehen(0);gBot.g.visible=gOwn.g.visible=false;endAt=rag?7.6:5.6;$('clock').textContent=fmt(p.t);
  fin=home.begin(me,{s:home.HS+p.x-S.HOME.x,x:p.z-(S.HOME.z||0),y:p.y,v,vy:p.vy,rag});fin.t=0;let d=p.h-Math.PI/2;fin.dh=rag?0:d-Math.round(d/TAU)*TAU;home.screen(t('{0} s',fmt(p.t)),NEXT);home.fotos(auftrag.fotos);if(live)$('share').hidden=!auftrag.fotos.length;
  [523,659,784,1047].forEach((f,i)=>snd.tone(f,.3,.3,f,'triangle',i*.11));for(let i=0;i<34;i++)bits.add(tmp.set(p.x+Math.random()*3,(S.HOME.y||0)+.2,p.z+rnd(2.4)),new V(v*.5+rnd(5),1.5+Math.random()*4,rnd(6)),1.6,.2,.16,5,['#6a9c5c','#8cbb68','#d9a441','#f29ac0'][i%4])
  if(!live)return;const zaehlt=p.t<=ZU_LANG,schnell=zaehlt&&p.t<bot.t,why=p.found||schnell&&(!prog.bot||!prog.days.includes(DAY)||p.chef&&prog.boss<10);
  last={log:p.log.slice(),rec:p.rec,t:p.t,tricks:p.tricks,crashes:p.crashes,ways:[...p.ways],flug:!!p.flug,zaehlt,old:save.best};last.best=zaehlt&&(save.best===null||p.t<save.best);if(last.best){save.best=p.t;save.rec=p.rec}earn({bot:schnell?1:0,boss:prog.boss+(schnell?p.chef||0:0)});
  if(zaehlt)merkRekord(p.t,enc(p.log));if(zaehlt&&(!save.up||p.t<save.up.t-1e-9)){save.up={t:p.t,log:enc(p.log)};board.rank=ZAEHLT?'prüfe':null;report()}else if(why&&zaehlt)report();store()}
// Ändert dieser Lauf etwas am Fortschritt? Dann erfährt es der Server auch, wenn die Zeit schlecht war oder man abbricht
const neues=()=>p.found;
function verlassen(){if(mode!=='run'||p.end||p.t<8||p.t>ZU_LANG||!neues())return;earn({});report()}
function goHome(real){const a=fin.t;slow=calm?1:home.slow(fin,a);fin.t+=real*slow;home.step(fin,fin.t);if(fin.t<fin.door&&fin.dh)me.g.rotation.y+=fin.dh*(1-ease(clamp(fin.t/.35,0,1)));
  for(const e of home.events(fin,a,fin.t)){home.fx(e,fin,{foam,bits,rnd});if(e==='salto')snd.noise(1300,.28,.5,'bandpass');if(e==='rumms'){shake=.7;snd.noise(180,.4,1.1);snd.noise(1800,.12,.3);snd.tone(80,.4,.7,34,'sine');snd.tone(2100,.16,.1,1700,'triangle',.05)}if(e==='tür'){shake=1;snd.noise(600,.5,1.1);snd.noise(2600,.3,.6);snd.tone(120,.35,.6,45,'square')}if(e==='platsch'){shake=.8;snd.noise(240,.35,1.1);snd.tone(100,.3,.6,45,'sine');snd.noise(900,.8,.35,'bandpass')}if(e==='bonk'){shake=.5;snd.tone(190,.16,.6,90,'triangle');snd.noise(500,.1,.5)}if(e==='rollt')snd.noise(700,.9,.18,'bandpass');if(e==='couch'){shake=.8;snd.noise(260,.45,1.2);snd.tone(95,.4,.7,38,'sine');snd.tone(210,.35,.3,520,'sine',.05)}if(e==='bier'){snd.tone(340,.07,.5,900,'sine');snd.tone(2300,.14,.12,1900,'triangle',.02);snd.noise(5200,.7,.22,'highpass')}}
  const y0=S.HOME.y||0;tmp.copy(fin.p);blob.visible=fin.t<fin.land;blob.rotation.set(-Math.PI/2,0,0);blob.position.set(tmp.x,y0+.1,tmp.z);snd.mix(fin.t<fin.door?fin.sp:0,false,fin.t>=fin.door);
  if(fin.t<fin.door-.03){chase(real,tmp.x,y0,tmp.z,Math.PI/2+fin.dh*(1-ease(clamp(fin.t/.35,0,1))),fin.sp);return}
  const f=home.cam(fin,fin.t,innerHeight>innerWidth,eye,tgt,QUER.matches),sh=calm?0:shake*.08;eye.x+=rnd(sh);eye.y+=rnd(sh);cam.position.copy(eye);cam.up.set(0,1,0);cam.lookAt(tgt);F=f;cam.fov=f;cam.updateProjectionMatrix()}
function results(){const opp=rival?rival.name:t('Der Praktikant'),ot=rival?rival.run.t:bot.t,d=last.t-ot,n=(a,e,m)=>t(a===1?e:m,a);
  $('etitle').textContent=last.best&&last.old!==null?t('Neuer Bestlauf!'):last.flug?t('Bauchlandung!'):look.name?t('{0} hat Feierabend!',look.name):t('Feierabend!');$('ebig').textContent=t('{0} s',fmt(last.t));
  $('etext').textContent=!last.zaehlt?t('Ab zwei Minuten zählt die Zeit nicht mehr.'):(d<0?t('{0} ist noch im Büro.',opp):t('{0} war {1} s früher da.',opp,fmt(d)))+(sieg()?'':' '+t('Schlag den Praktikanten, dann zählt der Tag für Belohnungen.'));
  const L=[[t('Platz heute'),''],[t('Bestzeit heute'),save.best===null?t('noch offen'):t('{0} s',fmt(save.best))],[t('Spitze'),kmh(spitze)+' km/h'],[t('Unterwegs'),n(last.tricks,'{0} Trick','{0} Tricks')+', '+n(last.crashes,'{0} Sturz','{0} Stürze')],[t('Orte entdeckt'),t('{0} von {1}',save.ways.length,S.IDS.length)]];
  $('elist').replaceChildren(...L.flatMap(([a,b],i)=>{const t=document.createElement('dt'),d=document.createElement('dd');t.textContent=a;d.textContent=b;if(!i)d.id='rank';return[t,d]}));
  malTeilbild();$('sign').hidden=!(!look.name&&save.up);$('nick2').value='';show('end');uebersicht($('eplan'),last.rec);$('end').classList.add('lock');setTimeout(()=>$('end').classList.remove('lock'),380);drawRank();drawNews();eng()}
// Wenig Platz: mit Neuigkeiten oder Namensfeld bleibt die Übersicht weg
const eng=()=>$('eplan').parentElement.classList.toggle('eng',!$('news').hidden||!$('sign').hidden);
function wear(l){scene.remove(me.g);me.g.traverse(o=>o.geometry?.dispose());worn=l;me=makeRacer(l);scene.add(me.g)}
// Replay: dieselben Eingaben fahren den Lauf noch einmal, nur mit anderer Kamera
function startFilm(log,who=null){snd.audio();if(who)wear(who.look);p=S.newRun();reset();mode='film';film={log,i:0,t:0,cut:-1,d:1,over:0,who,fix:new V};gBot.g.visible=gOwn.g.visible=false;$('fname').textContent=who?who.name:look.name;show('film');acu=0;prev=performance.now()}
function endFilm(){const w=film.who;film=null;snd.mix(0,false,true);wehen(0);if(w){wear(look);toPanel(w.zu||'board')}else{p=S.newRun();mode='rest';p.x=S.HOME.gate;p.rec=last.rec;if(crash){crash.end();crash=null}if(!fin){fin=home.begin(me,{s:home.FINISH,x:0,y:0,v:20,vy:0});fin.t=5;fin.dh=0;home.step(fin,5)}show('end')}}
// Kamerafahrt der eigenen Bestzeit. Wer auf einem anderen Gerät gefahren ist, bekommt seinen heutigen Lauf vom Server
const meiner=()=>rekord||rowsOf(DAY).find(e=>e.mine&&!(save.up&&Math.abs(save.up.t-e.t)<1e-6))||null;
function drawBest(){const m=meiner();$('best').hidden=!m;if(m)$('bestt').textContent=t('{0} s',fmt(m.t))}
$('best').onclick=async e=>{e.currentTarget.blur();const m=meiner(),wer={name:look.name||t('Meine Bestzeit'),look,zu:'main'};if(!m||$('start').disabled)return;snd.audio();if(m===rekord){startFilm(dec(m.log),wer);return}
  $('bestt').textContent=t('lädt …');await fetchRun(m,(run,log)=>{if(!$('main').hidden)startFilm(dec(log),wer)});if(mode==='menu')$('bestt').textContent=board.runs.has(m.id+m.t)?t('{0} s',fmt(m.t)):t('gerade nicht verfügbar')};
function toPanel(n){reset();p=S.newRun();mode='menu';gBot.g.visible=gOwn.g.visible=false;wehen(0);show('menu');panel(n)}
// Übersichtskarte mit gefahrenem Weg und Ortsnamen
const {MW,MH,SW,SH,sx,sz,GX,bild:kartenbild}=welt.plan;for(const i of['smap','eplan']){const c=$(i);[c.width,c.height]=i==='smap'?[SW,SH]:[MW,MH]}
function uebersicht(cv,rec){const c=cv.getContext('2d');c.clearRect(0,0,MW,MH);c.drawImage(kartenbild,0,0);if(rec){c.lineWidth=15;c.lineJoin='round';c.strokeStyle='#fff';c.beginPath();rec.forEach(q=>c.lineTo(sx(q[0]),sz(q[1])));c.stroke();c.lineWidth=8;c.strokeStyle='#e02b20';c.stroke()}
  c.font=`800 ${GX>800?34:24}px "Barlow Condensed","Arial Narrow",sans-serif`;c.textAlign='center';for(const [ort,x,z] of S.M.LABEL){const n=t(ort);c.lineWidth=5;c.lineJoin='round';c.strokeStyle='rgba(42,28,43,.85)';c.strokeText(n,sx(x),sz(z)+7);c.fillStyle='#fff';c.fillText(n,sx(x),sz(z)+7)}}

/* ---------- Bestenliste ---------- */
const lookOf=a=>Object.fromEntries(LK.map((k,i)=>[k,Number.isInteger(a?.[i])&&a[i]>=0&&a[i]<OPT[k].length?a[i]:0]));
const board={state:first?'on':'off',tab:DAY,sel:null,day:{[DAY]:first,[YDAY]:null},uid:first?.me?.id||null,rank:first?.rank||null,runs:new Map,busy:''};
function rowsOf(day){const d=board.day[day],today=day===DAY,L=(d?.top||[]).map((e,i)=>({id:e.id,t:e.t,name:e.name||t('Namenlos'),look:lookOf(e.look),no:i+1,mine:e.id===board.uid}));
  if(today&&save.up&&!L.some(e=>e.mine))L.push({id:'me',t:save.up.t,name:look.name||t('Du'),look,no:Number.isInteger(board.rank)?board.rank:'–',mine:true});
  if(d||today)L.push({id:'bot',t:today?bot.t:d.bot,name:t('Praktikant'),no:t('Bot'),look:INTERN});return L.sort((a,b)=>a.t-b.t)}
function drawRank(){const e=$('rank');if(!e)return;const h=board.day[DAY]?.home||0;e.textContent=!ZAEHLT?t('zählt nicht'):board.rank==='prüfe'?t('wird geprüft …'):board.rank==='abgelehnt'?t('nicht bestätigt'):Number.isInteger(board.rank)?t('{0} von {1}',board.rank,Math.max(h,board.rank)):!save.up?t('noch offen'):t('gerade offline')}
function drawBoard(){drawRank();if($('board').hidden)return;const day=board.tab,today=day===DAY,rows=rowsOf(day);
  if(!rows.some(x=>x.id===board.sel))board.sel=null;
  $('list').replaceChildren(...rows.map(e=>{const li=document.createElement('li'),b=document.createElement('button');b.className=(e.mine?'mine ':'')+(e.id===board.sel?'sel':'');b.disabled=!today;b.setAttribute('aria-pressed',e.id===board.sel);for(const [w,k] of[[e.no,'no'],[e.name,'nm'],[t('{0} s',fmt(e.t)),'tm']]){const q=document.createElement('span');q.className=k;q.textContent=w;b.append(q)}b.onclick=()=>{board.sel=board.sel===e.id?null:e.id;drawBoard()};li.append(b);return li}));
  $('tday').setAttribute('aria-pressed',today);$('yday').setAttribute('aria-pressed',!today);
  const s=rows.find(x=>x.id===board.sel);$('pick').hidden=!s;if(s){$('duel').textContent=board.busy||(s.id==='bot'?t('Gegen den Bot'):s.mine?t('Selbst schlagen'):t('Gegen {0}',s.name));
    $('duel').onclick=()=>{snd.audio();if(s.id==='bot'||s.mine){rival=null;start()}else fetchRun(s,run=>{rival={name:s.name,run,look:s.look};start()})};
    $('watch').onclick=()=>{snd.audio();fetchRun(s,(run,log)=>startFilm(dec(log),s))}}
  const d=board.day[day],zahl=()=>[d.tries.toLocaleString(LOC),d.home];$('bnote').textContent=board.note||(board.state==='off'?t('Keine Verbindung. Du siehst nur deine eigene Zeit.'):!d?t('Zeiten werden geladen …'):rows.length<2?t(today?'Noch niemand im Ziel. Wer zuerst ankommt, steht ganz oben.':'Für gestern gibt es hier keine Zeiten.'):today?(d.tries?t('Heute {0} Versuche, {1} im Ziel.',...zahl())+' ':'')+t('Tippe auf eine Zeit, um gegen sie zu fahren oder den Lauf anzusehen.'):t('Gestern: {0} Versuche, {1} im Ziel.',...zahl()))}
// Geister lädt das Spiel erst, wenn jemand sie sehen will, und rechnet sie hier nach
async function fetchRun(e,then){if(e.id==='bot')return then(bot,plan.BOTS[botNr(DAY,plan.BOTS.length)][0]);const k=e.id+e.t;if(board.busy)return;
  if(!board.runs.has(k)){let log=e.mine?save.up?.log:null;if(!log||Math.abs(save.up.t-e.t)>1e-6){board.busy=t('Lädt …');drawBoard();try{log=(await api('/log?karte='+KARTE+'&id='+encodeURIComponent(e.id))).log}catch(x){log=null}board.busy=''}const run=log&&resim(log);if(!run){board.note=t('Dieser Lauf lässt sich gerade nicht laden.');drawBoard();board.note='';return}board.runs.set(k,[run,log])}
  if(mode==='menu')then(...board.runs.get(k))}
async function refresh(){try{const o=await api('/day?karte='+KARTE);if(o.day!==DAY)return;board.day[DAY]=o;board.state='on';if(o.me){adopt(o.me);board.uid=o.me.id;if(o.rank||board.rank!=='abgelehnt')board.rank=o.rank}}catch(e){if(!board.day[DAY])board.state='off'}drawBoard();if(!$('main').hidden){drawStreak();drawBest()}}
async function loadY(){if(board.day[YDAY])return;try{board.day[YDAY]=await api('/yesterday?karte='+KARTE)}catch(e){board.state='off'}drawBoard()}

/* ---------- Läufe melden: nur die, die etwas ändern. Ohne Netz wartet die Meldung ---------- */
let tries=0,sending=false,queue=[];try{queue=JSON.parse(read('feierabend:queue','[]')).filter(q=>q.day>=YDAY&&KARTEN.some(k=>k.id===q.karte)).slice(-6)}catch(e){}
const keepQueue=()=>write('feierabend:queue',JSON.stringify(queue));
function report(){if(!ZAEHLT)return;queue.push({day:DAY,karte:KARTE,log:enc(p.log)});if(queue.length>6)queue.shift();keepQueue();send()}
async function ensure(){if(CODE)return;const o=await api('/player',{method:'POST',body:{name:look.name,look:LK.map(k=>look[k])}});CODE=o.code;board.uid=o.id;write('feierabend:code',CODE)}
async function send(){if(sending||!queue.length)return;sending=true;const n=tries;let again=false;
  try{await ensure();const o=await api('/run',{method:'POST',body:{...queue[0],tries:n}}),q=queue.shift();tries-=n;adopt(o.me);board.uid=o.me.id;if(o.rank&&q.karte===KARTE&&q.day===DAY)board.rank=o.rank;again=true}
  catch(e){if([400,409,413,422].includes(e.status)){queue.shift();again=true;if(board.rank==='prüfe')board.rank='abgelehnt'}else if(e.status===401){CODE=null;write('feierabend:code',null);again=e.why==='code'&&!send.once;send.once=true}else if(board.rank==='prüfe')board.rank=null}
  sending=false;keepQueue();if(again&&queue.length)send();else if(again)refresh();else drawBoard()}
async function post(){if(!CODE)return;try{const o=await api('/me',{method:'POST',body:{name:look.name,look:LK.map(k=>look[k])}});adopt(o.me);if(look.name&&!o.me.name){look.name='';$('nick').value='';keepLook();$('lnote').textContent=''}refresh()}catch(e){}}
// Zählt nur, wie oft heute insgesamt gefahren wurde
document.addEventListener('visibilitychange',()=>{if(document.hidden&&tries>0&&first){navigator.sendBeacon?.('/api/tries',JSON.stringify({n:tries,karte:KARTE}));tries=0}else if(!document.hidden)send()});
addEventListener('online',send);

/* ---------- Spielstand mitnehmen ---------- */
function drawSync(){$('mycode').textContent=CODE||t('Fahr erst einen Lauf, dann bekommst du einen Code.');$('copy').hidden=$('wipe').hidden=!CODE;$('snote').textContent='';$('wipe').textContent=t('Meine Daten löschen');$('other').value=''}
$('copy').onclick=async()=>{try{await navigator.clipboard.writeText(CODE);$('snote').textContent=t('Kopiert.')}catch(e){$('snote').textContent=t('Kopieren klappt hier nicht. Schreib dir den Code ab.')}};
$('take').onclick=async()=>{const c=$('other').value.trim(),old=CODE;if(!c)return $('other').focus();CODE=c;$('snote').textContent=t('Wird geprüft …');try{const o=await api('/day?karte='+KARTE);if(!o.me)throw 0;write('feierabend:code',c);write('feierabend:look',null);write('feierabend:prog',null);write('feierabend:queue',null);write(KEY,null);location.reload()}catch(e){CODE=old;$('snote').textContent=e?.status||e===0?t('Diesen Code gibt es nicht. Prüf ihn noch einmal.'):t('Keine Verbindung. Versuch es gleich noch einmal.')}};
let sure=0;$('wipe').onclick=async()=>{if(Date.now()-sure>6000){sure=Date.now();$('wipe').textContent=t('Wirklich alles löschen?');return}try{await api('/me',{method:'DELETE'})}catch(e){if(e.status!==401){$('snote').textContent=t('Keine Verbindung. Es wurde nichts gelöscht.');return}}try{for(const k of Object.keys(localStorage))if(k.startsWith('feierabend:'))localStorage.removeItem(k)}catch(e){}location.reload()};
// Bild zum Teilen: beide Fotos, Zeit und Adresse. Wird schon beim Ergebnis gemalt, denn das iPhone erlaubt Teilen nur direkt beim Tippen
let teilbild=null;function malTeilbild(){teilbild=null;const L=auftrag.fotos.filter(Boolean);if(!L.length)return;const c=document.createElement('canvas');c.width=1080;c.height=1350;const g=c.getContext('2d'),F=(n,w=800)=>g.font=`${w} ${n}px "Barlow Condensed","Arial Narrow",sans-serif`;
  const v=g.createLinearGradient(0,0,0,1350);v.addColorStop(0,'#2b356f');v.addColorStop(1,'#1a1d3d');g.fillStyle=v;g.fillRect(0,0,1080,1350);g.textAlign='center';const titel=EN?'Stool Run 365':'Stuhlgang 365';F(118);g.fillStyle='#8f1510';g.fillText(titel,540,137);g.fillStyle='#fff';g.fillText(titel,540,130);
  L.forEach((b,i)=>{const n=L.length>1;g.save();g.translate(n?(i?690:390):540,n?(i?825:462):600);g.rotate(i?.05:-.055);g.shadowColor='rgba(0,0,0,.5)';g.shadowBlur=30;g.shadowOffsetY=12;const w=n?640:860;g.drawImage(b,-w/2,-w*5/12,w,w*5/6);g.restore()});
  F(150);g.fillStyle='#ffc93c';g.fillText(t('{0} s',fmt(last.t)),540,1215);F(46,700);g.fillStyle='#fff';g.fillText(t(plan.titel)+'  ·  '+location.host.replace('www.',''),540,1290);c.toBlob(b=>teilbild=b,'image/jpeg',.9)}
$('share').onclick=async e=>{e.currentTarget.blur();const o={title:document.title,text:t('Ich hatte heute in {0} s Feierabend. Schaffst du das schneller?',fmt(last.t)),url:location.origin+location.pathname};try{const f=teilbild&&new File([teilbild],'stuhlgang365.jpg',{type:'image/jpeg'});if(f&&navigator.canShare?.({files:[f]}))await navigator.share({...o,files:[f]});else if(navigator.share)await navigator.share(o);else{await navigator.clipboard.writeText(o.text+' '+o.url);$('share').textContent=t('Link kopiert');setTimeout(()=>$('share').textContent=t('Teilen'),1800)}}catch(x){}};

/* ---------- Eingabe ---------- */
// Links gibt es nur Schub. Der rechte Daumen lenkt, springt und macht Tricks. Gelenkt wird mit "joy" (Joystick), "drag" (ziehen dreht den Stuhl) oder "btn" (Pfeiltasten), feel 0 ruhig, 1 normal, 2 direkt
const pref={m:'joy',feel:1};try{const v=JSON.parse(localStorage.getItem('feierabend:steer')||'{}');if(['drag','btn'].includes(v.m))pref.m=v.m;if([0,1,2].includes(v.feel))pref.feel=v.feel}catch(e){}
const JOY=[93,82,54],PULL=[.0062,.0082,.011]; // Joystick: Pixel bis Vollausschlag. Ziehen: Drehung pro Pixel
const soft=d=>{const a=Math.abs(d);return a<.06?0:Math.sign(d)*Math.pow((a-.06)/.94,1.7)}; // kleine Wege lenken fein
// Pfeiltasten: Antippen lenkt wenig, Halten steigert sich bis zum vollen Einschlag [Anfang, Sekunden]
const RAMP=[[.3,.5],[.42,.3],[.62,.14]];
const steer=()=>{const k2=(inp.r?1:0)-(inp.l?1:0);if(k2)return k2;if(!coarse)return 0;if(pref.m==='drag'){let e=inp.th-p.h;e-=Math.round(e/TAU)*TAU;return clamp(-e*3.4,-1,1)}if(pref.m==='btn'){const [a,t]=RAMP[pref.feel];return inp.dir*Math.min(1,a+(1-a)*Math.max(0,p.t-inp.d0)/t)}return inp.drag};
// Die Physik macht aus Trick plus Lenken über .3 eine seitliche Schraube. Die gibt es im Spiel nicht mehr, deshalb bleibt das Lenken in diesem Moment darunter
const lenk=()=>{const s=steer();return inp.tk||p.tb>0?clamp(s,-.3,.3):s};
const fire=()=>inp.u||inp.ff,brake=()=>inp.dn||inp.ry>.86&&Math.abs(inp.raw)<.75;
const knob=()=>{if(!coarse)return;const on=inp.id!==null&&pref.m==='joy',h=on?hud.getBoundingClientRect():null;st.classList.toggle('on',on&&(Math.abs(inp.raw)>.12||inp.ry>.25));st.classList.toggle('da',on);st.style.left=on?inp.ax-h.left-56+'px':'';st.style.top=on?inp.ay-h.top-56+'px':'';st.style.bottom=st.style.right=on?'auto':'';st.firstElementChild.style.transform=`translate(${(on?inp.raw:0)*46}px,${(on?Math.max(0,inp.ry):0)*40}px)`;};
const press=d=>{if(d!==inp.dir){inp.dir=d;inp.d0=p.t}pad.querySelectorAll('i').forEach((b,i)=>b.classList.toggle('on',d===(i?1:-1)))},lr=e=>{const b=pad.getBoundingClientRect();return e.clientX<b.left+b.width/2?-1:1};
// Pfeile drückt nur ein Finger, der auf ihnen aufsetzt (rand 8). Rutscht er danach etwas ab, bleibt der Pfeil gedrückt (rand 24), wischt er nach oben weg, geht er los. Nach unten bleibt er, das ist die Bremse
const aufPad=(e,rand)=>{const b=pad.getBoundingClientRect();return e.clientX>b.left-rand&&e.clientX<b.right+rand&&e.clientY>b.top-rand};
const ready=()=>mode==='rest',skip=()=>mode==='done'&&fin?.t>.8&&!!(endAt=.001); // Tippen im Finale zeigt sofort das Ergebnis
const lauf=()=>['run','done','rest'].includes(mode);
addEventListener('keydown',e=>{const c=e.code,btn=e.target.tagName==='BUTTON';if(e.target.tagName==='INPUT'){if(c==='Enter'){e.target.blur();if(e.target.id==='nick2')$('signgo').click();if(e.target.id==='other')$('take').click()}return}
  if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(c)||c==='Space'&&(!btn||mode==='run'))e.preventDefault();if(e.repeat)return;
  if(c==='Escape'){if(mode==='film')endFilm();else if(lauf())heim();return}if(c==='KeyR'&&lauf()){start();return}
  if(mode==='run'){if(c==='ArrowLeft'||c==='KeyA')inp.l=true;else if(c==='ArrowRight'||c==='KeyD')inp.r=true;else if(c==='Space'||c==='ArrowUp'||c==='KeyW')inp.u=true;else if(c==='ArrowDown'||c==='KeyS')inp.dn=true;else if(c==='ShiftLeft'||c==='ShiftRight'||c==='KeyE')inp.tk=true;return}
  if(c!=='Space'&&c!=='Enter')return;if(skip())return;if(mode==='film'){endFilm();return}if(btn&&!['start','again'].includes(e.target.id))return;if(mode==='menu'&&!$('start').disabled&&!$('main').hidden||ready()){e.preventDefault();start()}});
addEventListener('keyup',e=>{const c=e.code;if(c==='ArrowLeft'||c==='KeyA')inp.l=false;if(c==='ArrowRight'||c==='KeyD')inp.r=false;if(c==='Space'||c==='ArrowUp'||c==='KeyW'){inp.u=false;if(e.target.tagName==='BUTTON'&&mode==='run')e.preventDefault()}if(c==='ArrowDown'||c==='KeyS')inp.dn=false});
// Wischen geht auf dem ganzen Bildschirm, mit jedem Finger, auch mit dem Schubdaumen. Kein Knopf muss dafür getroffen werden: schnell nach oben springt. In der Luft gibt es nach oben einen zufälligen Frontflip, nach unten einen zufälligen Backflip. Zur Seite wird nur gelenkt.
// Langsame Bewegungen lenken nur. Nach jedem Wisch muss der Finger kurz abbremsen oder umkehren, erst dann zählt der nächste
const luft=()=>p.air&&(p.js||p.ab>.15);
const finger=new Map(); // je Finger: letzte Punkte, Anfang, bereit für den nächsten Wisch
const auf=e=>{const s={t:e.timeStamp,x:e.clientX,y:e.clientY};finger.set(e.pointerId,{sp:[s],st:s,scharf:true,wx:0,wy:0})};
function wisch(e,F){const L=F.sp,t=e.timeStamp;L.push({t,x:e.clientX,y:e.clientY});while(L.length>2&&L[1].t<t-110)L.shift();const dx=e.clientX-L[0].x,dy=e.clientY-L[0].y,W=[44,35,27][pref.feel];
  if(!F.scharf){if(Math.hypot(dx,dy)<12||dx*F.wx+dy*F.wy<0)F.scharf=true;return}
  const oben=-dy>W&&-dy>Math.abs(dx)*.8,unten=luft()&&dy>W*1.4&&dy>Math.abs(dx);
  if(oben||unten){inp.tk=true;inp.rw=!oben;F.scharf=false;F.wx=dx;F.wy=dy;L.splice(0,L.length-1)}}
addEventListener('pointerdown',e=>{if(mode==='run'&&!paused&&e.pointerType==='touch'&&!e.target.closest('.card,.seg'))auf(e);if(e.target.closest('#sound,#oben,#nochmal,.card,.seg,#howgo'))return;if(mode==='film'){film.tipp=true;return}if(skip())return;if(mode==='menu'){inp.tid=e.pointerId;inp.lx=e.clientX;return}if(mode!=='run'||paused)return;e.preventDefault();
  const near=b=>{const q=b.getBoundingClientRect();return!b.hidden&&Math.hypot(e.clientX-q.left-q.width/2,e.clientY-q.top-q.height/2)<q.width/2+14};
  if(near(fb)||e.pointerType==='touch'&&e.clientX<innerWidth*.4&&e.clientY>innerHeight*.3){inp.ff=true;inp.fid=e.pointerId;return}
  const taste=pref.m==='btn'&&aufPad(e,8);if(e.pointerType!=='touch'||e.clientX<innerWidth*.4&&!taste||inp.id!==null&&!(taste&&!inp.pad))return;inp.pad=taste;inp.id=e.pointerId;inp.ax=inp.cx=e.clientX;inp.ay=e.clientY;inp.drag=inp.raw=inp.ry=0;inp.th=p.h;press(taste?lr(e):0);knob()});
// Das Replay endet beim Loslassen. Danach kurz gesperrt, sonst drückt derselbe Tipp gleich den Knopf, der darunter auftaucht
addEventListener('pointerup',()=>{if(mode!=='film'||!film?.tipp)return;for(const i of['menu','end']){$(i).classList.add('zu');setTimeout(()=>$(i).classList.remove('zu'),400)}endFilm()});
addEventListener('pointermove',e=>{if(mode==='menu'&&e.pointerId===inp.tid){turn-=(e.clientX-inp.lx)*.012;inp.lx=e.clientX;return}const F=finger.get(e.pointerId);if(F&&mode==='run')wisch(e,F);if(e.pointerId!==inp.id)return;const dy=e.clientY-inp.ay;if(dy<-20)inp.ay=e.clientY+20;if(dy>74)inp.ay=e.clientY-74;inp.ry=clamp((e.clientY-inp.ay)/70,-1,1);if(pref.m==='btn'){press(inp.pad&&aufPad(e,24)?lr(e):0);return}const mx=e.clientX-inp.cx;inp.cx=e.clientX;if(pref.m==='drag'){inp.th-=mx*PULL[pref.feel];return}
  const Q=JOY[pref.feel],d=e.clientX-inp.ax;if(Math.abs(d)>Q)inp.ax=e.clientX-Math.sign(d)*Q;inp.raw=clamp(d/Q,-1,1);inp.drag=soft(inp.raw);knob()});
for(const t of['pointerup','pointercancel'])addEventListener(t,e=>{const F=finger.get(e.pointerId);finger.delete(e.pointerId);if(F&&t==='pointerup'&&F.scharf&&mode==='run'){const dt=e.timeStamp-F.st.t,dx=e.clientX-F.st.x,dy=e.clientY-F.st.y;if(dt<170&&-dy>18&&-dy>Math.abs(dx)){inp.tk=true;inp.rw=false}}if(e.pointerId===inp.tid)inp.tid=null;if(e.pointerId===inp.fid){inp.ff=false;inp.fid=null}if(e.pointerId===inp.id){inp.id=null;inp.drag=inp.raw=inp.ry=0;press(0)}knob()});
const los=()=>{finger.clear();Object.assign(inp,{l:false,r:false,u:false,dn:false,ff:false,tk:false,drag:0,raw:0,ry:0,id:null,fid:null});press(0);knob()};
addEventListener('blur',los);
addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener('touchmove',e=>{if(!e.target.closest?.('#list,#tiles,#cats,.card'))e.preventDefault()},{passive:false});

/* ---------- Menüs ---------- */
/* Look: jeder Knopf schaltet eine Stufe weiter */
const CATS=[['Haare','cut','hair'],['Gesicht','face','skin'],['Kopf','extra'],['Outfit','fit','shirt'],['Sitz','seat','chair'],['Antrieb','fuel']];
let cat=0,tryOn=null;const need=l=>l.d?t('{0} Tage in Folge den Praktikanten schlagen',l.d):t(FEAT[l.a]);
const LOCKSVG='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 11V8a5 5 0 0110 0v3" fill="none" stroke="currentColor" stroke-width="2.6"/><rect x="4.5" y="10.5" width="15" height="10.5" rx="2" fill="currentColor"/></svg>';
$('cats').innerHTML=CATS.map(([n],i)=>`<button data-c="${i}">${t(n)}</button>`).join('');
for(const b of $('cats').children)b.onclick=()=>{cat=+b.dataset.c;tryOn=null;$('tiles').scrollTop=0;drawLook()};
function drawLook(){const [,k,ck]=CATS[cat],top=$('tiles').scrollTop;for(const b of $('cats').children)b.setAttribute('aria-pressed',+b.dataset.c===cat);
  $('tiles').innerHTML=OPT[k].map((n,i)=>{const l=LOCK[k]?.[i],o=owned(k,i);return`<button data-i="${i}" class="${o?'':'shut'}" aria-pressed="${tryOn?tryOn.i===i:look[k]===i}"><span>${t(n)}</span>${o?'':`<small>${LOCKSVG}${l.d?t('{0} Tage',l.d):t('Aufgabe')}</small>`}</button>`}).join('');$('tiles').scrollTop=top;
  for(const b of $('tiles').children)b.onclick=()=>{const i=+b.dataset.i;if(owned(k,i)){look[k]=i;tryOn=null;keepLook()}else tryOn={k,i};drawLook()};
  $('dots').innerHTML=ck?OPT[ck].map((v,i)=>`<button data-i="${i}" aria-label="${t('Farbe {0}',i+1)}" aria-pressed="${look[ck]===i}" style="background:${v}"></button>`).join(''):'';$('dots').hidden=!ck;
  for(const b of $('dots').children)b.onclick=()=>{look[ck]=+b.dataset.i;keepLook();drawLook()};
  const l=tryOn&&LOCK[tryOn.k][tryOn.i];$('lnote').textContent=l?t('Nur anprobiert. So schaltest du „{0}“ frei: {1}.',t(OPT[tryOn.k][tryOn.i]),l.a==='boss'?t('{0} (bisher {1})',need(l),prog.boss):need(l)):t('Wische über die Figur, um sie zu drehen.');
  wear(tryOn?{...look,[tryOn.k]:tryOn.i}:look)}
$('dice').onclick=()=>{tryOn=null;for(const k of LK){const f=OPT[k].map((_,i)=>i).filter(i=>owned(k,i));look[k]=f[Math.random()*f.length|0]}keepLook();drawLook()};
// Serie im Menü: die letzten 7 Tage und die nächste Belohnung
const days=n=>n===1?t('1 Tag'):t('{0} Tage',n);
function drawStreak(){const n=streak(),today=prog.days.includes(DAY),next=ITEMS.filter(x=>x.d>prog.max).sort((a,b)=>a.d-b.d)[0];let d=DAY,L=[];for(let i=0;i<7;i++){L.unshift(d);d=before(d)}
  $('week').innerHTML=L.map(d=>`<i class="${prog.days.includes(d)?'hit':''}${d===DAY?' now':''}">${t(['So','Mo','Di','Mi','Do','Fr','Sa'][asDay(d).getDay()])}</i>`).join('');
  $('serie').textContent=(n?t('{0} in Folge.',days(n))+' ':'')+(!today?t(n?'Schlag heute den Praktikanten, sonst reißt deine Serie.':'Schlag heute den Praktikanten und starte eine Serie.'):next?t('Noch {0} bis „{1}“.',days(next.d-n),next.name):t('Du hast alles freigeschaltet.'))}
function drawNews(){const e=$('news');e.hidden=!news.length;if(!news.length)return;$('newst').textContent=t('Neu freigeschaltet: {0}',news.map(x=>x.name).join(t(' und ')))}
$('newsgo').onclick=e=>{e.currentTarget.blur();for(const x of news)look[x.k]=x.i;cat=Math.max(0,CATS.findIndex(c=>c[1]===news[0]?.k));news=[];keepLook();post();toPanel('look')};
$('nick').value=look.name;$('nick').oninput=e=>{look.name=e.target.value.trim().slice(0,14);keepLook()};
let turn=0;const panel=n=>{for(const i of['main','look','board','sync'])$(i).hidden=i!==n;$('head').hidden=n!=='main';tryOn=null;turn=0;drawLook();drawStreak();drawBest();if(n==='sync')drawSync();if(n==='board'){board.tab=DAY;drawBoard();refresh()}};
$('open').onclick=()=>panel('look');$('ok').onclick=()=>{tryOn=null;panel('main');post()};$('toBoard').onclick=()=>panel('board');$('bback').onclick=()=>panel('main');$('toSync').onclick=()=>panel('sync');$('sback').onclick=()=>panel('main');
$('tday').onclick=()=>{board.tab=DAY;drawBoard()};$('yday').onclick=()=>{board.tab=YDAY;drawBoard();loadY()};
$('toMenu').onclick=e=>{e.currentTarget.blur();toPanel('look')};$('endBoard').onclick=e=>{e.currentTarget.blur();toPanel('board')};
$('nick2').oninput=e=>{look.name=e.target.value.trim().slice(0,14);keepLook()};$('signgo').onclick=()=>{if(!look.name){$('nick2').focus();return}$('nick').value=look.name;$('sign').hidden=true;eng();post();drawBoard()};
$('start').onclick=e=>{e.currentTarget.blur();start()};$('again').onclick=e=>{e.currentTarget.blur();start()};$('replay').onclick=e=>{e.currentTarget.blur();startFilm(last.log)};
$('sound').classList.toggle('off',snd.stumm());$('sound').onclick=e=>{if(e.detail&&gewischt(e))return;e.currentTarget.blur();$('sound').classList.toggle('off',snd.schalten())};
// Steuerung erklären: beim ersten Mal von selbst, danach über den Knopf
let how=read('feierabend:how3')==='1';
function showHow(){show('hud','how');hud.classList.add('how');drawPref()}
function drawPref(){for(const b of document.querySelectorAll('#how [data-m]'))b.setAttribute('aria-pressed',b.dataset.m===pref.m);for(const b of document.querySelectorAll('#how [data-f]'))b.setAttribute('aria-pressed',+b.dataset.f===pref.feel);
  st.hidden=!coarse||pref.m!=='joy';pad.hidden=!coarse||pref.m!=='btn';$('zug').hidden=!coarse||pref.m!=='drag';fb.hidden=!coarse;
  $('howlinks').textContent=t('Halten gibt Schub, egal wo');
  $('howtxt').textContent=t(pref.m==='btn'?'Pfeil halten lenkt.':pref.m==='drag'?'Ziehen lenkt.':'Auflegen und lenken.')+' '+t('Hochwischen springt, egal wo auf dem Bildschirm. In der Luft gibt hoch einen Frontflip, runter einen Backflip. Langsam runterziehen bremst');for(const w of winke)w.textContent=t('▲ Sprung')}
for(const b of document.querySelectorAll('#how .seg button'))b.onclick=()=>{if(b.dataset.m)pref.m=b.dataset.m;else pref.feel=+b.dataset.f;try{localStorage.setItem('feierabend:steer',JSON.stringify(pref))}catch(e){}drawPref()};
$('endHow').onclick=e=>{e.currentTarget.blur();showHow()};$('endHow').hidden=!coarse;drawPref();
$('howgo').onclick=e=>{e.currentTarget.blur();how=true;write('feierabend:how3','1');start()};$('howto').onclick=()=>showHow();$('howto').hidden=!coarse;$('keys').hidden=coarse;drawBest();
function pause(on){paused=on;$('pause').hidden=!on;if(on)los();prev=performance.now()}
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(mode==='run')pause(true);snd.mix(0,false,true)}snd.ruhe(document.hidden);prev=performance.now()});
$('goon').onclick=e=>{e.currentTarget.blur();snd.audio();pause(false)};$('redo').onclick=e=>{e.currentTarget.blur();pause(false);start()};
// Neustart und Menü oben rechts. Reagiert auf das Loslassen statt auf „click“: den schickt das iPhone nicht, solange ein anderer Finger auf dem Bildschirm liegt
// Wer über den Knopf wischt statt zu tippen, löst ihn nicht aus
let ab=[0,0];addEventListener('pointerdown',e=>{ab=[e.clientX,e.clientY]},true);const gewischt=e=>Math.hypot(e.clientX-ab[0],e.clientY-ab[1])>16;
function tipp(b,f){let x=0,y=0;b.addEventListener('pointerdown',e=>{x=e.clientX;y=e.clientY});b.addEventListener('pointerup',e=>{if(Math.hypot(e.clientX-x,e.clientY-y)>16)return;const r=b.getBoundingClientRect();if(e.clientX>=r.left-6&&e.clientX<=r.right+6&&e.clientY>=r.top-6&&e.clientY<=r.bottom+10){b.blur();f()}});b.addEventListener('click',e=>{if(!e.detail){b.blur();f()}})}
function heim(){if(paused)pause(false);verlassen();news=[];los();snd.mix(0,false,true);toPanel('main')}
const neustart=()=>{const h={ff:inp.ff,fid:inp.fid,id:inp.id},m=[...finger];if(paused)pause(false);start();if(mode==='run'){Object.assign(inp,h);for(const [k,v] of m)finger.set(k,v)}};tipp($('neu'),neustart);tipp($('nochmal'),neustart);tipp($('heim'),heim);$('pheim').onclick=e=>{e.currentTarget.blur();heim()};

/* ---------- Fahrer und Kamera ---------- */
const eye=new V,tgt=new V,nz=new V,dv=new V,tmp=new V;
// Acht Flips aus vier Zutaten: einfach, mit Schraube, doppelt und einer mit Extra (vorwärts Superman, rückwärts dreht der Stuhl sich unter ihm weg)
const FLIPS=['Frontflip','Frontflip mit Schraube','Doppel-Frontflip','Superman','Backflip','Backflip mit Schraube','Doppel-Backflip','Kickflip'];
function kunst(r,o){const u=(o.flip||0)/TAU,a=o.art|0,m=r.man,c=r.chair;if(r.kunst||u){m.position.set(0,0,0);m.rotation.set(0,0,0);c.position.set(0,0,0);c.rotation.z=0;r.inner.rotation.y=0}r.kunst=u>0;if(!u)return 0;const b=Math.sin(Math.PI*u),w=TAU*u;
  if(a%4===1)r.inner.rotation.y=w;if(a===3){const q=1.25*b;m.rotation.x=q;m.position.set(0,.7*(1-Math.cos(q))+.5*b,-.7*Math.sin(q))}if(a===7){c.rotation.z=w;c.position.set(.4*Math.sin(w),.4*(1-Math.cos(w)),0);m.position.y=.5*b}
  return(a<4?1:-1)*w*(a%4===2?2:1)}
// Gesicht passend zur Lage
function miene(r,o){const f=o.flip||o.spin;if(f)r.hui=time;r.mimik?.set(f?'flip':o.air?((o.vy||0)<-15?'angst':o.fire&&o.vy>2?'druck':'luft'):time-(r.hui??-9)<1.1&&time>=r.hui?'froh':o.fire?'druck':o.v===undefined&&time%7>5.4?'froh':'ruhig',time)}
function pose(r,x,y,z,h,o){r.piv.rotation.set(kunst(r,o),-(o.spin||0),0);if(!o.ghost)miene(r,o);r.g.position.set(x,y+(LOOK.hebe||0),z);const a=.7,sx0=Math.sin(h),cz0=Math.cos(h),sl=o.air?0:clamp((S.floor(x+sx0*a,z+cz0*a,y+.4)-S.floor(x-sx0*a,z-cz0*a,y+.4))/(2*a),-.5,.5);r.pt=lerp(r.pt||0,o.air?clamp(-(o.vy||0)*.03,-.32,.3):-Math.atan(sl),.2);r.lean=lerp(r.lean||0,clamp((o.w||0)*.09,-.2,.2)*Math.min(1,(o.v||0)/10),.15);
  r.g.rotation.order='YXZ';r.g.rotation.set(r.pt-(o.fire?.07:0)+(o.brake?.05:0),h,r.lean);for(const [q,f] of r.mov)f(q,time,!!o.air);if(!o.ghost)r.chair.rotation.y=Math.sin(time*7)*.05}
let foamT=0;function spray(dt){foamT+=dt*95;me.g.updateMatrixWorld(true);nz.set(me.gx,0,-.85).applyMatrix4(me.piv.matrixWorld);dv.set(Math.sin(p.h),0,Math.cos(p.h));const L=FOAM[worn.fuel]||FOAM[0];const hang=p.air?0:p.vy*(1-15/Math.max(15,S.speed(p)));while(foamT>1){foamT--;foam.add(nz,new V(p.vx-dv.x*(15+Math.random()*8)+rnd(2.2),hang-1.5+rnd(1.6),p.vz-dv.z*(15+Math.random()*8)+rnd(2.2)),.24+Math.random()*.2,.12,lerp(.62,.42,tempo),-1,L[Math.random()*L.length|0])}}
const DICK={tanne:1.7,fels:5,baum:1.2,tower:4.6},rundum=S.ROUND.filter(o=>DICK[o.k]).map(o=>({x:o.x,z:o.z,r:DICK[o.k]*(o.s||1),y:gy(o.x,o.z)+o.h}));
const inside=(x,y,z,m)=>rundum.some(o=>y<o.y&&(x-o.x)**2+(z-o.z)**2<o.r*o.r)||S.nah(x,z).s.some(b=>x>b.x0-m&&x<b.x1+m&&z>b.z0-m&&z<b.z1+m&&y<b.y1+m&&y>b.y0-m)||S.nah(x,z).r.some(r=>x>r.x0-m&&x<r.x1+m&&z>r.z0-m&&z<r.z1+m&&y<S.rampY(r,x,z)+m&&y>S.unten(r,x,z)-m);
const VM=S.PHYS.vmax,flott=v=>calm?0:clamp((v-12*S.FAHRT)/(VM*.94-12*S.FAHRT),0,1);
// Bei Tempo rückt die Kamera tiefer und näher, der Blickwinkel geht auf: die Welt fliegt schneller vorbei, der Stuhl bleibt gleich groß
function chase(dt,x,y,z,h,v){const port=innerHeight>innerWidth,u=flott(v);tempo=lerp(tempo,u,1-Math.exp(-5*dt));kick=Math.max(0,kick-dt*2.4);let e=h-camH;e-=Math.round(e/TAU)*TAU;camH+=e*(1-Math.exp(-(p.air?2.6:4.6)*dt));const sn=Math.sin(camH),cs=Math.cos(camH),back=lerp(port?6.2:5.4,port?4.75:4.5,tempo),up=lerp(port?2.75:2.35,port?2:1.8,tempo)+clamp(me.top-1.95,0,.8)*.8;
  // Kamera rückt näher, wenn eine Wand dazwischen steht
  let d=back;for(let i=1;i<=12;i++){const q=back*i/12;if(inside(x-sn*q,y+lerp(1.3,up,q/back),z-cs*q,.35)){d=Math.max(1.1,back*(i-1)/12);break}}camD=d<camD?lerp(camD,d,1-Math.exp(-16*dt)):lerp(camD,d,1-Math.exp(-3*dt));
  const q=camD/back,cxx=x-sn*camD,czz=z-cs*camD,cy=Math.max(y+lerp(1.5,up,q)-neig*camD*.55,gy(cxx,czz)+.7);camY=lerp(camY??cy,cy,1-Math.exp(-(p.air?6:11)*dt));eye.set(cxx,camY,czz);const sh=calm?0:shake*.22+(p.air?0:Math.max(0,tempo-.55)*.05);eye.x+=rnd(sh);eye.y+=rnd(sh);cam.position.copy(eye);const vor=lerp(8,13,tempo);
  // Am Hang schaut die Kamera mit hinunter
  if(LOOK.hang){const f=p.air?S.floor(x+sn*16,z+cs*16,y+.5):S.floor(x+sn*11,z+cs*11,y+.6),n=clamp((f-y)/(p.air?16:11),-.75,.3)*LOOK.hang;neig=lerp(neig,n,1-Math.exp(-3.2*dt))}
  tgt.set(x+sn*vor,lerp(camY-up,y,.6)+(port?.45:.95)+neig*vor,z+cs*vor);cam.up.set(0,1,0);cam.lookAt(tgt);cam.rotateZ(calm?0:p.w*.012);fov((port?80:62)+(calm?0:tempo*(port?25:23)+kick*7))}
let camY=null,tempo=0,neig=0;const fov=f=>{F=lerp(F,f,.12);cam.fov=F;cam.updateProjectionMatrix()};
// Replay: alle paar Sekunden ein anderer Blick auf den Fahrer
// Steht etwas zwischen diesem Punkt und dem Fahrer?
const frei=(ex,ey,ez,x,y,z)=>{const d=Math.hypot(x-ex,y-ey,z-ez),N=Math.min(60,Math.ceil(d/1.2));for(let i=0;i<N;i++){const u=i/N;if(inside(ex+(x-ex)*u,ey+(y+1-ey)*u,ez+(z-ez)*u,i?.05:.5))return false}return true};
function filmCam(dt,x,y,z,v){const port=innerHeight>innerWidth,takt=Math.floor(film.t/2.8);let n=takt%5;let e=p.h-camH;e-=Math.round(e/TAU)*TAU;camH+=e*(1-Math.exp(-5*dt));const fw=[Math.sin(camH),Math.cos(camH)],sd=[Math.cos(camH),-Math.sin(camH)];
  if(takt!==film.cut){film.cut=takt;film.d*=-1;film.zu=0;film.ersatz=film.eng=false;F=62;
    // Kamera am Wegrand: sucht einen Platz mit freier Sicht. Gibt es keinen, bleibt sie beim Fahrer
    if(n===2){film.ersatz=true;for(const [w,q] of[[1.5,4.5],[1.5,-4.5],[1.1,4],[1.1,-4],[1.5,1.8],[.8,-2.6]]){const a=Math.max(12,v)*w,X=x+fw[0]*a+sd[0]*film.d*q,Z=z+fw[1]*a+sd[1]*film.d*q,Y=S.floor(X,Z,y+1)+2;if(frei(X,Y,Z,x,y,z)){film.fix.set(X,Y,Z);film.ersatz=false;break}}}}
  if(n===2&&!film.ersatz){film.zu=frei(film.fix.x,film.fix.y,film.fix.z,x,y,z)?0:film.zu+dt;if(film.zu>.12)film.ersatz=true}if(n===2&&film.ersatz)n=4;
  const [a,b,h,f]=[[1.5,4.6,1.3,62],[5.2,1.2,1.1,60],[0,0,0,54],[-3.7,1,.9,78],[-7,3,4.4,64]][n];
  if(n===2)eye.copy(film.fix);else{const dx=fw[0]*a+sd[0]*b*film.d,dz=fw[1]*a+sd[1]*b*film.d;let k=1;for(let i=1;i<=8;i++)if(inside(x+dx*i/8,y+.9+(h-.9)*i/8,z+dz*i/8,.3)){k=Math.max(.35,(i-1)/8);break}eye.set(x+dx*k,Math.max(y+.9+(h-.9)*k+(1-k)*1.6,gy(x+dx*k,z+dz*k)+.6),z+dz*k);
    // Zu eng für diesen Blick, etwa im Tunnel oder in einer Gasse: bis zum nächsten Schnitt dicht hinter dem Fahrer bleiben
    if(film.eng||!frei(eye.x,eye.y,eye.z,x,y,z)){film.eng=true;for(const r of[4.6,3.4,2.4,1.6]){eye.set(x-fw[0]*r,y+1+r*.24,z-fw[1]*r);if(frei(eye.x,eye.y,eye.z,x,y,z))break}}}
  cam.position.copy(eye);cam.up.set(0,1,0);cam.lookAt(tgt.set(x+(n===3?fw[0]*5:0),y+1,z+(n===3?fw[1]*5:0)));fov(f+(port?10:0))}
// Menü: der Fahrer vor der Stadt, zum Anziehen von vorn
let zoom=4.6,aim=1;function menuCam(){const s=S.START,port=innerHeight>innerWidth,look2=!$('look').hidden,fw=[Math.sin(s.h),Math.cos(s.h)],sd=[Math.cos(s.h),-Math.sin(s.h)];
  if(look2){const big=cat>2,a=Math.sin(time*.35)*.5+.55+turn;zoom=lerp(zoom,big?(cat===3?5.3:6.2):port?4.3:4.6,.12);aim=lerp(aim,big?1.02:1.4+clamp(me.top-1.9,0,.8)*.35,.12);eye.set(s.x+fw[0]*Math.cos(a)*zoom+sd[0]*Math.sin(a)*zoom,s.y+1.75,s.z+fw[1]*Math.cos(a)*zoom+sd[1]*Math.sin(a)*zoom);tgt.set(s.x,s.y+aim,s.z);F=port?58:52}
  else{const a=Math.PI+.42+Math.sin(time*.22)*.16+turn,r=port?7.4:5.8;eye.set(s.x+fw[0]*Math.cos(a)*r+sd[0]*Math.sin(a)*r,s.y+3.1,s.z+fw[1]*Math.cos(a)*r+sd[1]*Math.sin(a)*r);tgt.set(s.x+(s.x-eye.x)*1.4,s.y+(port?1.5:.9),s.z+(s.z-eye.z)*1.4);F=port?70:58}
  cam.position.copy(eye);cam.up.set(0,1,0);cam.lookAt(tgt);cam.fov=F;cam.updateProjectionMatrix()}
function size(){const w=innerWidth,h=innerHeight;rend.setPixelRatio(Math.min(devicePixelRatio||1,coarse?1.75:2));rend.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}
addEventListener('resize',size);size();

/* ---------- Fahrtwind: Striche, die in der Welt stehen und an einem vorbeifliegen ---------- */
const WN=calm?0:52,wind=new T.InstancedMesh(new T.BoxGeometry(.075,.075,1),new T.MeshBasicMaterial({color:LOOK.wind||'#ffffff',transparent:true,opacity:0,depthWrite:false,fog:false}),Math.max(1,WN)),WS=[...Array(WN)].map(()=>({p:new V,l:1,on:false})),wm=new T.Object3D,wd=new V,wr=new V,wu=new V;wind.frustumCulled=false;wind.visible=false;scene.add(wind);
function wehen(v){const u=calm?0:clamp((v-VM*.42)/(VM*.5),0,1),m=wind.material;m.opacity=lerp(m.opacity,u*.62,.12);wind.visible=m.opacity>.02;if(!wind.visible){for(const q of WS)q.on=false;return}
  wd.set(p.vx,p.air?p.vy*.6:0,p.vz).normalize();wr.set(wd.z,0,-wd.x).normalize();wu.crossVectors(wd,wr);
  WS.forEach((q,i)=>{const a=(q.p.x-p.x)*wd.x+(q.p.y-p.y)*wd.y+(q.p.z-p.z)*wd.z;if(!q.on||a<-8||a>95){const f=q.on?55+Math.random()*35:Math.random()*85,w=Math.random()*TAU,r=2.7+Math.random()**1.4*8;q.on=true;q.l=.6+Math.random()*.8;q.p.set(p.x,p.y+1,p.z).addScaledVector(wd,f).addScaledVector(wr,Math.cos(w)*r).addScaledVector(wu,Math.abs(Math.sin(w))*r*.8)}
    wm.position.copy(q.p);wm.lookAt(q.p.x+wd.x,q.p.y+wd.y,q.p.z+wd.z);wm.scale.set(1,1,q.l*v*.085);wm.updateMatrix();wind.setMatrixAt(i,wm.matrix)});wind.instanceMatrix.needsUpdate=true}

/* ---------- Checkpoints: Lichtkreis am Boden. Wer hineinfährt, wird fotografiert. Das Foto rutscht kurz unter die Karte und hängt am Ende über der Couch ---------- */
const auftrag=(()=>{const L=S.CPS.map(c=>{const n=40,P=[],F=[],k=rgb(c.farbe),ecke=(a,r,h,o)=>{const x=c.x+Math.cos(a)*r,z=c.z+Math.sin(a)*r;P.push(x,Math.max(gy(x,z),gy(c.x,c.z)-4)+h,z);F.push(k.r,k.g,k.b,o)};
    for(let q=0;q<n;q++){const a=q/n*TAU,b=(q+1)/n*TAU;for(const [r0,r1,h0,h1,o0,o1] of[[c.r-1.1,c.r,.16,.16,.9,.9],[c.r-3.4,c.r-1.1,.15,.15,0,.4],[c.r,c.r,.1,6,.34,0]])for(const [w,r,h,o] of[[a,r0,h0,o0],[b,r0,h0,o0],[b,r1,h1,o1],[a,r0,h0,o0],[b,r1,h1,o1],[a,r1,h1,o1]])ecke(w,r,h,o)}
    const q=new T.BufferGeometry;q.setAttribute('position',new T.Float32BufferAttribute(P,3));q.setAttribute('color',new T.Float32BufferAttribute(F,4));const m=new T.Mesh(q,new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide,fog:false}));m.renderOrder=5;scene.add(m);return{m,c,weg:0}});
  const PW=440,PH=310;let RT=null,linse=null,fotos=[],offen=null;
  // Kamera des Fotografen: zoomt auf den Fahrer. Steht etwas dazwischen, geht sie näher heran
  const film0=()=>{RT??=new T.WebGLRenderTarget(PW,PH,{samples:4});linse??=new T.PerspectiveCamera(40,PW/PH,.2,1100)},HELL=Uint8ClampedArray.from({length:256},(_,i)=>255*Math.pow(i/255,1/2.2)+.5);
  function knipsen(i,live,v){const c=S.CPS[i],[fx,fh,fz]=c.foto,X=p.x,Y=p.y+1,Z=p.z;film0();const a=[fx,gy(fx,fz)+fh,fz];{const d=Math.hypot(X-a[0],Y-a[1],Z-a[2])||1;for(let k=0;k<3;k++)a[k]+=([X,Y,Z][k]-a[k])/d*Math.min(.9,d*.3)}const sp=Math.max(1,Math.hypot(p.vx,p.vz)),ux=p.vx/sp,uz=p.vz/sp;let e=a;if(!frei(...a,X,Y-1,Z))e=[[4.6,2.2],[4.6,-2.2],[-1,5],[-1,-5],[-5,1]].map(([m,q])=>[X+ux*m+uz*q,Math.max(Y+.5,gy(X+ux*m+uz*q,Z+uz*m-ux*q)+.8),Z+uz*m-ux*q]).find(q=>frei(...q,X,Y-1,Z))||[X+ux*3,Y+1,Z+uz*3];
    const d=Math.hypot(X-e[0],Y-e[1],Z-e[2]);linse.fov=clamp(2*Math.atan(1.75/Math.max(1,d))*180/Math.PI,7,72);linse.position.set(...e);linse.lookAt(X,Y,Z);linse.updateProjectionMatrix();
    const weg=[foam.m,bits.m,wind,gBot.g,gOwn.g,marke.g,...L.map(l=>l.m)],war=weg.map(o=>o.visible);weg.forEach(o=>o.visible=false);sky.position.copy(linse.position);const b=new Uint8Array(PW*PH*4);
    rend.setRenderTarget(RT);rend.render(scene,linse);rend.readRenderTargetPixels(RT,0,0,PW,PH,b);rend.setRenderTarget(null);weg.forEach((o,k)=>o.visible=war[k]);sky.position.copy(cam.position);
    const blitz=c.art==='blitzer',C=document.createElement('canvas');C.width=480;C.height=400;const g=C.getContext('2d'),I=g.createImageData(PW,PH),D=I.data;
    for(let y=0;y<PH;y++)for(let x=0;x<PW;x++){const q=((PH-1-y)*PW+x)*4,z=(y*PW+x)*4;let r=HELL[b[q]],gr=HELL[b[q+1]],bl=HELL[b[q+2]];const u=Math.hypot(x/PW-.5,y/PH-.5),h=1.28-u*.75;if(blitz){r=gr=bl=clamp((r*.3+gr*.59+bl*.11-110)*1.45+138,0,255)*h}else{r=r*h*1.06+8;gr=gr*h;bl=bl*h*.9}D[z]=r;D[z+1]=gr;D[z+2]=bl;D[z+3]=255}
    g.fillStyle='#fffdf6';g.fillRect(0,0,480,400);g.putImageData(I,20,18);g.textBaseline='alphabetic';const T1=(s,x,y,f,k,al='left')=>{g.font=f;g.fillStyle=k;g.textAlign=al;g.fillText(s,x,y)},BC='"Barlow Condensed","Arial Narrow",sans-serif';
    if(blitz){g.fillStyle='rgba(10,10,16,.82)';g.fillRect(20,18,PW,40);const s=String(DAY);T1(`${s.slice(6)}.${s.slice(4,6)}.${s.slice(0,4)}   ${fmt(p.t)} s`,32,47,`700 27px ${BC}`,'#fff');T1(`${v} km/h`,448,47,`800 30px ${BC}`,'#ff6a5a','right')}
    else{g.save();g.beginPath();g.rect(20,18,PW,PH);g.clip();const q=g.createRadialGradient(34,320,10,34,320,105);q.addColorStop(0,'#c9745a');q.addColorStop(.7,'#d98a6c');q.addColorStop(1,'rgba(217,138,108,0)');g.fillStyle=q;g.beginPath();g.ellipse(30,325,98,74,-.5,0,TAU);g.fill();g.restore()} // Omas Daumen
    T1(t(c.kurz),24,376,`800 42px ${BC}`,'#2a1c2b');T1(`${v} km/h`,456,376,`800 38px ${BC}`,'#c22b20','right');fotos[i]=C;
    if(live){const f=$('foto');f.getContext('2d').drawImage(C,0,0);for(const o of[f,$('blitz')]){o.hidden=true;void o.offsetWidth;o.hidden=false}}else if(mode==='film'){const o=$('blitz');o.hidden=true;void o.offsetWidth;o.hidden=false}
    bild.blitz?.(i,time);snd.noise(5200,.09,.5,'highpass');snd.noise(1800,.05,.4);snd.tone(2400,.5,.05,3600,'sine',.05)}
  $('foto').addEventListener('animationend',()=>$('foto').hidden=true);$('blitz').addEventListener('animationend',()=>$('blitz').hidden=true);
  // Probefoto beim Laden: Die Grafikkarte bereitet sich darauf vor, damit das erste echte Foto nicht ruckelt
  if(L.length)setTimeout(()=>{if(mode!=='menu')return;film0();L.forEach(l=>{linse.position.set(l.c.x,gy(l.c.x,l.c.z)+9,l.c.z);linse.lookAt(l.c.x+30,gy(l.c.x,l.c.z),l.c.z);linse.updateProjectionMatrix();for(const m of tiles)m.visible=true;rend.setRenderTarget(RT);rend.render(scene,linse)});rend.setRenderTarget(null)},600);
  return{get fotos(){return fotos},reset(){fotos=[];offen=null;$('foto').hidden=$('blitz').hidden=true;for(const l of L)l.weg=0},
    holen(i,live){if(!L[i])return;L[i].weg=1e-4;offen={i,live,t:0,d:1e9,v:kmh(S.speed(p))}},
    // Ausgelöst wird, wenn der Fahrer dem Fotografen am nächsten ist
    tick(dt){if(offen){const [x,h,z]=S.CPS[offen.i].foto,d=Math.hypot(p.x-x,p.y-gy(x,z)-h,p.z-z);offen.t+=dt;if(d>offen.d||offen.t>.4||p.down>0||fin){const o=offen;offen=null;if(!fin)knipsen(o.i,o.live,o.v)}else offen.d=d}
      L.forEach((l,i)=>{if(l.weg)l.weg+=dt;const next=i===p.cp;l.m.material.opacity=l.weg?Math.max(0,1-l.weg*2.5):next?.8+.2*Math.sin(time*4):.28;l.m.visible=mode!=='menu'&&l.m.material.opacity>.01})}}})();

/* ---------- Kleiner Marker am Himmel über dem Haus ---------- */
// Immer gleich groß auf dem Bildschirm und immer knapp über dem Horizont. Hinter Häusern scheint er nur noch schwach durch
const marke=(()=>{const c=document.createElement('canvas');c.width=96;c.height=128;const g=c.getContext('2d'),form=(...q)=>{g.beginPath();q.forEach(([x,y])=>g.lineTo(x,y));g.closePath()};g.lineJoin='round';
  g.shadowColor='rgba(42,28,43,.55)';g.shadowBlur=7;g.shadowOffsetY=2;const haus=()=>{form([48,8],[88,44],[77,44],[77,80],[19,80],[19,44],[8,44])};haus();g.lineWidth=9;g.strokeStyle='#fff';g.stroke();g.fillStyle='#fff';g.fill();g.shadowColor='transparent';
  g.fillStyle='#e02b20';form([48,10],[86,44],[10,44]);g.fill();g.fillStyle='#2a1c2b';g.fillRect(41,56,15,24);g.fillStyle='#fff';g.shadowColor='rgba(42,28,43,.55)';form([36,98],[60,98],[48,114]);g.fill();
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;
  // Eigene Zeichen für die Checkpoints: Fotoapparat und Tempo 30
  const zeichen=k=>{const c=document.createElement('canvas');c.width=96;c.height=128;const g=c.getContext('2d');g.shadowColor='rgba(42,28,43,.55)';g.shadowBlur=7;g.fillStyle='#fff';g.beginPath();g.arc(48,46,41,0,TAU);g.fill();g.beginPath();g.moveTo(36,98);g.lineTo(60,98);g.lineTo(48,114);g.fill();g.shadowColor='transparent';
    const oval=(x,y,a,b,r,f)=>{g.fillStyle=f;g.beginPath();g.ellipse(x,y,a,b,r,0,TAU);g.fill()};
    if(k==='kamera'){g.fillStyle='#2a2433';g.beginPath();g.roundRect(17,30,62,40,8);g.fill();g.fillRect(34,21,28,12);oval(48,50,16,16,0,'#fff');oval(48,50,12,12,0,'#3f7fc4');oval(43,45,4,4,0,'#fff');oval(70,37,4,4,0,'#ffc93c')}
    else{oval(48,46,35,35,0,'#e02b20');oval(48,46,25,25,0,'#fff');g.fillStyle='#2a1c2b';g.font='800 36px "Barlow Condensed","Arial Narrow",sans-serif';g.textAlign='center';g.fillText('30',48,59)}
    const q=new T.CanvasTexture(c);q.colorSpace=T.SRGBColorSpace;return q};
  const G=new T.Group,S1=[[true,.95],[false,.3]].map(([tief,o],i)=>{const q=new T.Sprite(new T.SpriteMaterial({map:t,transparent:true,opacity:o,depthTest:tief,depthWrite:false,fog:false,sizeAttenuation:false}));q.center.set(.5,0);q.renderOrder=20+i;q.userData.o=o;G.add(q);return q});scene.add(G);G.visible=false;
  const bilder=[t,...S.CPS.map(q=>zeichen(q.zeichen))];return Object.assign(an=>{const ziel=S.CPS[p.cp],x=ziel?ziel.x:S.HOME.x,z=ziel?ziel.z:S.HOME.z||0,m0=bilder[ziel?p.cp+1:0];for(const q of S1)if(q.material.map!==m0)q.material.map=m0;const dx=x-cam.position.x,dz=z-cam.position.z,d=Math.hypot(dx,dz),u=clamp((d-45)/60,0,1);G.visible=an&&u>0;if(!G.visible)return;
    // Weit weg: 7 Grad über dem Horizont. Nah dran: gut 26 Meter über dem Dach
    const y=Math.max((ziel?gy(x,z):S.HOME.y||0)+26,cam.position.y+d*.123)-cam.position.y,k=Math.min(1,520/d),px=(calm?0:Math.sin(time*2.2)*2)+34,f=2*Math.tan(cam.fov*Math.PI/360)/innerHeight;
    G.position.set(cam.position.x+dx*k,cam.position.y+y*k,cam.position.z+dz*k);for(const q of S1){q.scale.set(26*f,34.7*f,1);q.position.y=(px-34)*f*d*k;q.material.opacity=q.userData.o*u}},{g:G})})();

/* ---------- Schleife ---------- */
const mm=$('smap').getContext('2d'),arrow=$('ziel').firstElementChild,dist=$('ziel').lastElementChild,liste=$('liste');liste.hidden=!S.CPS.length;let hudT=0;
let winkt=false;function drawHud(){$('clock').textContent=fmt(p.t);{const e=$('kmh');e.style.transform=`scale(${(1+tempo*.45).toFixed(3)})`;e.style.color=tempo>.82?'#ffd23f':''}$('kmhv').textContent=p.down>0?0:kmh(S.speed(p));fb.style.setProperty('--p',p.pr.toFixed(0));fb.classList.toggle('on',p.fire);fb.classList.toggle('empty',p.empty);{const l=luft();if(l!==winkt){winkt=l;for(const w of winke){w.textContent=t(l?'▲ ▼ Flip':'▲ Sprung');w.classList.toggle('an',l)}}}
  const zi=S.CPS[p.cp],dx=(zi?zi.x:S.HOME.gate)-p.x,dz=(zi?zi.z:S.HOME.z||0)-p.z;arrow.style.transform=`rotate(${(camH-Math.atan2(dx,dz))}rad)`;dist.textContent=Math.round(Math.hypot(dx,dz))+' m';if(S.CPS.length&&liste.dataset.n!==p.cp+''){liste.dataset.n=p.cp;liste.replaceChildren(...[...S.CPS.map(c=>c.kurz),'Nach Hause'].map((n,i)=>{const e=document.createElement('span');e.textContent=t(n);e.className=i<p.cp?'fertig':i===p.cp?'dran':'';return e}))}
  if(++hudT%2)return;mm.clearRect(0,0,SW,SH);mm.globalAlpha=.94;mm.drawImage(kartenbild,0,0,SW,SH);mm.globalAlpha=1;const X=x=>sx(x)*SW/MW,Z=z=>sz(z)*SW/MW,dot=(x,z,r,c)=>{mm.fillStyle=c;mm.strokeStyle='#fff';mm.lineWidth=2.5;mm.beginPath();mm.arc(X(x),Z(z),r,0,TAU);mm.fill();mm.stroke()};
  for(const c of S.CARS){const q=c.at(p.t);mm.fillStyle='#ffc93c';mm.fillRect(X(q.x)-3,Z(q.z)-3,6,6)}dot(S.HOME.gate+16,S.HOME.z||0,7,'#e02b20');S.CPS.forEach((c,i)=>{if(i<p.cp)return;dot(c.x,c.z,i===p.cp?11:9,i===p.cp?'#2f9e4f':'#8a93a8');mm.fillStyle='#fff';mm.font='800 17px "Barlow Condensed",sans-serif';mm.textAlign='center';mm.fillText(i+1,X(c.x),Z(c.z)+6)});if(pb)dot(pb[0],pb[1],5,'#8a6fb5');if(po)dot(po[0],po[1],5,'#3f8f86');
  mm.save();mm.translate(X(p.x),Z(p.z));mm.rotate(Math.PI-p.h);mm.fillStyle='#2a1c2b';mm.strokeStyle='#fff';mm.lineWidth=3;mm.beginPath();mm.moveTo(0,-13);mm.lineTo(9,9);mm.lineTo(0,4);mm.lineTo(-9,9);mm.closePath();mm.stroke();mm.fill();mm.restore();
  const w=S.area(p.x,p.z);if(w&&w!==where){where=w;if(!$('ort').classList.contains('on'))say(t(w))}}
// Geist aus der Aufzeichnung: 20 Punkte je Sekunde
function geist(g,rec){const i=p.t*20,a=rec[Math.min(rec.length-1,i|0)],b=rec[Math.min(rec.length-1,(i|0)+1)],u=i%1,e=b[3]-a[3],x=lerp(a[0],b[0],u),z=lerp(a[1],b[1],u),far=Math.hypot(b[0]-a[0],b[1]-a[1])>6;pose(g,far?b[0]:x,lerp(a[2],b[2],u),far?b[1]:z,a[3]+e*u,{spin:a[5],flip:a[6],art:a[8],ghost:1});const n=Math.hypot(x-p.x,z-p.z)<2.6;g.g.children.forEach(c=>c.visible=!n&&!a[7]);return a}
let lift=.24,pb=null,po=null;
function tick(real){const dt=real*slow;let echt=null;time+=dt;shake=Math.max(0,shake-real*2.2);
  if(mode==='menu'){pose(me,p.x,p.y,p.z,p.h,{});blob.rotation.set(-Math.PI/2,0,0);blob.position.set(p.x,p.y+.03,p.z);menuCam();welt.fahren(time)}
  else if(mode==='run'||mode==='film'&&!fin){const live=mode==='run',m0=mode;acu+=dt;let q=0;if(film)film.t+=dt;
    while(acu>=S.DT&&mode===m0&&!fin&&q++<24){acu-=S.DT;if(p.n%2===0){if(live){p.c=inp.fest?inp.fest():S.code(lenk(),fire(),inp.tk?inp.rw||inp.dn:brake(),inp.tk);inp.tk=inp.rw=false;p.log.push(p.c)}else{if(film.i>=film.log.length){endFilm();return}p.c=film.log[film.i++]}}S.drive(p,p.c);if(p.ev.length)events(live)}if(q>23)acu=0;
    // Die Physik springt in festen Schritten. Für das Bild wird der angefangene Schritt ergänzt, sonst ruckelt es. Nach dem Zeichnen gilt wieder der echte Stand
    if(!fin&&!crash&&mode===m0&&!(p.down>0)&&!p.end){echt=[p.x,p.y,p.z,p.h,p.t];const y=p.y;p.x+=p.vx*acu;p.z+=p.vz*acu;p.h-=p.w*acu;p.t+=acu;if(p.air)p.y+=p.vy*acu;else{const f=S.floor(p.x,p.z,y+.3);if(Math.abs(f-y)<.4)p.y=f}}
    welt.fahren(p.t);if(crash){crash.clock+=dt;crash.bang-=dt;if(crash.clock>.2)slow=Math.min(1,slow+dt*2.4);if(crash.ziel&&p.wurf)crash.ziel.set(p.wurf.x,p.wurf.y+.4,p.wurf.z);crash.tick(dt);if(crash.hit>.2&&crash.bang<=0){const h=Math.min(1,crash.hit);snd.noise(300+h*200,.12+h*.1,.3+h*.4);crash.bang=.09}if(crash.jet&&Math.random()<dt*70)foam.add(crash.jet.p,crash.jet.v.clone().add(new V(rnd(1.5),rnd(1.5),rnd(1.5))),.4,.1,.45,1);for(const [m,f] of me.mov)f(m,time,true);snd.mix(0,false,true);wehen(0);
      const c=crash.pos,d=5.4;tgt.lerp(c,.12);let r=d;for(let i=1;i<=9;i++)if(inside(c.x-Math.sin(camH)*d*i/9,c.y+2.4*i/9+.4,c.z-Math.cos(camH)*d*i/9,.35)){r=d*(i-1)/9;break}r=Math.max(1.3,r);{const ex=c.x-Math.sin(camH)*r,ez=c.z-Math.cos(camH)*r;eye.set(ex,Math.max(c.y+.6+2*r/d,gy(ex,ez)+.9),ez)}if(!inside(c.x,c.y+.3,c.z,0))cam.position.lerp(eye,.09);cam.lookAt(tgt)}
    else if(!fin){const s=p.tr?ease(Math.min(1,(p.tr.t+acu)/p.tr.d))*TAU:0,v=S.speed(p);pose(me,p.x,p.y,p.z,p.h,{spin:p.tr?s*p.tr.k:0,flip:p.tr&&!p.tr.k?s:0,art:p.tr?.art,fire:p.fire,air:p.air,vy:p.vy,w:p.w,v,brake:p.brake});if(p.fire)spray(dt);spitze=Math.max(spitze,v);const f=S.floor(p.x,p.z,p.y);blob.position.set(p.x,f+(LOOK.hebe?LOOK.hebe+.1:.05),p.z);blob.scale.setScalar(clamp(1-(p.y-f)*.12,.4,1));
      {const e=.6,m=q=>Math.abs(q)<1?q:0,gx=m(S.floor(p.x+e,p.z,p.y)-S.floor(p.x-e,p.z,p.y)),gz=m(S.floor(p.x,p.z+e,p.y)-S.floor(p.x,p.z-e,p.y));blob.quaternion.setFromUnitVectors(HOCH,tmp.set(-gx,2*e,-gz).normalize())} // Schatten liegt am Hang flach auf
      if(live){chase(real,p.x,p.y,p.z,p.h,v);wehen(v)}else filmCam(real,p.x,p.y,p.z,v);snd.mix(v,p.fire,p.air,live?tempo:0);bild.fahrt?.(dt,p,{foam,bits,rnd,tmp,V})
      if(p.wet&&Math.random()<dt*40)bits.add(tmp.set(p.x+rnd(.7),S.WATER+.05,p.z+rnd(.7)),new V(rnd(2),1+Math.random()*2,rnd(2)),.6,.14,.05,12,'#cfeef7')}
    if(live&&mode==='run'){pb=gBot.g.visible?geist(gBot,rival?rival.run.rec:bot.rec):null;po=gOwn.g.visible?geist(gOwn,save.rec):null;drawHud()}
    if(film)$('ftime').textContent=fmt(p.t)+' s'}
  else if(fin){goHome(real);if(mode==='done'){endAt-=real;if(endAt<=0){mode='rest';results()}}if(mode==='film'){film.over+=real;if(film.over>8.5)endFilm()}}
  // Weggeflogener Kleinkram
  flying=flying.filter(q=>{q.t+=dt;q.v.y-=S.G*dt;q.m.position.addScaledVector(q.v,dt);q.m.rotation.x+=q.w.x*dt;q.m.rotation.y+=q.w.y*dt;q.m.rotation.z+=q.w.z*dt;const f=S.floor(q.m.position.x,q.m.position.z,q.m.position.y+.3)+.25;if(q.m.position.y<f){q.m.position.y=f;q.v.y*=-.35;q.v.x*=.7;q.v.z*=.7;q.w.multiplyScalar(.6)}return q.t<4});
  const fx=p.x,fz=p.z,weit=LOOK.weit||230;props.forEach(m=>m.visible=Math.abs(m.position.x-fx)<weit&&Math.abs(m.position.z-fz)<weit);cans.forEach((c,i)=>{if(!p.got.has(i)){c.visible=Math.abs(c.position.x-fx)<weit+40&&Math.abs(c.position.z-fz)<weit+40;c.rotation.y=time*2.4;c.position.y=S.CAN[i].y+.3+Math.sin(time*4+i)*.1}});
  for(const m of tiles)m.visible=Math.hypot(m.userData.at[0]-cam.position.x,m.userData.at[1]-cam.position.z)<m.userData.weit;bild.tick?.(time,p,snd,cam);auftrag.tick(dt);if(Math.random()<dt*5&&S.HOME.x-cam.position.x<260&&!fin)foam.add(tmp.set(S.HOME.x+5,(S.HOME.y||0)+8.8,(S.HOME.z||0)-3.4),new V(.5+rnd(.3),1.1,rnd(.3)),2.4,.5,1.5,-.25,'#dfe3e6');
  const fy=fin?(S.HOME.y||0)+.05:S.floor(fx,fz,crash?crash.pos.y:p.y);foam.tick(dt,fy);bits.tick(dt,fy);sky.position.copy(cam.position);
  const port=innerHeight>innerWidth,li=QUER.matches?(mode==='rest'?-.27:mode==='menu'?.23:0):mode==='rest'?(port?.3:.25):mode==='menu'?(port?(!$('main').hidden?.17:!$('look').hidden?.3:.2):.2):0;lift=lerp(lift,li,.12);if(Math.abs(lift)>.002)cam.setViewOffset(innerWidth,innerHeight,port?0:innerWidth*lift,port?innerHeight*lift:0,innerWidth,innerHeight);else if(cam.view)cam.clearViewOffset();marke(mode==='run'&&!fin);rend.render(scene,cam);if(echt)[p.x,p.y,p.z,p.h,p.t]=echt}
function frame(t){requestAnimationFrame(frame);const real=Math.min(.05,(t-prev)/1000);prev=t;if(!paused)tick(real)}

/* ---------- Start ---------- */
$('keys').innerHTML=(coarse?[]:[['← → oder A, D','Drehen'],['Leertaste oder ↑','Löscher gibt Schub'],['↓ oder S','Bremse, rückwärts'],['Umschalt','Springen, in der Luft Frontflip, mit ↓ Backflip']]).map(([a,b])=>`<div><b>${t(a)}</b>${t(b)}</div>`).join('');
$('map').textContent=t(plan.titel);$('claim').textContent=t(plan.claim);$('heute').firstChild.data=t(KARTE===mapOf(DAY)?'Heute: ':'Testkarte: ');
$('day').textContent=t('Zu schlagen: der Praktikant mit {0} s',fmt(bot.t));
// Kartenauswahl für die Testphase. Erscheint, sobald es mehr als eine Karte gibt
if(TESTPHASE&&KARTEN.length>1){$('karten').hidden=false;$('karten').replaceChildren(...KARTEN.map(k=>{const b=document.createElement('button');b.textContent=t(k.name);if(k.id===mapOf(DAY)){const s=document.createElement('small');s.textContent=t('heute dran');b.append(s)}b.setAttribute('aria-pressed',k.id===KARTE);b.onclick=()=>{if(k.id!==KARTE)location.href=location.pathname+'?karte='+k.id};return b}));}
panel('main');{const k=$('karten'),b=k.querySelector('[aria-pressed=true]');if(b){const u=k.getBoundingClientRect(),v=b.getBoundingClientRect();k.scrollLeft=v.left-u.left-(u.width-v.width)/2}}reset();$('start').textContent=t('Ausstempeln');$('start').disabled=false;gBot.g.visible=gOwn.g.visible=false;
if(location.hostname==='localhost')window.spiel={FEHLT,auftrag,get teilbild(){return teilbild},makeRacer,pose,home,foam,bits,blob,inside,FOAM,fmt,set zeit(v){time=v},get ich(){return me.g},S,T,K,scene,cam,rend,welt,board,inp,pref,look,tick,start,heim,startFilm,wear,wehen,DAY,KARTE,save,get p(){return p},set p(v){p=v},get mode(){return mode},get fin(){return fin},get crash(){return crash},get film(){return film},get last(){return last},get prog(){return prog},get rival(){return rival},set rival(v){rival=v},bot,setCamH:v=>{camH=v;camY=null},setTurn:v=>{turn=v}};
send();requestAnimationFrame(t=>{prev=t;frame(t)});
