// Karte „Feierabendstau“: Gelände, Fahrgefühl, Beläge, Orte und Verkehr. Autos, Laster, Brücken und Kleinkram stehen fertig gebaut in stau-daten.js
// (Bauplan: tools/karten/stau.mjs, danach „npm run karte stau“). Das Bild dazu macht stau-bild.js.
// Eine Autobahn führt steil den Berg hinunter, und alles steht. In der Mitte die A 365 mit Rettungsgasse, nördlich und südlich je eine Hochstraße,
// dazwischen Brücken, Tunnel, Raststätte und Maut, ganz außen Landstraße und Güterbahn.
import {PI,clamp,lerp,ease,frame,loop,mover,entpacken} from '../sim.js';
import daten from './stau-daten.js';
export const id='stau',titel='Feierabendstau',claim='Nichts geht mehr. Außer du. Rettungsgasse, Autodach oder Hochstraße?',size=[1440,740],mitte=[-58,0],los='Alle stehen. Du nicht!';
export const PHYS={thrust:20,jet:13,push:11,cruise:12,vmax:60,pad:54,kick:44,slope:.62,side:.25,turn:[1.35,2.8,12],hard:16.5,down:1.5,use:19,regen:29,bend:18,climb:.35,wind:.0032,druck:34,tief:-40,sprung:11.6,kante:1.35,decke:1};
export const DRAG={asphalt:.0088,streifen:.0094,kies:.0125,gras:.021,feld:.024,pflaster:.0098,dach:.0088};
/* ---------- Höhenprofil: steile und flache Stücke wechseln sich ab ---------- */
export const X0=-640,PX=62,NX=19,nodeX=i=>X0+PX*i;
const DROP=[9,14,7,16,15,6,13,16,11,5,10,16,14,6,15,14,15,8,2],Y=[DROP.reduce((a,b)=>a+b,0)];for(const d of DROP)Y.push(Y.at(-1)-d);
export const TOP=Y[0],bahn=x=>{const u=clamp((x-X0)/PX,0,NX-1e-9),i=Math.floor(u);return lerp(Y[i],Y[i+1],ease(u-i))};
/* ---------- Bauwerke, die auch das Gelände kennen muss ---------- */
export const A=27,LAND=232,GLEISE=[-231,-238],HB=8.5,HZ=[-108,108];              // halbe Breite der A 365, Landstraße, Bahngleise, halbe Breite und Lage der Hochstraßen
export const TUNNEL=[-212,-118],KREUZ=[96,124],UEBER=[-337,-323],MAUT=[318,336],BAU=[404,500],RAST=[-178,-28,132,212],VORSTADT=548,LUECKE=[[262,298],[-64,-38]];
export const KY=bahn(110)+9.5,UY=bahn(-330)+8.8;                                 // Fahrbahnhöhe Autobahnkreuz und Überführung
const st=(a,b,v)=>ease(clamp((v-a)/(b-a),0,1)),glatt=x=>{let s=0;for(let i=-4;i<=4;i++)s+=bahn(x+i*20);return s/9};
// Hochstraßen: folgen dem Berg nur grob, dadurch hängen sie mal tief, mal hoch über dem Tal
export const hoch=[x=>lerp(lerp(TOP,glatt(x)+16.5,st(-648,-470,x)),bahn(x),st(430,520,x)),x=>lerp(lerp(TOP,glatt(x)+15.5,st(-648,-500,x)),bahn(x),st(420,530,x))];
const HUEGEL=[[-560,62,46,9],[-520,-165,60,14],[-430,170,56,12],[-420,-62,30,5],[-270,-170,58,13],[-250,175,40,7],[-20,-64,34,8],[-30,-172,52,12],[40,66,30,6],[210,-176,60,14],[230,64,32,7],[250,172,56,13],[380,-62,30,6],[400,176,54,11],[450,-172,50,10],[-90,-172,36,-6],[330,-150,34,-5]];
export function ground(x,z){const a=Math.abs(z);let y=bahn(x);if(a<A)return y;
  const m=st(A+1,A+16,a)*st(8,26,Math.abs(z-LAND))*st(9,26,Math.abs(z+234.5));
  if(m>0){let h=0;for(const [q,r,s,v] of HUEGEL){const d=((x-q)*(x-q)+(z-r)*(z-r))/(s*s);if(d<1)h+=v*(1-d)*(1-d)}y+=h*m}
  // Tunnelberg
  if(x>TUNNEL[0]-16&&x<TUNNEL[1]+16&&a<104){const t=10*st(TUNNEL[0]-15,TUNNEL[0]+3,x)*(1-st(TUNNEL[1]-3,TUNNEL[1]+15,x))*st(A+1.4,A+4,a)*(1-st(58,103,a));y+=t}
  // Damm der querenden Autobahn: liegt so hoch wie ihre Brücke
  const q=Math.abs(x-110);if(q<44&&a>34&&a<214){const t=(1-st(15,43,q))*st(34,45.5,a)*(1-st(184,213,a));y=lerp(y,Math.max(y,KY),t)}
  // Rampen der Überführung
  const r=Math.abs(x+330);if(r<26&&a>36&&a<98){const t=(1-st(8,25,r))*st(36,45.5,a)*(1-st(56,97,a));y=lerp(y,Math.max(y,UY),t)}
  return y}
export const START={x:-712,z:0,y:TOP+13,h:PI/2},HOME={x:620,gate:595,w:8.6};
export const edge=frame(-765,650,-341,341,30);
export const SOLID=entpacken(daten.SOLID),RAMP=entpacken(daten.RAMP),ROUND=entpacken(daten.ROUND),PROP=entpacken(daten.PROP),CAN=entpacken(daten.CAN),PAD=entpacken(daten.PAD),BOTS=daten.BOTS;
/* ---------- Beläge, Orte, Namen ---------- */
// Ohren des Autobahnkreuzes: vier Kreise neben der Brücke
export const OHR=[[62,-70],[158,-70],[62,70],[158,70]].map(([x,z])=>[x,z,23]),ohr=(x,z)=>OHR.some(([a,b,r])=>{const d=(x-a)*(x-a)+(z-b)*(z-b);return d<(r+4.5)*(r+4.5)&&d>(r-4.5)*(r-4.5)});
export function soil(x,z){const a=Math.abs(z);if(x<X0-8)return'pflaster';if(x>VORSTADT)return a<9?'pflaster':'gras';if(a<17.2)return'asphalt';if(a<22)return'streifen';if(a<A)return'gras';
  if(Math.abs(z-LAND)<5)return'asphalt';if(Math.abs(z+234.5)<8)return'kies';if(a>42&&a<214&&Math.abs(x-110)<13)return'asphalt';if(Math.abs(x+330)<6.5&&a>42&&a<228)return'asphalt';if(ohr(x,z))return'asphalt';
  if(x>RAST[0]&&x<RAST[1]&&z>RAST[2]&&z<RAST[3])return'pflaster';if(z>LAND+8||z<-246||a>150&&(Math.floor((x+900)/70)+Math.floor((a)/50))%3===0)return'feld';return'gras'}
export const PLACE={dach:'Über die Autodächer',laster:'Lkw-Kolonne',gasse:'Rettungsgasse',nord:'Hochstraße Nord',sued:'Hochstraße Süd',luecke:'Brückenlücke übersprungen',tunnel:'Lichter-Tunnel',berg:'Über den Tunnelberg',kreuz:'Autobahnkreuz',ohr:'Einmal ums Ohr',ueber:'Überführung',maut:'Dach der Mautstation',rast:'Raststätte',tank:'Tankstellendach',zug:'Auf dem Güterzug',land:'Landstraße',weit:'Abgehoben',bau:'Ewige Baustelle'};
export function place(p){const {x,z,y}=p,a=Math.abs(z),f=ground(x,z),h=y-f;if(p.t<1.5||x<X0||x>VORSTADT)return'';
  for(const i of[0,1])if(Math.abs(z-HZ[i])<HB+1){const d=y-hoch[i](x);if(x>LUECKE[i][0]+6&&x<LUECKE[i][1]-6&&p.air&&d>-6)return'luecke';if(h>6&&d>-1&&d<5&&x>-560)return i?'sued':'nord'}
  if(p.air)return p.ab>2.5?'weit':'';
  if(x>TUNNEL[0]+8&&x<TUNNEL[1]-8&&a<A+30){if(h<7&&a<A)return'tunnel';if(y-bahn(x)>8.5)return'berg'}
  if(x>KREUZ[0]&&x<KREUZ[1]&&a<46&&h>7)return'kreuz';if(x>UEBER[0]&&x<UEBER[1]&&a<46&&h>7)return'ueber';if(x>MAUT[0]-1&&x<MAUT[1]+1&&a<31&&h>5.6)return'maut';
  if(a<17.5){if(h>3.3&&h<5)return'laster';if(h>1.15&&h<2.5)return'dach'}
  if(h<.5){if(z>4.6&&z<9&&x>-560&&x<300)return'gasse';if(x>BAU[0]&&x<BAU[1]&&z>9&&z<22)return'bau';if(ohr(x,z)&&Math.abs(x-110)>30)return'ohr';if(Math.abs(z-LAND)<5)return'land'}
  if(x>RAST[0]&&x<RAST[1]&&z>RAST[2]&&z<RAST[3])return h>5.2&&x>-100?'tank':h<.6?'rast':'';if(h>3&&Math.abs(z-GLEISE[0])<2.4)return'zug';return''}
export const area=(x,z)=>{const a=Math.abs(z);return x<X0-8?'Bürohügel':x>VORSTADT?'Vorstadt':z<-215?'Güterbahn':z>215?'Landstraße':x>RAST[0]&&x<RAST[1]&&z>RAST[2]?'Raststätte':Math.abs(x-110)<90&&a<100?'Kreuz Feierabend':a<A?'A 365':x<-250?'Bergwiesen':x<300?'Tal der Pendler':'Ortsrand'};
export const LABEL=[['Büro',-690,-46],['Zuhause',560,-34],['Tunnel',-165,-36],['Kreuz',110,-46],['Maut',327,46],['Raststätte',-100,176],['Güterzug',-180,-252],['Landstraße',300,262],['Überführung',-330,52]];
/* ---------- Was sich noch bewegt: Rettungswagen, Landstraße, S-Bahn ---------- */
export const CARS=[];{ const am=(k,pts,v,o,h,c,r)=>{const m=mover(k,loop(pts,v,o),h,c,r,pts);m.hang=true;CARS.push(m)};
  for(let k=0;k<5;k++)am('rettung',[[-560,6.8],[300,6.8],[300,-6.8],[-560,-6.8]],k===1?26:20,k/5+.03,2.5,[-1.6,0,1.6],1.05);
  for(let k=0;k<9;k++)am(k%4===2?'trecker':'pkw',[[-620,LAND+2.4],[530,LAND+2.4],[530,LAND-2.4],[-620,LAND-2.4]],15,k/9+(k%2)*.03,k%4===2?2.3:1.5,k%4===2?[-3,-1,1]:[-1,1],1.05);
  for(let k=0;k<2;k++)am('sbahn',[[-625,GLEISE[1]],[520,GLEISE[1]],[520,GLEISE[1]-7],[-625,GLEISE[1]-7]],24,k/2+.1,3.7,[-15,-12,-9,-6,-3,0,3,6,9,12,15],1.6)}
/* ---------- Schilderbrücken: x, Straße (0 A 365, 1 Nord, 2 Süd), Tafeln [Text, z, Breite, Farbe, Schrift] ---------- */
const LED=['#1c1720','#ffb02e'],BAUGELB=['#e6a93a','#2a1c2b'];
export const SCHILDER=[[-585,0,[['A 365   FEIERABEND 1,2 km',10.5,19],['STAUENDE: SONNTAG',-11,17,...LED]]],[-486,0,[['◀ Hochstraße Nord',-12,14],['▼ Rettungsgasse',4,12,'#e02b20'],['Hochstraße Süd ▶',16.6,12]]],[-272,0,[['Tunnel 100 m',10.8,12],['Bitte nicht hüpfen',-10.6,14,...LED]]],[-86,0,[['Raststätte ▶',14,14],['Noch 9 Folgen bis Zuhause',-10,21,...LED]]],[34,0,[['Kreuz Feierabend',10,16],['◀ Überstunden',-13,13]]],[226,0,[['Maut: 1 Bier',10,14],['HUPEN HILFT NICHT',-11,17,...LED]]],[392,0,[['Baustelle seit 1987',11,17,...BAUGELB],['Fertig: demnächst',-11,16,...BAUGELB]]],[536,0,[['Autobahnende   ▲ Zuhause',0,26]]],
  [-470,1,[['Nordspange',0,15.5]]],[190,1,[['Brücke gesperrt, Schwung holen',0,15.5,...BAUGELB]]],[380,1,[['Zuhause ▼',0,15.5]]],[-470,2,[['Abkürzung (inoffiziell)',0,15.5]]],[-130,2,[['Brücke gesperrt, Schwung holen',0,15.5,...BAUGELB]]],[360,2,[['Zuhause ▼',0,15.5]]]];
export const schild=(x,i)=>({y:i?hoch[i-1](x):bahn(x),z:i?HZ[i-1]:0,br:i?HB+.1:23.6,h:i?8.6:9.6}); // Höhe der Straße, Mitte, halbe Breite, Unterkante der Tafeln
