// Bauplan der Karte „Mondstation“ (npm run karte mond). Gelände und feste Maße stehen in public/karten/mond.js
import {PI,TAU,lerp,rng,box,ramp} from '../../public/sim.js';
import * as K from '../../public/karten/mond.js';
import {werk} from './werk.mjs';
const {TOP,natur,START,HOME,CPS,bobX,flussX,SEE,SX,ZU,SP,TISCHZ,VX,VZ,HV,HAFEN,RAKETE,WAND,BRUECKEN,PISTE}=K;
const w=werk(K,{seed:1969,haufen:'staub'}),{SOLID,RAMP,ROUND,PROP,CAN,PAD,HAUFEN,DREH,R,g,sperr,put,ketteX,ketteZ,haufenAn,tempo,loescher,feder,rundes,haus,viertel,frei,streu,saat}=w;
export {SOLID,RAMP,ROUND,PROP,CAN,PAD,HAUFEN,DREH};
/* ---------- Mondlabor und Start ---------- */
{const z=START.z;SOLID.push(box(-724,-702,z-9,z+9,START.y,'terrasse',TOP-3));RAMP.push({...ramp(-702,-658,z-8,z+8,START.y,TOP,'x','teppich'),y0:TOP-3});sperr(-724,-640,z-14,z+14);SOLID.push(box(-756,-732,z-26,z+26,TOP+17,'labor',TOP-3));for(const [i,[x,q]] of[[-705,-60],[-700,-110],[-708,70]].entries()){SOLID.push({...box(x-13,x+13,q-12,q+12,TOP+7,'modul',TOP-3),c:i});sperr(x-13,x+13,q-12,q+12)}}
/* ---------- Katapult: Schiene mit Schub, fliegt über den Hang ---------- */
{const H=x=>lerp(natur(ZU[0],176)-.05,SP,(x-ZU[0])/(ZU[1]-ZU[0]));ketteX(ZU[0],ZU[1],7,168,184,H,'steg',{dick:1.2});RAMP.push({...ramp(ZU[1],-463,160,192,SP,SP,'x','podest'),y0:SP-1.2,dick:1.2});SOLID.push(box(-463.6,-463,160,192,SP+1.5,'netz',SP-1.2),box(ZU[1],-463,192,192.6,SP+1.5,'netz',SP-1.2));
  const A=z=>lerp(SP,SP-13,(160-z)/66),B=z=>z>94?A(z):lerp(SP-13,SP-10.2,(94-z)/16);ketteZ(94,160,6,SX-8,SX+8,A,'schiene',{dick:1.2});RAMP.push({...ramp(SX-8,SX+8,TISCHZ,94,SP-10.2,SP-13,'z','schiene'),y0:SP-14.2,dick:1.2,c:6});
  for(const s of[-1,1])for(let i=0;i<6;i++){const a=lerp(TISCHZ,160,i/6),b=lerp(TISCHZ,160,(i+1)/6),x=SX+s*8.2;RAMP.push({...ramp(x-.3,x+.3,a,b,B(a)+.9,B(b)+.9,'z','bande'),y0:Math.min(B(a),B(b))-1,dick:2})}
  for(const [x,z,y] of[[-550,176,H(-550)],[-520,176,H(-520)],[-487,187,SP],[-468,187,SP],[-487,165,SP],[-468,165,SP],[SX,140,A(140)],[SX,118,A(118)],[SX,98,A(98)],[SX,83,B(83)]]){const h=y-1.25-g(x,z);if(h>1.5)ROUND.push({x,z,r:.9,h,k:'stuetze'})}
  tempo(SX,146,0,-1,A(146));tempo(SX,128,0,-1,A(128));tempo(SX,110,0,-1,A(110));loescher(SX,168,SP);tempo(-560,176,1,0,H(-560));sperr(-590,-460,158,194);sperr(SX-22,SX+22,-110,160)}
tempo(SX,-60,.15,-1);tempo(-446,-104,.5,-1);tempo(-384,-166,1,-.45);
for(const z of[140,90,40,-10,-85,-130])tempo(bobX(z),z,-(bobX(z+2)-bobX(z-2))/4,-1);for(const z of[115,10,-100])loescher(bobX(z),z);
{const L=[];for(let i=0;i<PISTE.length-1;i++)L.push([(PISTE[i][0]+PISTE[i+1][0])/2,(PISTE[i][1]+PISTE[i+1][1])/2,PISTE[i+1][0]-PISTE[i][0],PISTE[i+1][1]-PISTE[i][1]]);L.forEach(([x,z,a,b],i)=>i%2?tempo(x,z,a,b):loescher(x,z));tempo(-300,-199.5,1,-.08);
  haufenAn(-608,14,-602,14,g(-605,14)+3.8,12);haufenAn(-409,-182,-409,-176,g(-409,-179)+4,12.5)}
/* ---------- Kolonie: Wohnmodule in Blöcken, Staubhaufen an den Ecken, zwei Plätze mit Kuppeln ---------- */
const XB=[[-180,-125],[-105,-55],[64,108],[133,186]],ZB=[[-234,-177],[-146,-70],[-50,24],[44,114],[134,196]],PLAETZE=viertel(XB,ZB,{offen:new Set(['0,2','1,0','2,3','3,1','1,3']),ab:-1,k:'modul',luecke:.14,hoehe:v=>4.8+v*2.4});
PLAETZE.forEach(([a,b,c,d],i)=>{const x=(a+b)/2,z=(c+d)/2;if(i%2===0){const r=Math.min(20,(b-a)/2-2);HAUFEN.push({ax:x,az:z+4,bx:x,bz:z+4,r,y:g(x,z+4)+7.4,k:'kuppel',rund:1});sperr(x-r,x+r,z+4-r,z+4+r);tempo(x,z-r-6,0,1);loescher(x-r-2,z-r+2)}
  else{haufenAn(x-4,z-6,x+4,z-5,g(x,z-6)+4.4,13);sperr(x-8,x+8,z-30,z+34);tempo(x,z-25,0,1);feder(x+16,z+12,15.5,g(x+16,z+12));sperr(x+13,x+19,z+9,z+15);loescher(x-19,z+8)}});
/* ---------- Lichtgraben: Rohrbrücken ---------- */
for(const z of BRUECKEN){const a=flussX(z)-31,b=flussX(z)+31,ya=g(a,z)-.05,yb=g(b,z)-.05,H=x=>{const u=(x-a)/(b-a);return lerp(ya,yb,u)+2.6*(1-(2*u-1)*(2*u-1))};ketteX(a,b,8,z-5.2,z+5.2,H,'bruecke',{dick:.9});sperr(a-3,b+3,z-8,z+8);
  for(const s of[-1,1])for(let i=1;i<7;i++){const u=lerp(a,b,i/8),v=lerp(a,b,(i+1)/8);RAMP.push({...ramp(u,v,z+s*5.3-.25,z+s*5.3+.25,H(u)+.9,H(v)+.9,'x','bande'),y0:Math.min(H(u),H(v))-1,dick:1.8})}
  for(const s of[-1,1]){const x=flussX(z)+s*13,h=H(x)-.95-g(x,z);if(h>1.5)ROUND.push({x,z,r:.8,h,k:'stuetze'})}}
for(const z of[-120,-90,-20,60,100,150])tempo(flussX(z),z,(flussX(z+2)-flussX(z-2))/4,1);for(const z of[-60,90,170])loescher(flussX(z)-4,z);
for(const z of[-105,75])haufenAn(flussX(z)-5,z,flussX(z)-1,z,g(flussX(z),z)+3.2,10);
/* ---------- Raumhafen: Rakete, Turm, Fracht ---------- */
{const [x,z]=RAKETE;rundes('rakete',x,z,5,64);SOLID.push(box(x+9,x+15,z-3,z+3,g(x,z)+46,'turm',g(x,z)-3));sperr(x-12,x+18,z-12,z+12);
  const M=rng(11),ST=[];let c=0;const passt=(x,z,q)=>x-q>270&&x+q<HAFEN[1]-1&&z-q>HAFEN[2]+1&&z+q<HAFEN[3]-1&&Math.hypot(x-RAKETE[0]-4,z-RAKETE[1])>q+17&&ST.every(s=>Math.hypot(s[0]-x,s[1]-z)>s[2]+q+2.4);
  for(let v=0;v<900&&c<24;v++){const x=lerp(272,392,M()),z=lerp(-16,90,M()),hx=2.4+M()*1.8,hz=1.3+M()*.6,k=Math.hypot(hx,hz);if(!passt(x,z,k))continue;const a=M()*PI,y=g(x,z);DREH.push({x,z,hx,hz,w:a,y0:y-2,y1:y+2.5+(M()<.25?2.5:0),k:'fracht',c:c++});ST.push([x,z,k]);sperr(x-k,x+k,z-k,z+k,.4)}
  for(const q of DREH.filter(q=>q.y1-g(q.x,q.z)<3.5).filter((_,i)=>i%5===2)){const at=(u,v)=>[q.x+u*Math.cos(q.w)+v*Math.sin(q.w),q.z-u*Math.sin(q.w)+v*Math.cos(q.w)];haufenAn(...at(-q.hx*.6,-q.hz-.4),...at(q.hx*.6,-q.hz-.4),q.y1+.25,8.6)}
  tempo(262,70,0,-1);tempo(260,-30,-.05,-1);feder(300,-8,16.5,g(300,-8));sperr(296,304,-12,-4)}
// Frachtwand: nur südlich über die Startrampe oder nördlich am Eiskrater vorbei
for(let z=WAND[2],i=0;z<WAND[3]-1;z+=12.5,i++){const y=Math.max(g(414,z),g(421,z),g(414,z+12.5),g(421,z+12.5));SOLID.push({...box(WAND[0],WAND[1],z,z+12.45,y+10,'stapel',y-14),c:i})}sperr(WAND[0],WAND[1],WAND[2],WAND[3],3);
/* ---------- Startrampe (Hochbahn) ---------- */
{const [a,b]=VZ;ketteZ(b,a,20,VX-6,VX+6,HV,'rampe2',{dick:1.1});for(const s of[-1,1])for(let i=0;i<20;i++){const u=lerp(b,a-14,i/20),v=lerp(b,a-14,(i+1)/20);if(i>0)RAMP.push({...ramp(VX+s*6.1-.25,VX+s*6.1+.25,u,v,HV(u)+.9,HV(v)+.9,'z','bande'),y0:Math.min(HV(u),HV(v))-1.1,dick:2})}
  for(let z=a-22;z>b+4;z-=22){const h=HV(z)-1.15-g(VX,z);if(h>1.5)ROUND.push({x:VX,z,r:1,h,k:'stuetze'})}for(const z of[150,90,30,-20])tempo(VX,z,0,-1,HV(z));for(const z of[120,0])loescher(VX,z,HV(z));sperr(VX-10,VX+10,b-6,a+6)}
for(const [x,z,a,b] of[[260,213.5,1,.2],[330,225,1,.08],[392,226,1,0]])tempo(x,z,a,b);
/* ---------- Eiskrater: Eisscholle Richtung Zuhause, Solarfelder als Schanzen ---------- */
RAMP.push({...ramp(348,364,-140,-127,g(348,-133)-.05,g(364,-133)+3.6,'x','scholle'),y0:g(356,-133)-2});sperr(330,388,-142,-125);
const panel=(x,z,d,l=11,b=9,h=3.4)=>{const X=d==='x'||d==='-x',s=d[0]==='-'?-1:1,q=X?[x-l/2,x+l/2,z-b/2,z+b/2]:[x-b/2,x+b/2,z-l/2,z+l/2],lo=v=>X?g(x+v*l/2,z):g(x,z+v*l/2),a=s>0?lo(-1)-.05:lo(-1)+h,c=s>0?lo(1)+h:lo(1)-.05;RAMP.push({...ramp(...q,a,c,X?'x':'z','panel'),y0:Math.min(lo(-1),lo(1))-2});sperr(...q,2)};
for(const [x,z,d] of[[-545,20,'-z'],[-505,-110,'-z'],[-330,60,'-z'],[-300,-40,'-z'],[-275,-130,'-z'],[470,100,'-z'],[478,20,'-z'],[500,-60,'-z'],[512,-110,'x'],[466,-225,'x'],[250,20,'-z'],[300,-222,'x'],[236,-110,'-z']])if(frei(x,z,3))panel(x,z,d);
/* ---------- Kuppeln, Felsen, Antennen, Kleinkram ---------- */
for(const [x,z,r,h] of[[-560,-220,17,7],[-290,205,18,8],[500,60,15,6],[520,-20,13,5.5],[240,-230,14,6]])if(frei(x,z,r-4)){HAUFEN.push({ax:x,az:z,bx:x,bz:z,r,y:g(x,z)+h,k:'kuppel',rund:1});sperr(x-r,x+r,z-r,z+r)}
ROUND.push({x:-206,z:-222,r:2.6,h:6,k:'lander'});sperr(-212,-200,-228,-206);ROUND.push({x:236,z:222,r:.5,h:3,k:'tentakel'});
saat('fels',150,-635,-230,-330,330,1.1,2.4,{m:3,wo:(x,z)=>!K.aufPiste(x,z)&&!K.aufSpur(x,z)&&!K.aufBob(x,z)&&Math.abs(x-bobX(z))>14});saat('fels',70,205,545,-330,330,1.1,2.4,{m:3});saat('fels',40,-220,200,-335,-250,1.1,2.4);saat('fels',40,-220,200,250,335,1.1,2.4);saat('antenne2',16,-630,545,-320,320,.35,9,{m:4,wo:(x,z)=>!K.aufPiste(x,z)&&!K.aufSpur(x,z)&&!K.aufBob(x,z)&&(x<-222||x>204)});
const KRAM=['mondstein','kanister','astro','mast2','koffer','kegel2'];streu(60,-630,-230,-320,320,['mondstein','mondstein','kanister','mast2']);streu(70,-215,195,-245,245,KRAM,{weg:true});streu(46,210,545,-320,320,KRAM,{weg:true});streu(16,556,640,-320,320,['mondstein','kanister']);
for(const [x,z] of[[-196,-70],[-115,-20],[-115,160],[118,-100],[118,60],[196,-60],[-160,34],[160,-60],[240,170],[230,-20],[460,-140],[540,-160],[470,120],[370,227.5],[-560,40],[-360,-100],[-250,20],[-430,-20],[-330,40],[-620,-110],[-260,190]])if(frei(x,z,1))loescher(x,z);
{const Z=HOME.z;for(const [i,z] of[300,235,170,105,40,-25,-85,-255,-318].entries()){const x=574+(i%2)*14;haus(x,x+13,z-7,z+7,4.6,'',{k:'modul'})}w.zuhause();loescher(560,Z+60)}
for(const [x,z] of[[-650,186],[-600,-40],[-300,-190],[-115,-140],[flussX(20),20],[118,170],[340,60],[300,-180],[566,-163]])put('boss',x,z,undefined,-TAU/4);
for(const [x,z] of[[-650,174],[-606,170],[-186.5,-190],[-107.5,-147.5],[221,175],[268,112],[411,207],[540,-190]])ROUND.push({x,z,r:.16,h:4.4,k:'wegweiser'});
w.fertig(['scholle','panel'],['bande']);
const A0=[START.x,START.z],C1=[CPS[0].x,CPS[0].z],C2=[CPS[1].x,CPS[1].z],ZH=[[545,HOME.z],[595,HOME.z],[612,HOME.z]];
export const E1={piste:[...PISTE.slice(0,-1)],rille:[[-634,186],[-596,168],...Array.from({length:18},(_,i)=>lerp(150,-176,i/17)).map(z=>[bobX(z),z])],katapult:[[-640,184],[-586,176],[-486,176],[SX,162],[SX,TISCHZ],[SX,-50],[-400,-140]]};
export const E2={graben:[[-199,-172],[-180,-157],[-150,-156],[-70,-156],[flussX(-132)-15,-136],...[-110,-60,-10,40,90,140].map(z=>[flussX(z),z]),[flussX(178)+4,178],[44,199],[110,206],[196,206]],gasse:[[-196,-170],[-196,-60],[-115,-60],[-115,34],[118,34],[118,124],[196,124]],ost:[[-196,-160],[-30,-156],[118,-156],[118,112],[178,124],[196,150]]};
export const E3={rampe:[[280,218],[340,226],[400,226],[420,220.6],[434.6,206],[VX,188],[VX,-62],[490,-140]],hafen:[[262,120],[262,-30],[258,-90],[330,-172],[440,-184]],eis:[[255,130],[258,-60],[322,-128],[440,-180]]};
export const weg=(a,b,c)=>[A0,...E1[a],C1,...E2[b],C2,...E3[c],...ZH];
export const PRUEFEN={bahnen:[weg('piste','graben','hafen'),weg('rille','gasse','rampe'),weg('katapult','graben','rampe'),weg('rille','ost','eis')],bots:[]};
