// Prüft einen laufenden Server: npm run dev in einem Fenster, npm test im anderen
import * as S from '../public/sim.js';
import {KARTEN,mapOf,wahl} from '../public/karten.js';
// Karte: npm test -- bergstadt, sonst die des Tages
const BASE=process.env.BASE||'http://localhost:8787',ADMIN=process.env.ADMIN_KEY||'test-schluessel-123';let bad=0;
const ok=(n,v,x='')=>{if(!v)bad++;console.log(v?'  ok   ':'FEHLER ',n,x)};
const call=async(p,{m='GET',b,c,h}={})=>{const o={method:m,headers:{...(c?{authorization:'Bearer '+c}:{}),...(b?{'content-type':'application/json'}:{}),...h},body:b?(typeof b==='string'?b:JSON.stringify(b)):undefined},r=await fetch(BASE+'/api'+p,o).catch(()=>fetch(BASE+'/api'+p,o)); // zweiter Versuch: nach langem Rechnen ist die Verbindung zu
  return{s:r.status,...await r.json()}};
const heute=await call('/day'),day=heute.day,karte=wahl(process.argv[2]||'',day),plan=await import(`../public/karten/${karte}.js`),{PRUEFEN}=await import(`./karten/${karte}.mjs`);S.use(plan);
console.log('Karte',karte,'am',day);
// Testfahrten: aus der Routensuche des Bots, mit anderen Startwerten als dessen eigene Fahrten
const {suche}=await import('./bot.mjs'),good=[];for(let i=0;good.length<4&&i<30;i++){const r=suche({bahn:PRUEFEN.bahnen?.[i%4]??[0,66,-66,132][i%4],seed:50+i,tempo:44+i%3*4});if(r&&good.every(g=>Math.abs(g.t-r.t)>.25))good.push({...r,codes:S.dec(r.log)})}
good.sort((a,b)=>b.t-a.t);const halb={log:S.enc(good[3].codes.slice(0,60*15))};
const Q='karte='+karte,ein=(log,x={})=>({day,karte,log,...x});
const player=name=>call('/player',{m:'POST',b:{name,look:[0,12,0,0,0,0,0,7,7,5]}});
const a=await player('Anna'),b=await player('Bernd');ok('neuer Spieler bekommt Code',/^(\w{4}-){3}\w{4}$/.test(a.code));
let r=await call('/run',{m:'POST',c:a.code,b:ein(halb.log,{tries:7})});ok('abgebrochener Lauf: keine Zeit, kein Serientag',r.s===200&&!r.me.days.includes(day)&&r.t===null&&r.rank===null);
r=await call('/run',{m:'POST',c:a.code,b:ein(good[0].log,{tries:3})});ok('echter Lauf, Zeit exakt',r.s===200&&r.t===good[0].t,r.t);const zeitBot=heute.karte===karte?heute.bot:(await call('/day?karte='+karte)).bot,belohnt=(x,t)=>{const s=t<zeitBot;ok(s?'schneller als der Praktikant: Tag und Belohnung':'langsamer als der Praktikant: keine Belohnung',x.me.days.includes(day)===s&&x.me.max===+s&&(x.me.bot>0)===s,t.toFixed(2)+' gegen '+zeitBot.toFixed(2))};belohnt(r,good[0].t);const ra=r.rank;
r=await call('/run',{m:'POST',c:b.code,b:ein(good[0].log)});ok('kopierter Lauf abgelehnt',r.s===422&&r.why==='kopie',r.why);
let mix;for(let k=0;k<1600;k++){mix=good[0].codes.slice();for(let i=k%400;i<mix.length-1;i+=[100,200,400,900][k/400|0]){const d=mix[i]<300?8:-8;mix[i]+=d;if(mix[i+1]-d>=0&&mix[i+1]-d<328)mix[i+1]-=d}if(S.resim(S.enc(mix)))break}ok('(Testkopie kommt ins Ziel)',!!S.resim(S.enc(mix)));r=await call('/run',{m:'POST',c:b.code,b:ein(S.enc(mix))});ok('leicht veränderte Kopie abgelehnt',r.s===422&&r.why==='kopie',r.why||r.t);
r=await call('/run',{m:'POST',c:b.code,b:ein(plan.BOTS[0][0])});ok('Fahrt vom Bot abgelehnt',r.s===422&&r.why==='kopie',r.why||r.t);
r=await call('/run',{m:'POST',c:b.code,b:ein(good[1].log)});ok('eigener Lauf angenommen',r.s===200&&r.t===good[1].t,'Platz '+r.rank);belohnt(r,good[1].t);{const c=await player('Cleo'),lahm=[26,30,22].reduce((a,tempo)=>a||suche({bahn:PRUEFEN.bahnen?.[0]??0,seed:7,tempo}),null);if(lahm){r=await call('/run',{m:'POST',c:c.code,b:ein(lahm.log)});if(r.s===200)belohnt(r,lahm.t);else ok('langsamer Lauf',false,r.why)}let flott=null;for(let i=0;i<14&&!flott;i++){const x=suche({bahn:(PRUEFEN.bahnen||[0,66,-66])[i%3]??0,seed:300+i,tempo:99-i%4*8,breite:220});if(x&&x.t<zeitBot-.05)flott=x}ok('(schnelle Testfahrt gefunden)',!!flott,flott?.t);if(flott){r=await call('/run',{m:'POST',c:c.code,b:ein(flott.log)});if(r.s===200){belohnt(r,flott.t)}else ok('schneller Lauf angenommen',false,r.why)}await call('/me',{m:'DELETE',c:c.code})}
r=await call('/run',{m:'POST',c:a.code,b:ein(good[2].log,{tries:1})});ok('Verbesserung ersetzt die Zeit',r.s===200&&r.mine===good[2].t);
r=await call('/run',{m:'POST',c:a.code,b:ein(halb.log)});ok('schlechterer Lauf lässt Bestzeit stehen',r.mine===good[2].t);
for(const [n,x] of[['Unsinn','zz!!'],['leer',''],['zu kurzer Lauf',S.enc(good[0].codes.slice(0,300))],['zu langer Lauf',S.enc(Array(9000).fill(162))],['Zahl',5]]){r=await call('/run',{m:'POST',c:a.code,b:ein(x)});ok('abgelehnt: '+n,r.s===422,r.s)}
r=await call('/run',{m:'POST',c:a.code,b:ein(good[0].log,{day:day-1})});ok('falscher Tag abgelehnt',r.s===409,r.s);for(const k of[undefined,'gibtsnicht','__proto__']){r=await call('/run',{m:'POST',c:a.code,b:ein(good[0].log,{karte:k})});ok('unbekannte Karte abgelehnt: '+k,r.s===409&&r.why==='karte',r.s)}
r=await call('/run',{m:'POST',b:ein(good[0].log)});ok('ohne Code abgelehnt',r.s===401);r=await call('/run',{m:'POST',c:'AAAA-AAAA-AAAA-AAAA',b:ein(good[0].log)});ok('falscher Code abgelehnt',r.s===401);
r=await call('/run',{m:'POST',c:a.code,b:'x'.repeat(80000)});ok('zu große Anfrage abgelehnt',r.s===413,r.s);r=await call('/me',{m:'POST',c:a.code,b:'[1]'});ok('kaputtes JSON abgelehnt',r.s===400);
r=await call('/me',{m:'POST',c:a.code,b:{name:'<img src=x>',look:[99,14,-1,'a',0,0,0,6,6,0]}});ok('Name gesäubert, gesperrte Teile entfernt',r.me.name==='img srcx'&&r.me.look.every(x=>x===0),r.me.name+' '+r.me.look);
r=await call('/me',{m:'POST',c:a.code,b:{name:'H1tler',look:[]}});ok('anstößiger Name geleert',r.me.name==='');
r=await call('/me',{m:'POST',c:a.code.toLowerCase().replaceAll('-',' '),b:{name:'Anna',look:[2,8,1,0,1,0,5,1,1,1]}});ok('Code auch klein und mit Leerzeichen',r.s===200&&r.me.look[8]===1);
await new Promise(f=>setTimeout(f,5200));r=await call('/day?'+Q,{c:a.code});ok('Bestenliste',r.top.some(x=>x.id===a.id)&&r.top.every((x,i)=>!i||x.t>=r.top[i-1].t)&&!JSON.stringify(r).includes(a.code),r.top.map(x=>x.name+' '+x.t.toFixed(2)).join(', ')+` | ${r.tries} Versuche, ${r.home} im Ziel`);
r=await call('/day?karte=gibtsnicht');ok('ohne gültigen Wunsch kommt die Karte des Tages',r.karte===mapOf(day));{const x=KARTEN.find(k=>k.id!==karte);if(x){r=await call('/day?karte='+x.id,{c:a.code});ok('andere Karte, eigene Bestenliste',r.karte===x.id&&!r.top.some(e=>e.id===a.id)&&r.rank===null)}}
r=await call('/log?'+Q+'&id='+b.id);ok('Geist abrufbar und nachrechenbar',S.resim(r.log)?.t===good[1].t);
r=await call('/admin');ok('Verwaltung ohne Schlüssel zu',r.s===403);r=await call('/admin',{h:{'x-admin':ADMIN}});ok('Verwaltung mit Schlüssel',r.s===200&&r.runs.length>=2&&r.runs.every(x=>x.karte));
for(const [was,n] of[['verstecken',0],['zeigen',1]]){await call('/admin',{m:'POST',h:{'x-admin':ADMIN},b:{id:b.id,day,karte,was}});r=await call('/day?'+Q);ok('Lauf '+was,r.top.filter(x=>x.id===b.id).length===n)}
await call('/admin',{m:'POST',h:{'x-admin':ADMIN},b:{id:b.id,was:'sperren'}});r=await call('/day?'+Q);ok('gesperrter Spieler verschwindet',!r.top.some(x=>x.id===b.id));r=await call('/run',{m:'POST',c:b.code,b:ein(good[3].log)});r=await call('/log?'+Q+'&id='+b.id);ok('und bleibt verschwunden',r.s===404);
r=await call('/me',{m:'DELETE',c:a.code});ok('Daten löschen',r.s===200);r=await call('/day?'+Q,{c:a.code});ok('danach unbekannt',r.me===null&&!r.top.some(x=>x.id===a.id));await call('/me',{m:'DELETE',c:b.code});
r=await call('/kontakt',{m:'POST',b:{name:'Test\nBcc: x@y.de',mail:'test@example.org',text:'Hallo,\nalles gut <b>?</b>'}});ok('Kontaktformular nimmt Nachricht an',r.s===200);
r=await call('/kontakt',{m:'POST',b:{mail:'kaputt',text:'Hallo Welt'}});ok('ungültige Adresse abgelehnt',r.s===422,r.s);r=await call('/kontakt',{m:'POST',b:{mail:'bot@example.org',text:'Kauf jetzt',web:'http://spam'}});ok('Spamfalle: still verworfen',r.s===200);
r=await call('/admin',{h:{'x-admin':ADMIN}});{const m=r.post?.find(x=>x.mail==='test@example.org');ok('Nachricht steht in der Verwaltung',m?.name==='Test Bcc: x@y.de'&&m.text==='Hallo,\nalles gut <b>?</b>'&&!r.post.some(x=>x.mail==='bot@example.org'));await call('/admin',{m:'POST',h:{'x-admin':ADMIN},b:{id:m?.id,was:'erledigt'}});r=await call('/admin',{h:{'x-admin':ADMIN}});ok('und lässt sich löschen',!r.post.some(x=>x.id===m?.id))}
{let n=0;for(let i=0;i<6;i++)if((await call('/kontakt',{m:'POST',b:{mail:'x',text:'y'}})).s===429)n++;ok('Bremse im Formular',n>0,n+' von 6')}
const st=await player('Stress');let c429=0;for(let i=0;i<60;i++){const q=await call('/me',{m:'POST',c:st.code,b:{name:'S'+i}});if(q.s===429)c429++}ok('Bremse greift bei Dauerfeuer',c429>0,c429+' von 60 gebremst');await new Promise(f=>setTimeout(f,100));
{const q=await fetch(BASE+'/en'),h=await q.text();ok('englische Seite',q.status===200&&h.includes('<html lang="en">')&&h.includes('<h1>Stool Run 365</h1>')&&!/Bestenliste|Steuerung|Zurück|Stuhlgang 365<|Impressum/.test(h));for(const p of['/legal','/privacy','/impressum','/datenschutz'])ok('Seite '+p,(await fetch(BASE+p)).status===200)}
console.log(bad?bad+' Fehler':'Alles in Ordnung');process.exit(bad?1:0);
