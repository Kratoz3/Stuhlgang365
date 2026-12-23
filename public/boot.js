// Meldet, wenn etwas nicht geladen werden konnte
addEventListener("error",()=>{const b=document.getElementById("start");if(b&&b.disabled)b.textContent=document.documentElement.lang==="en"?"Loading failed":"Laden fehlgeschlagen"},true);
addEventListener("unhandledrejection",()=>{const b=document.getElementById("start");if(b&&b.disabled)b.textContent=document.documentElement.lang==="en"?"Loading failed":"Laden fehlgeschlagen"});
