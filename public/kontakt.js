// Kontaktformular im Impressum, deutsch und englisch
const en=document.documentElement.lang==='en',L=(d,e)=>en?e:d;
const $=i=>document.getElementById(i),say=(s,bad)=>{$('msg').textContent=s;$('msg').className=bad?'bad':'gut'};
$('form').onsubmit=async e=>{e.preventDefault();const b=$('los');b.disabled=true;say(L('Wird gesendet …','Sending …'));
  try{const q=await fetch('/api/kontakt',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({name:$('name').value,mail:$('mail').value,text:$('text').value,web:$('web').value})});
    if(q.ok){const m=$('mail').value;$('form').reset();say(L('Danke, deine Nachricht ist angekommen. Die Antwort geht an ','Thanks, your message has arrived. The reply goes to ')+m+'.')}
    else say(q.status===429?L('Das waren gerade viele Nachrichten. Warte bitte eine Minute oder schreib eine E-Mail.','That was a lot of messages just now. Please wait a minute or send an email.'):q.status===422?L('Bitte prüf deine E-Mail-Adresse und die Nachricht.','Please check your email address and the message.'):L('Das hat nicht geklappt. Schreib bitte eine E-Mail an enellix@icloud.com.','That didn’t work. Please send an email to enellix@icloud.com.'),true)}
  catch(x){say(L('Keine Verbindung. Dein Text bleibt stehen, versuch es gleich noch einmal.','No connection. Your text stays here, try again in a moment.'),true)}
  b.disabled=false};
