// Reel-Studio: fährt die besten Läufe eines Tages gleichzeitig ab und macht daraus ein Hochkant-Video.
import {GLASS,FINISH,LEN,ROOMS,C,PANES,BR,outer,hwAt,yAt,laneOf,floorAt,roomAt,deckH,resim,clamp,lerp,ease,rng} from './sim.js';
import {OPT} from './items.js';
const W=1080,H=1920,FPS=30,RED='#e02b20',DEEP='#8f1510',PAPER='#fff6e6',INK='#2a1c2b',SUN='#ffc93c';
const SITZ={Klo:'auf dem Klo',Einkaufswagen:'im Einkaufswagen','Omas Sessel':'in Omas Sessel',Gymnastikball:'auf dem Gymnastikball',Badewanne:'in der Badewanne',Goldthron:'auf dem Goldthron',Gummiente:'auf der Gummiente'};
const read=(k,d)=>{try{return localStorage.getItem(k)??d}catch(e){return d}},write=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};

export async function studio(k){
  const {T,scene,cam,rend,fmt,first,DAY}=k,$=i=>document.getElementById(i);
  /* ---------- Oberfläche ---------- */
  for(const i of['menu','hud','end','film','how','pause','sound','oben'])$(i)?.remove();
  const css=document.createElement('style');css.textContent=`html,body{height:auto;overflow:auto;touch-action:auto;user-select:auto;-webkit-user-select:auto;background:${PAPER}}#view{display:none}
#reel{display:grid;grid-template-columns:minmax(0,auto) minmax(0,440px);gap:32px;justify-content:center;align-items:start;padding:24px 18px 60px}#reel canvas{position:static;width:min(100%,calc(88vh*9/16));height:auto;aspect-ratio:9/16;border-radius:14px;background:${INK};justify-self:center}
#reel h1{margin:0 0 6px;font-size:44px;line-height:1}#reel p{margin:0 0 12px;line-height:1.45}#reel label{display:block;font-weight:700;margin:14px 0 4px}#reel input[type=text]{width:100%;height:48px;font:700 17px Barlow,system-ui,sans-serif;border:2px solid #d9c6a5;border-radius:8px;padding:0 12px;background:#fff;color:${INK}}
#reel .row{display:flex;flex-wrap:wrap;gap:10px;margin:14px 0}#reel .row>*{flex:1 1 auto}#reel button,#reel .btn{display:grid;place-items:center;min-height:52px;padding:8px 18px;border-radius:8px;font:800 21px "Barlow Condensed","Arial Narrow",sans-serif;text-decoration:none;background:#f1dfc0;color:${INK}}#reel .main{background:${RED};color:#fff}#reel button:disabled{opacity:.55;cursor:default}
#reel ol{list-style:none;margin:0;padding:0}#reel li label{display:flex;gap:12px;align-items:center;margin:0;min-height:44px;font-weight:500;border-bottom:1px solid #e6d5b8}#reel li input{width:22px;height:22px;accent-color:${RED}}#reel li b{margin-left:auto;font-variant-numeric:tabular-nums}
#reel pre{white-space:pre-wrap;font:500 15px/1.5 Barlow,system-ui,sans-serif;background:#fff;border-radius:8px;padding:12px;margin:0 0 8px;user-select:text;-webkit-user-select:text}#rbar{height:10px;border-radius:5px;background:#f1dfc0;overflow:hidden}#rbar i{display:block;height:100%;width:0;background:${RED}}
@media(max-width:820px){#reel{grid-template-columns:minmax(0,1fr)}#reel canvas{width:min(100%,46vh)}}`;document.head.append(css);
  const box=document.createElement('main');box.id='reel';box.innerHTML=`<canvas id="rview" width="${W}" height="${H}"></canvas><div><h1>Reel-Studio</h1><p id="rinfo"></p><div class="row"><a class="btn" href="/?reel">Heute</a><a class="btn" href="/?reel=gestern">Gestern</a></div>
<ol id="rlist"></ol><label for="rhook">Erster Satz</label><input type="text" id="rhook" maxlength="60"><label for="rend">Schlusssatz</label><input type="text" id="rend" maxlength="44">
<div class="row"><button id="rplay">Vorschau</button><button class="main" id="rmake">Video erstellen</button></div><div id="rbar" hidden><i></i></div><p id="rmsg" aria-live="polite"></p><div class="row" id="rout" hidden></div>
<label>Text für den Beitrag</label><pre id="rcap"></pre><button id="rcopy">Text kopieren</button><label>Zum Einsprechen</label><pre id="rsay"></pre></div>`;document.body.prepend(box);
  const comp=$('rview'),c2=comp.getContext('2d',{alpha:false}),date=`${DAY%100}.${(DAY/100|0)%100}.`;
  if(!first||!first.top.length){$('rinfo').textContent=first?'An diesem Tag ist noch niemand ins Ziel gekommen.':'Keine Verbindung zum Server.';for(const i of['rplay','rmake'])$(i).disabled=true;return}

  /* ---------- Läufe laden ---------- */
  const off=new Set(),cache=new Map();
  const list=first.top.slice(0,12).map((e,i)=>({id:e.id,t:e.t,name:e.name||'Namenlos',look:k.lookOf(e.look),place:i+1}));
  $('rinfo').textContent=`Strecke vom ${date} ${first.tries.toLocaleString('de')} Versuche, ${first.home} im Ziel. Die obersten fünf mit Haken kommen ins Video.`;
  $('rlist').replaceChildren(...list.map(e=>{const li=document.createElement('li'),l=document.createElement('label'),i=document.createElement('input'),b=document.createElement('b');i.type='checkbox';i.checked=true;i.onchange=()=>{i.checked?off.delete(e.id):off.add(e.id);prepare()};b.textContent=fmt(e.t)+' s';l.append(i,e.place+'. '+e.name,b);li.append(l);return li}));
  async function run(e){if(!cache.has(e.id)){const o=await k.api('/log?day='+DAY+'&id='+encodeURIComponent(e.id));const p=resim(o.log,k.TRACK.c);if(!p)throw new Error('Der Lauf von '+e.name+' lässt sich nicht nachrechnen.');cache.set(e.id,p)}return cache.get(e.id)}

  /* ---------- Bühne ---------- */
  let cast=[],shots=[],total=0;
  for(const x of[k.me,k.gBot,k.gOwn])scene.remove(x.g);k.blob.visible=false;
  function dress(){for(const a of cast){if(a.home){k.home.end(a.home);a.r.doll.root.traverse(o=>o.geometry?.dispose())}scene.remove(a.r.g,a.blob);a.r.g.traverse(o=>o.geometry?.dispose())}}
  function add(e,run,i,n){const r=k.makeRacer(e.look),mat=k.solid.clone();mat.transparent=true;r.g.traverse(o=>{if(o.isMesh&&o.material===k.solid)o.material=mat});scene.add(r.g);const blob=k.blob.clone();blob.material=k.blob.material.clone();blob.visible=true;scene.add(blob);return{...e,run,r,mat,blob,lane:(i-(n-1)/2)*1.25,fo:0}}
  // Zustand eines Fahrers zur Rennzeit t; nach dem Ziel rollt er aus, der Sieger (a.home) fliegt auf die Couch
  function at(a,t){const R=a.run,rec=R.rec;let s,x,y,vx=0,spin=0,flip=0,fire=0,yaw=0,vy=0;
    if(t<=R.t){[s,x,y,vx,spin,flip]=k.sample(rec,Math.max(0,t));const i=Math.min(rec.length-2,Math.max(0,t*20|0));fire=rec[i][4];vy=(rec[i+1][2]-rec[i][2])*20;x+=a.lane*(1-ease(clamp((t-1.9)/1.4,0,1)))}
    else if(a.home){const f=a.home;k.home.step(f,t-R.t);return{s:f.s,x:f.x,y:f.y,vx:0,spin:0,flip:0,fire:0,vy:0,yaw:0,f:yAt(f.s),air:false,home:true}}
    else{const d=t-R.t;s=FINISH+15*(1-Math.exp(-d*2.3));x=R.x*Math.exp(-d*.8)+a.lane*ease(clamp(d/1.6,0,1))*1.5;y=yAt(s);yaw=(1-Math.exp(-d*1.6))*6.8}
    if(a.home?.r.doll.live)k.home.end(a.home);
    const f=floorAt(s,x,y);return{s,x,y,vx,spin,flip,fire,vy,yaw,f,air:y>f+.12}}
  // Wo war dieser Fahrer seitlich, als er an Stelle s vorbeikam? Damit bleibt die Kamera auf seiner Seite der Trennwände
  const pathX=(a,s)=>{const L=a.run.rec;let lo=0,hi=L.length-1;while(lo<hi){const m=lo+hi>>1;L[m][0]<s?lo=m+1:hi=m}return L[lo][1]};
  // Bewegungsraum der Kamera: schon vor der Öffnung auf die Seite wechseln, die der Fahrer nimmt
  function room(a,s){const w=hwAt(s),b=BR.find(b=>s>b.s0&&s<b.s1);if(b&&laneOf(b.a+1,pathX(a,b.a+1))===b&&s>b.a-9&&s<b.b+6){const o=w+outer(b,s);return b.side>0?[w+.4,o]:[-o,-w-.4]}return[-w,w]}
  const reach=(a,s)=>{const i=a.run.rec.findIndex(q=>q[0]>=s);return i<0?a.run.t:i/20};

  /* ---------- Drehbuch: alle Schnitte liegen auf dem Takt (120 Schläge pro Minute) ---------- */
  // Die Kamera kreist um den Fahrer: Winkel in Grad (0 = von vorn, 180 = von hinten), Abstand, Höhe, Blickwinkel. fest = feste Kameraposition
  const K=(a,b)=>side=>u=>{const e=ease(u),w=lerp(a[0],b[0],e)*Math.PI/180,R=lerp(a[1],b[1],e);return{d:Math.cos(w)*R,x:side*Math.sin(w)*R,h:lerp(a[2],b[2],e),f:lerp(a[3],b[3],e)}};
  const ZONES=[null,{s:0},{s:ROOMS[4].s0+50,cam:K([172,5.4,2.1,62],[28,4.8,1.5,58])},{s:ROOMS[3].s0+30,cam:K([75,5,1.3,60],[20,5.6,1.6,56])},{s:ROOMS[2].s0+6,cam:K([18,5.8,.9,58],[70,4.4,1.5,62])},{s:70,cam:K([165,5.2,2.2,64],[32,4.8,1.4,58])}];
  function script(){const main=cast.filter(a=>a.place),n=main.length;shots=[];const put=o=>{const a=o.who,m=o.t0+o.dur*.5,side=o.side||(at(a,m).x>0?-1:1);shots.push({slow:null,...o,side,make:o.cam,cam:o.cam(side)})};const w=main[0];
    put({dur:3,t0:0,who:w,cap:'hook',side:1,cam:K([-14,11,.95,60],[22,5.4,1.7,64]),all:true});
    for(let i=n-1;i>0;i--){const a=main[i],z=ZONES[i+1];put({dur:i===1?3.5:3,t0:reach(a,z.s),who:a,cap:'place',cam:z.cam})}
    const hit=reach(w,GLASS);put({dur:1.5,t0:hit-1.55,who:w,cap:'place',cam:K([165,6.2,2.3,62],[188,4.2,1.7,68])});
    put({dur:3,t0:hit-.12,who:w,cap:'place',cam:()=>u=>({fest:GLASS+27,x:3.6,h:1.5,f:lerp(33,60,u*u)}),slow:u=>u<.5?.32:u<.62?lerp(.32,1,(u-.5)/.12):1});
    const back=Math.max(w.run.t-1.6,hit+1.7);put({dur:2,t0:back,who:w,cap:'place',cam:K([155,5.4,1.8,62],[176,5.8,1.7,62])});
    // Finale: Kamera steht im Wohnzimmer, die Tür ist noch zu
    const t1=w.run.t+w.home.door-.3;put({dur:3.5,t0:t1,who:w,cap:'place',side:1,home:true,cam:K([24,5.6,1.5,58],[24,5.6,1.5,58])});
    put({dur:4.5,t0:0,who:w,cap:'table',side:1,home:true,after:true,cam:K([24,5.6,1.5,58],[24,5.6,1.5,58])});
    let f=0;for(const q of shots){q.f0=f;q.n=Math.round(q.dur*FPS);f+=q.n;if(q.after)q.t0=shots[shots.indexOf(q)-1].clock.at(-1);q.clock=[q.t0];for(let i=1;i<=q.n;i++){const c=q.clock[i-1];q.clock.push(c+(q.home?k.home.slow(q.who.home,c-q.who.run.t):q.slow?q.slow(i/q.n):1)/FPS)}}total=f;
    // Freie Sicht? Jede Einstellung von beiden Seiten prüfen und die bessere nehmen
    for(const q of shots)if(q.cap==='place'&&!q.slow&&!q.home){const a=hidden(q);if(!a)continue;const was=[q.cam,q.track];q.side*=-1;q.cam=q.make(q.side);q.track=null;if(hidden(q)>=a){q.side*=-1;[q.cam,q.track]=was}}
    }

  /* ---------- Kamera ---------- */
  const v=new T.Vector3,look=new T.Vector3,sm=v=>ease(clamp(v,0,1));
  function raw(q,i){const j=clamp(i,0,q.n),t=q.clock[Math.round(j)]+(i-j)/FPS,a=at(q.who,t),c=q.cam(j/q.n);let s=clamp(c.fest??a.s+c.d,1,LEN-6);if(q.all)a.x=k.sample(q.who.run.rec,Math.max(0,t))[1];const [lo,hi]=s>GLASS+2?[-12.5,12.5]:room(q.who,s);const x=clamp(c.fest?c.x:a.x+c.x,lo+.7,hi-.7),base=c.fest?yAt(s):Math.max(yAt(s),a.y-(a.y-a.f)*.45);
    // Nie durch den Fahrer hindurch: wird es seitlich eng, fliegt die Kamera über ihn
    let need=0;const D=Math.hypot(s-a.s,x-a.x);if(!c.fest&&D<3)need=1+Math.sqrt(9.4-D*D)*.85;for(const o of C.obs)if(Math.abs(o.s-s)<o.hs+1.3&&Math.abs(o.x-x)<o.hx+.95)need=Math.max(need,o.h+.55);for(const d of C.decks)if(s>d.s0-1&&s<d.s1+1&&Math.abs(x-d.x)<d.hw+.7)need=Math.max(need,deckH(d,clamp(s,d.s0,d.s1))+.7);return{s,x,base,h:Math.max(c.h,need),f:c.f,a}}
  // Fahrt vorab berechnen: rechtzeitig über Hindernisse steigen, dann alles glätten
  function path(q){if(q.track)return q.track;const E=[];for(let i=-18;i<=q.n+18;i++)E.push(raw(q,i));const top=E.map((_,i)=>{let m=0;for(let j=-7;j<=7;j++)m=Math.max(m,E[clamp(i+j,0,E.length-1)].h);return m});
    return q.track=E.slice(18,18+q.n+1).map((e,i)=>{let h=0,g=0,b=0,x=0;for(let j=-9;j<=9;j++){const c=i+18+j,z=1+Math.cos(j/10*Math.PI);h+=top[c]*z;b+=E[c].base*z;x+=E[c].x*z;g+=z}return{...e,h:h/g,base:b/g,x:x/g}})}
  function shoot(q,i){if(q.home){const f=q.who.home,t=q.clock[Math.min(i,q.n)]-q.who.run.t;k.home.step(f,t);cam.up.set(0,1,0);cam.fov=k.home.cam(f,t,true,cam.position,look,true)+(q.cap==='table'?8*sm(i/24):0);cam.lookAt(look);cam.aspect=W/H;cam.setViewOffset(W,H,0,H*(q.cap==='table'?lerp(.05,.15,sm(i/24)):.05),W,H);cam.updateProjectionMatrix();return{s:k.home.HS+4,a:f}}
    const m=path(q)[Math.min(i,q.n)],h=m.h,b=m.base,x=m.x;
    const tp=laneOf(m.s,x)?.top||k.topAt(m.s);let y=b+h;if(tp)y=Math.min(y,yAt(m.s)+tp-.4);k.P(m.s,x,y,cam.position);const ah=q.cap==='table'?1.5:1.15;
    k.P(m.a.s-(q.all?1.2:0),m.a.x,m.a.y+ah,look);cam.up.set(0,1,0);cam.lookAt(look);cam.fov=m.f;cam.aspect=W/H;
    // Der Fahrer sitzt im oberen Drittel, unten bleibt Platz für Text und Instagram-Knöpfe
    cam.setViewOffset(W,H,0,H*(q.cap==='table'?lerp(.075,.25,sm(i/24)):.075),W,H);cam.updateProjectionMatrix();return m}
  const ray=new T.Raycaster,walls=scene.children.filter(o=>o.isMesh&&o.material===k.solid);
  function hidden(q){let n=0;for(let i=2;i<q.n;i+=3){const m=shoot(q,i);scene.updateMatrixWorld();for(const h of[.7,1.4]){k.P(m.a.s,m.a.x,m.a.y+h,v);const d=v.distanceTo(cam.position);ray.set(cam.position,v.sub(cam.position).normalize());ray.far=d-.8;if(ray.intersectObjects(walls,false).length)n++}}return n}
  let last=-1;
  function clean(){for(const p of[k.foam,k.bits])for(const q of p.a)q.l=0}
  function mood(s,hard){const r=roomAt(clamp(s+4,0,LEN-1)),z=hard?1:.08;k.fogC.lerp(k.rgb(r.fog),z);scene.fog.color.copy(k.fogC);k.hemi.intensity=lerp(k.hemi.intensity,2.1*r.light,z);k.sun.intensity=lerp(k.sun.intensity,1.7*r.light,z)}
  const R=rng(DAY),rnd=a=>(R()-.5)*2*a,dir=new T.Vector3,noz=new T.Vector3;
  function draw(f){const q=shots.find(q=>f<q.f0+q.n)||shots.at(-1),i=f-q.f0,t=q.clock[i],dt=(q.clock[i+1]??t+1/FPS)-t,cut=i===0||f!==last+1;last=f;if(cut)clean();k.setTime(t);
    const st=cast.map(a=>at(a,t)),foc=st[cast.indexOf(q.who)];
    cast.forEach((a,j)=>{const s=st[j];if(s.home){for(const e of k.home.events(a.home,t-dt-a.run.t,t-a.run.t))k.home.fx(e,a.home,{foam:k.foam,bits:k.bits,rnd});a.mat.opacity=1;a.mat.depthWrite=true;a.r.g.visible=true;a.blob.visible=false;return}a.blob.visible=true;if(cut)a.r.pt=0;k.pose(a.r,s.s,s.x,s.y,s.vx,!!s.fire,s.air,false,s.spin,s.flip,s.vy);if(s.yaw)a.r.g.rotation.y+=s.yaw;
      // Wer dem gezeigten Fahrer im Weg ist, wird durchsichtig
      const near=a===q.who?9:Math.hypot(s.s-foc.s,(s.x-foc.x)*1.2,s.y-foc.y);a.mat.opacity=a===q.who||q.all?1:sm((near-1)/1.6);a.mat.depthWrite=a.mat.opacity>.6;a.r.g.visible=a.mat.opacity>.03;
      k.P(s.s,s.x,s.f+.035,a.blob.position);a.blob.rotation.x=-Math.PI/2;a.blob.scale.setScalar(clamp(1-(s.y-s.f)*.12,.4,1));a.blob.material.opacity=.36*a.mat.opacity;
      if(s.fire&&t<a.run.t){a.fo+=dt*80;k.fwd(s.s,dir);a.r.g.updateMatrixWorld(true);noz.set(a.r.gx,0,-.85).applyMatrix4(a.r.piv.matrixWorld);const V=(at(a,t+.05).s-s.s)*20,pal=k.FOAM[a.look.fuel]||k.FOAM[0];while(a.fo>1){a.fo--;const w=dir.clone().multiplyScalar(V-15-R()*8);w.x+=rnd(2.2);w.z+=rnd(2.2);w.y=-1.5+rnd(1.6);k.foam.add(noz,w,.24+R()*.2,.12,.62,-1,pal[R()*pal.length|0])}}
      // Glas bricht, wenn der Erste hindurchfährt
      PANES.forEach((g,m)=>{if(s.s>=g.s&&at(a,t-dt).s<g.s&&Math.abs(s.x-g.x)<g.w&&k.panes[m].visible)for(let z=0;z<(m?40:110);z++){k.P(g.s,s.x+rnd(m?2.4:4.8),yAt(g.s)+R()*(m?3.2:5),noz);k.fwd(g.s,dir);k.bits.add(noz,dir.clone().multiplyScalar(30*(.4+R()*.8)).add(v.set(rnd(4),R()*5,rnd(4))),1.8,.14+R()*.42,.22,13,k.panes[m].bits[z%3])}})});
    PANES.forEach((g,m)=>k.panes[m].visible=!cast.some((a,j)=>st[j].s>=g.s&&Math.abs(a.run.rec.find(z=>z[0]>=g.s)?.[1]-g.x)<g.w));
    if(q.cap==='table'&&i<50&&i%6===0)for(let z=0;z<16;z++){k.P(foc.s+rnd(5),rnd(5),foc.y+5+R()*2,noz);k.bits.add(noz,v.set(rnd(2),R()*2,rnd(2)).clone(),2.4,.3,.24,5,[RED,'#ffffff',SUN,'#3f8f86'][z%4])}
    const fy=yAt(foc.s);k.foam.tick(dt,fy);k.bits.tick(dt,fy);const m=shoot(q,i);k.sky.position.copy(cam.position);mood(m.s,cut);rend.render(scene,cam);
    c2.drawImage(rend.domElement,0,0,W,H);overlay(q,i,t,st)}

  /* ---------- Schrift im Bild. Oben 220 und unten 380 Pixel bleiben frei, da liegen die Knöpfe von Instagram ---------- */
  const font=(s,w=800,n='"Barlow Condensed"')=>c2.font=`${w} ${s}px ${n},"Arial Narrow",sans-serif`;
  function text(s,x,y,size,{col='#fff',max=900,al='center',sh=DEEP,off=.055,w=800,n}={}){font(size,w,n);while(c2.measureText(s).width>max&&size>24)font(size-=2,w,n);c2.textAlign=al;c2.textBaseline='alphabetic';if(sh){c2.fillStyle=sh;c2.fillText(s,x,y+size*off)}c2.fillStyle=col;c2.fillText(s,x,y);return c2.measureText(s).width}
  function wrap(s,max,size){font(size);const o=[''];for(const w of s.split(' ')){const n=(o.at(-1)+' '+w).trim();if(c2.measureText(n).width>max&&o.at(-1))o.push(w);else o[o.length-1]=n}return o}
  const pill=(x,y,w,h,r,c)=>{c2.fillStyle=c;c2.beginPath();c2.roundRect(x,y,w,h,r);c2.fill()};
  const pop=(i,at,d=7)=>{const u=clamp((i-at)/d,0,1);return 1-Math.pow(1-u,3)};
  function facts(a){const o=[],s=SITZ[OPT.seat[a.look.seat]],w=a.run.ways.size;if(s)o.push(s);if(a.run.tricks)o.push(a.run.tricks===1?'1 Trick':a.run.tricks+' Tricks');if(w)o.push(w===1?'1 Abkürzung':w+' Abkürzungen');return o.join(', ')||'ganz ohne Umwege'}
  function overlay(q,i,t,st){
    // leichter Verlauf, damit helle Schrift überall lesbar ist
    let g=c2.createLinearGradient(0,0,0,560);g.addColorStop(0,'rgba(42,28,43,.6)');g.addColorStop(1,'rgba(42,28,43,0)');c2.fillStyle=g;c2.fillRect(0,0,W,560);g=c2.createLinearGradient(0,1060,0,H);g.addColorStop(0,'rgba(42,28,43,0)');g.addColorStop(.45,'rgba(42,28,43,.5)');g.addColorStop(1,'rgba(42,28,43,.68)');c2.fillStyle=g;c2.fillRect(0,1060,W,H-1060);
    text('Stuhlgang 365',W/2,320,112);text(location.hostname==='localhost'?'Beispiel mit Testfahrern':`Strecke vom ${date}`,W/2,378,40,{sh:null,w:700,n:'Barlow'});
    if(q.cap!=='table'){const tags=cast.map((a,j)=>{const s=st[j];k.P(s.s,s.x,s.y+a.r.top+.3+(s.flip?.5:0),v).project(cam);return{a,z:v.z,x:(v.x+1)/2*W,y:Math.max(486,(1-v.y)/2*H)}}).filter(e=>(!q.home||e.a===q.who)&&e.z<1&&e.x>-60&&e.x<W+60&&e.y>300&&e.y<1500).sort((a,b)=>b.z-a.z);
      for(const e of tags){const me=e.a===q.who&&!q.all,sz=me?46:34,al=me?1:e.a.mat.opacity*.9;font(sz);const s=(e.a.place?e.a.place+'  ':'')+e.a.name,w=c2.measureText(s).width+sz;c2.globalAlpha=al;pill(e.x-w/2,e.y-sz*1.25,w,sz*1.35,sz*.3,me?SUN:'rgba(42,28,43,.78)');c2.fillStyle=me?INK:'#fff';c2.textAlign='center';c2.fillText(s,e.x,e.y-sz*.25);c2.globalAlpha=1}}
    if(q.cap==='hook'){const L=$('rhook').value.split(/(?<=[.!?]) /).flatMap(z=>wrap(z,900,118)).slice(0,3),y=1500-L.length*118;L.forEach((s,j)=>{const u=pop(i,3+j*9);c2.globalAlpha=u;text(s,W/2,y+j*122+(1-u)*60,118,{max:940});c2.globalAlpha=1})}
    if(q.cap==='place'){const a=q.who,sub=shots.filter(z=>z.who===a&&z.cap==='place'),j=sub.indexOf(q),i0=j?99:i,u=pop(i0,2),u2=pop(i0,7),u3=pop(i0,14),x=80;
      c2.globalAlpha=u;const big=a.place===1;font(76);const pw=c2.measureText('Platz '+a.place).width+56;pill(x-(1-u)*300,1160,pw,96,14,big?SUN:RED);text('Platz '+a.place,x+28-(1-u)*300,1234,76,{al:'left',sh:null,col:big?INK:'#fff'});
      c2.globalAlpha=u2;text(a.name,x,1366+(1-u2)*40,122,{al:'left',max:860});c2.globalAlpha=u3;text(fmt(a.t)+' s',x,1462,88,{al:'left',col:SUN,sh:INK});text(facts(a),x,1520,42,{al:'left',sh:null,w:700,n:'Barlow',max:830});c2.globalAlpha=1}
    if(q.cap==='table'){const L=cast.filter(a=>a.place),y0=1500-L.length*98-70;L.forEach((a,j)=>{const u=pop(i,6+(L.length-1-j)*6,8);c2.globalAlpha=u;const y=y0+j*98,x=70+(1-u)*-200;pill(x,y,W-140-60,86,12,j?'rgba(255,246,230,.95)':SUN);text(a.place+'',x+28,y+63,58,{al:'left',sh:null,col:j?RED:INK});text(a.name,x+100,y+63,58,{al:'left',sh:null,col:INK,max:470});text(fmt(a.t)+' s',W-160,y+63,58,{al:'right',sh:null,col:INK});c2.globalAlpha=1});
      const u=pop(i,45);c2.globalAlpha=u;text($('rend').value,W/2-20,1500,72,{max:880});c2.globalAlpha=pop(i,58);text('Kostenlos im Browser, Link im Profil',W/2-20,1556,40,{sh:null,w:700,n:'Barlow',max:860});c2.globalAlpha=1}
    // Schnitt: roter Wisch über das Bild
    const A=4,z=i<A&&q.f0>0&&q.cap!=='table'&&!(q.who.place===1&&shots[shots.indexOf(q)-1]?.who===q.who&&shots[shots.indexOf(q)-1].cap==='place')?i:-1;if(z>=0){const e=(z+1)/(A+1),x=lerp(-W*.4,W*1.7,e);c2.fillStyle=RED;c2.beginPath();c2.moveTo(x-W*.75,0);c2.lineTo(x+W*.25,0);c2.lineTo(x,H);c2.lineTo(x-W,H);c2.fill()}}

  /* ---------- Ton: Beat und Effekte, alles selbst erzeugt und damit frei von Rechten ---------- */
  async function sound(){const len=total/FPS,ac=new OfflineAudioContext(2,Math.ceil(len*48000),48000),out=ac.createGain(),cmp=ac.createDynamicsCompressor();out.gain.value=.8;out.connect(cmp).connect(ac.destination);const S=rng(5),nb=ac.createBuffer(1,96000,48000),nd=nb.getChannelData(0);for(let i=0;i<nd.length;i++)nd[i]=S()*2-1;
    const tone=(t,f,to,d,vol,type='triangle')=>{if(t<0||t>=len)return;const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(out);o.start(t);o.stop(t+d)};
    const noise=(t,d,vol,type,f,q=.7,to)=>{if(t<0||t>=len)return;const s=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain();s.buffer=nb;s.loop=true;b.type=type;b.Q.value=q;b.frequency.setValueAtTime(f,t);if(to)b.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(b).connect(g).connect(out);s.start(t,S());s.stop(t+d)};
    const table=shots.at(-1).f0/FPS,glassShot=shots.find(q=>q.slow),gT=glassShot.f0/FPS,bass=[55,55,65.4,55,49,49,58.3,65.4];
    for(let b=0;b<len*2;b++){const t=b/2,quiet=t>=gT&&t<gT+1.5;if(quiet)continue;tone(t,150,42,.2,.9,'sine');if(b%2)noise(t,.14,.42,'bandpass',1900,.8);noise(t+.25,.05,.16,'highpass',8000);noise(t+.125,.03,.07,'highpass',9000);noise(t+.375,.03,.07,'highpass',9000);const f=bass[(b>>1)%8];for(const o of[0,.125,.25,.375])if(!(b%4===3&&o===.125))tone(t+o,f*(o===.375?2:1),f*(o===.375?2:1),.11,.3,'sawtooth')}
    const lead=[440,523.3,659.3,523.3,587.3,523.3,440,392];for(let j=0;j<len;j++)if(!(j>=gT-.5&&j<gT+1.5))for(const [o,h] of[[0,0],[.25,1],[.625,2]])tone(j+o,lead[(j*3+h)%8],lead[(j*3+h)%8],.16,.1,'square');
    // Haustür, Couch und Bier
    for(const q of shots)if(q.home)for(let i=1;i<=q.n;i++)for(const e of k.home.events(q.who.home,q.clock[i-1]-q.who.run.t,q.clock[i]-q.who.run.t)){const t=(q.f0+i)/FPS;if(e==='tür'){noise(t,.6,1,'lowpass',1500);noise(t,.3,.5,'bandpass',2600);tone(t,130,45,.35,.6,'square')}if(e==='couch'){noise(t,.45,1,'lowpass',420);tone(t,100,38,.4,.9,'sine');tone(t+.05,210,520,.35,.25,'sine')}if(e==='bier'){tone(t,1250,900,.09,.3,'sine');tone(t+.06,1700,1500,.2,.2);noise(t,.5,.25,'highpass',3800)}}
    for(const q of shots){const t=q.f0/FPS;if(q.f0){noise(Math.max(0,t-.12),.3,.5,'bandpass',900,.8,5200)}}
    // Löscher des gezeigten Fahrers, Landungen, Tricks
    for(const q of shots){let on=null,air=false,tr=false;for(let i=0;i<=q.n;i++){const a=at(q.who,q.clock[i]),t=(q.f0+i)/FPS;if(a.fire&&i<q.n){on??=t}else if(on!==null){noise(on,Math.max(.12,t-on+.1),.2,'bandpass',3200,.6);on=null}if(air&&!a.air)tone(t,120,48,.18,.6,'sine');air=a.air;const w=!!(a.spin||a.flip);if(w&&!tr)noise(t,.32,.4,'bandpass',700,1,2600);tr=w}}
    noise(gT+.12*1/.32,1.5,.9,'highpass',4200,.5,2200);noise(gT+.12/.32,.4,.9,'lowpass',900);S();for(let i=0;i<9;i++)tone(gT+.4+S()*.9,1700+S()*2600,1500,.3,.09);
    [523.3,659.3,784,1046.5].forEach((f,i)=>{tone(table+i*.125,f,f,.5,.26);tone(table+i*.125,f/2,f/2,.5,.14,'square')});noise(table,.9,.35,'highpass',5000);return ac.startRendering()}

  /* ---------- Texte ---------- */
  const hookAuto=()=>`${first.tries.toLocaleString('de')} ${first.tries===1?'Versuch':'Versuche'}. ${first.home===1?'Nur einer kam an.':first.home<first.tries*.5?`Nur ${first.home} kamen an.`:`${first.home} kamen an.`}`;
  function words(){const L=cast.filter(a=>a.place);$('rcap').textContent=`${date} ${first.tries.toLocaleString('de')} Versuche, ${first.home} im Ziel. ${L[0].name} hatte nach ${fmt(L[0].t)} s Feierabend.\n\nMorgen wird umgeräumt. Schaffst du es schneller? Kostenlos im Browser, Link im Profil.\n\n#stuhlgang365 #browsergame #bürohumor #feierabend #indiegame`;
    $('rsay').textContent=[$('rhook').value,...L.slice(1).reverse().map(a=>`Platz ${a.place}: ${a.name}, ${fmt(a.t)} Sekunden.`),`Und auf Platz ${L[0].place}: ${L[0].name}. ${fmt(L[0].t)} Sekunden!`,$('rend').value].join('\n')}
  $('rhook').value=hookAuto();$('rend').value=read('feierabend:reelend','Schaffst du das schneller?');$('rhook').oninput=words;$('rend').oninput=()=>{write('feierabend:reelend',$('rend').value);words()};
  $('rcopy').onclick=async()=>{try{await navigator.clipboard.writeText($('rcap').textContent);$('rcopy').textContent='Kopiert'}catch(e){$('rcopy').textContent='Bitte von Hand markieren'}setTimeout(()=>$('rcopy').textContent='Text kopieren',1600)};

  /* ---------- Vorschau und Export ---------- */
  let busy=false,playing=0,ctx;const msg=s=>$('rmsg').textContent=s,stop=()=>{playing++;ctx?.close();ctx=null;$('rplay').textContent='Vorschau'};
  async function prepare(){stop();for(const i of['rplay','rmake'])$(i).disabled=true;const L=list.filter(e=>!off.has(e.id)).slice(0,5);if(!L.length){msg('Setz mindestens einen Haken.');return}msg('Läufe werden geladen …');
    try{const runs=[];for(const e of L)runs.push(await run(e));dress();const extra=L.length<5?1:0,n=L.length+extra;cast=L.map((e,i)=>add(e,runs[i],i,n));{const w=cast[0],o=w.run;w.home=k.home.begin(w.r,{s:o.s,x:o.x,y:o.y,v:o.v,vy:o.vy});w.r.doll.material(w.mat);k.home.reset();k.home.screen(fmt(w.t)+' s',k.NEXT)}if(extra)cast.push(add({name:'Praktikant (Bot)',look:k.INTERN,t:k.bot.t,place:0},k.bot,n-1,n));
      script();words();rend.setPixelRatio(1);rend.setSize(W,H,false);draw(20);msg(L.length<5?`Erst ${L.length} ${L.length===1?'Lauf':'Läufe'} im Ziel. Das Video wird kürzer, und der Praktikant fährt mit.`:'');for(const i of['rplay','rmake'])$(i).disabled=false}catch(e){msg(e.message||'Das hat nicht geklappt.')}}
  $('rplay').onclick=async()=>{if(playing%2){stop();return}playing++;const me=playing;$('rplay').textContent='Anhalten';ctx=new AudioContext;const buf=await sound();if(me!==playing)return;const s=ctx.createBufferSource();s.buffer=buf;s.connect(ctx.destination);s.start();const t0=ctx.currentTime;const step=()=>{if(me!==playing)return;const f=Math.floor((ctx.currentTime-t0)*FPS);if(f>=total){stop();return}if(f!==last)draw(f);requestAnimationFrame(step)};step()};
  $('rmake').onclick=async()=>{if(busy)return;if(playing%2)stop();busy=true;for(const i of['rplay','rmake'])$(i).disabled=true;$('rbar').hidden=false;$('rout').hidden=true;try{const blob=await make(p=>{$('rbar').firstElementChild.style.width=p*100+'%';msg(`Video wird erstellt: ${Math.round(p*100)} %. Lass diesen Tab offen.`)});done(blob)}catch(e){msg('Fehler: '+(e.message||e))}busy=false;$('rbar').hidden=true;for(const i of['rplay','rmake'])$(i).disabled=false};
  function done(blob){const name=`stuhlgang365-${DAY}.mp4`,a=document.createElement('a');a.className='btn main';a.href=URL.createObjectURL(blob);a.download=name;a.textContent='Video sichern';$('rout').replaceChildren(a);const file=new File([blob],name,{type:'video/mp4'});if(navigator.canShare?.({files:[file]})){const b=document.createElement('button');b.textContent='Teilen';b.onclick=()=>navigator.share({files:[file]}).catch(()=>{});$('rout').append(b)}$('rout').hidden=false;msg(`Fertig: ${Math.round(total/FPS)} Sekunden, ${(blob.size/1e6).toFixed(1).replace('.',',')} MB.`+(blob.mute?' Dieser Browser kann keinen Ton speichern, füg in Instagram Musik hinzu.':''))}
  async function make(progress){if(!window.VideoEncoder)throw new Error('Dieser Browser kann keine Videos erstellen. Nimm Chrome oder ein aktuelles Safari.');const {Muxer,ArrayBufferTarget}=await import('./mp4-muxer.mjs');
    let conf=null;for(const codec of['avc1.640028','avc1.4d0028','avc1.42e028']){const c={codec,width:W,height:H,bitrate:12e6,framerate:FPS};if((await VideoEncoder.isConfigSupported(c)).supported){conf=c;break}}if(!conf)throw new Error('Dieser Browser kann kein passendes Videoformat schreiben. Nimm Chrome oder Safari.');
    const ac={codec:'mp4a.40.2',sampleRate:48000,numberOfChannels:2,bitrate:160000},hear=!!window.AudioEncoder&&(await AudioEncoder.isConfigSupported(ac).catch(()=>({}))).supported;
    const target=new ArrayBufferTarget,mux=new Muxer({target,fastStart:'in-memory',video:{codec:'avc',width:W,height:H,frameRate:FPS},...(hear?{audio:{codec:'aac',sampleRate:48000,numberOfChannels:2}}:{})});let bad=null;const fail=e=>bad=e;
    const enc=new VideoEncoder({output:(c,m)=>mux.addVideoChunk(c,m),error:fail});enc.configure(conf);
    if(hear){const buf=await sound(),ae=new AudioEncoder({output:(c,m)=>mux.addAudioChunk(c,m),error:fail});ae.configure(ac);const N=4800,l=buf.getChannelData(0),r=buf.getChannelData(1);for(let i=0;i<l.length;i+=N){const n=Math.min(N,l.length-i),d=new Float32Array(n*2);d.set(l.subarray(i,i+n));d.set(r.subarray(i,i+n),n);const a=new AudioData({format:'f32-planar',sampleRate:48000,numberOfFrames:n,numberOfChannels:2,timestamp:Math.round(i/48000*1e6),data:d});ae.encode(a);a.close()}await ae.flush()}
    for(let f=0;f<total;f++){if(bad)throw bad;draw(f);const fr=new VideoFrame(comp,{timestamp:Math.round(f*1e6/FPS),duration:Math.round(1e6/FPS)});enc.encode(fr,{keyFrame:f%60===0});fr.close();if(f%4===0){progress(f/total);await new Promise(r=>setTimeout(r))}while(enc.encodeQueueSize>6)await new Promise(r=>setTimeout(r,8))}
    await enc.flush();if(bad)throw bad;mux.finalize();const b=new Blob([target.buffer],{type:'video/mp4'});b.mute=!hear;return b}
  if(location.hostname==='localhost')window.reel={draw,sound,make,prepare,get total(){return total},get shots(){return shots},hidden,comp,get ready(){return !$('rplay').disabled}};
  await prepare();
}
