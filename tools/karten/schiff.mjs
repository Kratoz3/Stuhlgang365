// Bauplan der Karte „Schiefes Kreuzfahrtschiff“ (npm run karte schiff). Rumpf, Decks und feste Maße stehen in public/karten/schiff.js
import {PI,TAU,lerp,rng,box,ramp} from '../../public/sim.js';
import * as K from '../../public/karten/schiff.js';
import {werk} from './werk.mjs';
const {TOP,LIDO,natur,START,HOME,CPS,FLUME,POOLS,HELI,HY,BRUECKE,TOR,GANGH,FLUR,BLOCK,SCHLUCHT,BUFFET,LAUF,TREPPE,KANTE,halb,BUG}=K;
const w=werk(K,{seed:365}),{SOLID,RAMP,ROUND,PROP,CAN,PAD,HAUFEN,DREH,R,g,sperr,put,tempo,loescher,feder,rundes,haus,frei,streu}=w,M=rng(77);
export {SOLID,RAMP,ROUND,PROP,CAN,PAD,HAUFEN,DREH};
let nr=0;const kiste=(x0,x1,z0,z1,y1,k,y0,o={})=>{SOLID.push({...box(x0,x1,z0,z1,y1,k,y0),c:nr++,...o});return SOLID.at(-1)};
// Sonnensegel als Sprungrampe: steigt nach Osten (oder d='z','-z')
const segel=(x,z,d='x',l=12,b=9,h=3.6)=>{const X=d==='x',q=X?[x-l/2,x+l/2,z-b/2,z+b/2]:[x-b/2,x+b/2,z-l/2,z+l/2],y=g(x,z),n=d==='-z';RAMP.push({...ramp(...q,n?y+h:y-.05,n?y-.05:y+h,X?'x':'z','segel'),y0:y-2});sperr(...q,2)};
/* ---------- Heck: Start auf dem Panoramadeck ---------- */
{const z=START.z;SOLID.push(box(-724,-702,z-9,z+9,START.y,'terrasse',TOP-3));RAMP.push({...ramp(-702,-658,z-8,z+8,START.y,TOP,'x','teppich'),y0:TOP-3});sperr(-724,-640,z-13,z+13);
  kiste(-742,-712,-34,50,TOP+9,'aufbau',TOP-3,{o:3});sperr(-742,-712,-34,50);kiste(-736,-718,-20,36,TOP+17,'aufbau',TOP+8,{o:4});rundes('kamin',-700,24,7,30,{y:TOP});kiste(-716,-690,84,104,TOP+3.4,'bar',TOP-1);sperr(-716,-690,84,104);}
/* ---------- Hubschrauberdeck: Rampe hoch, Absprung nach Osten ---------- */
{const [a,b,c,d]=HELI,y=g(a-34,-17);kiste(a,b,c,d,HY,'heli',HY-1.2);RAMP.push({...ramp(a-34,a,c+9,d-9,y-.05,HY,'x','heliramp'),y0:y-3});for(const x of[a+4,b-4])for(const z of[c+4,d-4]){const h=HY-1.2-g(x,z);if(h>1)ROUND.push({x,z,r:.9,h,k:'stuetze'})}sperr(a-38,b+30,c-3,d+3);tempo(a-26,-17,1,0);tempo(b-14,-17,1,0,HY);loescher(a+10,c+6,HY);loescher(a+10,d-6,HY)}
/* ---------- Wildwasserbahn, Joggingbahn ---------- */
{const X=FLUME.mitte;for(const x of[-622,-578,-530,-484,-446,-410,-372,-330,-290,-256])tempo(x,X(x),4,X(x+2)-X(x-2));for(const x of[-600,-465,-352])loescher(x,X(x))}
{const L=LAUF;for(let i=0;i<L.length-1;i++){const [a,b]=L[i],[c,d]=L[i+1];i%2?tempo((a+c)/2,(b+d)/2,c-a,d-b):loescher((a+c)/2,(b+d)/2)}tempo(-420,115,1,0);tempo(-320,116,1,0)}
/* ---------- Lidodeck: Schornsteine, Bars, Whirlpools, Liegen in Reih und Glied ---------- */
const abseits=(x,z,m=3)=>!K.aufBahn(x,z,8+m)&&Math.abs(FLUME.ab(x,z))>9+m&&!POOLS.some(p=>Math.abs(x-p[0])<p[2]+m&&Math.abs(z-p[1])<p[3]+m)&&Math.abs(z)<halb(x)-4;
rundes('kamin',-404,74,8,34);rundes('kamin',-330,-118,7,30);
for(const [a,b,c,d,h] of[[-524,-500,-66,-52,3.4],[-420,-396,34,46,3.4],[-312,-296,-20,-4,3.4],[-572,-550,70,82,3.4],[-300,-276,8,22,3.4]]){kiste(a,b,c,d,g((a+b)/2,(c+d)/2)+h,'bar',g((a+b)/2,(c+d)/2)-2);sperr(a,b,c,d,2)}
for(const [x,z] of[[-436,-116],[-420,-104],[-520,62],[-505,72],[-300,-104],[-246,-104],[-610,-130],[-440,62]])if(abseits(x,z,1)&&frei(x,z,3))rundes('whirl',x,z,3.4,1.15);
for(const [x,z] of[[-560,-60],[-450,-100],[-330,90],[-262,30]])if(abseits(x,z,2)&&frei(x,z,4))rundes('eis',x,z,2.2,4.4);
rundes('rutschturm',-556,-84,3.4,16);
// Obere Sonnenterrassen an der Reling: Kabinen mit Dach zum Drüberfahren, am Heckende geht eine Rampe hinauf
for(const [a,b,c,d] of[[-516,-442,-137.5,-126],[-390,-304,-137.5,-126],[-566,-484,126,137.5],[-418,-326,126,137.5],[-306,-232,126,137.5]]){const y=Math.max(g(a,0+c),g(b-1,c))+4.2;kiste(a,b,c,d,y,'galerie',g(b-1,c)-1,{u:g(a+1,c)});RAMP.push({...ramp(a-15,a+.3,c+.6,d-.6,g(a-15,c)-.05,y,'x','segel'),y0:g(a-15,c)-2});sperr(a-16,b,c,d,1);tempo(a+16,(c+d)/2,1,0,y);loescher((a+b)/2+10,(c+d)/2,y)}
ROUND.push({x:-470,z:-134,r:.6,h:20,y:g(-470,-134)+4.2,k:'mast'});
{const y=g(-226,-76);kiste(-228,-225,-98,-54,y+13,'leinwand',y-1);sperr(-228,-225,-98,-54,3)}
for(const [x,z,d] of[[-600,-20,'x'],[-452,-8,'x'],[-452,92,'x'],[-346,72,'x'],[-296,-34,'x'],[-250,56,'x'],[-520,-126,'x'],[-410,-120,'x']])if(frei(x,z,3)&&abseits(x,z,1))segel(x,z,d);
for(const [x,z] of[[-446,28],[-341,-84]])feder(x,z,16,g(x,z));
// Liegen stehen in Doppelreihen um die Pools, dazwischen Schirme
const reihe=(x0,x1,z,s=1)=>{for(let x=x0;x<=x1;x+=2.6){if(!abseits(x,z,1)||K.aufWeg(x,z)||!frei(x,z,.8))continue;if(((x-x0)/2.6|0)%5===4){ROUND.push({x,z,r:.25,h:3.4,k:'schirm',s:1})}else put('liege',x,z,undefined,s>0?0:PI)}};
for(const [px,pz,a,b] of POOLS)for(const s of[-1,1])for(const e of[4.5,8.5])reihe(px-a,px+a,pz+s*(b+e),s);
reihe(-620,-560,-124,-1);reihe(-300,-240,-128,-1);reihe(-640,-600,122,1);
for(const [x0,x1,z] of[[-420,-300,-116],[-540,-440,96],[-440,-300,94],[-300,-236,-26],[-440,-400,-16],[-625,-560,-40]])for(let x=x0;x<x1;x+=9)if(abseits(x,z,2)&&!K.aufWeg(x,z)&&frei(x,z,2.4))rundes('cabana',x,z,1.7,3);
w.saat('palme',46,-636,-205,-122,122,.5,7,{m:2.6,wo:(x,z)=>abseits(x,z,2)});
/* ---------- Kabinenblöcke: das Dach schließt ans Lidodeck an, Reihe für Reihe geht es vier Meter tiefer ---------- */
const dach=[56,52,48,44],unten=[43,39,35,31],ZB=[[-120,-78],[-62,-10],[10,62],[78,120]];
BLOCK.forEach(([a,b],i)=>ZB.forEach(([c,d],j)=>{if(i===2&&(j===1||j===2))return;const y=dach[i];
  if(i===3&&(j===1||j===2)){const [e,f]=FLUR[j-1];kiste(a,b,c,e,y,'block',unten[i]);kiste(a,b,f,d,y,'block',unten[i]);kiste(a,b,e,f,y,'flurdach',32+GANGH)}else kiste(i===2?0:a,b,c,d,y,'block',i?unten[i]:unten[0]);
  // Auf den Dächern: Lüftungen, Poolbars, Satellitenkuppeln, Oberlichter
  const n=i===2?3:i===3&&j>1?0:4;for(let q=0;q<n;q++){const x=lerp(i===2?16:a+12,b-10,(q+.2+M()*.6)/n),z=(q+i+j)%2?c+5.5+M()*2:d-5.5-M()*2,t=M();if(SOLID.some(s=>s.auf&&Math.abs((s.x0+s.x1)/2-x)<14&&Math.abs((s.z0+s.z1)/2-z)<12))continue;if(t<.3)ROUND.push({x,z,r:2.6,h:5,y,k:'radom'});else if(t<.62)kiste(x-3.5,x+3.5,z-2.4,z+2.4,y+2.4,'luefter',y-.5,{auf:1});else if(t<.82)kiste(x-5,x+5,z-3.4,z+3.4,y+3.2,'bar',y-.5,{auf:1});else CAN.push({x,z,y})}}));
ROUND.push({x:-150,z:36,r:9,h:34,y:56,k:'kamin'},{x:-52,z:-36,r:8,h:30,y:52,k:'kamin'});
for(let q=SOLID.length-1;q>=0;q--){const s=SOLID[q];if(s.auf&&ROUND.some(o=>o.k==='kamin'&&Math.hypot(o.x-(s.x0+s.x1)/2,o.z-(s.z0+s.z1)/2)<17))SOLID.splice(q,1)}
for(let q=ROUND.length-1;q>=0;q--){const s=ROUND[q];if(s.k==='radom'&&ROUND.some(o=>o.k==='kamin'&&Math.hypot(o.x-s.x,o.z-s.z)<16))ROUND.splice(q,1)}
for(const [x,z,i] of[[-180,-36,0],[-180,99,0],[-84,36,1],[-84,-99,1],[24,99,2],[24,-99,2],[100,-20,3],[100,50,3],[150,-99,3]])tempo(x,z,1,0,dach[i]);
// Stege von Dach zu Dach über die Quergassen
for(const s of[-1,1]){RAMP.push({...ramp(-112.5,-95.5,s*99-4.5,s*99+4.5,56,52.02,'x','steg'),y0:51,dick:.6},{...ramp(-32.5,.5,s*99-4.5,s*99+4.5,52,48.02,'x','steg'),y0:47,dick:.6},{...ramp(69.5,86.5,s*99-4.5,s*99+4.5,48,44.02,'x','steg'),y0:43,dick:.6})}
for(const [x,z,y] of[[-150,70,56],[-150,-70,56],[-64,70,52],[-64,-70,52],[-72,0,52],[122,70,44],[122,-70,44]]){const b=z?8.5:10.5;RAMP.push({...ramp(x-4.5,x+4.5,z-b,z+b,y+.02,y+.02,'z','steg'),y0:y-1,dick:.6})}
// Wellenbad: Badeinseln zum Hüpfen und zwei Rampen hinauf aufs vordere Dach
for(const [x,z] of[[25,-47],[25,47]]){ROUND.push({x,z,r:4,h:.9,k:'insel'});sperr(x-4,x+4,z-4,z+4)}
for(const z of[-20,20]){RAMP.push({...ramp(46,84.5,z-5,z+5,35.95,44,'x','rutschrampe'),y0:30});sperr(46,86,z-5,z+5);tempo(54,z,1,0)}
/* ---------- Schluchten und Bootsdeck ---------- */
for(const [x,z] of[[-150,70],[-70,-70],[-60,70],[-90,130],[-140,-130],[20,-130],[20,130],[130,-70],[130,70],[130,-130],[130,130],[-60,0],[-20,0],[130,-37],[130,37],[190,0],[-104,-90]])loescher(x,z);
for(const [x,z] of[[-150,0],[-150,-70],[-60,130],[-140,130],[-70,-130],[60,130],[60,-130],[100,0],[100,70],[100,-70],[96,-37],[96,37],[-40,70],[-40,-70],[-28,0],[160,0]])tempo(x,z,1,0);
for(const [x,z,d] of[[-130,130,'x'],[-20,-131,'x'],[110,131,'x'],[-86,0,'x'],[150,-70,'x'],[190,40,'z']])if(frei(x,z,.5))segel(x,z,d,11,7.4,3.2);
/* ---------- Kommandobrücke quer über dem Schiff ---------- */
{const [a,b]=BRUECKE,Z=[-139,-122,...TOR.flat(),122,139],dachY=z=>z>8&&z<63?41:49;for(let i=0;i<Z.length-1;i++){const c=Z[i],d=Z[i+1],offen=i===0||i===Z.length-2||TOR.some(t=>t[0]===c),y=dachY((c+d)/2);kiste(a-(offen&&Math.abs(c)>100?0:0),b,c,d,i===0||i===Z.length-2?47:y,'bruecke',offen?32+GANGH+(i===0||i===Z.length-2?2:0):29,{o:offen?1:0})}
  kiste(a+3,b-3,-46,-14,54,'ruderhaus',48.5);rundes('radar',a+11,-30,1.6,14,{y:54});sperr(a,b,-140,140,3);RAMP.push({...ramp(a-30,a+.5,28,40,31.95,41,'x','segel'),y0:30});sperr(a-31,a,28,40);tempo(a-22,34,1,0);tempo(b-8,34,1,0,41)}
/* ---------- Vordeck: Buffet, Hubschrauberkreis, Winden, Ankerketten ---------- */
{const m=rng(42),ST=[],[a,b,c,d]=BUFFET;let n=0;for(let v=0;v<900&&n<20;v++){const x=lerp(a+4,b-4,m()),z=lerp(c+3,d-3,m()),hx=2.2+m()*2,hz=1.1+m()*.5,k=Math.hypot(hx,hz);if(x<a+k+5||x>b-k-1||z<c+k||z>d-k||ST.some(s=>Math.hypot(s[0]-x,s[1]-z)<s[2]+k+2.8))continue;const y=g(x,z);DREH.push({x,z,hx,hz,w:m()*PI,y0:y-1,y1:y+1.35,k:'tisch',c:n++});ST.push([x,z,k]);sperr(x-k,x+k,z-k,z+k,.4)}
  for(const [x,z] of[[334,50],[352,24],[318,74]])if(ST.every(s=>Math.hypot(s[0]-x,s[1]-z)>s[2]+4.4)){ROUND.push({x,z,r:2.4,h:5.6,k:'torte'});sperr(x-3,x+3,z-3,z+3)}}
for(const [x,z] of[[416,-80],[416,80],[452,-64],[452,64]])rundes('winde',x,z,2.8,2.6);rundes('mast',472,-62,1,24);rundes('kran',330,-104,1.6,12);rundes('kran',404,88,1.6,12);
for(const [x,z] of[[306,-118],[372,-112],[430,-92],[430,84],[368,112],[306,120]])ROUND.push({x,z,r:1,h:1.5,k:'poller'});
for(const [a,b,c,d,h] of[[318,336,-44,-30,3],[352,364,-116,-104,2.6]]){kiste(a,b,c,d,g((a+b)/2,(c+d)/2)+h,'luke',g((a+b)/2,(c+d)/2)-1);sperr(a,b,c,d,2)}
for(const [x,z,d] of[[310,-86,'x'],[372,-20,'x'],[396,20,'x'],[430,-10,'x'],[430,66,'x'],[300,-20,'x']])if(frei(x,z,2))segel(x,z,d);
for(const [x,z] of[[232,-60],[232,60],[290,0],[340,-70],[400,0],[440,-40],[470,30],[284,104]])if(frei(x,z,.4))loescher(x,z);
for(const [x,z,a,b] of[[236,-50,.3,1],[240,0,1,0],[280,-70,1,0],[280,70,1,0],[280,0,1,0],[380,-62,1,.3],[380,0,1,.1],[470,8,1,.6],[506,30,1,.6],[506,-30,1,.6],[506,0,1,.6]])tempo(x,z,a,b);
/* ---------- Kleinkram ---------- */
streu(60,-630,-205,-132,132,['wasserball','cocktail','tourist','ente','tourist'],{m:.8});streu(46,-190,182,-138,138,['koffer','tourist','teller','koffer','schuffle'],{weg:true,m:.6});streu(50,200,470,-120,120,['liege','cocktail','tourist','wasserball','teller','ring'],{weg:true,m:.8});streu(60,546,640,-190,190,['koffer','koffer','tourist','tourist','pylon']);
/* ---------- Kai und Zuhause ---------- */
for(const [i,z] of[-180,-140,-100,-56,-10,34,180].entries()){const x=584+(i%2)*14;haus(x,x+15,z-9,z+9,5+(i%3),i%2?'x':'',{k:'lager'})}w.zuhause();loescher(560,HOME.z-30);
// Container, Hafenkräne, Busse
for(const [x,z,n,q] of[[560,-150,2,0],[561,-128,1,0],[560,130,2,0],[562,150,1,0],[616,150,3,0],[630,-120,2,1],[630,-40,1,1],[612,-78,2,0]]){const a=q?1.3:6.1,b=q?6.1:1.3;kiste(x-a,x+a,z-b,z+b,n*2.6,'cont',-1,{n,q});sperr(x-a,x+a,z-b,z+b)}
rundes('kran',556,-104,1.6,15);rundes('kran',556,186,1.6,15);for(const [x,z] of[[600,112],[600,121]]){kiste(x-5.6,x+5.6,z-1.3,z+1.3,3.1,'bus',-1);sperr(x-6,x+6,z-2,z+2)}
for(const [x,z] of[[-650,-70],[-618,50],[-300,111],[-60,-3],[60,20],[150,-37],[228,-30],[340,-62],[560,HOME.z+6]])put('boss',x,z,undefined,-TAU/4);
for(const [x,z] of[[-652,-54],[-640,-92],[-190,84],[232,-112],[284,86],[545,118]])ROUND.push({x,z,r:.16,h:4.4,k:'wegweiser'});
// Pfosten der Reling an den Dachkanten sind nur Bild, hier zählt, was im Weg steht
w.fertig([],['heliramp']);
const A0=[START.x,START.z],C1=[CPS[0].x,CPS[0].z],C2=[CPS[1].x,CPS[1].z],ZH=[[545,HOME.z],[595,HOME.z],[612,HOME.z]];
export const E1={lauf:LAUF.slice(1,-1),flume:Array.from({length:19},(_,i)=>lerp(-640,-246,i/18)).map(x=>[x,FLUME.mitte(x)]),heli:[[-640,-60],[-600,-17],[-560,-17],[-516,-17],[-440,0],[-392,4],[-352,38],[-290,60]]};
export const E2={dach:[[-190,99],[-112,99],[-96,99],[-32,99],[70,99],[86,99],[114,98],[122,88],[122,54],[146,30],[184,24],[204,-30]],schlucht:[[-190,70],[-110,70],[-36,70],[16,6],[70,-64],[96,-70],[180,-72]],boot:[[-190,130],[-110,130],[-38,128],[-16,96],[16,30],[56,2],[86,0],[180,0],[198,-40]]};
export const E3={tor:[[236,-70],[300,-70],[380,-62],[440,-30],[486,10],[530,46]],mitte:[[232,-30],[240,0],[300,0],[380,0],[440,14],[486,24],[530,50]],bruecke:[[206,-30],[206,14],[214,34],[250,34],[300,4],[380,0],[440,14],[486,24],[530,50]],buffet:[[208,-30],[208,56],[262,70],[296,74],[376,60],[486,40],[530,54]]};
export const weg=(a,b,c)=>[A0,...E1[a],C1,...E2[b],C2,...E3[c],...ZH];
export const PRUEFEN={bahnen:[weg('lauf','schlucht','tor'),weg('flume','dach','mitte'),weg('heli','schlucht','bruecke'),weg('flume','schlucht','buffet')],bots:[]};
