// Karte „Geschrumpft“: Gelände, Fahrgefühl, Beläge, Orte und Verkehr. Bücher, Lineale, Klötze und Kleinkram stehen fertig gebaut in geschrumpft-daten.js
// (Bauplan: tools/karten/geschrumpft.mjs, danach „npm run karte geschrumpft“). Das Bild dazu macht geschrumpft-bild.js.
// Der Fahrer ist gut einen Zentimeter groß, ein Zentimeter im Zimmer sind etwa 1,6 Einheiten. Es geht vom Aktenschrank über den schrägen Zeichentisch,
// die Kuscheldecke und den Spielteppich bis zum Haus auf der grünen Bauplatte.
import {PI,TAU,clamp,lerp,ease,sin,cos,frame,loop,mover,entpacken} from '../sim.js';
import daten from './geschrumpft-daten.js';
export const id='geschrumpft',titel='Geschrumpft',claim='Klein wie eine Reißzwecke. Finde deinen Weg durchs Riesenzimmer!',size=[1440,740],mitte=[-58,0],los='Du bist geschrumpft. Ab nach Hause!';
export const PHYS={thrust:20,jet:13,push:11,cruise:12,vmax:60,pad:54,kick:44,slope:.62,side:.25,turn:[1.35,2.8,12],hard:16.5,down:1.5,use:19,regen:29,bend:18,climb:.35,wind:.0032,druck:34,tief:-40,sprung:11.6,kante:1.35,decke:1};
export const DRAG={metall:.0088,papier:.0092,tisch:.0088,decke:.0122,teppich:.0112,strasse:.0096,rennbahn:.0084,diele:.0088,platte:.0105,kaffee:.0082,dach:.0088},GRIP={kaffee:.3};
/* ---------- Höhenprofil ---------- */
export const X0=-640,TISCH=[-470,-120],DECKE=[-120,70],TEPPICH=[70,400],PLATTE=548;
const N=[[-640,232],[-598,224],[-556,208],[-512,199],[-470,190],[-120,128],[-86,116],[-46,106],[-8,92],[32,83],[70,72],[400,12],[450,8],[500,3],[548,0]];
export const TOP=N[0][1];
export const bahn=x=>{if(x<=N[0][0])return TOP;for(let i=1;i<N.length;i++)if(x<N[i][0]){const [a,u]=N[i-1],[b,v]=N[i],t=(x-a)/(b-a);return lerp(u,v,b-a>200?t:ease(t))}return 0};
const st=(a,b,v)=>ease(clamp((v-a)/(b-a),0,1));
// Falten der Decke: quer zur Fahrt, dadurch hebt man auf jeder ab
export const falte=(x,z)=>{const m=st(-116,-92,x)*(1-st(44,68,x));return m>0?m*3*(.5-.5*cos(TAU*(x+118+z*.09+5*sin(z*.021))/46)):0};
const KISSEN=[[130,-268,62,20],[215,-292,50,15],[300,-262,54,14],[-30,262,60,17],[60,292,52,14],[-70,-292,44,12],[330,278,46,9]];
export function ground(x,z){let y=bahn(x)+falte(x,z);for(const [q,r,s,v] of KISSEN){const d=((x-q)*(x-q)+(z-r)*(z-r))/(s*s);if(d<1)y+=v*(1-d)*(1-d)}return y}
/* ---------- Bauwerke, die Plan, Bild und Bauplan gemeinsam brauchen ---------- */
export const TASTEN=[-430,-250,24,92],LAPTOP=[-216,-164,-120,34],TASSE=[-300,-46,9,16],FLECK=[-268,-50,24],REGAL=[-640,-236,-192,-160],RZ=-176,LUECKE=[-424,-396],MZ=108,MLUECKE=[196,222],KATZE=[-96,34,-196,-150];
export const HR=x=>lerp(TOP,TOP-40,(x-X0)/404);                                               // Regalbrett
export const HS=x=>{const t=clamp((x+236)/140,0,1);return lerp(HR(-236),ground(-96,-173)+7.1,.35*t+.65*ease(t))};      // Schal: endet auf dem Rücken der Katze
export const HM=x=>x<70?lerp(bahn(-150)-.05,100,(x+150)/220):x<222?lerp(100,70,(x-70)/152):lerp(66,bahn(352)+.2,(x-222)/130); // Murmelbahn
export const START={x:-712,z:0,y:TOP+13,h:PI/2},HOME={x:620,gate:595,w:8.6};
export const edge=frame(-765,650,-341,341,30);
export const SOLID=entpacken(daten.SOLID),RAMP=entpacken(daten.RAMP),ROUND=entpacken(daten.ROUND),PROP=entpacken(daten.PROP),CAN=entpacken(daten.CAN),PAD=entpacken(daten.PAD),BOTS=daten.BOTS;
/* ---------- Beläge, Orte, Namen ---------- */
// Straßen, die auf den Spielteppich gedruckt sind: [x0,x1,z0,z1]
export const WEGE=[[84,396,-60,-48],[84,396,52,64],[150,162,-330,330],[272,284,-330,330],[84,396,196,208],[84,396,-222,-210],[388,398,-330,330]];
export const druck=(x,z)=>WEGE.some(q=>x>q[0]&&x<q[1]&&z>q[2]&&z<q[3]);
export const RB=11.5; // halbe Breite der Rennbahn
export function soil(x,z){if(x<X0)return'metall';if(x<TISCH[0])return'papier';if(x<TISCH[1])return(x-FLECK[0])**2+(z-FLECK[1])**2*1.5<FLECK[2]**2?'kaffee':'tisch';if(x<DECKE[1])return'decke';if(Math.abs(z)<RB&&x<556)return'rennbahn';if(x<TEPPICH[1])return druck(x,z)?'strasse':'teppich';return x<PLATTE?'diele':'platte'}
export const PLACE={schub:'Schubladentreppe',ordner:'Ordner-Rutsche',regal:'Oben auf dem Regal',schal:'Schal-Rutsche',taste:'Tastatur',lineal:'Lineal-Brücke',laptop:'Laptop-Schanze',kaffee:'Kaffeefleck',domino:'Bücher-Domino',katze:'Schlafende Katze',falten:'Faltengebirge',murmel:'Murmelbahn',luecke:'Murmelbahn-Lücke übersprungen',bruecke:'Holzbrücke',klotz:'Klötzchenstadt',karten:'Kartenhaus',steine:'Stecksteine',socke:'Sockentunnel',weit:'Abgehoben'};
export function place(p){const {x,z,y}=p,a=Math.abs(z),h=y-ground(x,z);if(p.t<1.5||x<X0||x>PLATTE)return'';
  if(Math.abs(z-MZ)<10&&x>MLUECKE[0]+5&&x<MLUECKE[1]-5&&p.air&&y>HM(x)-6)return'luecke';
  if(p.air)return p.ab>2.4?'weit':x>-122&&x<-96&&a<40&&h>10?'laptop':'';
  if(x<-476){if(z>-141&&z<-75&&h>3)return'schub';if(z>83&&z<133&&h>6)return'ordner'}
  if(z<-159&&z>-193&&h>6&&x<-236)return'regal';if(z<-168&&z>-190&&h>7.4&&x<-104)return'schal';
  if(x>TASTEN[0]&&x<TASTEN[1]&&z>TASTEN[2]&&z<TASTEN[3]&&h>2.4)return'taste';if(x>-470&&x<-190&&z<-105&&z>-123&&h>7)return'lineal';
  if(x<TISCH[1]&&h<.5&&(x-FLECK[0])**2+(z-FLECK[1])**2*1.5<FLECK[2]**2)return'kaffee';if(x>-440&&x<-150&&z>179&&z<227&&h>2)return'domino';
  if(x>KATZE[0]&&x<KATZE[1]&&z>KATZE[2]&&z<KATZE[3]&&h>4)return'katze';if(x>-70&&x<30&&a<90&&h<.5)return'falten';
  if(Math.abs(z-MZ)<7&&x>-90&&x<330&&h>5)return'murmel';if((Math.abs(x-92)<9||Math.abs(x-380)<9)&&z>-132&&z<-110&&h>5)return'bruecke';
  if(x>180&&x<345&&z>16&&z<86&&h>4)return'klotz';if(x>226&&x<322&&z<-24&&z>-50&&h>4)return'karten';if(x>86&&x<390&&z>158&&z<190&&h>2.4)return'steine';if(x>432&&x<498&&z<-124&&z>-146&&h<2)return'socke';return''}
export const area=(x,z)=>x<X0?'Aktenschrank':x<TISCH[0]?'Papierkram':x<TISCH[1]?(z<-158?'Bücherregal':'Zeichentisch'):x<DECKE[1]?'Kuscheldecke':x<TEPPICH[1]?(z<-240?'Kissenberge':'Spielteppich'):x<PLATTE?'Dielenboden':'Bauplatte';
export const LABEL=[['Aktenschrank',-690,-60],['Zuhause',560,-34],['Tastatur',-340,58],['Regal',-440,-176],['Lineal',-330,-114],['Katze',-30,-173],['Murmelbahn',90,108],['Eisenbahn',236,-121],['Saugroboter',470,60]];
/* ---------- Was sich bewegt: Spielzeugeisenbahn, Rennautos, Murmeln, Saugroboter ---------- */
// Schienenoval mit runden Ecken
export const OVAL=(()=>{const L=[],r=24;for(const [x,z,w] of[[364,-126,-PI/2],[364,-116,0],[108,-116,PI/2],[108,-126,PI]])for(let i=0;i<=6;i++){const a=w+i/6*PI/2;L.push([x+cos(a)*r,z+sin(a)*r])}return L})();
export const CARS=[];{ const am=(k,pts,v,o,h,c,r)=>{const m=mover(k,loop(pts,v,o),h,c,r,pts);m.hang=true;CARS.push(m)};
  // Zwei Züge: Lok und vier Wagen, jeder biegt für sich ab
  const U=OVAL.reduce((q,p,i)=>{const n=OVAL[(i+1)%OVAL.length];return q+Math.sqrt((n[0]-p[0])**2+(n[1]-p[1])**2)},0);for(let j=0;j<2;j++)for(let k=0;k<5;k++)am(k?'wagen':'lok',OVAL,17,j*.5+.1-k*8.4/U,k?4.4:5.6,[-2.2,0,2.2],1.7);
  for(let k=0;k<4;k++)am('flitzer',[[84,-5.4],[540,-5.4],[540,5.4],[84,5.4]],k&1?34:27,k/4+.06,1.7,[-1.6,0,1.6],1.1);
  am('robo',[[424,-78],[524,-78],[524,78],[424,78]],11,.22,5,[0],9);
  for(let k=0;k<5;k++){const L=470,zm=(k-2)*1.7;CARS.push(mover('murmel',t=>{const s=(t*21+k*L/5)%L,x=-140+s,l=x>MLUECKE[0]&&x<MLUECKE[1]?4*(x-MLUECKE[0])*(MLUECKE[1]-x)/676*3:0;return{x,z:MZ+zm*sin(x*.06),y:HM(x)+l,vx:21,vz:0,dx:1,dz:0}},3,[0],1.45,[[-140,MZ-5],[330,MZ+5]]))}}
