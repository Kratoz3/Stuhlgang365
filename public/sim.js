// Der Rechenkern: Strecke, Hindernisse, Physik. Läuft im Spiel UND auf dem Server.
// Wichtig: Wer hier etwas an Strecke oder Physik ändert, macht alte Protokolle ungültig. Danach "npm run strecken" ausführen.
import {FIRST,TRACKS} from './tracks.js';
export const clamp=(v,a,b)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t, ease=t=>t*t*(3-2*t);
export const rng=seed=>()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};

/* ---------- Strecke: Räume, Mittellinie, Höhen ---------- */
// parts: [Länge, Drehung in Grad (+ = links), Gefälle in m]
const ROOMS=[
 {id:'office',name:'Großraumbüro',hw:6.4,top:4.8,fog:'#f2c79a',light:1,a:'#3f9388',b:'#388377',wall:'#f7e8cf',base:'#e0793f',gap:29,parts:[[60,0,0],[45,26,0],[45,-26,0],[30,0,0]]},
 {id:'hall',name:'Flur',hw:4.3,top:4.6,fog:'#f3dcb8',light:1,a:'#d8b98c',b:'#cdac7c',wall:'#fbf0dc',base:'#3f8f86',gap:30,parts:[[20,0,0],[48,62,0],[24,0,0],[52,-72,0],[24,0,0]]},
 {id:'stairs',name:'Treppenhaus',hw:4.6,top:6,fog:'#e59a78',light:.95,a:'#c9beb2',b:'#a99d92',wall:'#e2714f',base:'#8f2f22',gap:0,parts:[[10,0,0],[22,0,8],[14,18,0],[22,0,8],[14,-18,0],[22,0,8],[12,0,0]]},
 {id:'canteen',name:'Kantine',hw:6.6,top:5.2,fog:'#f6d9a0',light:1.05,a:'#fff1cf',b:'#f0b63f',wall:'#8fc7b0',base:'#fff6e6',gap:29,parts:[[40,0,0],[50,-24,0],[50,30,0],[24,0,0]]},
 {id:'server',name:'Serverraum',hw:4.5,top:4.6,fog:'#1c2b4d',light:.62,a:'#33496f',b:'#2b3e61',wall:'#243659',base:'#48d6c2',gap:31,parts:[[22,0,0],[38,46,0],[20,0,0],[40,-56,0],[24,0,0]]},
 {id:'lobby',name:'Empfang',hw:7,top:8,fog:'#f7c08c',light:1.08,a:'#f0e6d6',b:'#e0d2bd',wall:'#b9543c',base:'#5b2436',gap:30,parts:[[104,0,0]]},
 {id:'street',name:'Straße',hw:7.6,top:0,fog:'#f49a72',light:1,a:'#574f63',b:'#544c60',wall:'#6b5570',base:'#e9dccb',gap:31,parts:[[3,0,7],[230,0,0]]}
];
const START=7, cx=[],cz=[],cy=[],ch=[],ck=[];
{ let x=0,z=0,y=0,h=0,s=0;
  for(const r of ROOMS){ r.s0=s;
    for(const [len,deg,drop] of r.parts) for(let i=0;i<len;i++){
      const k=deg*Math.PI/180/len*(1-Math.cos(2*Math.PI*(i+.5)/len));
      cx.push(x);cz.push(z);cy.push(y);ch.push(h);ck.push(Math.round(k*1e9)/1e9);
      h+=k;x+=Math.sin(h);z+=Math.cos(h);y-=drop/len;s++;
    } r.s1=s; } }
const LEN=cx.length, GLASS=ROOMS[5].s1-1, FINISH=ROOMS[6].s0+165;
const at=(A,s)=>{s=clamp(s,0,LEN-1.001);const i=s|0;return A[i]+(A[i+1]-A[i])*(s-i)};
const roomAt=s=>{for(const r of ROOMS)if(s<r.s1)return r;return ROOMS[6]};
const blend=(s,key)=>{for(let i=1;i<ROOMS.length;i++){const d=s-ROOMS[i].s0;if(Math.abs(d)<7)return lerp(ROOMS[i-1][key],ROOMS[i][key],ease((d+7)/14))}return roomAt(s)[key]};
const hwAt=s=>blend(s,'hw'), yAt=s=>at(cy,s);

/* ---------- Nebenwege: Seitenräume (BR) und erhöhte Bahnen (decks) ---------- */
// s0 Öffnung beginnt, a..b Trennwand, s1 wieder zusammen, W Breite, boost Tempo, auf das der Weg beschleunigt
const HALL=ROOMS[1].s0,STAIR=ROOMS[2].s0,CANT=ROOMS[3].s0,SERV=ROOMS[4].s0,STR=ROOMS[6].s0;
const BR=[
 {id:'boss',name:'Chefbüro',side:1,s0:HALL+84,a:HALL+100,b:HALL+136,s1:HALL+152,W:6.4,top:3.5,boost:41,fa:'#8f2f3a',fb:'#842a36',wall:'#b27646',base:'#5b2a1c'},
 {id:'chute',name:'Müllrutsche',side:-1,s0:STAIR+22,a:STAIR+46,b:STAIR+84,s1:STAIR+98,W:3.6,top:3.5,boost:58,stick:1,fa:'#b9c3c9',fb:'#b0bac1',wall:'#66757e',base:'#f3c23c'},
 {id:'kitchen',name:'Küche',side:-1,s0:CANT+88,a:CANT+102,b:CANT+136,s1:CANT+150,W:5.2,top:3.5,boost:46,fa:'#e9f1ee',fb:'#c9dcd7',wall:'#dfe9e6',base:'#5f8f8a'}];
const outer=(b,s)=>s<b.s0||s>=b.s1?0:s<b.s0+6?b.W*ease((s-b.s0)/6):s<b.b?b.W:b.W*(b.s1-s)/(b.s1-b.b);
const laneOf=(s,x)=>BR.find(b=>s>=b.a&&s<b.b&&b.side*x>hwAt(s)+.2)||null;
function lim(s,lane){const w=hwAt(s);let lo=-w,hi=w;for(const b of BR)if(s>=b.s0&&s<b.s1){const o=w+outer(b,s);
  if(s<b.a||s>=b.b){if(b.side>0)hi=o;else lo=-o}else if(lane===b){if(b.side>0){lo=w+.4;hi=o}else{hi=-w-.4;lo=-o}}}return[lo,hi]}
const PANES=[{s:GLASS,x:0,w:ROOMS[5].hw,h:8},{s:BR[0].a+2,x:ROOMS[1].hw+.2+BR[0].W/2,w:BR[0].W/2-.2,h:3.5}];
// Bahn: Rampe r lang bis Höhe h, am Ende Kante mit Zusatzhöhe k
const deckH=(d,s)=>Math.min(1,(s-d.s0)/d.r)*d.h+(d.k&&s>d.s1-3?(s-d.s1+3)/3*d.k:0);
const WAYS={table:'Konferenztisch',boss:'Chefbüro',chute:'Müllrutsche',rail:'Geländer',jump:'Tischsprung',kitchen:'Küche',racks:'Serverschränke',truck:'Autotransporter'};

/* ---------- Hindernisse des Tages ---------- */
// hs = halbe Länge, hx = halbe Breite, h = Höhe
const KIND={desk:[.65,1.15,1.15],plant:[.5,.5,1.8],copier:[.55,.7,1.3],cooler:[.35,.35,1.6],cart:[.8,.5,1.2],boss:[.4,.5,1.9],table:[.95,.95,.85],trolley:[.55,.8,1.8],rack:[.6,1,2.4],box:[.6,.7,1.25],sofa:[.6,1.3,.95],desk2:[.7,1.6,1.2],car:[2.1,1,1.45],bin:[.4,.4,1.1],scooter:[.8,.3,1.2]};
const SET={office:['desk','desk','desk','plant','copier','boss'],hall:['copier','plant','cooler','cart','box','boss'],canteen:['table','table','trolley','table','boss'],server:['rack','rack','box','cart'],lobby:['sofa','plant','desk2','boss'],street:['car','car','bin','scooter']};
function makeCourse(seed){
  const R=rng(seed),puddles=[],cans=[],flip=()=>R()<.5?-1:1; let obs=[],gx=0;
  const put=(k,s,x,keep)=>{const d=KIND[k];obs.push({k,s,x,hs:d[0],hx:d[1],h:d[2],keep})};
  const deck=(id,room,s0,r,s1,side,hw,h,k,boost,style)=>({id,s0,r,s1,side,x:side*(ROOMS[room].hw-hw),hw,h,k,boost,style});
  const decks=[deck('table',0,92,6,122,flip(),1.35,1,.62,0,'table'),
    {id:'rail',s0:STAIR+39,r:6,s1:STAIR+82,side:1,x:ROOMS[2].hw-1.05,hw:.55,h:.85,k:0,boost:55,stick:1,style:'rail'},
    deck('racks',4,SERV+54,7,SERV+84,flip(),1.2,1.1,.4,0,'racks'),
    deck('truck',6,STR+88,7,STR+110,flip(),1.4,1.5,.6,42,'truck'),
    {id:'',s0:GLASS-7,r:6.5,s1:GLASS-.5,side:0,x:0,hw:9,h:1.1,k:0,boost:0,style:'ramp'}];
  const free0=s=>{let w=hwAt(s),lo=-w,hi=w;for(const d of decks)if(d.side&&s>d.s0-3&&s<d.s1+3){if(d.side>0)hi=d.x-d.hw;else lo=d.x+d.hw}return[lo,hi]};
  const lure=[...decks.filter(d=>d.id).map(d=>[d.s0,d.x]),...BR.map(b=>[b.s0+4,b.side*(hwAt(b.s0)-1)])];
  for(const r of ROOMS){ if(!r.gap)continue;
    const from=r.id==='office'?58:r.id==='street'?r.s0+60:r.s0+22, to=r.id==='street'?FINISH-12:r.id==='lobby'?r.s1-30:r.s1-10;
    let n=0;
    for(let s=from;s<to;s+=r.gap+R()*5,n++){
      const [lo,hi]=free0(s), free=1.75+R()*.35, w=hwAt(s);
      gx+=flip()*(1.6+R()*3.4);
      for(const [q,x] of lure)if(q-s>3&&q-s<38)gx=clamp(gx,x-4.2,x+4.2);
      gx=clamp(gx,lo+free+.1,hi-free-.1);
      if(r.id==='canteen'&&n===1){ // Rampe über eine Tischreihe, daneben eine schmale Lücke
        const side=gx>0?-1:1; decks.push({id:'jump',s0:s-9,r:5,s1:s-4,side:0,x:side*w*.42,hw:1.7,h:1.2,k:0,boost:0,style:'ramp'});
        gx=-side*(w-1.9); for(let x=-w+1;x<w-.6;x+=2.05) if(Math.abs(x-gx)>2.5) put('table',s+1,x,true);
        continue; }
      for(const side of [-1,1]){ let edge=gx+side*free, first=true; const end=side>0?hi:-lo;
        while(side*edge<end-.5){ const set=SET[r.id], k=set[R()*set.length|0], hx=KIND[k][1];
          if(side*edge+2*hx>end+.35)break;
          if(first||R()<.62) put(k,s+(first?0:(R()-.5)*5),edge+side*hx);
          edge+=side*(2*hx+.25+R()*.7); first=false; } }
      if(R()<.42) cans.push({s:s+r.gap*.5,x:clamp(gx+(R()-.5)*5,-w+1,w-1),h:0});
      if((r.id==='hall'||r.id==='canteen')&&R()<.45) puddles.push({s:s+r.gap*.45,x:clamp(gx+(R()-.5)*3,-w+1.6,w-1.6),hs:2.4,hx:1.5});
    } }
  // Anfahrt, Landezone und Öffnungen freihalten
  const zones=[];
  for(const d of decks)if(d.id){zones.push([d.s0-18,d.s1+2,d.x-d.hw-.9,d.x+d.hw+.9],[d.s1+(d.id==='jump'?8:0),d.s1+30,d.x-2,d.x+2])}
  for(const b of BR){const w=hwAt(b.s0),z=(a,c,i,o)=>zones.push(b.side>0?[a,c,i,o]:[a,c,-o,-i]);z(b.s0-13,b.a+3,w-3.1,w+9);z(b.b-1,b.s1+9,w-3,w+9)}
  const inZ=(o,hs,hx)=>zones.some(z=>o.s+hs>z[0]&&o.s-hs<z[1]&&o.x+hx>z[2]&&o.x-hx<z[3]);
  obs=obs.filter(o=>o.keep||!inZ(o,o.hs,o.hx));
  const clear=o=>!decks.some(d=>o.s>d.s0-3&&o.s<d.s1+3&&Math.abs(o.x-d.x)<d.hw+1.6);
  for(const L of[cans,puddles])L.splice(0,L.length,...L.filter(clear));
  { const b=BR[0],w=ROOMS[1].hw,f=flip(),i=w+.4,o=w+b.W;put('desk2',b.a+17,f>0?i+1.65:o-1.65,true);put('boss',b.a+27,f>0?o-1.3:i+1.3,true);put('plant',b.a+4,f>0?i+.5:o-.5,true) }
  { const b=BR[2],w=ROOMS[3].hw,f=flip(),i=w+.4,o=w+b.W;put('trolley',b.a+13,-(f>0?i+.85:o-.85),true);put('trolley',b.a+26,-(f>0?o-.85:i+.85),true) }
  for(const d of decks)if(d.id&&d.id!=='jump')cans.push({s:(d.s0+d.r+d.s1)/2,x:d.x,h:d.h});
  cans.push({s:STAIR+66,x:-ROOMS[2].hw-2,h:0},{s:STAIR+20,x:0,h:0});
  obs.sort((a,b)=>a.s-b.s);
  return {obs,decks,puddles,cans,soft:true};
}
export let C;

/* ---------- Fahrphysik (fester Takt, für Spieler und Bot gleich) ---------- */
const DT=1/120, G=23;
const newRun=()=>({s:START,x:0,y:yAt(START),v:11,vx:0,vy:0,t:0,pr:100,empty:false,air:false,slip:0,fire:false,scr:0,n:0,oi:0,quiet:false,code:80,log:[],lane:null,lb:null,on:null,tr:null,tb:0,combo:[],tricks:0,ways:new Set,broken:new Set,got:new Set,splits:[],room:0,rec:[],rt:0,end:null,hit:null,ev:[]});
// Boden an der Stelle; Bahnen zählen nur, wenn man hoch genug ist. "deckAt" merkt sich die Bahn.
let deckAt=null;
function floorAt(s,x,y=1e9){const g=yAt(s);let f=g;deckAt=null;for(const d of C.decks)if(s>=d.s0&&s<=d.s1&&Math.abs(x-d.x)<d.hw+.12){const t=g+deckH(d,s);if(y>t-.45&&t>f){f=t;deckAt=d}}return f}
const way=(p,id)=>{if(id&&!p.ways.has(id)){p.ways.add(id);p.ev.push('way:'+id)}};
function step(p,steer,fire,trick){
  p.t+=DT;
  if(!fire)p.empty=false;
  p.fire=fire&&!p.empty&&p.pr>0;
  if(p.fire){p.pr-=31*DT;if(p.pr<=0){p.pr=0;p.empty=true;p.ev.push('empty')}} else p.pr=Math.min(100,p.pr+25*DT);
  let a=(p.fire?13:0)-(p.air?.3:1)*(.0078*p.v*p.v+.5);
  if(!p.air){a-=G*.35*(yAt(p.s+1)-yAt(p.s));const b=Math.max(p.lane?p.lane.boost:0,p.on?p.on.boost:0);if(p.v<b)a+=6+(b-p.v)*4}
  if(p.v<13)a+=6;
  p.v=clamp(p.v+a*DT,4,58);
  const k=at(ck,p.s), grip=(p.air?3.4:p.slip>0?1.3:p.fire?6.5:9);
  p.slip=Math.max(0,p.slip-DT);
  p.vx+=(steer*(8+p.v*.13)-p.vx)*Math.min(1,grip*DT)+(p.air?0:k*p.v*p.v*.55*DT);
  p.x+=p.vx*DT; p.s+=p.v*DT/Math.max(.45,1+k*p.x);
  // Seitenräume: an der Trennwand entscheidet sich, auf welcher Seite man ist
  let exit=false;
  for(const b of BR){if(p.s>=b.a&&p.s<b.b){if(p.lb!==b){p.lb=b;p.lane=laneOf(p.s,p.x);if(p.lane)way(p,b.id)}}else{if(p.lane===b)p.lane=null;if(p.s>=b.b&&p.s<b.s1)exit=true}}
  const [lo,hi]=lim(p.s,p.lane);
  const over=p.x>hi-.62?p.x-hi+.62:p.x<lo+.62?lo+.62-p.x:0;
  if(C.soft&&over>.12){const sg=p.x>hi-.62?1:-1;p.x-=sg*.11;p.vx=-sg*Math.abs(p.vx)*.3}
  else if(over>0){const sg=p.x>hi-.62?1:-1,hit=Math.abs(p.vx);p.x=sg>0?hi-.62:lo+.62;
    if(exit&&Math.abs(p.x)>hwAt(p.s)-.62)p.vx=-sg*5;
    else{if(hit>3){p.v*=.9;p.ev.push('wall')} else p.v-=p.v*.5*DT;p.vx=-sg*hit*.3}}
  // Seitlich gegen eine erhöhte Bahn
  for(const d of C.decks)if(d.id&&p.s>=d.s0&&p.s<=d.s1&&Math.abs(p.x-d.x)<d.hw+.5&&p.y<yAt(p.s)+deckH(d,p.s)-.45){const sg=d.side?-d.side:Math.sign(p.x-d.x)||1,hit=Math.abs(p.vx),to=d.x+sg*(d.hw+.5);p.x=C.soft?p.x+clamp(to-p.x,-.11,.11):to;if(hit>4){p.v*=.92;p.ev.push('wall')}p.vx=sg*Math.min(3,hit*.4)}
  // Höhe: Schwung vom Boden mitnehmen; fällt der Boden schneller weg als man selbst, hebt man ab
  const f=floorAt(p.s,p.x,p.y);
  if(p.air){p.vy-=G*DT;p.y+=p.vy*DT;if(p.y<=f){p.y=f;p.air=false;land(p)}}
  else{const yb=p.y+(p.vy-G*DT)*DT;
    if(yb>f+.015&&!((p.lane&&p.lane.stick||p.on&&p.on.stick&&deckAt===p.on)&&f>p.y-.4)){p.air=true;p.vy-=G*DT;p.y=yb;p.on=null}
    else if(C.soft&&f>p.y+.09){p.y+=.08;p.vy=clamp(lerp(p.vy,9.6,.5),-18,11)}
    else{p.vy=clamp(lerp(p.vy,(f-p.y)/DT,.5),-18,11);p.y=f}}
  if(!p.air){const d=deckAt&&p.y>=f-.01?deckAt:null;p.on=d;if(d&&p.s>d.s0+d.r-1)way(p,d.id)}
  // Tricks in der Luft: mit Lenkung 360, ohne Lenkung Salto
  p.tb=trick?.18:Math.max(0,p.tb-DT);
  if(p.air&&!p.tr&&p.tb>0){p.tb=0;const k=Math.abs(steer)>.3?Math.sign(steer):0;p.tr={k,t:0,d:k?.4:.52};p.ev.push('whoosh')}
  if(p.tr){p.tr.t+=DT;if(p.tr.t>=p.tr.d){p.combo.push(p.tr.k?1:0);p.tr=null}}
  for(let i=p.oi;i<C.obs.length;i++){const o=C.obs[i];if(o.s<p.s-4){p.oi=i+1;continue}if(o.s>p.s+4)break;
    const ds=Math.abs(p.s-o.s),dx=p.x-o.x;
    if(ds<o.hs+.5&&Math.abs(dx)<o.hx+.45&&p.y-yAt(o.s)<o.h-.12){
      const pen=o.hx+.45-Math.abs(dx);
      if(pen<.3){const sg=Math.sign(dx)||1;p.x=o.x+sg*(o.hx+.47);p.vx=sg*4;p.v*=.8;p.ev.push('bump')}
      else{p.end='crash';p.hit=o;p.ev.push('crash')}}}
  for(const q of C.puddles)if(!p.air&&Math.abs(p.s-q.s)<q.hs&&Math.abs(p.x-q.x)<q.hx){if(!p.slip)p.ev.push('slip');p.slip=.55}
  C.cans.forEach((c,i)=>{if(!p.got.has(i)&&Math.abs(p.s-c.s)<.9&&Math.abs(p.x-c.x)<1.15&&Math.abs(p.y-yAt(c.s)-c.h)<1.4){p.got.add(i);p.pr=100;p.empty=false;p.v=Math.min(58,p.v+3);p.ev.push('can:'+i)}});
  PANES.forEach((g,i)=>{if(!p.broken.has(i)&&p.s>g.s){p.broken.add(i);if(Math.abs(p.x-g.x)<g.w)p.ev.push('glass:'+i)}});
  const n=p.room+1;if(n<ROOMS.length&&p.s>=ROOMS[n].s0){p.room=n;p.splits.push(p.t);p.ev.push('room')}
  if(!p.quiet&&p.t>=p.rt){p.rt+=1/20;const q=p.tr?ease(p.tr.t/p.tr.d)*6.283:0;p.rec.push([+p.s.toFixed(2),+p.x.toFixed(2),+p.y.toFixed(2),+p.vx.toFixed(1),p.fire?1:0,p.tr&&p.tr.k?+(q*p.tr.k).toFixed(2):0,p.tr&&!p.tr.k?+q.toFixed(2):0])}
  if(p.s>=FINISH&&!p.end){p.end='done';p.ev.push('done')}
}
function land(p){const soft=Math.min(1,-p.vy/16);p.vy=0;p.ev.push('land:'+soft);
  if(p.tr&&p.tr.t>p.tr.d*.78){p.combo.push(p.tr.k?1:0);p.tr=null}
  if(p.tr){p.v*=.72;p.vx+=p.tr.k*4;p.tr=null;p.combo=[];p.ev.push('fumble')}
  else if(p.combo.length){const n=p.combo.length;p.tricks+=n;p.v=Math.min(58,p.v+2.6*n);p.pr=Math.min(100,p.pr+35*n);p.empty=false;p.ev.push('trick:'+p.combo.join(''));p.combo=[]}}
function pilot(p,plan){ // Computergegner; "plan" nennt die Nebenwege, die er nimmt
  const look=16+p.v*1.05,mid=(b)=>b.side*(hwAt(b.s0)+b.W/2);let want=null;
  if(plan){for(const d of C.decks)if(plan.has(d.id)&&p.s>d.s0-19&&p.s<d.s1)want=d.x;
    for(const b of BR)if(plan.has(b.id)&&p.s>b.s0-12&&p.s<b.a)want=p.s<b.s0+2?b.side*(hwAt(b.s0)-1.1):mid(b)}
  const lane=p.lane&&p.s+3<p.lane.b?p.lane:null,w0=hwAt(p.s+p.v*.5),[lo,hi]=lane?lim(p.s,lane):[-w0,w0];let best=want??0,bc=want===null?1e9:0;
  if(want===null)for(let x=lo+1;x<=hi-1;x+=.45){let c=Math.abs(x-p.x)*.7+(lane?0:Math.abs(x)*.12);
    for(const o of C.obs){const d=o.s-p.s;if(d<-1)continue;if(d>look)break;
      if(Math.abs(x-o.x)<o.hx+.85)c+=60*(1.25-d/look);
      const tt=Math.max(0,d-o.hs-.6)/p.v, rx=p.x+clamp(x-p.x,-9*tt,9*tt);
      if(Math.abs(rx-o.x)<o.hx+.7)c+=70*(1.2-d/look)}
    for(const d of C.decks)if(d.id&&d.s1>p.s&&d.s0-p.s<look&&Math.abs(x-d.x)<d.hw+.8)c+=70*(1.2-Math.max(0,d.s0-p.s)/look);
    if(c<bc){bc=c;best=x}}
  const e=best-p.x;p.bf=p.bf?p.pr>4:p.pr>55;let tr=false;
  if(plan&&p.air&&!p.tr){const h=p.y-floorAt(p.s+p.v*.5,p.x,p.y),tm=(p.vy+Math.sqrt(Math.max(0,p.vy*p.vy+2*G*h)))/G;tr=tm>.62}
  return [clamp((e-p.vx*.1)*.9,-1,1),p.bf&&Math.abs(e)<2.6&&bc<45,tr];
}
function simBot(plan){const p=newRun();let u=[0,false],n=0;while(!p.end&&p.t<90){const q=n++%6===0;if(q)u=pilot(p,plan);step(p,u[0],u[1],q&&u[2])}p.ev=[];return p}
// Strecke gilt erst, wenn der Bot auf dem Hauptweg und auf allen Nebenwegen ankommt
const ids=Object.keys(WAYS),without=x=>new Set(ids.filter(i=>i!==x));
const botPlan=(day,i)=>{const q=rng(day+i),a=ids[q()*8|0];return new Set([a,ids[(ids.indexOf(a)+2+(q()*5|0))%8]])};
export function pickCourse(day){let b,i;const keep=C;try{for(i=0;i<400;i++){C=makeCourse(day*64+i);b=simBot(botPlan(day,i));
  if(b.end==='done'&&[null,without('chute'),without('rail')].every(x=>simBot(x).end==='done'))break}return{c:C,bot:b,i}}finally{C=keep}}
// Die Auswahl kostet Rechenzeit, deshalb steht sie für die nächsten Jahre fertig in tracks.js: je Tag [Variante, Bot-Zeit]
const dayNo=n=>Math.round(Date.UTC(n/1e4|0,(n/100|0)%100-1,n%100)/864e5);
export const known=day=>TRACKS[dayNo(day)-dayNo(FIRST)]||null;
export function courseOf(day){const k=known(day);if(!k){const q=pickCourse(day);return{c:q.c,botT:q.bot.t,i:q.i}}return{c:makeCourse(day*64+k[0]),botT:k[1],i:k[0]}}
export function botRun(day,course){const keep=C;C=course.c;try{return simBot(botPlan(day,course.i))}finally{C=keep}}
export const setCourse=c=>{C=c};

/* ---------- Eingaben als Protokoll: daraus lässt sich jeder Lauf exakt nachrechnen ---------- */
// Alle 2 Takte ein Wert: (Lenkung -20..20 + 20)*4 + Löscher*2 + Trick
const drive=(p,c)=>{step(p,((c>>2)-20)/20,!!(c&2),!!(c&1)&&p.n%2===0);p.n++};
const enc=L=>{let o='';for(let i=0;i<L.length;){let j=i;while(j<L.length&&L[j]===L[i]&&j-i<1295)j++;o+=L[i].toString(36).padStart(2,'0')+(j-i).toString(36).padStart(2,'0');i=j}return o};
const valid=s=>typeof s==='string'&&s.length>0&&s.length<=60000&&s.length%4===0&&/^[0-9a-z]+$/.test(s);
// Spielt ein Protokoll nach und liefert den Lauf, egal ob Ziel oder Crash. null = Unsinn oder nicht zu Ende.
export function replay(s,c,quiet=false){if(!valid(s))return null;const keep=C;C=c;
  try{const p=newRun();p.quiet=quiet;for(let i=0;i<s.length&&!p.end;i+=4){const k=parseInt(s.slice(i,i+2),36),n=parseInt(s.slice(i+2,i+4),36);if(k>163||!n)return null;for(let j=0;j<n&&!p.end;j++){if(p.t>120)return null;drive(p,k);if(!p.end)drive(p,k)}if(quiet)p.ev.length=0}p.ev=[];return p.end?p:null}finally{C=keep}}
export const resim=(s,c)=>{const p=replay(s,c);return p&&p.end==='done'?p:null};
// Wie ähnlich sind zwei Protokolle? 1 = gleich. Damit fallen abgeschriebene Läufe auf.
export function alike(a,b){const un=s=>{const o=[];for(let i=0;i<s.length;i+=4){const k=parseInt(s.slice(i,i+2),36);for(let n=parseInt(s.slice(i+2,i+4),36);n>0;n--)o.push(k)}return o},x=un(a),y=un(b),m=Math.max(x.length,y.length);let g=0;for(let i=Math.min(x.length,y.length)-1;i>=0;i--)if(x[i]===y[i])g++;return m?g/m:0}

export {ROOMS,START,LEN,GLASS,FINISH,at,roomAt,blend,hwAt,yAt,HALL,STAIR,CANT,SERV,STR,BR,outer,laneOf,lim,PANES,deckH,WAYS,DT,G,newRun,floorAt,step,pilot,simBot,ids,drive,enc,cx,cz,cy,ch,ck};
