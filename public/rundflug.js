// Rundflug: frei durch eine Karte fliegen, Stellen antippen und notieren, was anders werden soll. Zeichnet mit denselben Bausteinen wie das Spiel
import * as T from './three.module.min.js';
import * as S from './sim.js';
import {clamp,lerp} from './sim.js';
import {KARTEN,mapOf,wahl,nameOf} from './karten.js';
import {grund} from './grund.js';
import {bauen} from './bau.js';
const $=i=>document.getElementById(i),lade=$('lade'),coarse=matchMedia('(pointer:coarse)').matches;
let fertig=false;for(const e of['error','unhandledrejection'])addEventListener(e,()=>{if(!fertig)lade.textContent='Laden fehlgeschlagen. Bitte die Seite neu laden. Hilft das nicht, kann dieser Browser kein 3D.'});
const heute=()=>{const d=new Date;return d.getFullYear()*1e4+(d.getMonth()+1)*100+d.getDate()},ID=wahl(new URLSearchParams(location.search).get('karte')||'',heute());
$('wahl').replaceChildren(...KARTEN.map(k=>{const o=document.createElement('option');o.value=k.id;o.textContent=k.name;o.selected=k.id===ID;return o}));$('wahl').onchange=e=>{location.search='?karte='+e.target.value};
const [plan,kulisse]=await Promise.all([import(`./karten/${ID}.js`),import(`./karten/${ID}-bild.js`),Promise.race([document.fonts.load('800 40px "Barlow Condensed"').catch(()=>{}),new Promise(r=>setTimeout(r,2500))])]);S.use(plan);
await new Promise(r=>setTimeout(r,30)); // erst den Ladetext zeigen, dann bauen

/* ---------- Welt ---------- */
const rend=new T.WebGLRenderer({canvas:$('sicht'),antialias:true,powerPreference:'high-performance'});rend.outputColorSpace=T.SRGBColorSpace;
const scene=new T.Scene,cam=new T.PerspectiveCamera(68,1,.3,2600);scene.fog=new T.Fog('#cfe8ea',150,640);
const hemi=new T.HemisphereLight('#fff6e8','#b98f86',2.1),sun=new T.DirectionalLight('#ffe2b8',1.7);sun.position.set(-.5,1,-.65);scene.add(hemi,sun);
const K=grund(scene),welt=bauen(K,kulisse,{hemi,sun}),{sky,tiles,props,cans,bild}=welt,nebel=[scene.fog.near,scene.fog.far],[GX,GZ]=plan.size,[MX,MZ]=plan.mitte||[0,0];scene.background=scene.fog.color;welt.aufstellen();
function size(){rend.setPixelRatio(Math.min(devicePixelRatio||1,coarse?1.75:2));rend.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()}addEventListener('resize',size);size();
// Ortsnamen über der Karte, immer lesbar groß
const schild=(str,bg,fg,b,h)=>{const m=K.text(str,b,h,bg,fg),s=new T.Sprite(new T.SpriteMaterial({map:m.material.map,depthTest:false,fog:false,transparent:true}));s.renderOrder=20;s.userData={b,h};scene.add(s);return s};
const orte=plan.LABEL.map(([n,x,z])=>{const s=schild(n,'#2a1c2b','#ffffff',Math.max(3,n.length*.62+1),1.5);s.position.set(x,S.floor(x,z,999)+20,z);return s});
for(const c of S.CPS){const r=new T.Mesh(new T.CylinderGeometry(c.r,c.r,5,40,1,true),new T.MeshBasicMaterial({color:c.farbe,transparent:true,opacity:.35,side:T.DoubleSide,depthWrite:false,fog:false}));r.position.set(c.x,S.ground(c.x,c.z)+2,c.z);scene.add(r)}
let wege=null;function bauWege(){wege=new T.Group;const F=['#ff3b30','#ffb300','#00b86b','#7a3cff'];plan.BOTS.forEach(([log],i)=>{const r=S.resim(log);if(!r)return;const P=[],q=r.rec;for(let k=0;k<q.length-1;k++){const a=q[k],b=q[k+1],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);if(l<.05||l>8)continue;const nx=-dz/l*1.1,nz=dx/l*1.1,ya=a[2]+.6,yb=b[2]+.6;P.push(a[0]-nx,ya,a[1]-nz,a[0]+nx,ya,a[1]+nz,b[0]+nx,yb,b[1]+nz,a[0]-nx,ya,a[1]-nz,b[0]+nx,yb,b[1]+nz,b[0]-nx,yb,b[1]-nz)}
  const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(P,3));const m=new T.Mesh(g,new T.MeshBasicMaterial({color:F[i%4],side:T.DoubleSide,fog:false}));m.frustumCulled=false;wege.add(m)});scene.add(wege)}

/* ---------- Kamera: Blickrichtung h wie im Spiel (0 = nach +z), n = Neigung ---------- */
const START={x:MX-GX*.33,z:MZ+GZ*.3},c={x:START.x,z:START.z,y:S.floor(START.x,START.z,999)+70,h:0,n:-.32};c.h=Math.atan2(MX+GX*.1-c.x,MZ-c.z);
let ziel=null,schnell=1;const v={x:0,y:0,z:0};
const flieg=(x,z,abstand=46,h=c.h)=>{ziel={x:x-Math.sin(h)*abstand,z:z-Math.cos(h)*abstand,y:S.floor(x,z,999)+abstand*.62,h,n:-.5,t:0,a:{...c}}};
const inp={id:null,x:0,y:0,ax:0,ay:0,bid:null,bx:0,by:0,hoch:0,tasten:new Set},knauf=$('steuer').lastElementChild;
let tippT;const tipp=(s,ms=2600)=>{const e=$('tipp');e.textContent=s;e.classList.remove('weg');clearTimeout(tippT);tippT=setTimeout(()=>e.classList.add('weg'),ms)};
const flaeche=$('sicht');
flaeche.addEventListener('pointerdown',e=>{if(!$('neu').hidden||!$('liste').hidden){schliessen();return}ziel=null;flaeche.setPointerCapture?.(e.pointerId);const links=e.pointerType==='touch'&&e.clientX<innerWidth*.45&&e.clientY>innerHeight*.45;
  if(links&&inp.id===null){inp.id=e.pointerId;inp.ax=e.clientX;inp.ay=e.clientY;inp.x=inp.y=0}else if(inp.bid===null){inp.bid=e.pointerId;inp.bx=e.clientX;inp.by=e.clientY}
  finger.set(e.pointerId,{x:e.clientX,y:e.clientY,t:e.timeStamp,w:0})});
const finger=new Map;
flaeche.addEventListener('pointermove',e=>{const f=finger.get(e.pointerId);if(f)f.w=Math.max(f.w,Math.hypot(e.clientX-f.x,e.clientY-f.y));
  if(e.pointerId===inp.id){const R=52;let dx=(e.clientX-inp.ax)/R,dy=(e.clientY-inp.ay)/R;const l=Math.hypot(dx,dy);if(l>1){dx/=l;dy/=l}inp.x=dx;inp.y=dy;knauf.style.transform=`translate(${dx*38}px,${dy*38}px)`}
  else if(e.pointerId===inp.bid){const k=2.6/Math.min(innerWidth,700);c.h+=(e.clientX-inp.bx)*k;c.n=clamp(c.n+(e.clientY-inp.by)*k,-1.55,1.2);inp.bx=e.clientX;inp.by=e.clientY}});
const los=e=>{const f=finger.get(e.pointerId);finger.delete(e.pointerId);if(e.pointerId===inp.id){inp.id=null;inp.x=inp.y=0;knauf.style.transform=''}if(e.pointerId===inp.bid)inp.bid=null;if(f&&e.type==='pointerup'&&f.w<9&&e.timeStamp-f.t<320)markiere(e.clientX,e.clientY)};
flaeche.addEventListener('pointerup',los);flaeche.addEventListener('pointercancel',los);
flaeche.addEventListener('wheel',e=>{e.preventDefault();ziel=null;const k=-e.deltaY*.08;c.x+=Math.sin(c.h)*Math.cos(c.n)*k;c.z+=Math.cos(c.h)*Math.cos(c.n)*k;c.y+=Math.sin(c.n)*k},{passive:false});
document.addEventListener('touchmove',e=>{if(!e.target.closest?.('.blatt'))e.preventDefault()},{passive:false});addEventListener('contextmenu',e=>e.preventDefault());
for(const [i,r] of[['hoch',1],['runter',-1]]){const b=$(i);b.addEventListener('pointerdown',e=>{ziel=null;b.setPointerCapture?.(e.pointerId);inp.hoch=r});for(const t of['pointerup','pointercancel'])b.addEventListener(t,()=>inp.hoch=0)}
const schreibt=()=>/TEXTAREA|SELECT/.test(document.activeElement?.tagName||'');
addEventListener('keydown',e=>{if(schreibt()){if(e.code==='Escape')schliessen();return}if(e.code==='Escape')schliessen();if(/^(Key[WASDQE]|Arrow|Shift)/.test(e.code)){inp.tasten.add(e.code);ziel=null;if(e.code.startsWith('Arrow'))e.preventDefault()}});addEventListener('keyup',e=>inp.tasten.delete(e.code));addEventListener('blur',()=>{inp.tasten.clear();inp.hoch=0});
function bewegen(dt){if(ziel){ziel.t=Math.min(1,ziel.t+dt/1.1);const u=ziel.t*ziel.t*(3-2*ziel.t),a=ziel.a;let d=ziel.h-a.h;d-=Math.round(d/6.283185307)*6.283185307;const bogen=Math.sin(u*Math.PI)*Math.min(60,Math.hypot(ziel.x-a.x,ziel.z-a.z)*.12);Object.assign(c,{x:lerp(a.x,ziel.x,u),z:lerp(a.z,ziel.z,u),y:lerp(a.y,ziel.y,u)+bogen,h:a.h+d*u,n:lerp(a.n,ziel.n,u)});if(ziel.t>=1)ziel=null;v.x=v.y=v.z=0;return}
  const q=k=>inp.tasten.has(k)?1:0,vor=-inp.y+q('KeyW')+q('ArrowUp')-q('KeyS')-q('ArrowDown'),seit=inp.x+q('KeyD')+q('ArrowRight')-q('KeyA')-q('ArrowLeft'),hoch=inp.hoch+q('KeyE')-q('KeyQ');
  // Je höher man ist, desto schneller geht es, sonst dauert der Weg über die Karte ewig
  const h=Math.max(0,c.y-S.ground(clamp(c.x,MX-GX/2,MX+GX/2),clamp(c.z,MZ-GZ/2,MZ+GZ/2))),V=(16+h*.55)*schnell*(q('ShiftLeft')||q('ShiftRight')?3:1),cn=Math.cos(c.n),sn=Math.sin(c.n),sh=Math.sin(c.h),ch=Math.cos(c.h),steil=c.n<-1.2;
  const fx=steil?sh:sh*cn,fz=steil?ch:ch*cn,fy=steil?0:sn,k=1-Math.exp(-9*dt);v.x+=((fx*vor-ch*seit)*V-v.x)*k;v.z+=((fz*vor+sh*seit)*V-v.z)*k;v.y+=((fy*vor+hoch*.7)*V-v.y)*k;c.x+=v.x*dt;c.y+=v.y*dt;c.z+=v.z*dt;
  c.x=clamp(c.x,MX-GX*.62,MX+GX*.62);c.z=clamp(c.z,MZ-GZ*.8,MZ+GZ*.8);c.y=clamp(c.y,S.ground(c.x,c.z)+1.2,1100)}
const richte=()=>{cam.position.set(c.x,c.y,c.z);cam.rotation.set(c.n,c.h+Math.PI,0,'YXZ')};

/* ---------- Antippen: Strahl durch die Karte, bis er etwas trifft ---------- */
const NAME={weiss:'Weißes Haus',mauer:'Steinmauer',boot2:'Boot',kiste2:'Anleger',stand:'Fischstand',bude2:'Hafenhaus',aqua:'Aquädukt',bogenpfeiler:'Aquädukt-Pfeiler',poller:'Pfosten',olive:'Olivenbaum',zypresse:'Zypresse',kaktus:'Kaktus',kapelle:'Kapelle',modul:'Wohnmodul',labor:'Mondlabor',fels:'Mondfels',rakete:'Rakete',turm:'Startturm',stapel:'Frachtstapel',fracht:'Fracht',panel:'Solarrampe',schiene:'Katapult-Schiene',lander:'Mondlander',kuppel:'Kuppel',kabine:'Kabine',lager:'Lagerhaus',disco:'Aufbau am Heck',heli:'Hubschrauberdeck',heliramp:'Heli-Rampe',bruecke2:'Kommandobrücke',gangway:'Gangway',planke:'Holzrampe',boot:'Rettungsboot',tisch:'Buffettisch',torte:'Sahnetorte',kamin:'Schornstein',schirm:'Sonnenschirm',palme:'Palme',haus:'Haus',lebhaus:'Lebkuchenhaus',huette:'Hütte',station:'Bergstation',kirche:'Kirche',kirchturm:'Kirchturm',muehle:'Mühle',oma:'Omas Fotoecke',baumbude:'Blitzer-Wagen',bude:'Marktbude',gletscher:'Gletscherwand',terrasse:'Startterrasse',netz:'Fangnetz',hecke:'Hecke',heim:'Zuhause',giebel:'Hausdach',schnee:'Schneerampe',scholle:'Eisscholle',brett:'Holzrampe',teppich:'Startrampe',steg:'Schanzen-Zufahrt',podest:'Schanzen-Podest',anlauf:'Skischanze',bande:'Geländer',bruecke:'Brücke',viadukt:'Viadukt',tanne:'Tanne',findling:'Fels',grossbaum:'Großer Christbaum',karussell:'Karussell',pyramide:'Weihnachtspyramide',wegweiser:'Wegweiser',zelt:'Glühweinzelt',liftmast:'Seilbahn-Stütze',stuetze:'Stütze',fuell:'Boden',rampe:'Rampe',kuebel:'Blumenkübel',tor:'Zieltor',pfosten2:'Brückenpfosten',bogen2:'Viadukt-Pfeiler',beet:'Beet',bogen:'Bogen',dom:'Dom',domturm:'Domturm',marktdach:'Dach der Markthalle',torbogen:'Stadttor',decke:'Decke',balken:'Balken',office:'Büro',deck:'Fahrbahn',deck2:'Fahrbahn',container:'Container',rad:'Rad',gleis:'Hochbahn-Gleis',schanze:'Schanze',kicker:'Schanze',auto:'Auto',baum:'Baum',saeule:'Säule',traeger:'Träger',stelze:'Stelze',riesenrad:'Riesenrad',strassenbaum:'Straßenbaum',schorn:'Schornstein',tank:'Wassertank',halle:'Halle',widerlager:'Brückenrampe',planke:'Planke',haeuschen:'Mauthäuschen',schild:'Schild',rast:'Raststätte',bagger:'Bagger',arm:'Baggerarm',walze:'Walze',pkw:'Auto',tunneldach:'Tunneldach',tunnelwand:'Tunnelwand',erdrampe:'Erdrampe',mautdach:'Dach der Mautstation',transporter:'Transporter',lkw:'Lkw',camper:'Wohnmobil',van:'Van',kombi:'Kombi',bus:'Bus',leitplanke:'Leitplanke',tankdach:'Tankstellendach',waggon:'Waggon',erde:'Erdhaufen',laerm:'Lärmschutzwand',pfeiler:'Pfeiler',mastschild:'Schild',heu:'Heuballen',woerterbuch:'Wörterbuch',karton:'Karton',schub:'Schublade',stapel:'Stapel',buchreihe:'Buchreihe',pfote:'Katzenpfote',katze:'Katze',klotz:'Bauklotz',tor2:'Tor',stein:'Steckstein',steinhaus:'Klötzchenhaus',steindach:'Klötzchendach',wuerfel:'Würfel',lesezeichen:'Lesezeichen',ordner:'Ordner',flieger:'Papierflieger',keil:'Keil',schal:'Schal',ballen:'Handballenauflage',tasten:'Tastatur',laptop:'Laptop',deckel:'Laptop-Deckel',lineal:'Lineal',kippbuch:'Buch',spitze:'Stiftspitze',stift:'Stift',radierer:'Radierer',murmel:'Murmelbahn',holz:'Holzbahn',dreieck2:'Geodreieck',karte2:'Spielkarte',socke:'Socke',sockewand:'Socke',becher:'Becher',kaktus:'Kaktus',stange:'Stange',tasse:'Tasse',donut:'Donut',kleber:'Kleber',lampe:'Lampe',topf:'Blumentopf',globus:'Globus',ohr:'Katzenohr',wolle:'Wollknäuel',teddy:'Teddy',teddykopf:'Teddy',ball2:'Ball',kreisel:'Kreisel',keks:'Keks',steckbaum:'Steckbaum'};
const ray=new T.Raycaster,maus=new T.Vector2;
function treffer(px,py){maus.set(px/innerWidth*2-1,1-py/innerHeight*2);ray.setFromCamera(maus,cam);const o=ray.ray.origin,d=ray.ray.direction;for(let s=.5;s<2200;s+=Math.max(.3,s*.0018)){const x=o.x+d.x*s,y=o.y+d.y*s,z=o.z+d.z*s;if(Math.abs(x-MX)>GX*.6||Math.abs(z-MZ)>GZ*.7){if(y<-60)return null;continue}
    const N=S.nah(x,z);for(const b of N.s)if(x>b.x0&&x<b.x1&&z>b.z0&&z<b.z1&&y<b.y1&&y>b.y0)return{x,y,z,k:b.k};for(const r of N.r)if(x>r.x0&&x<r.x1&&z>r.z0&&z<r.z1&&y<S.rampY(r,x,z)&&y>S.unten(r,x,z))return{x,y,z,k:r.k};
    for(const q of N.q){const [a,b]=S.drehOrt(q,x,z);if(Math.abs(a)<q.hx&&Math.abs(b)<q.hz&&y<S.drehY(q,b)&&y>q.y0)return{x,y,z,k:q.k}}
    for(const q of N.o){const b=q.y??S.ground(q.x,q.z);if((x-q.x)**2+(z-q.z)**2<(q.r*(q.k==='tanne'?1.9:1))**2&&y>b&&y<b+q.h)return{x,y,z,k:q.k}}if(y<S.ground(x,z)){const h=plan.kahl&&S.ground(x,z)>plan.kahl(x,z)+.4;return{x,y:S.ground(x,z),z,k:h?'haufen':null}}}return null}
const benenne=t=>{const w=t.k==='bande'&&ID==='geschrumpft'?'Murmelbahn-Rand':t.k==='haufen'?({mond:'Staubhügel',schiff:'Handtuchberg',kueste:'Blumenhügel'}[ID]||'Schneehaufen'):t.k?NAME[t.k]||t.k:'Boden',o=S.area(t.x,t.z);return w+(o&&o!==w?', '+o:'')};

/* ---------- Notizen: bleiben in diesem Browser ---------- */
const KEY='feierabend:rundflug:'+ID;let L=[];try{L=JSON.parse(localStorage.getItem(KEY)||'[]')}catch(e){}if(!Array.isArray(L))L=[];const sichern=()=>{try{localStorage.setItem(KEY,JSON.stringify(L))}catch(e){}};
const nadeln=new T.Group;scene.add(nadeln);const nadel=(o,n)=>{const g=new T.Group;K.part(g,[['cone',[0,1.5,0],[1.4,3,1.4],'#e02b20',[Math.PI,0,0]],['ball',[0,3.6,0],[2.4,2.4,2.4],'#e02b20',[0,0,0]]],K.glow);g.position.set(o.x,o.y,o.z);const s=schild(String(n),'#e02b20','#ffffff',1.5,1.5);scene.remove(s);s.position.set(0,3.6,0);g.add(s);g.userData.s=s;return g};
function male(){nadeln.clear();L.forEach((o,i)=>nadeln.add(nadel(o,i+1)));if(offen)nadeln.add(nadel(offen,'?'));$('notizen').textContent=L.length?`Notizen (${L.length})`:'Notizen'}
let offen=null;function markiere(px,py){richte();cam.updateMatrixWorld();const t=treffer(px,py);if(!t)return;offen={x:+t.x.toFixed(1),y:+t.y.toFixed(1),z:+t.z.toFixed(1),was:benenne(t)};$('stelle').textContent=offen.was;$('text').value='';$('neu').hidden=false;male()}
const schliessen=()=>{document.activeElement?.blur?.();$('neu').hidden=$('liste').hidden=true;offen=null;male()};
$('fix').replaceChildren(...['Weg damit','Höher','Niedriger','Breiter','Schmaler','Hier Schneehaufen','Hier Rampe','Hier hängt man fest'].map(s=>{const b=document.createElement('button');b.textContent=s;b.onclick=()=>{const t=$('text');t.value=t.value.trim()?t.value.trim()+', '+s.toLowerCase():s};return b}));
$('abbruch').onclick=$('zu').onclick=schliessen;$('sichern').onclick=()=>{const s=$('text').value.trim();if(!s){$('text').focus();$('text').placeholder='Kurz sagen, was hier anders werden soll';return}L.push({...offen,s});sichern();schliessen();tipp('Gemerkt. Alle Notizen findest du oben rechts.')};
function zeigeListe(){$('eintraege').replaceChildren(...L.map((o,i)=>{const li=document.createElement('li'),b=document.createElement('button'),x=document.createElement('button'),f=document.createElement('b');f.textContent=`${i+1}. ${o.s}`;b.append(f,document.createElement('br'),o.was);b.onclick=()=>{schliessen();flieg(o.x,o.z,34)};x.className='x';x.textContent='✕';x.setAttribute('aria-label','Notiz löschen');x.onclick=()=>{L.splice(i,1);sichern();male();zeigeListe()};li.append(b,x);return li}));
  $('leer').textContent=L.length?'Antippen fliegt zur Stelle. Kopier alles und füg es im Chat ein.':'Noch leer. Tippe in der Karte auf eine Stelle, die anders werden soll.';$('kopie').hidden=!L.length;$('kopie').textContent='Alles kopieren'}
$('notizen').onclick=()=>{const auf=$('liste').hidden;schliessen();if(auf){zeigeListe();$('liste').hidden=false}};
$('kopie').onclick=async()=>{const s=`Änderungen ${nameOf(ID)}:\n`+L.map((o,i)=>`${i+1}. ${o.s} (${o.was}, x ${o.x}, z ${o.z}, Höhe ${o.y})`).join('\n');let ok=true;try{await navigator.clipboard.writeText(s)}catch(e){const t=document.createElement('textarea');t.value=s;document.body.append(t);t.select();ok=document.execCommand?.('copy');t.remove()}$('kopie').textContent=ok?'Kopiert':'Ging nicht, bitte abfotografieren'};

/* ---------- Knöpfe oben rechts und Übersicht ---------- */
$('vonoben').onclick=()=>{schliessen();const hoch=innerWidth<innerHeight,f=Math.tan(34*Math.PI/180)*2,a=innerWidth/innerHeight,h=hoch?Math.max(GX*1.02/f,GZ*1.02/f/a):Math.max(GZ*1.02/f,GX*1.02/f/a);ziel={x:MX,z:MZ,y:Math.min(1080,h+S.ground(MX,MZ)),h:hoch?Math.PI/2:Math.PI,n:-1.5507,t:0,a:{...c}}};
$('wege').onclick=()=>{if(!wege)bauWege();else wege.visible=!wege.visible;$('wege').setAttribute('aria-pressed',wege.visible);if(wege.visible)tipp('So fahren die vier Bots.')};
$('tempo').onclick=()=>{schnell=schnell===1?3:schnell===3?.4:1;$('tempo').textContent='Tempo '+(schnell===.4?'½×':schnell+'×')};
const kv=$('karte'),kc=kv.getContext('2d'),{bild:kb,MW,SW,SH,sx,sz}=welt.plan;kv.width=SW;kv.height=SH;
kv.addEventListener('pointerup',e=>{const r=kv.getBoundingClientRect(),q=SW/MW,k0=MW/GX,x=(e.clientX-r.left)/r.width*SW/q/k0-GX/2+MX,z=((e.clientY-r.top)/r.height*SH/q-sz(0))/k0;schliessen();flieg(clamp(x,MX-GX/2,MX+GX/2),clamp(z,MZ-GZ/2,MZ+GZ/2),60)});
let kt=0;function uebersicht(){if(kt++%4)return;kc.clearRect(0,0,SW,SH);kc.drawImage(kb,0,0,SW,SH);const X=x=>sx(x)*SW/MW,Z=z=>sz(z)*SW/MW;for(const o of L){kc.fillStyle='#e02b20';kc.strokeStyle='#fff';kc.lineWidth=2.5;kc.beginPath();kc.arc(X(o.x),Z(o.z),7,0,6.3);kc.fill();kc.stroke()}
  kc.save();kc.translate(clamp(X(c.x),8,SW-8),clamp(Z(c.z),8,SH-8));kc.rotate(Math.PI-c.h);kc.fillStyle='#2a1c2b';kc.strokeStyle='#fff';kc.lineWidth=3;kc.beginPath();kc.moveTo(0,-14);kc.lineTo(10,10);kc.lineTo(0,5);kc.lineTo(-10,10);kc.closePath();kc.stroke();kc.fill();kc.restore();const w=c.y-S.ground(c.x,c.z)>260?'':S.area(clamp(c.x,MX-GX/2,MX+GX/2),clamp(c.z,MZ-GZ/2,MZ+GZ/2))||'';if($('wo').textContent!==w)$('wo').textContent=w}

/* ---------- Schleife ---------- */
let zeit=0,vorher=performance.now();const stumm=new Proxy({},{get:()=>()=>{}});
function zeichne(dt){zeit+=dt;bewegen(dt);richte();welt.fahren(zeit);const h=c.y-S.ground(clamp(c.x,MX-GX/2,MX+GX/2),clamp(c.z,MZ-GZ/2,MZ+GZ/2)),weit=1+Math.max(0,h-60)/90;scene.fog.near=nebel[0]*weit;scene.fog.far=nebel[1]*weit;
  for(const m of tiles)m.visible=h>240?m.userData.weit!==250:Math.hypot(m.userData.at[0]-c.x,m.userData.at[1]-c.z)<m.userData.weit;const n=h>240?0:190;for(const m of props)m.visible=Math.abs(m.position.x-c.x)<n&&Math.abs(m.position.z-c.z)<n;for(const m of cans)m.visible=Math.abs(m.position.x-c.x)<n&&Math.abs(m.position.z-c.z)<n;
  bild.tick?.(zeit,{x:c.x,y:c.y,z:c.z,t:zeit,h:c.h},stumm,cam);sky.position.copy(cam.position);const f=2*Math.tan(cam.fov*Math.PI/360)/innerHeight;
  for(const s of orte){const d=s.position.distanceTo(cam.position),k=d*f*(d>500?13:16);s.visible=d>45;s.scale.set(s.userData.b*k,s.userData.h*k,1);s.material.opacity=clamp((d-45)/40,0,.92)}
  for(const g of nadeln.children){const d=Math.max(12,g.position.distanceTo(cam.position)),k=Math.max(.55,d*f*7);g.scale.setScalar(k);g.userData.s.scale.set(3.4,3.4,1)}uebersicht();rend.render(scene,cam)}
function runde(t){requestAnimationFrame(runde);const dt=Math.min(.05,(t-vorher)/1000);vorher=t;if(!document.hidden)zeichne(dt)}
male();zeichne(0);fertig=lade.hidden=true;tipp(coarse?'Links fliegen, rechts umsehen. Tippe auf eine Stelle, die anders werden soll.':'W A S D fliegen, Q E Höhe, Umschalt schneller, ziehen zum Umsehen. Klick auf eine Stelle, die anders werden soll.',7000);
if(location.hostname==='localhost')window.flug={c,S,scene,cam,rend,treffer,zeichne,inp,get L(){return L},get ziel(){return ziel}};
requestAnimationFrame(t=>{vorher=t;runde(t)});
