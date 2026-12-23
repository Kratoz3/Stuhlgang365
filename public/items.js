// Alles zum Anziehen. Spiel und Server benutzen dieselbe Liste.
export const LK=['cut','extra','hair','skin','shirt','chair','face','fit','seat','fuel'];
// Neue Einträge immer hinten anfügen: gespeichert wird die Nummer
export const OPT={cut:['Kurz','Lang','Dutt','Locken','Glatze','Irokese','Vokuhila','Afro','Antennen','Mönch'],extra:['Nichts','Käppi','Headset','Partyhut','Brille','Klorolle','Lampenschirm','Topfpflanze','Taube','Leitkegel','Nudelsieb','Propeller','Toaster','Kaffeetasse','Discokugel'],
 face:['Nichts','Schnauzer','Zwirbelbart','Vollbart','Clownsnase','Riesenaugen','Monokel','Gurkenmaske','Entenschnabel'],
 fit:['Krawatte','Hawaiihemd','Bademantel','Superheld','Strickpulli','Chefanzug','Banane','Dino'],
 seat:['Bürostuhl','Klo','Einkaufswagen','Omas Sessel','Gymnastikball','Badewanne','Goldthron','Gummiente'],
 fuel:['Feuerlöscher','Colaflasche','Laubbläser','Ketchup','Konfetti','Regenbogen'],
 skin:['#f0b48c','#ffd9bd','#c98a5e','#8d5a3a','#5a3626','#8cc474','#74b4e0'],hair:['#8a4a22','#2b1d1a','#e8b84a','#c9472b','#a39ca8','#d85f9c','#3fae98','#ece6dc'],shirt:['#fffaf0','#7cc7e8','#f3c23c','#e07aa8','#4a4060','#6cab72','#e0793f'],chair:['#3f8f86','#e0793f','#7a2f4a','#4a6fb5','#38324a','#e7b13a','#e58ab4','#f4efe6']};
// Belohnungen gibt es nur für Läufe, die schneller sind als der Praktikant. d = so viele Tage in Folge ihn schlagen, a = besondere Leistung
export const LOCK={extra:{12:{d:2},13:{a:'bot'},14:{d:30}},fit:{5:{a:'boss'},6:{d:10},7:{d:14}},seat:{5:{d:5},6:{d:7},7:{d:21}},fuel:{3:{d:3},4:{d:7},5:{a:'ways'}}};
export const FEAT={bot:'Praktikant schlagen',ways:'alle Orte einer Karte an einem Tag entdecken und dort den Praktikanten schlagen',boss:'den Chef 10-mal umfahren, es zählen nur Läufe, in denen du den Praktikanten schlägst'};
// Gehört das Teil jemandem mit diesem Fortschritt? prog = {max, boss, bot, ways}
export const owns=(prog,k,i)=>{const l=LOCK[k]?.[i];return !l||(l.d?prog.max>=l.d:l.a==='boss'?prog.boss>=10:prog[l.a]>0)};
