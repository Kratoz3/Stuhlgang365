// Karte „Bergstadt“: Gelände, Fahrgefühl, Beläge, Orte und Verkehr. Häuser, Rampen und Kleinkram stehen fertig gebaut in bergstadt-daten.js
// (Bauplan: tools/karten/bergstadt.mjs, danach „npm run karte bergstadt“). Das Bild dazu macht bergstadt-bild.js.
// Ein Straßenraster an einem steilen Berg. Jeder Häuserblock besteht aus schmalen Häusern mit flachen Dächern, auf denen man fahren kann:
// Terrassen beginnen auf Höhe der oberen Straße, normale Häuser erreicht man mit einem Sprung, Türme nur von oben.
import {PI,clamp,lerp,ease,rng,frame,loop,mover,entpacken} from '../sim.js';
import daten from './bergstadt-daten.js';
export const id='bergstadt',titel='Bergstadt',claim='Büro auf dem Gipfel, Couch am Hafen. Straße oder Dach, du entscheidest.',size=[1440,740],mitte=[-58,0],los='Runter zum Hafen';
export const PHYS={thrust:20,jet:13,push:11,cruise:12,vmax:60,pad:54,kick:44,slope:.62,side:.25,turn:[1.35,2.8,12],hard:16.5,down:1.5,use:19,regen:29,bend:18,climb:.35,wind:.0032,druck:34,tief:-40,sprung:11.6,kante:1.35};
export const DRAG={asphalt:.0088,gehweg:.0094,pflaster:.0102,treppe:.0125,gras:.0165,hafen:.0092,dach:.0088};
/* ---------- Gelände: Höhen an den Kreuzungen, dazwischen weiche Bögen ---------- */
export const X0=-640,Z0=-330,PX=62,PZ=66,NX=19,NZ=10,BX=8,BZ=9;                       // Raster, halbe Breite der Quer- und der Längsstraßen
export const nodeX=i=>X0+PX*i,nodeZ=j=>Z0+PZ*j;
const DROP=[8,15,12,17,14,5,15,17,9,4,13,12,16,9,17,12,15,8,3],HILL=[[8,2,3.1,34],[6,8,2.7,-16],[13,8,2.8,12],[3,1,2.2,8],[15,5,2.2,-6]];
export const H=(()=>{const R=rng(815),L=[];let h=DROP.reduce((a,b)=>a+b,0);for(let i=0;i<=NX;i++){const row=[];for(let j=0;j<=NZ;j++){let y=h;for(const [a,b,r,q] of HILL){const d=((i-a)*(i-a)+(j-b)*(j-b))/(r*r);if(d<1)y+=q*(1-d)*(1-d)}if(i>1&&i<17)y+=(R()-.5)*3.4;row.push(i===NX?0:Math.round(y*10)/10)}L.push(row);h-=DROP[i]||0}return L})();
export function ground(x,z){const u=clamp((x-X0)/PX,0,NX-1e-9),v=clamp((z-Z0)/PZ,0,NZ-1e-9),i=Math.floor(u),j=Math.floor(v),a=ease(u-i),b=ease(v-j);return lerp(lerp(H[i][j],H[i+1][j],a),lerp(H[i][j+1],H[i+1][j+1],a),b)}
export const TOP=H[0][5];const g=ground;
export const START={x:-712,z:0,y:TOP+13,h:PI/2},HOME={x:620,gate:595,w:8.6};
export const edge=frame(-765,650,-341,341,30);
/* ---------- Besondere Blöcke ---------- */
// Besonderes: Schlüssel ist Spalte,Zeile des Blocks
export const BAHN={z:nodeZ(8),x0:nodeX(4)+10,x1:nodeX(12)-6,b:3.4};
export const ZICK=[3,6],DOM=5,MARKT=10,TOR=14,TREPPE=[[1,3],[7,7],[12,1],[16,6],[9,8],[4,3]],PARK=[[2,8],[8,1],[8,2],[6,6],[13,7],[1,0],[16,3]],BAU=[12,5],RIEGEL=[[2,2],[7,4],[12,6],[15,2],[4,9],[11,9],[6,1],[9,4],[3,8],[14,8],[1,7+1]];
export const hat=(L,i,j)=>L.some(q=>q[0]===i&&q[1]===j);
export const riegel=(i,j)=>hat(RIEGEL,i,j);
export const HAFEN=552;
export const SOLID=entpacken(daten.SOLID),RAMP=entpacken(daten.RAMP),ROUND=entpacken(daten.ROUND),PROP=entpacken(daten.PROP),CAN=entpacken(daten.CAN),PAD=entpacken(daten.PAD),HOEFE=daten.HOEFE,FEDER=daten.FEDER,BOTS=daten.BOTS;
export const DAECHER=SOLID.filter(b=>b.k==='haus'),GLEIS=RAMP.filter(r=>r.k==='gleis'); // Dächer, auf denen man fahren kann
/* ---------- Beläge, Orte, Namen ---------- */
export function soil(x,z){if(x<X0-BX)return'gehweg';if(x>HAFEN-6)return'hafen';const u=(x-X0)/PX,v=(z-Z0)/PZ,dx=Math.abs(u-Math.round(u))*PX,dz=Math.abs(v-Math.round(v))*PZ;if(dz<6||dx<5)return'asphalt';if(dz<BZ||dx<BX)return'gehweg';
  for(const q of HOEFE)if(x>q[0]&&x<q[1]&&z>q[2]&&z<q[3])return q[4]==='treppe'?'treppe':q[4]==='park'||q[4]==='hof'?'gras':'pflaster';return'pflaster'}
export const PLACE={dach:'Über den Dächern',riegel:'Straße wird Dach',schlucht:'Straßenschlucht übersprungen',weit:'Abgehoben',skyline:'Skyline',bahn:'Hochbahn',gasse:'Hintergasse',treppe:'Lange Treppe',zick:'Zickzackstraße',dom:'Domplatz',markt:'Markthalle',marktdach:'Dach der Markthalle',tor:'Stadttor',bau:'Baustelle',park:'Stadtpark',hafen:'Alter Hafen'};
const IN=(q,x,z)=>x>q[0]&&x<q[1]&&z>q[2]&&z<q[3];
export function place(p){const {x,z,y}=p,h=y-g(x,z),u=(x-X0)/PX,v=(z-Z0)/PZ,dx=Math.abs(u-Math.round(u))*PX,dz=Math.abs(v-Math.round(v))*PZ,i=Math.floor(u),j=Math.floor(v),jr=Math.round(v);if(p.t<1.5)return'';
  if(Math.abs(z-BAHN.z)<BAHN.b&&x>BAHN.x0+20&&x<BAHN.x1&&h>2&&!p.air)return'bahn';
  if(p.air){if(h>17)return'weit';if(h>4.2&&(dx<4||dz<4)&&x>X0+20&&x<HAFEN-20)return'schlucht';return''}
  if(h>13&&j===2&&i>=9&&i<=14)return'skyline';if(i===MARKT&&Math.abs(z)<30)return h>4?'marktdach':dx>10&&Math.abs(z)<24?'markt':'';
  if(dz<BZ&&dx>BX+3&&h>1.6&&riegel(i,jr))return'riegel';if(i===TOR&&Math.abs(z)<4.6&&dx>18)return'tor';if(i===BAU[0]&&j===BAU[1]&&dx>10&&dz>12)return'bau';if(h>2&&dx>BX+2&&dz>BZ)return'dach';
  if(x>HAFEN&&Math.abs(z)>70)return'hafen';if(i===DOM&&Math.abs(z)<50&&dx>10)return'dom';
  if(h<.6&&dx>16&&dz>10){for(const q of HOEFE)if(IN(q,x,z))return{park:'park',zick:'zick',treppe:'treppe'}[q[4]]||'';if(dz>30.6)return'gasse'}return''}
export const area=(x,z)=>x<X0-BX?'Bürohügel':x>HAFEN?'Hafen':x<nodeX(5)?'Oberstadt':x<nodeX(9)?(z<nodeZ(3)?'Aussichtshügel':'Domviertel'):x<nodeX(15)?(z<nodeZ(5)?'Downtown':'Marktviertel'):'Unterstadt';
export const LABEL=[['Büro',-690,-46],['Zuhause',560,-34],['Dom',nodeX(5)+31,-62],['Skyline',nodeX(12),nodeZ(2)+40],['Hochbahn',nodeX(7),nodeZ(8)-6],['Markthalle',nodeX(10)+31,54],['Aussicht',nodeX(8),nodeZ(1)+20],['Zickzack',nodeX(3)+20,nodeZ(6)+40],['Hafen',560,250]];
/* ---------- Verkehr: Autos um die Blöcke, Kabelbahnen den Berg hinauf und hinunter ---------- */
export const CARS=[];{ const am=(k,pts,v,o,h,c,r)=>{const m=mover(k,loop(pts,v,o),h,c,r,pts);m.hang=true;CARS.push(m)};
  for(const j of[3,7])for(let k=0;k<4;k++){const z=nodeZ(j);am('kabelbahn',[[nodeX(0)+12,z+2.3],[nodeX(18)+20,z+2.3],[nodeX(18)+20,z-2.3],[nodeX(0)+12,z-2.3]],11,k/4+(j===7?.12:0),3,[-3,-1,1,3],1.3)}
  for(const [a,b,c,d,n] of[[1,4,3,4],[10,13,3,4],[15,17,3,4],[1,2,5,7],[13,15,6,7],[0,3,9,10],[6,9,9,10],[8,10,0,1],[16,18,0,1],[4,5,5,7],[8,9,5,7],[16,18,8,10]]){const e=2.4;am('car',[[nodeX(a)-e,nodeZ(c)-e],[nodeX(b)+e,nodeZ(c)-e],[nodeX(b)+e,nodeZ(d)+e],[nodeX(a)-e,nodeZ(d)+e]],13,.1,1.5,[-1,1],1.1);am('car',[[nodeX(a)+e,nodeZ(d)-e],[nodeX(b)-e,nodeZ(d)-e],[nodeX(b)-e,nodeZ(c)+e],[nodeX(a)+e,nodeZ(c)+e]],12,.6,1.5,[-1,1],1.1)} }
