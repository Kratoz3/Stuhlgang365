// Viele Fahrten für das Tagesreel auf einer Karte mit Checkpoints: node tools/reel/feldweg.mjs <karte> <teil> <teile> <datei> [Könner] [Hobbyfahrer]
// Könner suchen ihren Weg (Routen aus dem Bauplan), Hobbyfahrer steuern ungenau, stürzen und kommen teils nie an
import * as S from '../../public/sim.js';import {suche} from '../bot.mjs';import {writeFileSync} from 'node:fs';
const [id,t,n,z,NK=150,NH=170]=process.argv.slice(2),K=await import(`../../public/karten/${id}.js`),B=await import(`../karten/${id}.mjs`);S.use(K);
const W=[];for(const a in B.E1)for(const b in B.E2)for(const c in B.E3)W.push([a,b,c]);const O=[],misch=i=>W[(i*11+(i/27|0)*5)%27];
const zittern=(L,r,q)=>L.map(([x,y,...m],k)=>k<2||k>L.length-4||K.CPS.some(c=>c.x===x&&c.z===y)?[x,y,...m]:[x+(r()-.5)*q,y+(r()-.5)*q,...m]);
for(let i=+t;i<+NK;i+=+n){const w=misch(i),r=S.rng(500+i),q=suche({bahn:zittern(B.weg(...w),r,7),zug:[.12,.2,.35][i%3],seed:900+i,max:95,tempo:[99,46,38,52,30,99,26][i%7],breite:[70,110,50][i%3],takt:[9,8,11][i%3]});if(q)O.push({w:w.join(' '),art:'k',...q})}
for(let i=+t;i<+NH;i+=+n){const w=misch(i+7),r=S.rng(7000+i),st=[.05,.11,.2][i%3],L=zittern(B.weg(...w),r,5+30*st),p=S.newRun(),m={i:0},C=[],ziel=K.CPS.map(c=>L.findIndex(q=>q[0]===c.x&&q[1]===c.z));let u=[0,0,0],v=20+r()*26,dr=0,lang=0,cr=0;
  while(!p.end&&p.t<92){if(p.n%8===0){u=S.pilot(p,L,m);if(p.cp<2&&m.i>ziel[p.cp])m.i=ziel[p.cp];dr=dr*.85+(r()-.5)*st*2.2}if(p.crashes>cr){cr=p.crashes;lang=p.t+5;let b=1e9,b0=m.i;for(let k=Math.max(1,b0-2);k<=b0;k++){const d=Math.hypot(L[k][0]-p.x,L[k][1]-p.z);if(d<b&&d>8){b=d;m.i=k}}}
    const s=S.speed(p)/S.FAHRT,j=!p.air&&s>24&&r()<.004,tk=p.air&&!p.tr&&p.ab>1.1&&r()<.02,c=S.code(S.clamp(u[0]+dr,-1,1),u[1]&&s<(p.t<lang?14:v),u[2]||tk&&r()<.5,j||tk);C.push(c);S.drive(p,c);if(!p.end)S.drive(p,c)}
  O.push({w:w.join(' '),art:'h',log:S.enc(C),t:p.end?p.t:null,tricks:p.tricks,crashes:p.crashes,ways:[...p.ways],x:p.x|0,cp:p.cp})}
writeFileSync(z,JSON.stringify(O));console.log('fertig',O.length);
