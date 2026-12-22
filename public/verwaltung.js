const $=i=>document.getElementById(i),key=()=>$('key').value;let day=0;
const call=async(o)=>{const q=await fetch('/api/admin'+(o?'':day?'?day='+day:''),{method:o?'POST':'GET',headers:{'x-admin':key(),...(o?{'content-type':'application/json'}:{})},body:o?JSON.stringify(o):undefined}),r=await q.json();if(!q.ok)throw new Error(r.why);return r};
const cell=(tag,v)=>{const e=document.createElement(tag);e.append(v);return e},row=(tag,...v)=>{const e=document.createElement('tr');e.append(...v.map(x=>cell(tag,x)));return e};
const date=n=>`${n%100}.${(n/100|0)%100}.${n/1e4|0}`;
async function load(){try{const r=await call();day=r.day;$('msg').textContent='';$('box').hidden=false;$('head').textContent='Läufe am '+date(r.day);
  const act=(e,was,text)=>{const b=cell('button',text);b.onclick=async()=>{if(was==='sperren'&&!confirm('Spieler sperren und alle Läufe verstecken?'))return;try{await call({id:e.id,day:r.day,was});load()}catch(x){$('msg').textContent='Fehler: '+x.message}};return b};
  $('runs').replaceChildren(row('th','Platz','Name','Zeit','Aktion'),...r.runs.map((e,i)=>{const f=document.createElement('span');f.append(act(e,e.hidden?'zeigen':'verstecken',e.hidden?'Zeigen':'Verstecken'),act(e,'name','Name löschen'),act(e,e.banned?'entsperren':'sperren',e.banned?'Entsperren':'Sperren'));return row('td',String(i+1),(e.name||'Namenlos')+(e.hidden?' (versteckt)':''),e.t.toFixed(2).replace('.',',')+' s',f)}));
  $('phead').textContent=r.post.length?'Nachrichten ('+r.post.length+')':'Keine Nachrichten';
  $('post').replaceChildren(...r.post.map(m=>{const d=document.createElement('div'),b=document.createElement('b'),p=document.createElement('p'),a=document.createElement('a'),x=cell('button','Löschen');d.className='post';b.textContent=(m.name||'Ohne Namen')+', '+new Date(m.at).toLocaleString('de',{dateStyle:'medium',timeStyle:'short'});p.textContent=m.text;
    a.href='mailto:'+encodeURIComponent(m.mail).replace('%40','@')+'?subject='+encodeURIComponent('Deine Nachricht an Stuhlgang 365');a.textContent=m.mail;x.onclick=async()=>{if(!confirm('Nachricht löschen?'))return;try{await call({id:m.id,was:'erledigt'});load()}catch(e){$('msg').textContent='Fehler: '+e.message}};d.append(b,p,'Antworten an ',a,' ',x);return d}));
  $('stats').replaceChildren(row('th','Tag','Versuche','Im Ziel'),...r.stats.map(s=>{const b=cell('button',date(s.day));b.onclick=()=>{day=s.day;load()};return row('td',b,String(s.tries),String(s.home))}))}
  catch(e){$('msg').textContent='Das hat nicht geklappt: '+e.message}}
$('load').onclick=load;$('key').onkeydown=e=>{if(e.key==='Enter')load()};
