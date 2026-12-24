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
  if(!existsSync(ziel)){const e={f:[],z:[]};schreib({SOLID:e,RAMP:e,ROUND:e,PROP:e,CAN:e,PAD:e,HAUFEN:e,DREH:e,HOEFE:[],FEDER:[],BOTS:[]})}
  const B=await import(`./karten/${id}.mjs`),TEILE=['SOLID','RAMP','ROUND','PROP','CAN','PAD',...(B.HAUFEN?['HAUFEN']:[]),...(B.DREH?['DREH']:[])],tief=v=>Array.isArray(v)?v.map(tief):rund(v);
  const o={...Object.fromEntries(TEILE.map(k=>[k,pack(B[k])])),HOEFE:tief(B.HOEFE||[]),FEDER:tief(B.FEDER||[]),BOTS:[]};schreib(o);
  for(const k of TEILE)console.log(k.padEnd(6),B[k].length);
  if(process.argv[4]==='nur'||process.env.NUR_BAUEN)process.exit(0);
  process.exit(spawnSync(process.execPath,[new URL(import.meta.url).pathname,id,'fahren'],{stdio:'inherit'}).status)}
const S=await import('../public/sim.js'),K=await import(`../public/karten/${id}.js`),{PRUEFEN}=await import(`./karten/${id}.mjs`),daten=(await import(ziel)).default;S.use(K);
// Eine Spur ist fertig, sobald eine Fahrt auf eine Sekunde passt. BREITE=80 davor sucht gröber und doppelt so schnell. TOP=49.5 davor überspringt die erste Suche, wenn die schnellste Zeit schon bekannt ist. Gesucht wird auf allen Prozessorkernen gleichzeitig
// Der Praktikant kennt die Stadt gut: Erst wird die schnellste Fahrt gesucht, dann je Spur eine, die gut ein Zehntel langsamer ist. Schlagbar, aber nur mit Tricks und einem guten Weg
const bahnen=PRUEFEN.bahnen||[0,-66,66,132];
if(stufe==='suche'){const {suche}=await import('./bot.mjs'),L=JSON.parse(process.argv[4]),wunsch=+process.argv[5]||0,o=[],fahr=(i,tempo,seed)=>{const b=suche({bahn:bahnen[i],seed,breite:+process.env.BREITE||150,...(tempo?{tempo}:{})});if(b&&!b.crashes)o.push({i,...b});console.error('  Spur',i+1,'Tempo',tempo||'frei','Versuch',seed,b?b.t.toFixed(2)+' s'+(b.crashes?' mit Sturz':''):'kein Weg');return b};
  // Mit Wunschzeit tastet sich das Tempo heran: zu langsam heißt mehr Gas, zu schnell heißt weniger
  for(const [i,frei,seed] of L){if(!wunsch){fahr(i,frei,seed);continue}let t=50;for(let k=1;k<=9;k++){const b=fahr(i,Math.round(t*10)/10,k);if(b&&!b.crashes&&Math.abs(b.t-wunsch)<1)break;t=Math.min(72,Math.max(36,t+(b?Math.max(-6,Math.min(8,(b.t-wunsch)*1.3)):k%2?3:-4)))}}
  process.stdout.write(JSON.stringify(o));process.exit(0)}
const verteilt=async(A,wunsch=0)=>{const {spawn}=await import('node:child_process'),{availableParallelism}=await import('node:os'),n=Math.max(1,availableParallelism()),T=Array.from({length:n},()=>[]);A.forEach((a,k)=>T[(wunsch?a[0]:k)%n].push(a));
  return(await Promise.all(T.map(t=>new Promise((ja,nein)=>{let s='';const c=spawn(process.execPath,[new URL(import.meta.url).pathname,id,'suche',JSON.stringify(t),String(wunsch)],{stdio:['ignore','pipe','inherit']});c.stdout.on('data',d=>s+=d);c.on('close',e=>e?nein(new Error('Suche abgebrochen')):ja(JSON.parse(s||'[]')))})))).flat()};
let top=+process.env.TOP||99;if(!process.env.TOP)for(const b of await verteilt(bahnen.flatMap((_,i)=>[[i,0,1],[i,0,2]])))top=Math.min(top,b.t);
const wunsch=top*1.13;console.log('Schnellste gefundene Fahrt',top.toFixed(2),'s, der Praktikant soll etwa',wunsch.toFixed(1),'s brauchen');
const alle=await verteilt(bahnen.flatMap((_,i)=>[[i,0,1]]),wunsch);
daten.BOTS=bahnen.map((bahn,i)=>{let best=null;for(const b of alle)if(b.i===i&&(!best||Math.abs(b.t-wunsch)<Math.abs(best.t-wunsch)))best=b;if(!best||Math.abs(best.t-wunsch)>+(process.env.SPIEL||3.5)){console.error('Keine passende Bot-Fahrt für Spur',i+1,best?.t);process.exit(1)}console.log('Praktikant, Fahrt',i+1,best.t.toFixed(2),'s,',best.tricks,'Tricks, vorbei an',best.ways.join(', '));return[best.log,best.t]});
for(const [log,t] of daten.BOTS){const p=S.resim(log);if(!p||p.t!==t){console.error('Bot-Protokoll passt nicht');process.exit(1)}}
schreib(daten);
let bad=0,wege=new Set;for(let i=0;i<150;i++){const R=S.rng(i),p=S.newRun();let s=0,f=1,b=0,c=0;while(!p.end&&p.t<(S.CPS.length?90:60)){if(p.n%2===0){if(R()<.03)s=(R()*2-1)*.7;if(R()<.02)f=R()<.75;if(R()<.02)b=R()<.12;c=S.code(s,f,b,R()<.03)}S.drive(p,c);p.ev.length=0;const e=S.edge(p.x,p.z);if(!isFinite(p.x+p.y+p.z+p.h)||e&&e[2]>1.5||p.y<S.ground(p.x,p.z)-1.2||S.nah(p.x,p.z).s.some(b=>p.x>b.x0+.3&&p.x<b.x1-.3&&p.z>b.z0+.3&&p.z<b.z1-.3&&p.y<b.y1-.6&&p.y+1.4>b.y0&&!p.down)){bad++;console.log('Fehler in Fahrt',i,p.t.toFixed(1),p.x.toFixed(1),p.z.toFixed(1),p.y.toFixed(1));break}}for(const w of p.ways)wege.add(w)}
console.log(`150 Zufallsfahrten, ${bad} Fehler, dabei ${wege.size} von ${S.IDS.length} Orten entdeckt. Nicht dabei: ${S.IDS.filter(w=>!wege.has(w)).join(', ')||'keiner'}`);process.exit(bad?1:0);
