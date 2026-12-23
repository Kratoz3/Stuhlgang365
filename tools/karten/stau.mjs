// Bauplan der Karte „Feierabendstau“: stellt Autos, Laster, Brücken, Tunnel und Kleinkram auf. Läuft nur beim Entwickeln (npm run karte stau),
// das Ergebnis landet in public/karten/stau-daten.js. Gelände und Straßenverlauf stehen in public/karten/stau.js.
import {PI,TAU,clamp,lerp,rng,box,ramp,pick,MASS} from '../../public/sim.js';
import {TOP,bahn,ground,soil,hoch,A,LAND,GLEISE,HB,HZ,TUNNEL,KREUZ,UEBER,MAUT,BAU,RAST,VORSTADT,LUECKE,KY,UY,START,ohr,SCHILDER,schild} from '../../public/karten/stau.js';
export const SOLID=[],RAMP=[],ROUND=[],PROP=[],CAN=[],PAD=[];
const R=rng(365),R2=rng(17),g=ground,put=(k,x,z,y,a=R2()*TAU,r)=>PROP.push({k,x,z,r:r||(k==='table'?.85:.55),m:MASS[k],a,...(y===undefined?{}:{y})});
/* ---------- Fahrzeuge: Dächer sind Flächen, auf denen man fahren kann, sie liegen parallel zur Straße ---------- */
// l Länge, b Breite, h Höhe. r = 1 fährt nach Osten (man sieht Rücklichter), -1 nach Westen. q = 1 steht quer
const TYP={pkw:[4.3,2.1,1.5],kombi:[4.9,2.15,1.75],van:[5.6,2.3,2.4],bus:[12,2.8,3.3],lkw:[12.6,3.4,3.9],transporter:[12,3.4,3.9],camper:[6.2,2.4,2.9]};
function wagen(k,x,z,F,r=1,o={}){const [l,b,h]=TYP[k];if(o.q){const y=Math.max(F(x-b/2),F(x+b/2));RAMP.push({...ramp(x,x+b,z-l/2,z+l/2,F(x)+h,F(x+b)+h,'x',k),y0:Math.min(F(x),F(x+b))-.8,dick:h+.6,c:R()*12|0,r,q:1});return b}
  const A0=k==='transporter'?-.05:h;RAMP.push({...ramp(x,x+l,z-b/2,z+b/2,F(x)+A0,F(x+l)+h,'x',k),y0:Math.min(F(x),F(x+l))-.8,...(k==='transporter'?{}:{dick:h+.6}),c:R()*12|0,r});return l}
const SPERR=[]; // [x0,x1,z0,z1] bleibt frei
const zu=(a,b,z,m=1.2)=>SPERR.some(q=>b>q[0]&&a<q[1]&&z>q[2]-m&&z<q[3]+m);
// Lkw-Kolonne: vorn ein Autotransporter mit heruntergelassener Rampe, dahinter Dach an Dach
function kolonne(x,n,zs,F,r=1){for(const z of zs){let u=x;u+=wagen('transporter',u,z,F,1)+1.1;for(let i=0;i<n;i++){if(i===1||i===4)PAD.push({x0:u+2,x1:u+10.6,z0:z-1.3,z1:z+1.3,dx:1,dz:0,y:(F(u)+F(u+12.6))/2+3.9});u+=wagen('lkw',u,z,F,r)+1.5+R()*.8}}SPERR.push([x-15,x+13.5+n*14.6,Math.min(...zs)-1.7,Math.max(...zs)+1.7])}
function stau(z,x0,x1,F,r,voll=.86,m=.35){let x=x0;while(x<x1){const u=R(),k=u<.6?'pkw':u<.76?'kombi':u<.9?'van':u<.95&&m>.3?'camper':u<.975?'bus':'pkw',l=TYP[k][0];if(R()<voll&&!zu(x-1,x+l+1,z))wagen(k,x,z+(R()-.5)*m,F,r);x+=l+1.7+R()*1.8+(R()<.1?6+R()*7:0)}}
/* ---------- Startplatz, Bürohügel ---------- */
SOLID.push({...box(-765,-722,-21,21,TOP+62,'office',TOP-3)},{...box(-722,-702,-8,8,START.y,'deck2',TOP-3)});RAMP.push({...ramp(-702,-660,-8,8,START.y,TOP,'x','deck2')});
for(const s of[-1,1]){SOLID.push({...box(-750,-690,s>0?150:-200,s>0?200:-150,TOP+9,'halle',TOP-3),c:s>0?1:0},{...box(-742,-700,s>0?232:-282,s>0?282:-232,TOP+6,'halle',TOP-3),c:s>0?2:3});for(let i=0;i<9;i++)if(R()<.75)wagen('pkw',-700+i*4.4,s*(40+(i%2)*14),()=>TOP,1,{q:1})}
/* ---------- A 365: Tunnel, Brücken, Maut ---------- */
const T0=TUNNEL[0],T1=TUNNEL[1],TS=(T1-T0)/12;
for(let i=0;i<12;i++){const a=T0+i*TS,b=a+TS,u=bahn(a),v=bahn(b),lo=Math.min(u,v);RAMP.push({...ramp(a,b,-A-.4,A+.4,u+10,v+10,'x','tunneldach'),y0:lo+7.6,dick:2},{...ramp(a,b,-.5,.5,u+7.8,v+7.8,'x','tunnelwand'),y0:lo-2});for(const s of[-1,1])RAMP.push({...ramp(a,b,s>0?A+.2:-A-2,s>0?A+2:-A-.2,u+9.98,v+9.98,'x','tunnelwand'),y0:lo-3})}
for(const s of[-1,1]){const z0=s>0?17.4:-25.4;for(let i=0;i<4;i++){const a=T0-48+i*12,b=a+12,h=x=>lerp(bahn(T0-48)-.05,bahn(T0)+10,(x-T0+48)/48);RAMP.push({...ramp(a,b,z0,z0+8,h(a),h(b),'x','erdrampe'),y0:bahn(b)-3})}SPERR.push([T0-62,T0+2,z0,z0+8]);
  PAD.push({x0:T1-32,x1:T1-18,z0:s*14-3,z1:s*14+3,dx:1,dz:0,y:bahn(T1-25)+10});CAN.push({x:T0+30,z:s*12,y:bahn(T0+30)+10})}
SOLID.push({...box(KREUZ[0],KREUZ[1],-46,46,KY,'bruecke',KY-1.3)},{...box(UEBER[0],UEBER[1],-46,46,UY,'bruecke',UY-1.2)});
for(const s of[-1,1])SOLID.push({...box(KREUZ[0],KREUZ[1],s>0?33:-46,s>0?46:-33,KY-.02,'widerlager',bahn(124)-3)},{...box(UEBER[0],UEBER[1],s>0?35:-46,s>0?46:-35,UY-.02,'widerlager',bahn(-323)-3)});
for(const [x,y] of[[110,KY],[-330,UY]])for(const z of[0,-24.5,24.5])ROUND.push({x,z,r:.9,h:y-1.2-bahn(x),k:'pfeiler'});
for(const x of[KREUZ[1]-.4,UEBER[1]-.4])for(const [a,b] of[[-46,-24],[24,46]])SOLID.push({...box(x,x+.4,a,b,(x>0?KY:UY)+.95,'planke',(x>0?KY:UY)-.5)});
{ const u=bahn(MAUT[0]),v=bahn(MAUT[1]);RAMP.push({...ramp(MAUT[0],MAUT[1],-30,30,u+6.8,v+6.8,'x','mautdach'),y0:v+5.7,dick:1.05});SPERR.push([MAUT[0]-12,MAUT[1]+10,-24,24]);
  for(let i=-4;i<4;i++){const z=i*5.2+2.6;SOLID.push({...box(MAUT[0]+4,MAUT[1]-4,z-.7,z+.7,bahn(327)+3,'haeuschen',bahn(327)-4)})}for(let i=-3;i<=3;i++)put('schranke',MAUT[1]-5,i*5.2,undefined,0,1.7);for(const z of[-27,27])for(const x of[MAUT[0]+2,MAUT[1]-2])ROUND.push({x,z,r:.45,h:5.6,k:'traeger'}) }
/* ---------- Hochstraßen ---------- */
// Auffahrten: steigen kaum, der Berg fällt darunter weg. Danach geht es noch ein Stück neben der Fahrbahn her
const STEP=20,AUF=[[[-540,-450],[-20,70],[340,420]],[[-430,-340],[150,240]]];
[0,1].forEach(i=>{const z=HZ[i],H=hoch[i],[l0,l1]=LUECKE[i],frei=(a,b)=>b<=l0+.1||a>=l1-.1,ENDE=520;
  for(let x=-648;x<ENDE;){let e=Math.min(ENDE,x+STEP);if(x<l0&&e>l0)e=l0;if(x>=l0&&x<l1){x=l1;continue}RAMP.push({...ramp(x,e,z-HB,z+HB,H(x),H(e),'x','deck'),y0:Math.min(H(x),H(e))-1.1,dick:1.15});
    for(const s of[-1,1]){const zz=z+s*(HB-.25),innen=s*z<0,k=Math.floor((x+648)/STEP),auf=innen&&AUF[i].some(([a,b])=>e>a+40&&x<b)||(k*7+i*3+(s>0?2:0))%9===0;if(!auf&&H(x)-g(x,z)>1.4)RAMP.push({...ramp(x,e,zz-.22,zz+.22,H(x)+.95,H(e)+.95,'x','planke'),y0:Math.min(H(x),H(e))-1,dick:1.95})}x=e}
  for(let x=-600;x<ENDE-30;x+=40){if(x>l0-4&&x<l1+4)continue;const h=H(x)-1.2-g(x,z);if(h>2)ROUND.push({x,z,r:1.25,h,k:'pfeiler'})}
  // Absprung vor der Lücke
  RAMP.push({...ramp(l0-13,l0,z-3.4,z+3.4,H(l0-13)-.05,H(l0)+2.1,'x','schanze'),y0:H(l0)-1.1,dick:1});PAD.push({x0:l0-34,x1:l0-20,z0:z-3,z1:z+3,dx:1,dz:0,y:H(l0-27)});SPERR.push([l0-50,l0+2,z-4.4,z+4.4],[l1-1,l1+26,z-9,z+9])});
AUF.forEach((L,i)=>L.forEach(([a,b])=>{const s=Math.sign(HZ[i]),z=HZ[i]-s*(HB+4),H=hoch[i],n=Math.round((b-a)/10),ya=g(a,z)-.05,yb=H(b);for(let q=0;q<n;q++){const x0=lerp(a,b,q/n),x1=lerp(a,b,(q+1)/n),y0=lerp(ya,yb,q/n),y1=lerp(ya,yb,(q+1)/n);RAMP.push({...ramp(x0,x1,z-4,z+4,y0,y1,'x','deck'),y0:Math.min(y0,y1)-1.1,dick:1.15,s:1});if(q%3===2&&(y0+y1)/2-g((x0+x1)/2,z)>3.4)ROUND.push({x:(x0+x1)/2,z,r:.8,h:(y0+y1)/2-1.2-g((x0+x1)/2,z),k:'pfeiler'})}
  for(let q=0;q<2;q++){const x0=b+q*20,x1=x0+20;RAMP.push({...ramp(x0,x1,z-4,z+4,H(x0),H(x1),'x','deck'),y0:Math.min(H(x0),H(x1))-1.1,dick:1.15,s:1})}PAD.push({x:a+8,z,r:3.4,dx:1,dz:0,y:lerp(ya,yb,8/(b-a))});CAN.push({x:a-14,z,y:g(a-14,z)})}));
/* ---------- Schilderbrücken und Laternen ---------- */
for(const [x,i,L] of SCHILDER){const {y,z,br,h}=schild(x,i);for(const [,q,w] of L)SOLID.push({...box(x-.4,x+.1,z+q-w/2,z+q+w/2,y+h+2.5,'schild',y+h-.05)});if(!i)for(const s of[-1,1])ROUND.push({x,z:s*br,r:.3,h:h+2.6,k:'mastschild'})}
// Laternen fliegen weg, wenn man sie erwischt
for(let x=-620;x<540;x+=46)for(const s of[-1,1])if(!(x>TUNNEL[0]-54&&x<TUNNEL[1]+4)&&!(x>84&&x<136)&&!(x>-346&&x<-314)&&!(x>308&&x<346))put('mast',x,s*(A-.7),undefined,s>0?PI:0);
[0,1].forEach(i=>{const s=i?1:-1;for(let x=-540;x<420;x+=60)if(!(x>LUECKE[i][0]-6&&x<LUECKE[i][1]+6))put('mast',x,HZ[i]+s*(HB-.9),hoch[i](x),s>0?PI:0)});
/* ---------- Der Stau ---------- */
SPERR.push([T0-3,T0+3,-30,30],[T1-3,T1+3,-30,30],[KREUZ[0]-1,KREUZ[1]+1,-1.6,1.6]);
const M=bahn;for(const [x,n] of[[-612,5],[-462,6],[-104,5],[8,4],[190,7]])kolonne(x,n,[10.8,14.4],M);for(const [x,n] of[[-560,4],[-420,3],[-60,8],[230,4]])kolonne(x,n,[-10.8,-14.4],M,-1);
SPERR.push([BAU[0]-6,BAU[1]+10,8.6,23]);
for(const s of[-1,1]){stau(s*3,-616,300,M,s,.9);stau(s*3,352,520,M,s,.8);for(const z of[10.8,14.4]){stau(s*z,-622,302,M,s,.84);stau(s*z,352,520,M,s,.8)}}
// Wer schlecht Rettungsgasse bildet
for(let i=0;i<9;i++){const x=-520+i*92+R()*30,s=i%3===2?-1:1;if(!zu(x-2,x+7,s*5.6))wagen('pkw',x,s*(i%2?5.4:8.3),M,s)}
// Standstreifen: Pannen
for(let i=0;i<26;i++){const x=-600+i*42+R()*20,s=i%2?1:-1,k=pick(R,['pkw','van','camper','pkw']);if(!zu(x-3,x+9,s*19.4)&&x<520)wagen(k,x,s*19.6,M,s)}
// Mittelleitplanke mit Lücken
for(let x=-620;x<530;x+=10){if(Math.floor((x+620)/10)%7>4||x>T0-6&&x<T1||x>MAUT[0]-14&&x<MAUT[1]+8||x>KREUZ[0]-12&&x<KREUZ[1])continue;RAMP.push({...ramp(x,x+10,-.2,.2,M(x)+.8,M(x+10)+.8,'x','leitplanke'),y0:Math.min(M(x),M(x+10))-1})}
// Hochstraßen: Stau mit breiten Lücken
[0,1].forEach(i=>{const z=HZ[i],H=hoch[i],r=i?1:-1;kolonne(i?-250:-330,i?5:4,[z+r*5.4],H,r);kolonne(i?40:120,4,[z+r*5.4],H,r);for(const [d,v] of[[-5.6,.5],[-1.9,.34],[1.9,.3],[5.6,.5]]){stau(z+d,-560,LUECKE[i][0]-8,H,r,v,.5);stau(z+d,LUECKE[i][1]+10,430,H,r,v,.5)}for(let x=-540;x<420;x+=130)if(!zu(x-8,x+8,z))PAD.push({x,z,r:3.6,dx:1,dz:0,y:H(x)})});
// Querende Autobahn und Überführung: Wagen stehen quer
for(const [xs,F] of[[[99,103.6,113.6,118.2],()=>KY],[[-335,-328.4],()=>UY]])for(const x of xs)for(let z=-41;z<42;z+=6.6)if(R()<(F()===KY?.62:.4)&&Math.abs(Math.abs(z)-13)>5.5)wagen(pick(R,['pkw','pkw','van','kombi']),x,z,F,x>110||x===-335?1:-1,{q:1});
for(const x of[99,103.6,113.6,118.2])for(let z=56;z<180;z+=7.4)for(const s of[-1,1])if(R()<.4&&Math.abs(z-108)>12)wagen(pick(R,['pkw','van','kombi']),x,s*z,q=>g(q,s*z),x>110?1:-1,{q:1});
/* ---------- Raststätte ---------- */
{ const G=(x,z)=>g(x,z);for(let i=0;i<3;i++){const x=-172+i*18;SOLID.push({...box(x,x+18,186,206,Math.max(G(x,186),G(x,206))+(i?4.6:5.4),'rast',G(x+18,196)-4),c:i})}
  for(let i=0;i<14;i++)wagen('lkw',-172+i*4.1,145,x=>G(x,145),1,{q:1});{const a=-191,b=-172.4;RAMP.push({...ramp(a,b,139.5,150.5,G(a,145)-.05,G(b,145)+3.9,'x','brett'),y0:G(b,145)-3})}
  const a=-86,b=-50;RAMP.push({...ramp(a,b,172,196,G(a,184)+6.6,G(b,184)+6.6,'x','tankdach'),y0:Math.min(G(a,184),G(b,184))+5.6,dick:1.05});for(const x of[a+5,b-5])for(const z of[177,191])ROUND.push({x,z,r:.5,h:G(x<-60?a:b,184)+5.6-G(x,z),k:'traeger'});
  for(const x of[-77,-68,-59])for(const z of[180,188]){SOLID.push({...box(x-.6,x+.6,z-.5,z+.5,G(x,z)+1.9,'saeule',G(x,z)-1)});if(R()<.7)wagen('pkw',x-2,z+2,q=>G(q,z+2),1)}
  RAMP.push({...ramp(-110,-88,179,189,G(-110,184)-.05,G(-86,184)+6.4,'x','brett'),y0:G(-88,184)-3});CAN.push({x:-66,z:184,y:G(-66,184)+6.6},{x:-140,z:196,y:G(-150,196)+5});
  for(let i=0;i<22;i++)put(pick(R2,['customer','table','stuhl','bin','koffer','plant']),-176+R2()*142,156+R2()*26) }
/* ---------- Güterzug und S-Bahn ---------- */
{ const z=GLEISE[0],F=x=>g(x,z);RAMP.push({...ramp(-452,-434,z-1.9,z+1.9,F(-452)-.05,F(-434)+3.8,'x','brett'),y0:F(-434)-3});for(let i=0;i<40;i++){const x=-433.4+i*15.1;RAMP.push({...ramp(x,x+14.2,z-1.7,z+1.7,F(x)+3.7,F(x+14.2)+3.7,'x','waggon'),y0:F(x+14.2)-2,dick:4.3,c:i})}for(const x of[-360,-200,-40,110])CAN.push({x,z,y:F(x)+3.7}) }
/* ---------- Ewige Baustelle ---------- */
{ const [a,b]=BAU;for(const [x,z] of[[a+18,12.6],[a+52,18.4]])RAMP.push({...ramp(x,x+11,z-3,z+3,bahn(x)-.05,bahn(x+11)+2.9,'x','erde'),y0:bahn(x+11)-3});SOLID.push({...box(a+34,a+39.2,17.4,20.8,bahn(a+37)+3.4,'bagger',bahn(a+40)-2)},{...box(a+39.2,a+42.6,19,20.6,bahn(a+37)+4.2,'arm',bahn(a+37)+.6)},{...box(a+74,a+79,10.4,13.2,bahn(a+76)+2.4,'walze',bahn(a+79)-2)});
  for(let i=0;i<16;i++)put('bake',a-4+i*6.6,9.2,undefined,0);for(let i=0;i<9;i++)put('cone',a-26+i*3.2,18-i,undefined,0);for(let i=0;i<14;i++)put(pick(R2,['barrow','cement','cone','dixi','pallet','customer']),a+4+R2()*(b-a-8),10.6+R2()*10) }
/* ---------- Wiesen, Bäume, Kühe ---------- */
const frei=(x,z,m=0)=>!SOLID.some(b=>x>b.x0-m&&x<b.x1+m&&z>b.z0-m&&z<b.z1+m)&&!RAMP.some(r=>x>r.x0-m-(r.k==='schanze'||r.k==='brett'||r.k==='erde'||r.k==='erdrampe'?12:0)&&x<r.x1+m&&z>r.z0-m&&z<r.z1+m&&(r.y0===undefined||r.y0<g(x,z)+6))&&!ROUND.some(o=>(o.x-x)**2+(o.z-z)**2<(m+1.4)**2)&&!zu(x-m,x+m,z,m);
const wiese=(x,z)=>['gras','feld'].includes(soil(x,z))&&Math.abs(z)>A+2.4;
// Lärmschutzwand, stückweise
for(const s of[-1,1])for(let x=-600;x<520;x+=8){const k=Math.floor((x+600)/8);if((k*5+(s>0?3:0))%23>8||x>T0-60&&x<T1+20||x>60&&x<160||x>-352&&x<-308||x>300&&x<350)continue;const z=s*(A+2.2);RAMP.push({...ramp(x,x+8,z-.3,z+.3,g(x,z)+3,g(x+8,z)+3,'x','laerm'),y0:g(x+8,z)-2,c:k%3})}
for(let i=0;i<620;i++){const x=-640+R()*1180,z=-335+R()*670;if(!wiese(x,z)||!frei(x,z,2.4)||Math.abs(Math.abs(z)-108)<14&&R()<.7)continue;const u=R();if(u<.52)ROUND.push({x,z,r:.42,h:6,k:R()<.4?'tanne':'baum',s:.8+R()*.7});else if(u<.72)ROUND.push({x,z,r:1.1,h:1.9,k:'heu'});else if(u<.9)put('kuh',x,z)}
for(const s of[-1,1])for(let x=-610;x<540;x+=24){const z=s*(A-3);if(!zu(x-1,x+1,z)&&!(x>T0-52&&x<T1+4)&&!(x>300&&x<352))put('pfosten',x,z,undefined,0)}
for(let x=-610;x<530;x+=36)for(const s of[-1,1])put('pfosten',x,LAND+s*5.6,undefined,0);
/* ---------- Leute im Stau, Hindernisse, Löscher, Tempo ---------- */
for(let i=0;i<110;i++){const x=-600+R2()*1100,s=R2()<.6?1:-1,z=s*pick(R2,[5.2,8.8,12.6,17.6,20.6]);if(frei(x,z,.5))put(pick(R2,['customer','customer','stuhl','grill','dreieck','koffer','table','dose','customer']),x,z)}
[0,1].forEach(i=>{for(let n=0;n<34;n++){const x=-560+R2()*960,z=HZ[i]+(R2()-.5)*13;if(x>LUECKE[i][0]-40&&x<LUECKE[i][1]+20||RAMP.some(r=>r.k!=='deck'&&x>r.x0-.8&&x<r.x1+.8&&z>r.z0-.8&&z<r.z1+.8))continue;put(pick(R2,['customer','stuhl','cone','dreieck','koffer','bake']),x,z,hoch[i](x))}
  for(let x=-500;x<400;x+=95){const z=HZ[i]+((x/95|0)%2?3.7:-3.7);if(!(x>LUECKE[i][0]&&x<LUECKE[i][1]))CAN.push({x,z,y:hoch[i](x)})}});
for(let i=0;i<13;i++){const x=-575+i*84,s=i%3===2?-1:1;if(!(x>T0-6&&x<T0+4))CAN.push({x,z:s*(i%2?7:19.4),y:bahn(x)});if(i%2===0&&frei(x+40,s*6.8,2.5))PAD.push({x:x+40,z:s*6.8,r:3,dx:1,dz:0})}
for(const r of RAMP)if(r.k==='lkw'&&!r.q&&R()<.1)CAN.push({x:(r.x0+r.x1)/2,z:(r.z0+r.z1)/2,y:(r.a+r.b)/2});
for(let x=-560;x<520;x+=120){CAN.push({x,z:LAND,y:g(x,LAND)});PAD.push({x:x+60,z:LAND+2.4,r:3.6,dx:1,dz:0})}
for(const [x,z] of[[-480,62],[-300,-64],[-80,60],[20,-60],[230,62],[380,-62],[-440,170],[60,172],[300,176],[300,-176],[-60,-176]])if(frei(x,z,1))CAN.push({x,z,y:g(x,z)});
/* ---------- Vorstadt und Zuhause ---------- */
for(const s of[-1,1])for(let i=0;i<4;i++){const z0=s*(46+i*70),x=572+(i%2)*14;{const u=Math.min(z0,z0+s*13),m=u+6.5;RAMP.push({...ramp(x-.5,x+15.5,u-.6,m,5.6,9.6,'z','giebel'),y0:5,dick:.6},{...ramp(x-.5,x+15.5,m,u+13.6,9.6,5.6,'z','giebel'),y0:5,dick:.6})}SOLID.push({...box(x,x+15,Math.min(z0,z0+s*13),Math.max(z0,z0+s*13),5.6,'haus',-3),c:i+(s>0?4:0)},{...box(x-12,x+34,Math.min(z0+s*24,z0+s*25),Math.max(z0+s*24,z0+s*25),1.5,'hecke',-2)});ROUND.push({x:x+24,z:z0+s*4,r:.42,h:6,k:'baum',s:1})}
ROUND.push({x:595,z:-9.4,r:.6,h:6,k:'tor'},{x:595,z:9.4,r:.6,h:6,k:'tor'});SOLID.push(box(620,632.4,-7.9,7.9,8,'heim'),box(600,634,-10.6,-9.3,1.5,'hecke'),box(600,634,9.3,10.6,1.5,'hecke'));
for(const [x,z] of[[607,5.8],[608.6,-6],[611,6.8]])put('zwerg',x,z,0);for(let i=0;i<16;i++)put(pick(R2,['plant','table','stuhl','grill','bin','zwerg']),562+R2()*70,(R2()<.5?-1:1)*(18+R2()*280));CAN.push({x:560,z:-60,y:0},{x:560,z:60,y:0},{x:572,z:0,y:0});
// Der Chef steckt auch im Stau
for(const [x,z,y] of[[-640,2.6],[-470,7],[-330,2,UY],[-150,-7],[110,14,KY],[300,20],[570,-13]])PROP.push({k:'boss',x,z,r:.55,m:MASS.boss,a:-TAU/4,...(y===undefined?{}:{y})});
for(const [x,z] of[[-652,-13],[540,29],[540,-29]])ROUND.push({x,z,r:.16,h:4.4,k:'wegweiser'});
// Zwei Blumenkübel vor der Einfahrt: Wer dagegen fährt, fliegt ohne Stuhl nach Hause
for(const s of[-1,1])ROUND.push({x:588,z:s*6.2,r:.65,h:.95,k:'kuebel'});
export const PRUEFEN={bahnen:[7,19.5,-7,108],bots:[7,19.6,-7,-19.6].map(z=>{const L=[[-690,0],[-655,z*.3,10],[-615,z,10]];for(let x=-580;x<=520;x+=40)L.push([x,z]);L.push([556,z*.5,12],[580,0,10],[606,0]);return L})};
