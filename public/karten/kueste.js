// Karte „Weißes Küstendorf“: Gelände, Fahrgefühl, Beläge, Orte und alles, was unterwegs ist. Häuser und Kleinkram stehen in kueste-daten.js (Bauplan: tools/karten/kueste.mjs, danach „npm run karte kueste“). Das Bild macht kueste-bild.js.
// Das Dorf liegt wie ein Amphitheater um den Hafen: Ringgassen und Treppen, und hinter jeder Gasse fängt das nächste Dach an.
// Oben Windmühlen, Bachbett und Aquädukt bis zur blauen Kuppel (Checkpoint 1), durchs Dorf zum Esel (Checkpoint 2), dann Hafen, Steg oder Boote bis nach Hause
import {PI,clamp,lerp,ease,sin,cos,frame,loop,mover,entpacken} from '../sim.js';
import {huegelwerk,rinne} from './huegel.js';
import daten from './kueste-daten.js';
export const id='kueste',titel='Weißes Küstendorf',claim='Zwei Urlaubsfotos für die Nachbarn. Sonst denken die, du warst nur im Büro!',size=[1440,700],mitte=[-58,0],los='Erst zur Kuppel!';
export const PHYS={thrust:20,jet:13,push:11,cruise:12,vmax:60,pad:54,kick:44,slope:.62,side:.3,turn:[1.45,3,12.5],hard:17,down:1.5,use:19,regen:29,bend:18,climb:.35,wind:.0032,druck:34,tief:-40,sprung:11.6,kante:1.35,decke:1};
export const DRAG={pflaster:.0096,wiese:.026,bach:.0074,sand:.042,wasser:.034,holz:.0088,dach:.0092,kai:.0094},GRIP={wasser:.5,bach:.74,sand:.9},ABSPRUNG={sand:.55,wasser:.6};
const st=(a,b,v)=>ease(clamp((v-a)/(b-a),0,1));
export const X0=-650,PLATTE=548,MX=620,MZ=60,U0=430,PR=40,NR=11,HUB=9; // Mitte des Hafens, erster Ring, Abstand und Höhe der Ringe
export const pol=(x,z)=>{const a=MX-x,b=z-MZ;return[Math.sqrt(a*a+b*b),Math.atan2(b,a)]},ort=(u,w)=>[MX-u*cos(w),MZ+u*sin(w)];
export const STRAHL=[-.62,-.53,-.42,-.3,-.18,-.06,.06,.18,.3,.42,.53,.62]; // Treppen vom Hafen nach oben
const treppe=(u,w)=>{let d=9;for(const q of STRAHL){const e=Math.abs(w-q);if(e<d)d=e}return d*u};
const H1=u=>22*ease(clamp((u-262)/168,0,1)),OBEN=22+NR*HUB;
const BUCKEL=[[-560,-250,90,16],[-430,-230,80,12],[-300,-240,70,10],[-560,240,70,12],[-330,-60,70,5],[-470,150,60,6],[330,-270,60,7],[380,260,70,9]];
// Abstand zur Landebahn unter dem Aquädukt: dort stehen keine Häuser, also auch keine Mauerkante
const LB=[[-300,66],[-256,110],[-222,170],[-197,209]],landung=(x,z)=>{let m=99;for(let i=0;i<3;i++){const [a,b]=LB[i],[c,d]=LB[i+1],dx=c-a,dz=d-b,t=clamp(((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz),0,1),e=x-a-dx*t,f=z-b-dz*t,k=Math.sqrt(e*e+f*f);if(k<m)m=k}return m};
function roh(x,z){const [u,w]=pol(x,z);let y;if(u<U0)y=H1(u);else if(u<U0+NR*PR){const q=(u-U0)/PR,i=Math.floor(q),f=q-i,m=Math.max(1-st(6,9.5,treppe(u,w)),st(258,268,Math.abs(z)),x<-170&&z>40&&z<215?1-st(15,23,landung(x,z)):0);y=22+i*HUB+.8*f+(HUB-.8)*(m>0?lerp(st(.7,.8,f),st(.2,.84,f),m):st(.7,.8,f))}
  else{const v=u-U0-NR*PR;y=OBEN+.17*v-.17*30*(1-Math.exp(-v/30))}
  for(const [q,r,s,v] of BUCKEL){const d=((x-q)*(x-q)+(z-r)*(z-r))/(s*s);if(d<1)y+=v*(1-d)*(1-d)}return y}
export const TOP=180;
export const CPS=[{x:-197,z:209,r:15,kurz:'Kuppel',name:'Selfie an der Kuppel',spruch:'„Drei Stunden angestanden. Für ein Foto.“',zeichen:'kamera',farbe:'#2f74d0',foto:[-189,2.2,217],art:'kuppel',ton:[1.05,1.01,.94]},
  {x:215,z:-178,r:15,kurz:'Esel',name:'Foto mit Esel',spruch:'„Er lächelt öfter als dein Chef.“',zeichen:'kamera',farbe:'#ff8ab0',foto:[224,2.2,-186],art:'esel',ton:[1.05,1.01,.94]}];
const PLATZ=CPS.map(c=>[c.x,c.z,roh(c.x,c.z)]);
export function natur(x,z){let y=roh(x,z);if(x<-590)y=lerp(TOP,y,st(X0,-590,x));for(const [a,b,h] of PLATZ){const d=(x-a)*(x-a)+(z-b)*(z-b);if(d<1681)y=lerp(h,y,st(22,41,Math.sqrt(d)))}return x>440?y*(1-st(440,PLATTE,x)):y}
/* ---------- Trockenes Bachbett: läuft von West nach Ost, deshalb sind x und z hier vertauscht ---------- */
const BACH=[[-652,-70],[-606,-118],[-560,-150],[-512,-112],[-468,-36],[-424,24],[-380,36],[-338,84],[-292,166],[-252,196]];
const RI=rinne(BACH,7.4,(z,x)=>natur(x,z),{tief:2.6,rand:5,aus:21});
export const BACHBETT={x0:RI.z0,x1:RI.z1,mitte:RI.mitte,ab:(x,z)=>RI.ab(z,x),auf:(x,z)=>RI.auf(z,x)};
/* ---------- Hafenbecken ---------- */
export const BECKEN=[440,18,80,84],becken=(x,z)=>{const u=Math.abs(x-BECKEN[0])/BECKEN[2],v=Math.abs(z-BECKEN[1])/BECKEN[3];return u>1.3||v>1.3?9:Math.sqrt(Math.sqrt(u*u*u*u+v*v*v*v))};
export function kahl(x,z){let y=x<-225?RI.grabe(z,x,natur(x,z)):natur(x,z);if(x>330){const q=becken(x,z);if(q<1.12)y=lerp(-1.3,y,st(.84,1.1,q))}return y}
const HW=huegelwerk(kahl);export const HAUFEN=entpacken(daten.HAUFEN),ground=HW.ground,haufen=HW.setze,auf=HW.auf;haufen(HAUFEN);
export const START={x:-712,z:-10,y:TOP+13,h:PI/2},HOME={x:620,z:150,gate:595,w:8.6};
export const TUER=['„Ohne Fotos warst du nur im Büro!“','„Ein Foto? War das der Wandertag?“'];
export const edge=frame(-765,650,-318,318,70);
export const AQUA=[-590,-306,66],AQY=x=>lerp(natur(-590,66)-.05,natur(-306,66)+9.5,st(0,1,clamp((x+590)/284,0,1))*.35+.65*clamp((x+590)/284,0,1)),LUECKE=[-424,-398]; // Aquädukt mit Bruchstelle
export const STEG=[322,528,-14]; // Holzsteg quer durch den Hafen
export const SOLID=entpacken(daten.SOLID),RAMP=entpacken(daten.RAMP),ROUND=entpacken(daten.ROUND),PROP=entpacken(daten.PROP),CAN=entpacken(daten.CAN),PAD=entpacken(daten.PAD),DREH=entpacken(daten.DREH),BOTS=daten.BOTS;
export const PFAD=[[-650,-6],[-608,40],[-560,112],[-506,186],[-440,226],[-360,246],[-280,236],[-197,209]],ZUWEG=[[-650,-8],[-618,30],[-596,66]],LANDUNG=[[-300,66],[-256,110],[-222,170],[-197,209]];
const bogen=(i,a,b)=>{const L=[],n=Math.max(2,Math.round(Math.abs(b-a)*(U0+PR*i)/22));for(let k=0;k<=n;k++)L.push(ort(U0+PR*i,lerp(a,b,k/n)));return L};export {bogen};
export const RAND=i=>Math.asin(clamp(268/(U0+PR*i),-1,1)),oben=i=>Math.asin(262/(U0+PR*i)-60/(U0+PR*i)),unten=i=>-Math.asin(262/(U0+PR*i)+60/(U0+PR*i)>1?1:(262+60)/(U0+PR*i)); // wie weit ein Ring nach Süden und Norden reicht
export const GASSEN=Array.from({length:NR+1},(_,i)=>bogen(i,unten(i),oben(i))),TREPPEN=STRAHL.flatMap(w=>{const L=[];for(let u=U0;u<=U0+NR*PR;u+=PR/2){const q=ort(u,w);if(Math.abs(q[1])<266)L.push(q)}return L.length>2?[L]:[]});
export const HAFEN=[[[215,-178],[262,-150],[310,-120],[336,-70],[322,-14],[318,40],[342,104],[392,136],[470,142],[548,150]],[[262,-150],[330,-168],[410,-150],[480,-118],[534,-60],[546,20],[544,90],[548,150]],[[528,-14],[546,20]]];
export const naehe=(L,x,z,b)=>{for(let i=0;i<L.length-1;i++){const ax=L[i][0],az=L[i][1],dx=L[i+1][0]-ax,dz=L[i+1][1]-az,t=clamp(((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz),0,1),qx=x-ax-dx*t,qz=z-az-dz*t;if(qx*qx+qz*qz<b*b)return true}return false};
export const aufGasse=(x,z,b=6.4)=>{const [u,w]=pol(x,z);if(u<U0-b||u>U0+NR*PR+b)return false;const f=(u-U0)/PR;return Math.abs(f-Math.round(f))*PR<b||treppe(u,w)<b-.6};
export const aufHafen=(x,z,b=7)=>x>200&&HAFEN.some(L=>naehe(L,x,z,b)),aufPfad=(x,z,b=8)=>x<-180&&(naehe(PFAD,x,z,b)||naehe(ZUWEG,x,z,b)||naehe(LANDUNG,x,z,b)),aufWeg=(x,z)=>aufGasse(x,z)||aufHafen(x,z);
export function soil(x,z){if(x>PLATTE)return'kai';if(ground(x,z)>kahl(x,z)+.4)return'wiese';if(x>340&&becken(x,z)<.97)return'wasser';if(x<X0)return'pflaster';for(const [a,b] of PLATZ)if((x-a)*(x-a)+(z-b)*(z-b)<441)return'pflaster';
  if(x<-225&&BACHBETT.auf(x,z))return'bach';if(aufPfad(x,z)||aufWeg(x,z))return'pflaster';const [u]=pol(x,z);if(u>U0)return'wiese';return x>300&&z<-70?'sand':x>380?'kai':'wiese'}
export const PLACE={bach:'Durchs Bachbett',aqua:'Auf dem Aquädukt',luecke:'Über die Bruchstelle',pfad:'Eselpfad',muehle:'Zwischen den Windmühlen',kuppel:'An der blauen Kuppel',dach:'Über die weißen Dächer',cafe:'Durchs Dachcafé',treppe:'Treppe runter',gasse:'Durch die Gassen',esel:'Beim Esel',steg:'Bootssteg',boot:'Von Boot zu Boot',strand:'Am Strand',hafen:'Einmal ums Hafenbecken',wasser:'Quer durchs Hafenbecken',weit:'Fast wie die Möwen'};
export const CAFE=daten.HOEFE||[];
export function place(p){const {x,z,y}=p,h=y-ground(x,z);if(p.t<1.5||x<X0||x>PLATTE)return'';
  if(p.air)return x>LUECKE[0]-2&&x<LUECKE[1]+4&&Math.abs(z-AQUA[2])<8&&h>7?'luecke':p.ab>2.2?'weit':'';
  if(x<-230){if(Math.abs(z-AQUA[2])<6&&h>3&&x>-560)return'aqua';if(BACHBETT.auf(x,z)&&h<.5&&x>-540&&x<-300)return'bach';if(h<.5&&naehe(PFAD,x,z,9)&&x>-520&&x<-300)return'pfad';return''}
  for(const [i,k] of[[0,'kuppel'],[1,'esel']]){const c=CPS[i];if((x-c.x)*(x-c.x)+(z-c.z)*(z-c.z)<c.r*c.r)return k}
  if(x<215){if(h>2.4)return CAFE.some(([a,b])=>(x-a)*(x-a)+(z-b)*(z-b)<64)?'cafe':'dach';if(h>.5||x>150||x<-170)return'';const [u,w]=pol(x,z);if(u<U0||u>U0+NR*PR)return'';const f=(u-U0)/PR,q=f-Math.floor(f);return q>.35&&q<.65&&treppe(u,w)<6?'treppe':(q<.12||q>.88)&&treppe(u,w)>16?'gasse':''}
  if(Math.abs(z-STEG[2])<5&&x>350&&x<510&&h>1)return'steg';if(becken(x,z)<.9)return h>1.2?'boot':h<.4&&x>420&&x<460?'wasser':'';if(h<.5&&x>340){const s=soil(x,z);if(s==='sand')return'strand';if(x>400&&(z>112||z<-90)&&aufHafen(x,z))return'hafen'}return''}
export const area=(x,z)=>x<X0?'Mühlenhügel':x>PLATTE?'Kai':x<-228?(BACHBETT.auf(x,z)?'Bachbett':aufPfad(x,z)?'Eselpfad':'Olivenhain'):pol(x,z)[0]>U0-10?(z<-70?'Dorf Nord':z>90?'Dorf Süd':'Altstadt'):becken(x,z)<1?'Hafenbecken':soil(x,z)==='sand'?'Strand':'Hafen';
export const LABEL=[['Mühlenhügel',-672,120],['Kai',560,204],['Bachbett',-550,-178],['Aquädukt',-450,88],['Eselpfad',-420,262],['Olivenhain',-400,-190],['Altstadt',-10,20],['Hafen',440,18],['Strand',430,-190],['Steg',420,-34]];
/* ---------- Unterwegs: Esel auf Pfad und Treppen, Roller in den Gassen, Kellner, Boote ---------- */
export const CARS=[];{const am=(k,pts,v,o,h,c,r)=>{const m=mover(k,loop(pts,v,o),h,c,r,pts);m.hang=true;CARS.push(m)},hin=(k,L,v,o,h,c,r)=>am(k,[...L,...L.slice(1,-1).reverse().map(([x,z])=>[x+.4,z+.4])],v,o,h,c,r);
  hin('esel',bogen(9,-.2,.24),3,.2,2,[-.6,.6],.8);hin('esel',bogen(5,-.4,.1),3,.6,2,[-.6,.6],.8);hin('esel',PFAD.slice(2,7).map(([x,z])=>[x-2,z+5.6]),4,.3,2,[-.6,.6],.8);hin('roller',bogen(8,-.3,.26),12,.1,1.7,[-.4,.5],.55);hin('roller',bogen(4,-.44,.26),12,.5,1.7,[-.4,.5],.55);hin('roller',bogen(1,-.5,.3),13,.8,1.7,[-.4,.5],.55);hin('roller',bogen(6,-.36,.2),12,.4,1.7,[-.4,.5],.55);
  hin('kellner',bogen(3,-.16,-.02),4,.2,1.9,[0],.5);hin('kellner',bogen(7,.02,.15),4,.6,1.9,[0],.5);hin('roller',[[318,60],[342,106],[392,138],[470,144]],11,.2,1.7,[-.4,.5],.55);hin('esel',[[300,-160],[410,-160],[480,-128]],3,.5,2,[-.6,.6],.8)}
