// Rechnet für jeden Tag vor, welche Streckenvariante fahrbar ist, und schreibt public/tracks.js
import {writeFileSync} from 'node:fs';import {pickCourse} from '../public/sim.js';
const first=20261222,n=+process.argv[2]||1100,out=[];let d=new Date(Date.UTC(2026,11,22));
for(let i=0;i<n;i++){const day=+d.toISOString().slice(0,10).replaceAll('-',''),q=pickCourse(day);if(q.bot.end!=='done')console.log('Achtung, keine fahrbare Strecke',day);out.push([q.i,+q.bot.t.toFixed(4)]);d.setUTCDate(d.getUTCDate()+1)}
writeFileSync(new URL('../public/tracks.js',import.meta.url),`// Erzeugt mit "npm run strecken": je Tag ab FIRST [Variante, Bot-Zeit]\nexport const FIRST=${first};\nexport const TRACKS=${JSON.stringify(out)};\n`);console.log(n,'Tage bis',+d.toISOString().slice(0,10).replaceAll('-',''),'größte Variante',Math.max(...out.map(x=>x[0])));
