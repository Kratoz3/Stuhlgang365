// Kontaktformular im Impressum
const $=i=>document.getElementById(i),say=(s,bad)=>{$('msg').textContent=s;$('msg').className=bad?'bad':'gut'};
$('form').onsubmit=async e=>{e.preventDefault();const b=$('los');b.disabled=true;say('Wird gesendet …');
  try{const q=await fetch('/api/kontakt',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({name:$('name').value,mail:$('mail').value,text:$('text').value,web:$('web').value})});
    if(q.ok){const m=$('mail').value;$('form').reset();say('Danke, deine Nachricht ist angekommen. Die Antwort geht an '+m+'.')}
    else say(q.status===429?'Das waren gerade viele Nachrichten. Warte bitte eine Minute oder schreib eine E-Mail.':q.status===422?'Bitte prüf deine E-Mail-Adresse und die Nachricht.':'Das hat nicht geklappt. Schreib bitte eine E-Mail an enellix@icloud.com.',true)}
  catch(x){say('Keine Verbindung. Dein Text bleibt stehen, versuch es gleich noch einmal.',true)}
  b.disabled=false};
