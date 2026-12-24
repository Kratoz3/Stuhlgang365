// Bauplan der Karte „Weißes Küstendorf“ (npm run karte kueste). Gelände und feste Maße stehen in public/karten/kueste.js
import {PI,TAU,lerp,rng,box,ramp} from '../../public/sim.js';
import * as K from '../../public/karten/kueste.js';
import {werk} from './werk.mjs';
const {TOP,natur,START,HOME,CPS,U0,PR,NR,HUB,STRAHL,ort,pol,AQUA,AQY,LUECKE,STEG,BECKEN,becken,BACHBETT,PFAD,bogen}=K;
const w=werk(K,{seed:777}),{SOLID,RAMP,ROUND,PROP,CAN,PAD,HAUFEN,DREH,R,g,sperr,put,ketteX,haufenAn,tempo,loescher,feder,rundes,haus,frei,streu,saat}=w;
export {SOLID,RAMP,ROUND,PROP,CAN,PAD,HAUFEN,DREH};
/* ---------- Mühlenhügel: Start ---------- */
{const z=START.z;SOLID.push(box(-724,-702,z-9,z+9,START.y,'terrasse',TOP-3));RAMP.push({...ramp(-702,-658,z-8,z+8,START.y,TOP,'x','teppich'),y0:TOP-3});sperr(-724,-640,z-14,z+14);for(const [x,q] of[[-716,-90],[-690,-170],[-716,90],[-688,170],[-720,250]])rundes('muehle',x,q,5.2,15,{y:TOP});rundes('muehle',-560,-236,5.2,15);rundes('muehle',-430,-216,5.2,15)}
/* ---------- Bachbett, Pfad, Aquädukt ---------- */
{const M=BACHBETT.mitte;for(const x of[-630,-585,-535,-490,-445,-400,-355,-310,-272])tempo(x,M(x),4,M(x+2)-M(x-2));for(const x of[-560,-468,-335])loescher(x,M(x))}
{const L=PFAD;for(let i=0;i<L.length-1;i++){const [a,b]=L[i],[c,d]=L[i+1];i%2?tempo((a+c)/2,(b+d)/2,c-a,d-b):loescher((a+c)/2,(b+d)/2)}tempo(-400,236,1,.2)}
{const [a,b,z]=AQUA,k=(x0,x1,n)=>{ketteX(x0,x1,n,z-4.4,z+4.4,AQY,'aqua',{dick:1.2});for(const s of[-1,1])for(let i=0;i<n;i++){const u=lerp(x0,x1,i/n),v=lerp(x0,x1,(i+1)/n);if(u<-556)continue;RAMP.push({...ramp(u,v,z+s*4.7-.3,z+s*4.7+.3,AQY(u)+.8,AQY(v)+.8,'x','bande'),y0:Math.min(AQY(u),AQY(v))-1.2,dick:2})}};k(a,LUECKE[0],14);k(LUECKE[1],b,8);
  for(let x=a+30;x<b+1;x+=18.6){if(x>LUECKE[0]&&x<LUECKE[1])continue;const h=AQY(x)-1.25-g(x,z);if(h>2&&Math.abs(BACHBETT.ab(x,z))>12.5)for(const s of[-1,1])ROUND.push({x,z:z+s*3,r:1.2,h,k:'bogenpfeiler'})}for(const x of[-560,-500,-436,-380,-320])tempo(x,z,1,0,AQY(x));for(const x of[-530,-460,-350])loescher(x,z,AQY(x));sperr(a-6,b+22,z-8,z+8)}
/* ---------- Dorf: Häuser zwischen den Ringgassen, das Dach schließt oben an die nächste Gasse an ---------- */
const M=rng(99),weit=(x,z,r)=>CPS.every(c=>Math.hypot(c.x-x,c.z-z)>r);let c=0;const DACH=[[10,.13],[9,.12],[8,.12],[7,.12],[6,.1],0,[6,-.23],[5,-.24],[4,-.24],[3,-.24],[2,-.26]].map(a=>a&&ort(U0+PR*a[0],a[1])),amDach=(x,z,b)=>DACH.some((p,i)=>{const q=DACH[i+1];if(!q||!p)return false;const dx=q[0]-p[0],dz=q[1]-p[1],t=Math.max(0,Math.min(1,((x-p[0])*dx+(z-p[1])*dz)/(dx*dx+dz*dz)));return Math.hypot(x-p[0]-dx*t,z-p[1]-dz*t)<b}); // über die Dächer: hier bleibt alles eben und lückenlos
export const HOEFE=[]; // Dachcafés
// Jedes Haus besteht aus zwei Würfeln: vorn zur unteren Gasse, hinten zur oberen. Ist der hintere so hoch wie die obere Gasse, rollt man von dort geradeaus aufs Dach. Sonst steht dort ein richtiges Haus
const wuerfel=(u0,u1,W,hz,y0,y1,o)=>{const [x,z]=ort((u0+u1)/2,W);DREH.push({x,z,hx:(u1-u0)/2,hz,w:W,y0,y1,k:'weiss',c:c++,...o});return[x,z]};
for(let i=-1;i<NR;i++){const um=i<0?410:U0+PR*(i+.5),rand=[-.72,...STRAHL,.72],L0=i<0?22:22+i*HUB,L1=22+(i+1)*HUB+.06;for(let k=0;k<rand.length-1;k++){const a=rand[k]+8.2/um,b=rand[k+1]-8.2/um,l=(b-a)*um;if(l<9)continue;const n=Math.max(1,Math.round(l/13)),frei0=[];
  for(let j=0;j<n;j++){const W=lerp(a,b,(j+.5)/n),[x,z]=ort(um,W),hz=l/n/2-.02,t=M(),t2=M(),t3=M();if(Math.abs(z)+hz*Math.cos(W)+12*Math.abs(Math.sin(W))>264||x>(i<0?240:232)||!weit(x,z,37)||K.aufPfad(x,z,21))continue;
    if(i<0){const y0=Math.min(g(x+9,z),g(x-9,z))-3;wuerfel(um-9,um+9,W,hz,y0,22+(t<.4?0:t<.75?3.4:6.6),{g0:g(x+9,z),g1:22,o:t<.4?0:1});continue}
    const eben=amDach(x,z,hz+8.5)||t<.34,y0=L0-2.5;
    if(eben){wuerfel(um-11.9,um+12.3,W,hz,y0,L1,{g0:L0,g1:L1,o:0});if(hz>5.4&&t2<.34&&!amDach(x,z,14)){HOEFE.push([x,z]);for(const [e,f] of[[-6,-2.5],[-2,3],[4,-2]]){const [px,pz]=ort(um+e,W+f/um);put(t3<.5?'tischchen':'stuhl',px,pz,L1)}const [px,pz]=ort(um-7,W+(hz-1.6)/um);ROUND.push({x:px,z:pz,r:.3,h:3.4,y:L1,k:'schirm',s:1})}else if(t2>.8)CAN.push({x,z,y:L1});continue}
    // Kirche mit großer blauer Kuppel und Glockenturm
    if(t>.93&&hz>5.4){wuerfel(um-11.9,um+12.3,W,hz,y0,L1+4.4,{g0:L0,g1:L1,o:2});const r=Math.min(5.2,hz-.8);ROUND.push({x,z,r,h:r+2.6,y:L1+4.4,k:'kuppel2'});const [tx,tz]=ort(um-9,W+(hz-2)/um);DREH.push({x:tx,z:tz,hx:1.7,hz:1.7,w:W,y0:L1+4,y1:L1+13,k:'glocke'});continue}
    const hinten=L1+[3.4,3.4,6.6,6.6,9.6][t2*5|0],vorn=hinten-(t3<.55?3.2:t3<.8?6.4:-3.1);
    wuerfel(um+.2,um+12.3,W,hz,y0,hinten,{g0:Math.min(hinten,Math.max(L0,vorn)),g1:L1,o:1});wuerfel(um-11.9,um+.2,W,hz,y0,Math.max(L0+4,vorn),{g0:L0,g1:Math.max(L0+4,vorn)>L1+1?hinten>vorn?99:hinten:99,o:1});
    if(t2>.55&&hz>5.5&&t3>.3){const [px,pz]=ort(um+6.4,W);ROUND.push({x:px,z:pz,r:2.5,h:3.4,y:hinten,k:'dom'})}}}}
// Unterdorf: einzelne Häuser am Hang zwischen Dorf und Hafen, dazwischen bleibt viel Platz zum Durchfahren
for(const [u,ab,schritt] of[[374,-.7,27],[338,-.74,31],[300,-.8,33]])for(let v=ab;v<.86;v+=schritt/u){const W=v+(M()-.5)*.02,[x,z]=ort(u,W),hx=5+M()*1.6,hz=5.6+M()*2.4,h=[6.8,6.8,10,3.6][M()*4|0];if(Math.abs(z)>262||x>345||!weit(x,z,40)||K.aufHafen(x,z,hx+hz+4)||K.becken(x,z)<1.35)continue;const gr=[[-hx,-hz],[-hx,hz],[hx,-hz],[hx,hz]].map(([a,b])=>g(x+a*Math.cos(W)+b*Math.sin(W),z-a*Math.sin(W)+b*Math.cos(W))),y0=Math.max(...gr);DREH.push({x,z,hx,hz,w:W,y0:Math.min(...gr)-2,y1:y0+h,k:'weiss',c:c++,g0:y0+.05,g1:y0+.05,o:1});sperr(x-hx-hz,x+hx+hz,z-hx-hz,z+hx+hz,.4)}
// Tempofelder und Löscher in Gassen und Treppen
for(let i=1;i<NR;i++)for(const v of i%2?[-.24,.12]:[-.36,0,.24]){const [x,z]=ort(U0+PR*i,v);if(Math.abs(z)<235&&weit(x,z,30)){i%3?loescher(x,z):tempo(x,z,Math.sin(v)*-1,-Math.cos(v))}}
for(const [k,L] of[[4,[9,6,3]],[2,[7,4,2]],[6,[8,5,2]],[7,[9,6]],[1,[5,3]],[3,[8,3]]])for(const i of L){const [x,z]=ort(U0+PR*(i+.5),STRAHL[k]);if(Math.abs(z)<250)tempo(x,z,Math.cos(STRAHL[k]),-Math.sin(STRAHL[k]))}
/* ---------- Kapelle mit blauer Kuppel, Mauern im Olivenhain ---------- */
rundes('kapelle',CPS[0].x+13,CPS[0].z+19,6.2,9);
// Leuchtturm am Hafen, Brunnen und Bäume auf den Plätzen, Laternen und Kübel an den Gassen
rundes('leuchtturm',532,-112,4,24);rundes('brunnen',CPS[1].x-4,CPS[1].z+24,2.6,1.3);
for(let i=1;i<NR;i++)for(let v=-.5;v<.36;v+=.055){const s=(Math.round(v*1000)+i)%2?1:-1,[x,z]=ort(U0+PR*i+s*7.2,v+i*.007);if(Math.abs(z)<250&&weit(x,z,20)&&Math.min(...STRAHL.map(q=>Math.abs(q-v-i*.007)))*(U0+PR*i)>9&&!K.aufPfad(x,z,3))(M()<.45?ROUND.push({x,z,r:.18,h:4.2,k:'lampe2'}):put(M()<.6?'topf':'tischchen',x,z))}
for(const [x,z,a] of[[-520,30,.6],[-500,60,1.2],[-470,-110,.3],[-400,-60,1],[-360,150,-.5],[-330,20,.9],[-400,170,.2],[-300,-80,.4],[-280,30,1.3],[-540,-60,-.3],[-350,-150,.7],[-590,160,.8],[-270,-160,.2]]){if(!frei(x,z,3)||Math.abs(BACHBETT.ab(x,z))<16||K.aufPfad(x,z,14))continue;const y=g(x,z);DREH.push({x,z,hx:7.5,hz:.7,w:a,y0:y-3,y1:y+1,k:'mauer'});sperr(x-7,x+7,z-7,z+7)}
/* ---------- Hafen: Steg, Boote zum Hüpfen, Fischmarkt ---------- */
{const [a,b,z]=STEG,Y=x=>x<a+14?lerp(g(a,z)-.05,1.7,(x-a)/14):x>b-14?lerp(1.7,g(b,z)-.05,(x-b+14)/14):1.7;ketteX(a,a+14,2,z-3.6,z+3.6,Y,'steg',{dick:.5});ketteX(a+14,b-14,12,z-3.6,z+3.6,Y,'steg',{dick:.5});ketteX(b-14,b,2,z-3.6,z+3.6,Y,'steg',{dick:.5});for(let x=a+22;x<b-14;x+=15)for(const s of[-1,1])ROUND.push({x,z:z+s*3.9,r:.4,h:3.4,y:-1.6,k:'poller'});for(const x of[346,400,455,505])tempo(x,z,1,0,1.7);for(const x of[375,480])loescher(x,z,1.7);sperr(a-4,b+4,z-6,z+6)}
{let n=0;const boot=(x,z,a,l=6.4,b=2.5)=>{DREH.push({x,z,hx:l,hz:b,w:a,y0:-2.4,y1:.95,k:'boot2',c:n++});sperr(x-l,x+l,z-l,z+l,.6)};for(const [x,z,a] of[[372,24,-.2],[391,33,-.3],[411,43,-.15],[431,50,-.35],[452,58,-.2],[472,68,-.3],[492,78,-.2]])boot(x,z,a,7.4,3.2);for(const [x,z,a] of[[385,70,1.2],[424,84,1.5],[455,20,.4],[497,30,1.1],[405,-46,.5],[452,-40,1.3],[490,-46,.2],[420,14,1.4],[480,46,.9]])boot(x,z,a);for(const [x,z] of[[391,33],[452,58]])CAN.push({x,z,y:.95});DREH.push({x:355.5,z:21,hx:9.6,hz:4.4,w:-.1,y0:-2,y1:.95,k:'kiste2'});
  for(const [x,z,a] of[[300,20,.1],[302,66,-.2],[336,150,.6],[372,164,.1],[430,168,0],[486,168,0],[286,-60,.2]]){const y=Math.max(g(x-3,z),g(x+3,z),g(x,z));DREH.push({x,z,hx:3.4,hz:2,w:a,y0:y-2,y1:y+1.2,k:'stand',c:n++});sperr(x-4,x+4,z-4,z+4)}}
/* ---------- Rampen: Bootsrampen und Planken ---------- */
const sprung=(x,z,d,l=11,b=8.4,h=3.5)=>{const X=d==='x',q=X?[x-l/2,x+l/2,z-b/2,z+b/2]:[x-b/2,x+b/2,z-l/2,z+l/2],lo=v=>X?g(x+v*l/2,z):g(x,z+v*l/2),n=d==='-z';RAMP.push({...ramp(...q,n?lo(-1)+h:lo(-1)-.05,n?lo(1)-.05:lo(1)+h,X?'x':'z','planke'),y0:Math.min(lo(-1),lo(1))-2});sperr(...q,2)};
for(const [x,z,d] of[[-540,176,'x'],[-330,214,'x'],[-280,120,'z'],[-420,-120,'x'],[-500,-40,'x'],[-300,-140,'x'],[262,-112,'x'],[250,60,'x'],[280,130,'x'],[420,-172,'x'],[330,40,'x']])if(frei(x,z,2))sprung(x,z,d);
// Pflanzen
const land=(x,z)=>Math.abs(BACHBETT.ab(x,z))>13&&!K.aufPfad(x,z,12);
saat('olive',70,-640,-235,-275,275,.55,4,{m:3,wo:land});saat('zypresse',40,-640,-235,-275,275,.5,8,{m:2.4,wo:land});saat('fels',22,-630,-240,-275,275,1.4,2,{m:3,wo:land});saat('kaktus',26,-630,-235,-275,275,.4,2.4,{m:2,wo:land});
saat('palme',16,225,330,-270,270,.45,7,{m:3});saat('palme',12,300,540,-275,-190,.45,7,{m:3});saat('olive',30,232,320,-90,262,.55,4,{m:4,wo:land});saat('schirm',46,300,540,-270,-172,.28,3.6,{m:2,wo:(x,z)=>K.soil(x,z)==='sand'});saat('zypresse',14,230,540,170,275,.5,8,{m:3});saat('olive',14,230,540,170,275,.55,4,{m:3});
streu(46,-630,-240,-270,270,['ziege','ziege','topf','huhn']);streu(90,-215,205,-255,255,['topf','topf','katze','tischchen','stuhl','urlauber'],{weg:true,m:.6});streu(70,300,540,-270,-150,['liege','wasserball','urlauber','liege','cocktail']);streu(40,300,545,100,190,['fischkiste','urlauber','katze','topf','fass'],{weg:true});streu(16,556,640,-290,290,['fischkiste','urlauber','fass']);
for(const [x,z] of[[-600,-60],[-250,-60],[-240,150],[262,-150],[300,-30],[318,60],[400,140],[520,146],[420,-150],[530,-50],[250,-20]])if(frei(x,z,.4))loescher(x,z);
for(const [x,z,a,b] of[[240,-164,1,.6],[322,-100,.4,1],[319,20,0,1],[366,122,1,.5],[430,141,1,.1],[500,146,1,.1],[370,-160,1,.2],[510,-88,.7,1],[545,60,0,1]])tempo(x,z,a,b);
/* ---------- Kai und Zuhause ---------- */
for(const [i,z] of[-280,-230,-180,-120,-60,0,56,230,280].entries()){const x=574+(i%2)*10;haus(x,x+16,z-9,z+9,5+(i%3),'',{k:'bude2'})}w.zuhause();loescher(560,HOME.z-40);
for(const [x,z] of[[-650,20],[-600,-20],[-280,224],[-60,40],[60,-60],[300,-110],[470,150],[540,-40]])put('boss',x,z,undefined,-TAU/4);
for(const [x,z] of[[-650,-22],[-604,8],[-177,196],[240,-148],[300,-134],[540,136]])ROUND.push({x,z,r:.16,h:4.4,k:'wegweiser'});
w.fertig(['planke'],['bande']);
const A0=[START.x,START.z],ZH=[[545,HOME.z],[595,HOME.z],[612,HOME.z]],C1=[CPS[0].x,CPS[0].z],C2=[CPS[1].x,CPS[1].z],pu=(i,q)=>ort(U0+PR*i,q),gas=(i,a,b)=>bogen(i,a,b).filter((_,k)=>k%2===0);
export const E1={pfad:PFAD.slice(0,-1),bach:Array.from({length:20},(_,i)=>lerp(-648,-254,i/19)).map(x=>[x,BACHBETT.mitte(x)]),aqua:[[-650,-8],[-618,30],[-590,66],[-500,66],[-430,66],[-390,66],[-310,66],[-256,110],[-222,170]]};
export const E2={oben:[...gas(10,.18,-.15),pu(10,-.178),pu(9,-.18),pu(5,-.18),pu(4,-.185),...gas(4,-.22,-.4),pu(4,-.418),pu(3,-.42),pu(1,-.42),pu(1,-.48)],treppe:[pu(9,.18),pu(6,.18),pu(5,.16),...gas(5,.14,-.14),pu(5,-.175),pu(4,-.18),pu(2,-.18),pu(1,-.185),...gas(1,-.23,-.48)],dach:[pu(10,.13),pu(9,.12),pu(8,.12),pu(7,.12),pu(6,.1),...gas(6,.07,-.19),pu(6,-.232),pu(5,-.24),pu(4,-.24),pu(3,-.24),pu(2,-.26),...gas(2,-.28,-.47)]};
export const E3={rund:[[262,-150],[310,-120],[336,-70],[322,-14],[318,40],[342,104],[392,136],[470,142]],steg:[[262,-150],[310,-120],[334,-70],[322,-14],[345,-14],[430,-14],[520,-14],[546,20],[546,90]],boote:[[262,-150],[310,-120],[334,-70],[322,-14],[322,22],[344,24],[372,24],[411,43],[452,58],[492,78],[520,110]],strand:[[262,-150],[330,-168],[410,-150],[480,-118],[534,-60],[546,20],[544,90]]};
export const weg=(a,b,c)=>[A0,...E1[a],C1,...E2[b],C2,...E3[c],...ZH];
export const PRUEFEN={bahnen:[weg('pfad','treppe','rund'),weg('bach','dach','steg'),weg('aqua','oben','strand'),weg('bach','treppe','boote')],bots:[]};
