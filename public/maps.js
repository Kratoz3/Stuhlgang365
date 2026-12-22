// Die Karten. Jede hat sieben Räume: Start, enge Kurven, Abfahrt, breiter Raum mit Sprung, dunkle Kurven, Halle mit Absprung, Straße nach Hause.
// parts: [Länge, Drehung in Grad (+ = links), Gefälle in m]. gap: Abstand der Hindernisreihen, from/to: Beginn und Ende der Reihen im Raum.
// sides: Seitenräume, at = [Öffnung, Trennwand von, bis, wieder zusammen]. decks: erhöhte Bahnen, at = [Beginn, Rampenlänge, Ende]. side 'r' = täglich ausgelost.
// Achtung: Änderungen an Maßen oder Reihenfolge machen alte Läufe ungültig. Danach "npm run strecken".
const STREET={id:'street',name:'Straße',hw:7.6,top:0,out:1,fog:'#f49a72',light:1,a:'#574f63',b:'#544c60',wall:'#6b5570',base:'#e9dccb',gap:31,from:60,set:['car','car','bin','scooter']};
const TRUCK={id:'truck',room:6,at:[88,7,110],side:'r',hw:1.4,h:1.5,k:.6,boost:42,style:'truck'};
export const MAPS={
 office:{name:'Büro',claim:'Vom siebten Stock auf die Couch.',tease:'das Büro',sky:['#ff9a63','#ffd08a','#c77aa0','#fff0bd'],houses:['#b8596a','#d9785a','#8a4d6b','#e59a6a'],back:'#f0a05f',
  signs:[['7',0,30,1,2.6,2.6,2.6,'','#e0793f'],['6',2,5,1,2.6,2.6,2.6,'','#ffe3c4'],['4',2,38,1,2.6,2.6,2.6,'','#ffe3c4'],['2',2,74,1,2.6,2.6,2.6,'','#ffe3c4'],['Noch 1 Stock',2,111,1,2.6,4,1.1,'','#ffe3c4'],['Heute: Gemüseauflauf',3,30,-1,2.7,6,1.2,'#2a3b38','#fff6e6']],split:['chute','rail'],
  rooms:[
   {id:'office',name:'Großraumbüro',hw:6.4,top:4.8,fog:'#f2c79a',light:1,a:'#3f9388',b:'#388377',wall:'#f7e8cf',base:'#e0793f',gap:29,from:58,win:[-1],set:['desk','desk','desk','plant','copier','boss'],parts:[[60,0,0],[45,26,0],[45,-26,0],[30,0,0]]},
   {id:'hall',name:'Flur',hw:4.3,top:4.6,fog:'#f3dcb8',light:1,a:'#d8b98c',b:'#cdac7c',wall:'#fbf0dc',base:'#3f8f86',gap:30,wet:1,doors:1,set:['copier','plant','cooler','cart','box','boss'],parts:[[20,0,0],[48,62,0],[24,0,0],[52,-72,0],[24,0,0]]},
   {id:'stairs',name:'Treppenhaus',hw:4.6,top:6,steps:1,fog:'#e59a78',light:.95,a:'#c9beb2',b:'#a99d92',wall:'#e2714f',base:'#8f2f22',gap:0,parts:[[10,0,0],[22,0,8],[14,18,0],[22,0,8],[14,-18,0],[22,0,8],[12,0,0]]},
   {id:'canteen',name:'Kantine',hw:6.6,top:5.2,fog:'#f6d9a0',light:1.05,a:'#fff1cf',b:'#f0b63f',wall:'#8fc7b0',base:'#fff6e6',gap:29,wet:1,win:[1],set:['table','table','trolley','table','boss'],parts:[[40,0,0],[50,-24,0],[50,30,0],[24,0,0]]},
   {id:'server',name:'Serverraum',hw:4.5,top:4.6,fog:'#1c2b4d',light:.62,a:'#33496f',b:'#2b3e61',wall:'#243659',base:'#48d6c2',lamp:'#7fd9ff',ceil:'#1b2948',deco:'led',gap:31,set:['rack','rack','box','cart'],parts:[[22,0,0],[38,46,0],[20,0,0],[40,-56,0],[24,0,0]]},
   {id:'lobby',name:'Empfang',hw:7,top:8,fog:'#f7c08c',light:1.08,a:'#f0e6d6',b:'#e0d2bd',wall:'#b9543c',base:'#5b2436',gap:30,to:30,win:[-1,1],set:['sofa','plant','desk2','boss'],parts:[[104,0,0]]},
   {...STREET,parts:[[3,0,7],[230,0,0]]}],
  sides:[
   {id:'boss',name:'Chefbüro',room:1,side:1,at:[84,100,136,152],W:6.4,top:3.5,boost:41,pane:'glass',fa:'#8f2f3a',fb:'#842a36',wall:'#b27646',base:'#5b2a1c',put:[['desk2',17,1.65,0],['boss',27,1.3,1],['plant',4,.5,0]]},
   {id:'chute',name:'Müllrutsche',room:2,side:-1,at:[22,46,84,98],W:3.6,top:3.5,boost:58,stick:1,fa:'#b9c3c9',fb:'#b0bac1',wall:'#66757e',base:'#f3c23c'},
   {id:'kitchen',name:'Küche',room:3,side:-1,at:[88,102,136,150],W:5.2,top:3.5,boost:46,fa:'#e9f1ee',fb:'#c9dcd7',wall:'#dfe9e6',base:'#5f8f8a',put:[['trolley',13,.85,0],['trolley',26,.85,1]]}],
  decks:[{id:'table',room:0,at:[92,6,122],side:'r',hw:1.35,h:1,k:.62,boost:0,style:'table'},{id:'rail',room:2,at:[39,6,82],side:1,in:1.05,hw:.55,h:.85,k:0,boost:55,stick:1,style:'rail'},{id:'racks',room:4,at:[54,7,84],side:'r',hw:1.2,h:1.1,k:.4,boost:0,style:'racks'},TRUCK],
  jump:{room:3,row:1,kind:'table'},cans:[[2,66,-6.6],[2,20,0]],front:{col:'#c96a4b',low:'#a94f3a',glass:'glass'},
  ways:{table:'Konferenztisch',boss:'Chefbüro',chute:'Müllrutsche',rail:'Geländer',jump:'Tischsprung',kitchen:'Küche',racks:'Serverschränke',truck:'Autotransporter'}},

 site:{name:'Baustelle',claim:'Vom Rohbau auf die Couch.',tease:'die Baustelle',sky:['#ffe0b0','#f6ecd6','#5fa8d6','#fffbe0'],sun:[20,120,.25],houses:['#d08a62','#c4745a','#7a8ba0','#e0b27c'],dark:'#5a6b80',ground:'#cbb59a',back:'#a39d93',
  signs:[['Helmpflicht!',0,40,1,2.6,4,1,'#f3c23c','#2a1c2b'],['Eltern haften für ihre Chefs',0,84,-1,2.6,6,.9,'#fff6e6','#e02b20'],['Nicht runtergucken',1,40,-1,3.3,5,.8,'#e8622a','#fff6e6'],['Tunnel fertig: bald',4,60,1,2.2,4.6,.8,'#f3c23c','#2a1c2b']],split:['chute','plank'],
  rooms:[
   {id:'shell',name:'Rohbau',hw:6.4,top:4.7,fog:'#ecc79a',light:1,a:'#b3ada4',b:'#a8a299',wall:'#c4beb4',base:'#8d877e',ceil:'#97918a',gap:29,from:58,win:[-1,1],deco:'pillars',set:['bricks','cement','mixer','barrow','foreman','bricks'],parts:[[60,0,0],[45,-24,0],[45,24,0],[30,0,0]]},
   {id:'scaffold',name:'Gerüst',hw:4.2,top:0,open:'scaffold',fog:'#f7c391',light:1.1,a:'#d3a266',b:'#c49255',wall:'#c9ced3',base:'#e8622a',gap:30,set:['bricks','cement','tools','foreman','cone'],parts:[[18,0,0],[46,-58,0],[22,0,0],[50,66,0],[24,0,0]]},
   {id:'ramp',name:'Erdrampe',hw:5,top:0,open:'earth',fog:'#e9a876',light:1.02,a:'#a5714a',b:'#99673f',wall:'#8a5735',base:'#6f4429',gap:0,parts:[[10,0,0],[26,0,9],[16,-16,0],[26,0,9],[16,16,0],[10,0,0]]},
   {id:'pit',name:'Baugrube',hw:7,top:0,open:'earth',fog:'#eeb07c',light:1.05,a:'#b98455',b:'#ad794b',wall:'#96603b',base:'#704529',gap:30,wet:1,set:['pipes','sand','cone','foreman','sand'],parts:[[44,0,0],[50,28,0],[50,-30,0],[24,0,0]]},
   {id:'tunnel',name:'Tunnel',hw:4.4,top:4.4,fog:'#3b2c2a',light:.66,a:'#5f5854',b:'#56504c',wall:'#6d6561',base:'#e8622a',lamp:'#ffb45c',ceil:'#4a4441',deco:'ribs',gap:31,set:['gen','pipes','barrow','cone'],parts:[[20,0,0],[42,-52,0],[20,0,0],[42,56,0],[22,0,0]]},
   {id:'yard',name:'Containerdorf',hw:7,top:0,open:'container',fog:'#f3b487',light:1.08,a:'#b9a48d',b:'#ae9981',wall:'#4a7fa5',base:'#3b3340',gap:30,to:30,set:['dixi','sand','mixer','foreman'],parts:[[108,0,0]]},
   {...STREET,parts:[[3,0,6],[230,0,0]]}],
  sides:[
   {id:'gap',name:'Durchbruch',room:1,side:-1,at:[80,96,130,146],W:5.4,top:3.6,boost:44,pane:'board',fa:'#a8a299',fb:'#9c968d',wall:'#b5543c',base:'#7e3526',put:[['bricks',14,.95,0],['cement',25,.85,1]]},
   {id:'chute',name:'Schuttrutsche',room:2,side:1,at:[22,46,82,96],W:3.6,top:3.5,boost:58,stick:1,fa:'#f0b23c',fb:'#e6a62e',wall:'#d48f1e',base:'#3b3340'},
   {id:'pipe',name:'Betonrohr',room:3,side:1,at:[88,102,138,152],W:4.4,top:3.7,boost:50,fa:'#b9b4ab',fb:'#aea99f',wall:'#a39d93',base:'#8d877e'}],
  decks:[{id:'beam',room:0,at:[92,6,124],side:'r',hw:1.05,h:1.1,k:.6,boost:0,style:'beam'},{id:'plank',room:2,at:[40,6,80],side:-1,in:1.05,hw:.6,h:.85,k:0,boost:54,stick:1,style:'rail'},{id:'belt',room:4,at:[50,7,86],side:'r',hw:1.15,h:1.1,k:.4,boost:46,style:'belt'},TRUCK],
  jump:{room:3,row:1,kind:'pipes'},cans:[[2,64,7],[2,20,0]],front:{col:'#d9a441',low:'#8a5735',glass:'fence'},
  ways:{beam:'Stahlträger',gap:'Durchbruch',chute:'Schuttrutsche',plank:'Laufsteg',jump:'Rohrsprung',pipe:'Betonrohr',belt:'Förderband',truck:'Autotransporter'}},

 market:{name:'Supermarkt',claim:'Von der Kasse auf die Couch.',tease:'den Supermarkt',sky:['#ff9f8a','#c98ac0','#4a4a92','#fff2d0'],sun:[15,112,-.2],houses:['#7a5a8c','#9a6a8a','#54497e','#b0788a'],dark:'#3a3260',ground:'#a893a6',back:'#e9d7c0',
  signs:[['Kasse 3 schließt',0,34,-1,2.7,4.4,1,'#d9382c','#fff6e6'],['2 für 3!',0,88,-1,2.7,3.4,1.2,'#f3c23c','#d9382c'],['Nudeln, max. 40 pro Person',1,44,1,3.7,6,.7,'#7a2f4a','#fff6e6'],['Eis, Eis, Baby Spinat',3,40,-1,4.1,6,.8,'#2f7fa3','#fff6e6'],['Nur für Personal',4,14,1,5.4,4.4,.8,'#f0b23c','#2a1c2b']],split:['chute','rail'],
  rooms:[
   {id:'tills',name:'Kassen',hw:6.6,top:4.8,fog:'#f6e3c4',light:1.12,a:'#f4efe6',b:'#e4ddd0',wall:'#fff8ec',base:'#d9382c',gap:29,from:58,win:[1],set:['basket','cart2','customer','stand','cart2'],parts:[[58,0,0],[42,20,0],[46,-28,0],[30,0,0]]},
   {id:'aisle',name:'Süßwaren',hw:4.3,top:4.6,fog:'#f7dcc0',light:1.08,a:'#efe7da',b:'#e2d9ca',wall:'#e9b3c4',base:'#7a2f4a',deco:'shelves',gap:30,wet:1,set:['cart2','pyramid','customer','pallet','manager'],parts:[[20,0,0],[46,-60,0],[26,0,0],[48,64,0],[24,0,0]]},
   {id:'escalator',name:'Rolltreppe',hw:4.6,top:6,steps:1,fog:'#c8d3da',light:1,a:'#9aa5ad',b:'#8b969e',wall:'#dfe6ea',base:'#3b4a55',gap:0,parts:[[10,0,0],[30,0,10],[18,0,0],[30,0,10],[14,0,0]]},
   {id:'cold',name:'Kühlregale',hw:6.8,top:5,fog:'#cfe6f0',light:1.08,a:'#e3f1f6',b:'#cfe4ec',wall:'#a9cfdf',base:'#2f7fa3',lamp:'#e8fbff',ceil:'#b7ccd6',deco:'fridge',gap:29,wet:1,set:['freezer','freezer','pallet','customer','manager'],parts:[[42,0,0],[50,26,0],[50,-28,0],[24,0,0]]},
   {id:'store',name:'Lager',hw:4.8,top:6.4,fog:'#5a4334',light:.78,a:'#8d8378',b:'#82786d',wall:'#6b5a4b',base:'#f0b23c',lamp:'#ffe2a8',ceil:'#4d4036',deco:'storage',gap:31,set:['pallet','box','forklift','pallet'],parts:[[22,0,0],[40,48,0],[20,0,0],[40,-54,0],[24,0,0]]},
   {id:'dock',name:'Laderampe',hw:7,top:7.5,fog:'#f1bd8c',light:1.02,a:'#b7afa3',b:'#aca497',wall:'#8fa3a8',base:'#f0b23c',gap:30,to:30,set:['forklift','pallet','pallet','manager'],parts:[[104,0,0]]},
   {...STREET,name:'Parkplatz',set:['car','car','cart2','bin'],parts:[[3,0,6],[230,0,0]]}],
  sides:[
   {id:'drinks',name:'Getränkemarkt',room:1,side:-1,at:[84,100,134,150],W:6,top:3.6,boost:41,pane:'glass',fa:'#cbd9c4',fb:'#bccdb4',wall:'#5f8f5a',base:'#2f5a3a',put:[['pallet',14,.9,0],['customer',25,1.2,1]]},
   {id:'chute',name:'Leergutrutsche',room:2,side:1,at:[20,44,80,94],W:3.6,top:3.5,boost:58,stick:1,fa:'#8fd0a8',fb:'#82c49b',wall:'#3f8f6a',base:'#f3c23c'},
   {id:'freeze',name:'Kühlhaus',room:3,side:1,at:[86,100,136,150],W:5,top:3.6,boost:47,fa:'#f2fbff',fb:'#dff2fa',wall:'#bfe0ee',base:'#5fa8c7',put:[['pallet',13,.9,0],['pallet',26,.9,1]]}],
  decks:[{id:'till',room:0,at:[90,6,122],side:'r',hw:1.25,h:.95,k:.6,boost:42,style:'belt'},{id:'rail',room:2,at:[38,6,78],side:-1,in:1.05,hw:.55,h:.85,k:0,boost:55,stick:1,style:'rail'},{id:'pallets',room:4,at:[54,7,86],side:'r',hw:1.2,h:1.1,k:.4,boost:0,style:'pallets'},TRUCK],
  jump:{room:3,row:1,kind:'freezer'},cans:[[2,62,6.6],[2,20,0]],front:{col:'#e9e2d3',low:'#c9bfae',glass:'strips'},
  ways:{till:'Kassenband',drinks:'Getränkemarkt',chute:'Leergutrutsche',rail:'Handlauf',jump:'Truhensprung',freeze:'Kühlhaus',pallets:'Palettenweg',truck:'Autotransporter'}}
};
// Reihenfolge der Tage. Neue Karten hinten anhängen und danach "npm run strecken" ausführen.
export const ORDER=['office','site','market'];
// Hindernisse: hs = halbe Länge, hx = halbe Breite, h = Höhe
export const KIND={desk:[.65,1.15,1.15],plant:[.5,.5,1.8],copier:[.55,.7,1.3],cooler:[.35,.35,1.6],cart:[.8,.5,1.2],boss:[.4,.5,1.9],table:[.95,.95,.85],trolley:[.55,.8,1.8],rack:[.6,1,2.4],box:[.6,.7,1.25],sofa:[.6,1.3,.95],desk2:[.7,1.6,1.2],car:[2.1,1,1.45],bin:[.4,.4,1.1],scooter:[.8,.3,1.2],
 bricks:[.6,.8,1.15],cement:[.6,.7,.95],mixer:[.7,.7,1.7],barrow:[.9,.45,1],foreman:[.4,.5,1.9],tools:[.45,.8,.95],cone:[.35,.35,.95],pipes:[.7,1.05,.9],sand:[1.1,1.25,1],gen:[.6,.9,1.35],dixi:[.65,.65,2.4],
 basket:[.4,.4,1.1],cart2:[.8,.45,1.15],customer:[.4,.5,1.8],stand:[.45,.7,1.8],pyramid:[.8,.8,1.7],pallet:[.7,.75,1.35],manager:[.4,.5,1.9],freezer:[.6,.95,.95],forklift:[1.15,.7,2.1]};
// Sprüche nach einem Crash: [Überschrift, Text]
export const LINES={desk:['Schreibtisch','Der war höhenverstellbar. Du nicht.'],plant:['Büropflanze','Sie lebt noch. Knapp.'],copier:['Papierstau','Der Kopierer hat gewonnen.'],cooler:['Wasserspender','Immerhin viel getrunken heute.'],cart:['Putzwagen','Und es war frisch gewischt.'],boss:['Der Chef','„Hätten Sie noch kurz Zeit?“'],table:['Mahlzeit','Der Gemüseauflauf klebt überall.'],trolley:['Tablettwagen','Bitte abräumen.'],rack:['Server down','Haben Sie es mit einem Neustart versucht?'],box:['Umzugskarton','Voll mit Aktenordnern, natürlich.'],sofa:['Besuchersofa','So war „Platz nehmen“ nicht gemeint.'],desk2:['Empfang','Bitte erst anmelden.'],car:['Dienstwagen','Das gibt eine Mail an alle.'],bin:['Mülltonne','Falsch getrennt.'],scooter:['E-Roller','Wer stellt die auch immer so hin?'],
 bricks:['Ziegelsteine','Stein auf Stein, du mittendrin.'],cement:['Zementsäcke','Das wird jetzt hart.'],mixer:['Betonmischer','Bitte gut durchrühren.'],barrow:['Schubkarre','Zwei Fahrzeuge, ein Unfall.'],foreman:['Der Polier','„Ohne Helm? Echt jetzt?“'],tools:['Werkzeugkiste','Der 13er fehlt trotzdem.'],cone:['Leitkegel','Der stand da aus Gründen.'],pipes:['Rohre','Lange Leitung heute.'],sand:['Sandhaufen','Weich gelandet. Fast.'],gen:['Generator','Jetzt ist der Strom weg.'],dixi:['Besetzt!','Da war noch jemand drin.'],
 basket:['Einkaufskörbe','Den Rest bitte ins Netz.'],cart2:['Einkaufswagen','Und der Euro ist auch weg.'],customer:['Die Kundschaft','„Entschuldigung, ich stand hier an!“'],stand:['Sonderangebot','Heute zwei Beulen zum Preis von einer.'],pyramid:['Dosenpyramide','Drei Stunden Arbeit. Dahin.'],pallet:['Palette','Wareneingang bestätigt.'],manager:['Der Filialleiter','„Einmal wischen in Gang vier!“'],freezer:['Tiefkühltruhe','Eiskalt erwischt.'],forklift:['Gabelstapler','Der hatte Vorfahrt.']};
// Alle, bei denen der Spruch „in den Chef gekracht“ gilt
export const CHEFS=['boss','foreman','manager'];
