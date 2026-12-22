// Rechnet für jeden Tag vor, welche Streckenvariante fahrbar ist, und schreibt public/tracks.js.
// Aufruf: npm run strecken -- [ab Tag, z. B. 20270101] [Zahl der Tage insgesamt]. Tage vor "ab Tag" bleiben unverändert.
// Ohne Angabe geht es ab übermorgen los, damit heutige und morgige Bestenlisten gültig bleiben.
import {writeFileSync} from 'node:fs';import {pickCourse,mapOf} from '../public/sim.js';import {ORDER} from '../public/maps.js';import {FIRST,TRACKS} from '../public/tracks.js';
const num=d=>+d.toISOString().slice(0,10).replaceAll('-',''),from=+process.argv[2]||num(new Date(Date.now()+2*864e5)),n=+process.argv[3]||Math.max(1100,TRACKS.length),out=[];let d=new Date(Date.UTC(FIRST/1e4|0,(FIRST/100|0)%100-1,FIRST%100)),kept=0;
const old=TRACKS.slice();for(let i=0;i<old.length;i++)if(num(new Date(+d+i*864e5))>=from){TRACKS.length=i;break} // ab hier gilt wieder die Reihenfolge aus maps.js
for(let i=0;i<n;i++){const day=num(d);if(day<from&&old[i]){out.push([old[i][0],old[i][1],old[i][2]??ORDER.indexOf(mapOf(day))]);kept++}else{const q=pickCourse(day);if(q.bot.end!=='done')console.log('Achtung, keine fahrbare Strecke',day);out.push([q.i,+q.bot.t.toFixed(4),ORDER.indexOf(mapOf(day))])}d.setUTCDate(d.getUTCDate()+1)}
writeFileSync(new URL('../public/tracks.js',import.meta.url),`// Erzeugt mit "npm run strecken": je Tag ab FIRST [Variante, Bot-Zeit, Karte]\nexport const FIRST=${FIRST};\nexport const TRACKS=${JSON.stringify(out)};\n`);console.log(kept,'Tage behalten,',n-kept,'neu, bis',num(new Date(+d-864e5)),'größte Variante',Math.max(...out.map(x=>x[0])));
