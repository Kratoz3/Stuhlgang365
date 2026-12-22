// Baut die Daten einer Karte und fährt sie Probe: npm run karte bergstadt
// 1. Der Bauplan tools/karten/<id>.mjs verteilt Häuser, Rampen, Kleinkram. 2. Alles wird gepackt nach public/karten/<id>-daten.js geschrieben.
// 3. Der Praktikant (Bot) fährt seine Routen, die Protokolle kommen mit in die Datei. 4. Zufallsfahrten suchen nach Fehlern.
import {writeFileSync,existsSync} from 'node:fs';import {spawnSync} from 'node:child_process';
const id=process.argv[2],stufe=process.argv[3],ziel=new URL(`../public/karten/${id}-daten.js`,import.meta.url);
if(!/^[a-z]+$/.test(id||'')||!existsSync(new URL(`./karten/${id}.mjs`,import.meta.url))){console.error('So geht es: npm run karte bergstadt');process.exit(1)}
const kopf=`// Automatisch gebaut mit „npm run karte ${id}“. Nicht von Hand ändern\n`,schreib=o=>writeFileSync(ziel,kopf+'export default '+JSON.stringify(o)+';\n');
const rund=v=>typeof v==='number'?Math.round(v*1000)/1000:v;
const pack=L=>{const f=[...new Set(L.flatMap(o=>Object.keys(o)))];return{f,z:L.map(o=>f.map(k=>o[k]===undefined?null:rund(o[k])))}};
if(!stufe){
  if(!existsSync(ziel)){const e={f:[],z:[]};schreib({SOLID:e,RAMP:e,ROUND:e,PROP:e,CAN:e,PAD:e,HOEFE:[],FEDER:[],BOTS:[]})}
  const B=await import(`./karten/${id}.mjs`),tief=v=>Array.isArray(v)?v.map(tief):rund(v);
  const o={...Object.fromEntries(['SOLID','RAMP','ROUND','PROP','CAN','PAD'].map(k=>[k,pack(B[k])])),HOEFE:tief(B.HOEFE||[]),FEDER:tief(B.FEDER||[]),BOTS:[]};schreib(o);
  for(const k of['SOLID','RAMP','ROUND','PROP','CAN','PAD'])console.log(k.padEnd(6),B[k].length);
  process.exit(spawnSync(process.execPath,[new URL(import.meta.url).pathname,id,'fahren'],{stdio:'inherit'}).status)}
const S=await import('../public/sim.js'),K=await import(`../public/karten/${id}.js`),{PRUEFEN}=await import(`./karten/${id}.mjs`),daten=(await import(ziel)).default;S.use(K);
// Der Praktikant kann fahren, traut sich aber nicht ganz so schnell
const fahr=(route,takt,mut)=>{const p=S.newRun(),q={i:0},L=[];let c=S.code(0,0,0,0);while(!p.end&&p.t<90){if(p.n%2===0){if(p.n%takt===0){const u=S.pilot(p,route,q);if(S.speed(p)>mut)u[1]=false;c=S.code(...u)}else c&=~1;L.push(c)}S.drive(p,c);p.ev.length=0}return{t:p.t,ok:p.end==='done',log:S.enc(L),crashes:p.crashes}};
daten.BOTS=PRUEFEN.bots.map((r,i)=>{let best=null;for(const mut of[38,36,40,34,42,32])for(const takt of[8,6,10]){const b=fahr(r,takt,mut);if(b.ok&&!b.crashes&&b.t>39&&(!best||Math.abs(b.t-41)<Math.abs(best.t-41)))best=b}if(!best){console.error('Bot kommt auf Route',i,'nicht an');process.exit(1)}console.log('Praktikant, Route',i+1,best.t.toFixed(2),'s');return[best.log,best.t]});
for(const [log,t] of daten.BOTS){const p=S.resim(log);if(!p||p.t!==t){console.error('Bot-Protokoll passt nicht');process.exit(1)}}
schreib(daten);
let bad=0,wege=new Set;for(let i=0;i<150;i++){const R=S.rng(i),p=S.newRun();let s=0,f=1,b=0,c=0;while(!p.end&&p.t<60){if(p.n%2===0){if(R()<.03)s=(R()*2-1)*.7;if(R()<.02)f=R()<.75;if(R()<.02)b=R()<.12;c=S.code(s,f,b,R()<.03)}S.drive(p,c);p.ev.length=0;const e=S.edge(p.x,p.z);if(!isFinite(p.x+p.y+p.z+p.h)||e&&e[2]>1.5||p.y<S.ground(p.x,p.z)-.7||S.nah(p.x,p.z).s.some(b=>p.x>b.x0+.3&&p.x<b.x1-.3&&p.z>b.z0+.3&&p.z<b.z1-.3&&p.y<b.y1-.6&&p.y+1.4>b.y0&&!p.down)){bad++;console.log('Fehler in Fahrt',i,p.t.toFixed(1),p.x.toFixed(1),p.z.toFixed(1),p.y.toFixed(1));break}}for(const w of p.ways)wege.add(w)}
console.log(`150 Zufallsfahrten, ${bad} Fehler, dabei ${wege.size} von ${S.IDS.length} Orten entdeckt. Nicht dabei: ${S.IDS.filter(w=>!wege.has(w)).join(', ')||'keiner'}`);process.exit(bad?1:0);
