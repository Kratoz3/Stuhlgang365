// Bauplan der Karte „Schiefes Kreuzfahrtschiff“ (npm run karte schiff). Decks und feste Maße stehen in public/karten/schiff.js
import {PI,TAU,lerp,rng,box,ramp} from '../../public/sim.js';
import * as K from '../../public/karten/schiff.js';
import {werk} from './werk.mjs';
const {TOP,natur,START,HOME,CPS,RUTSCHE,POOLS,HELI,HY,BRUECKE,BUFFET,GANG,ROEHRE,PROMENADE}=K;
const w=werk(K,{seed:365,haufen:'tuch'}),{SOLID,RAMP,ROUND,PROP,CAN,PAD,HAUFEN,DREH,R,g,sperr,put,ketteX,haufenAn,tempo,loescher,feder,rundes,haus,viertel,frei,streu,saat}=w;
export {SOLID,RAMP,ROUND,PROP,CAN,PAD,HAUFEN,DREH};
/* ---------- Heck: Start auf dem obersten Deck ---------- */
{const z=START.z;SOLID.push(box(-724,-702,z-9,z+9,START.y,'terrasse',TOP-3));RAMP.push({...ramp(-702,-658,z-8,z+8,START.y,TOP,'x','teppich'),y0:TOP-3});sperr(-724,-640,z-14,z+14);SOLID.push(box(-756,-732,z-34,z+34,TOP+18,'disco',TOP-3));
  for(const [i,q] of[-40,20,80,140,200].entries()){SOLID.push({...box(-722,-694,q-13,q+13,TOP+6+(i%2)*2,'kabine',TOP-3),c:i});sperr(-722,-694,q-13,q+13)}rundes('kamin',-742,60,8,34,{y:TOP});rundes('kamin',-742,130,8,34,{y:TOP})}
/* ---------- Hubschrauberdeck: Rampe hoch, Absprung nach Osten ---------- */
{const [a,b,c,d]=HELI;SOLID.push(box(a,b,c,d,HY,'heli',HY-1.2));RAMP.push({...ramp(a-40,a,c+8,d-8,0,HY,'x','heliramp'),y0:g(a-40,23)-3});RAMP.at(-1).a=Math.min(g(a-40,c+8),g(a-40,23),g(a-40,d-8))-.05;for(const [x,z] of[[a+4,c+4],[a+4,d-4],[b-4,c+4],[b-4,d-4]]){const h=HY-1.2-g(x,z);if(h>1)ROUND.push({x,z,r:.9,h,k:'stuetze'})}sperr(a-44,b+34,c-4,d+4);tempo(a-30,23,1,0,undefined);tempo(b-16,23,1,0,HY);loescher(a+12,c+6,HY);loescher(a+12,d-6,HY)}
/* ---------- Rutsche, Promenade ---------- */
{const X=RUTSCHE.mitte;for(const z of[-176,-128,-84,-40,0,40,80,120,154])tempo(X(z),z,(X(z+2)-X(z-2))/4,1);for(const z of[-105,-10,105])loescher(X(z),z)}
{const L=PROMENADE;for(let i=0;i<L.length-1;i++){const [a,b]=L[i],[c,d]=L[i+1];i%2?tempo((a+c)/2,(b+d)/2,c-a,d-b):loescher((a+c)/2,(b+d)/2)}tempo(-300,190,1,0);haufenAn(-606,24,-600,24,g(-603,24)+3.8,11.5);haufenAn(-420,188,-420,196,g(-420,192)+4,12)}
for(const [x,z] of[[-540,120],[-352,-96]])feder(x+(x<-500?26:0),z,17,g(x+(x<-500?26:0),z));
/* ---------- Schornsteine, Sonnenschirme, Kabinenhäuser am Sonnendeck ---------- */
for(const [x,z] of[[-520,-240],[-352,-20],[-420,130]])rundes('kamin',x,z,8,38);
const X1=[[-300,-236,-216,-150],[-640,-560,230,300]];
/* ---------- Kabinen in Blöcken, an den Ecken liegen Handtuchberge ---------- */
const XB=[[-182,-118],[-90,-50],[84,98],[126,182]],ZB=[[-222,-146],[-122,-52],[-28,44],[68,138],[162,234]],P1=viertel([[-182,-118],[126,182]],ZB,{offen:new Set(['0,2','1,1','1,4']),ab:-1,k:'kabine',luecke:.06,breite:20,hoehe:v=>5+v*4,spalt:6});
const P2=viertel([[-91,-49]],ZB,{offen:new Set(['0,1','0,3']),ab:1,k:'kabine',luecke:.08,breite:20,hoehe:v=>5+v*2.4,spalt:6});
[...P1,...P2].forEach(([a,b,c,d],i)=>{const x=(a+b)/2,z=(c+d)/2;if(i%2){haufenAn(x-4,z,x+4,z,g(x,z)+4.6,13);loescher(x+17,z+8)}else{const r=Math.min(17,(b-a)/2-1);HAUFEN.push({ax:x,az:z,bx:x,bz:z,r,y:g(x,z)+6.4,k:'zelt',rund:1});sperr(x-r,x+r,z-r,z+r);loescher(x-r-2,z-r)}});
/* ---------- Wellenbad: Badeinseln als Sprunghilfe ---------- */
for(const [x,z] of[[16,-96],[16,8],[16,104]])haufenAn(x,z-5,x,z+5,g(x,z)+3.4,10,{k:'insel'});for(const z of[-140,-60,60,150])tempo(-20,z,1,0);for(const z of[-30,130])loescher(17,z+20);
/* ---------- Buffet: Tische stehen kreuz und quer, dazwischen Sahnetorten ---------- */
{const M=rng(42),ST=[],[a,b,c,d]=BUFFET;let n=0;for(let v=0;v<900&&n<22;v++){const x=lerp(a+5,b-5,M()),z=lerp(c+4,d-4,M()),hx=2.2+M()*2,hz=1.1+M()*.5,k=Math.hypot(hx,hz);if(x<a+k+7||x>b-k-1||z<c+k||z>d-k||ST.some(s=>Math.hypot(s[0]-x,s[1]-z)<s[2]+k+2.7))continue;const y=g(x,z);DREH.push({x,z,hx,hz,w:M()*PI,y0:y-1.4,y1:y+1.35,k:'tisch',c:n++});ST.push([x,z,k]);sperr(x-k,x+k,z-k,z+k,.4)}
  for(const [x,z] of[[300,60],[338,30],[286,92]])if(ST.every(s=>Math.hypot(s[0]-x,s[1]-z)>s[2]+4.6)){ROUND.push({x,z,r:2.4,h:5.6,k:'torte'});sperr(x-3,x+3,z-3,z+3)}}
/* ---------- Kommandobrücke: Querriegel. Drüber geht es über Handtuchberge, außen herum über Gangway oder Hauptweg ---------- */
{const [a,b,c,d]=BRUECKE;let i=0;for(let z=c;z<d-1;z+=(d-c)/8,i++){const e=z+(d-c)/8,y=Math.max(g(a,z),g(b,z),g(a,e),g(b,e))+6.6+(i===3||i===4?4:0);SOLID.push({...box(a,b,z,e-.02,y,'bruecke2',y-20),c:i})}sperr(a,b,c,d,3);for(const z of[-95,-62,66,99]){const s=SOLID.find(q=>q.k==='bruecke2'&&z>q.z0&&z<q.z1);haufenAn(a-.7,z-9,a-.7,z+9,s.y1+.3,19)}}
/* ---------- Gangway: Hochsteg an Backbord ---------- */
{const [a,b,z]=GANG;ketteX(a,b,21,z-5.6,z+5.6,ROEHRE,'gangway',{dick:1});for(const s of[-1,1])for(let i=1;i<20;i++){const u=lerp(a,b,i/20),v=lerp(a,b,(i+1)/20);RAMP.push({...ramp(u,v,z+s*5.7-.25,z+s*5.7+.25,ROEHRE(u)+.9,ROEHRE(v)+.9,'x','bande'),y0:Math.min(ROEHRE(u),ROEHRE(v))-1,dick:1.9})}
  for(let x=a+20;x<b-4;x+=22){const h=ROEHRE(x)-1.05-g(x,z);if(h>1.5)ROUND.push({x,z,r:.9,h,k:'stuetze'})}for(const x of[262,320,380,440])tempo(x,z,1,0,ROEHRE(x));for(const x of[290,410])loescher(x,z,ROEHRE(x));sperr(a-4,b+4,z-9,z+9)}
/* ---------- Rampen, Rettungsboote ---------- */
const sprung=(x,z,d,l=11,b=8.4,h=3.5)=>{const X=d==='x',s=1,q=X?[x-l/2,x+l/2,z-b/2,z+b/2]:[x-b/2,x+b/2,z-l/2,z+l/2],lo=v=>X?g(x+v*l/2,z):g(x,z+v*l/2),n=d==='-z';RAMP.push({...ramp(...q,n?lo(-1)+h:lo(-1)-.05,n?lo(1)-.05:lo(1)+h,X?'x':'z','planke'),y0:Math.min(lo(-1),lo(1))-2});sperr(...q,2)};
for(const [x,z,d] of[[-560,-120,'x'],[-505,60,'z'],[-330,150,'x'],[-300,-130,'x'],[-262,80,'z'],[240,20,'z'],[300,-108,'x'],[440,-40,'x'],[450,60,'x'],[352,163,'x'],[430,214,'x'],[270,190,'x']])if(frei(x,z,3))sprung(x,z,d);
{let c=0;for(const z of[-292,292])for(let x=-600;x<500;x+=78){const y=Math.max(g(x-8,z),g(x+8,z));DREH.push({x,z,hx:7.4,hz:2.3,w:0,y0:y-2,y1:y+2.2,g:1.2,k:'boot',c:c++});sperr(x-8,x+8,z-3,z+3)}}
for(const [x,z,a] of[[-590,250,.5],[-300,250,-.4],[-470,-210,.7],[440,240,.3],[300,-250,-.5]]){if(!frei(x,z,8))continue;const y=g(x,z);DREH.push({x,z,hx:7.4,hz:2.3,w:a,y0:y-3,y1:y+2.4,g:1.2,k:'boot',c:9});sperr(x-8,x+8,z-8,z+8)}
saat('schirm',95,-620,-235,-270,270,.28,3.6,{m:2.4,wo:(x,z)=>!K.aufPiste(x,z)&&!K.aufSpur(x,z)&&!K.imPool(x,z)&&Math.abs(RUTSCHE.ab(x,z))>13});saat('schirm',46,210,470,-270,270,.28,3.6,{m:2.4,wo:(x,z)=>!K.imPool(x,z)});saat('palme',26,-620,-235,-270,270,.45,7,{m:3,wo:(x,z)=>!K.aufPiste(x,z)&&!K.aufSpur(x,z)&&!K.imPool(x,z)&&Math.abs(RUTSCHE.ab(x,z))>14});saat('palme',18,210,470,-270,270,.45,7,{m:3,wo:(x,z)=>!K.imPool(x,z)});
streu(90,-620,-235,-270,270,['liege','liege','wasserball','ente','cocktail','tourist'],{m:1});streu(80,-215,195,-235,235,['koffer','tourist','teller','ente','liege'],{weg:true});streu(60,210,470,-270,270,['liege','cocktail','tourist','wasserball','teller'],{weg:true});streu(20,556,640,-290,290,['koffer','koffer','tourist']);
for(const [x,z] of[[-196,60],[-104,-20],[-104,190],[112,-90],[112,100],[196,-70],[-150,-134],[150,56],[240,-60],[240,90],[400,161],[516,30],[460,-90],[-250,120],[-560,-60],[-330,60],[-440,90],[-250,-120],[-600,130]])if(frei(x,z,1))loescher(x,z);
for(const [x,z,a,b] of[[-196,100,0,-1],[-196,-90,0,-1],[-104,-100,0,-1],[112,-10,0,-1],[196,0,0,-1],[196,-140,0,-1],[232,-140,.3,1],[240,40,0,1],[300,152,1,.3],[380,162,1,0],[505,-60,0,1],[-150,56,1,0],[150,-134,1,0],[505,146,1,0],[540,40,.4,1]])tempo(x,z,a,b);
/* ---------- Kai und Zuhause ---------- */
for(const [i,z] of[-270,-210,-150,-90,-30,40,250].entries()){const x=572+(i%2)*14;haus(x,x+15,z-9,z+9,5+(i%3),i%2?'x':'',{k:'lager'})}w.zuhause();loescher(560,HOME.z-60);
for(const [x,z] of[[-650,-160],[-598,40],[-300,184],[-104,120],[17,-10],[112,-160],[240,0],[330,166],[566,156]])put('boss',x,z,undefined,-TAU/4);
for(const [x,z] of[[-650,-148],[-618,-172],[-186.5,176],[232,-200],[250,-138],[536,174]])ROUND.push({x,z,r:.16,h:4.4,k:'wegweiser'});
w.fertig(['planke'],['bande']);
const A0=[START.x,START.z],C1=[CPS[0].x,CPS[0].z],C2=[CPS[1].x,CPS[1].z],ZH=[[545,HOME.z],[595,HOME.z],[612,HOME.z]];
export const E1={promenade:[...PROMENADE.slice(0,-1)],rutsche:[[-640,-164],[-612,-186],...Array.from({length:18},(_,i)=>lerp(-186,166,i/17)).map(z=>[RUTSCHE.mitte(z),z])],heli:[[-640,-150],[-606,-60],[-580,16],[-510,23],[-440,23],[-350,46],[-316,110],[-262,172]]};
export const E2={gang:[[-196,170],[-196,-40],[-104,-40],[-46,-40],[78,-40],[112,-60],[112,-134],[196,-134]],welle:[[-196,160],[-104,150],[-46,150],[78,56],[112,56],[112,-40],[196,-40],[196,-170]],nord:[[-196,150],[-196,-134],[-46,-134],[78,-134],[196,-134]]};
export const E3={weg:[[236,-110],[240,-20],[240,60],[262,130],[330,164],[420,160]],gangway:[[222,-210],[240,-214],[486,-214],[508,-150],[516,-20],[520,80]],mitte:[[236,-110],[300,-108],[370,-150],[420,-150],[460,-90],[516,-20],[524,90]]};
export const weg=(a,b,c)=>[A0,...E1[a],C1,...E2[b],C2,...E3[c],...ZH];
export const PRUEFEN={bahnen:[weg('promenade','gang','weg'),weg('rutsche','nord','gangway'),weg('heli','welle','weg'),weg('rutsche','gang','mitte')],bots:[]};
