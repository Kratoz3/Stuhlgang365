// Alle Karten des Tagesrennens. Spiel und Server benutzen dieselbe Liste. Neue Karte: hinten anfügen, siehe README
export const KARTEN=[{id:'bergstadt',name:'Bergstadt'},{id:'stau',name:'Feierabendstau'},{id:'geschrumpft',name:'Geschrumpft'},{id:'weihnacht',name:'Weihnachtsdorf',fassung:4},{id:'mond',name:'Mondstation'},{id:'schiff',name:'Schiefes Kreuzfahrtschiff',fassung:3},{id:'kueste',name:'Weißes Küstendorf',fassung:3}];
// Solange getestet wird, darf man jeden Tag jede Karte fahren, jede mit eigener Bestenliste. Danach auf false: dann zählt nur die Karte des Tages
export const TESTPHASE=true;
const nummer=n=>Math.round(Date.UTC(n/1e4|0,(n/100|0)%100-1,n%100)/864e5),START=nummer(20261223);
// Feste Karten an besonderen Tagen
const SONDER={20261224:'weihnacht',20261225:'weihnacht',20261226:'weihnacht'};
export const mapOf=day=>{if(SONDER[day])return SONDER[day];const n=KARTEN.length,i=(nummer(day)-START)%n;return KARTEN[(i+n)%n].id};
export const nameOf=id=>KARTEN.find(k=>k.id===id)?.name||'';
// Welche Karte gilt? Ohne Wunsch oder bei einem Tippfehler die des Tages
export const wahl=(wunsch,day)=>KARTEN.some(k=>k.id===wunsch)?wunsch:mapOf(day);
export const zaehlt=(id,day)=>TESTPHASE||id===mapOf(day);
// Welche der vorbereiteten Fahrten fährt der Bot heute?
export const botNr=(day,n)=>(nummer(day)%n+n)%n;
// Fassung der Fahrphysik. Hochzählen, wenn sich Tempo, Schwerkraft oder Ähnliches ändert: dann beginnen neue Bestenlisten, alte Läufe passen nicht mehr
export const FASSUNG=2;
// Wird nur eine Karte umgebaut, bekommt sie in KARTEN eine eigene, höhere fassung. Dann beginnt nur ihre Bestenliste neu
export const fassung=id=>KARTEN.find(k=>k.id===id)?.fassung||FASSUNG;
