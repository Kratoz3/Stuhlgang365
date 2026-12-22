// Bild des Flughafens. Der Plan dazu steht in offen/flughafen.js
import * as P from './flughafen.js';
export const LOOK={sky:['#ffc27a','#ffe3b0','#5fb0e0','#fff7d6'],sun:[80,150,1.25],range:[150,640],light:[2.05,1.75],padY:1};
const PI=Math.PI;
// Silhouette am Horizont: Stadt im Osten, Hügel ringsum
export function horizont(f,R){for(let i=0;i<46;i++){const a=i/46*PI*2,r=900,h=26+R()*46;f('cone',[Math.sin(a)*r,h/2-26,Math.cos(a)*r],[190+R()*120,h,60],i&1?'#c9a98e':'#bd9f8c',[0,a,0])}
  for(let i=0;i<34;i++){const a=PI/2+(i-17)*.036,r=860,h=26+R()*86*(1-Math.abs(i-17)/24);f('box',[Math.sin(a)*r,h/2-14,Math.cos(a)*r],[22+R()*8,h,20],['#a98a9c','#b9939a','#9a8199'][i%3],[0,a,0])}}
// Ein Flieger, Nase nach +z, Mitte des Rumpfs auf Höhe 5,85. Wird auch als startende Maschine benutzt
const flieger=(f,c,o={})=>{f('cyl',[0,5.85,-1],[4.7,42,4.7],'#f7f4ee',[PI/2,0,0]);f('ball',[0,5.75,20],[4.68,4.5,11],'#f7f4ee');f('taper',[0,6.35,-26],[4.6,9,4.6],'#f7f4ee',[-PI/2+.09,0,0]);
  f('box',[0,6.9,23.1],[2.7,.62,1.2],'#2a2433',[.55,0,0]);for(const s of[-1,1]){f('box',[s*2.3,6.35,-1],[.12,.42,36],'#33404e');f('box',[s*2.29,5.35,-1],[.14,.5,41],c);f('box',[s*2.32,5.9,15],[.1,2,1.1],c);
    f('box',[s*11.6,4.1,-1.2],[19,.5,7.2],'#dfe3e6',[0,s*.16,0]);f('box',[s*20.7,4.9,-2.6],[.25,2,3],c);f('cyl',[s*9.1,2.1,-4],[2.5,7,2.5],c,[PI/2,0,0]);f('cyl',[s*9.1,2.1,-.4],[2.1,.12,2.1],'#2a2433',[PI/2,0,0]);f('cyl',[s*9.1,2.1,-.3],[.7,.3,.7],'#f7f4ee',[PI/2,0,0]);f('box',[s*9.1,3.5,-3],[.4,1,3.4],'#dfe3e6');f('box',[s*4.2,7,-27.4],[7,.3,3.2],'#dfe3e6',[0,s*.3,0])}
  f('box',[0,10.6,-26.6],[.5,7,5],c,[-.42,0,0]);f('box',[0,10.2,-26.2],[.54,1.6,4.4],'#fff6e6',[-.42,0,0]);
  if(o.rad!==0){for(const [x,z,r] of[[0,17,.5],[-3.6,-3,.7],[3.6,-3,.7]]){f('cyl',[x,2.3,z],[.36,2.8,.36],'#8b949c');for(const s of[-1,1])f('cyl',[x+s*.42,.62,z],[1.24,.34,1.24],'#231a28',[0,0,PI/2])}}};
const koffer=(f,R)=>{const c=['#e02b20','#3f8f86','#f3c23c','#4a6fb5','#7c4f86','#e0793f'][R()*6|0];f('box',[0,.5,0],[.62,.86,.36],c);for(const x of[-.18,0,.18])f('box',[x,.5,-.19],[.05,.74,.03],'#fff6e6');f('box',[0,1.14,.08],[.32,.05,.05],'#2a2433');for(const s of[-1,1]){f('box',[s*.14,1.03,.08],[.04,.24,.04],'#2a2433');f('cyl',[s*.22,.06,0],[.12,.1,.12],'#231a28',[0,0,PI/2])}};
export function bild(B){
  const {S,R,W,acc,place,flat,board,quad,gy,shade,pick,house,EAST,WEST,FLAT,LAY,stueck,gelaende,post}=B,cols=['#e02b20','#2f7fa3','#e0a32e','#3f8f86'],AIR=['COUCH AIR','SOFA JET','FEIERABEND','PANTOFFEL'];
  const TONE={gras:['#8fb766','#85ad5d'],bahn:['#59545f','#625c68'],asphalt:['#6a6274','#635b6c'],beton:['#bdb5a8','#b3ab9e'],fliesen:['#f1ece3','#dfd8ca'],band:['#37323f','#423c4b']};
  { const X=new Set,Z=new Set;for(let x=-656;x<=656;x+=16)X.add(x);for(let z=-352;z<=352;z+=16)Z.add(z);for(const r of P.ROAD){X.add(r[0]);X.add(r[1]);Z.add(r[2]);Z.add(r[3])}const sort=q=>[...q].sort((a,b)=>a-b),hill=(x,z)=>P.HILLS.some(([a,b,r])=>(x-a)**2+(z-b)**2<(r+12)**2);
    gelaende(sort(X),sort(Z),(a,b,c,d)=>hill((a+b)/2,(c+d)/2)?3:1,(x,z)=>TONE[S.soil(x,z)][(Math.floor(x/16)+Math.floor(z/16))&1])}
  /* ----- Startbahn: Schwellen, Mittellinie, Reifenspuren, Lampen ----- */
  const Y='#f6efe0',G='#f3c23c';
  for(let x=-560;x<590;x+=22)flat(x,x+12,-230.5,-229.5,.05,Y);stueck(-600,600,40,(a,b)=>{for(const z of[-254,-206.6])flat(a,b,z,z+.7,.05,Y)});
  for(const x of[-596,566])for(let i=0;i<9;i++)flat(x,x+26,-252+i*5.4,-249.4+i*5.4,.05,Y);for(const x of[-420,-300,-180,180,300,420])for(const z of[-244,-222])flat(x,x+22,z,z+4.5,.05,Y);
  for(let i=0;i<34;i++){const x=-540+R()*1000,z=-236+R()*12;flat(x,x+24+R()*40,z,z+.5,.045,'#3f3a45')}
  for(let x=-600;x<=600;x+=12)for(const z of[-256.4,-203.6]){if(S.soil(x,z)!=='gras')continue;const f=place(x,z,0);f('cyl',[0,.6,0],[.18,1.2,.18],'#e8a53a');f('ball',[0,1.3,0],[.5,.5,.5],'#fff6c4',[0,0,0],1)}
  // Fugen quer zur Fahrt: an ihnen sieht man das Tempo
  for(const [x0,x1,z0,z1,k] of P.ROAD){if(!['bahn','asphalt','beton'].includes(k))continue;const lx=x1-x0>z1-z0,c=k==='beton'?'#a69e91':'#4d4854',e=k==='bahn'?10:12;for(let t=(lx?x0:z0)+e;t<(lx?x1:z1);t+=e)if(lx)flat(t,t+.45,z0+.2,z1-.2,.03,c);else flat(x0+.2,x1-.2,t,t+.45,.03,c)}
  // Rollbahn und Zufahrten: gelbe Linien, blaue Lampen
  stueck(-600,600,40,(a,b)=>flat(a,b,-161.4,-160.6,.05,G));for(const x of[-546,-28,514])flat(x-.35,x+.35,-206,-161,.05,G);for(let x=-600;x<=600;x+=24)for(const z of[-173,-149.2])if(S.soil(x,z)==='gras'||z>-150){const f=place(x,z,0);f('cyl',[0,.45,0],[.14,.9,.14],'#4a5a78');f('ball',[0,1,0],[.44,.44,.44],'#6fb6ff',[0,0,0],1)}
  for(const x of[-517,512])for(let z=-140;z<100;z+=14)if(Math.abs(z)>18)flat(x-.14,x+.14,z,z+7,.05,Y);for(let x=-590;x<590;x+=14)flat(x,x+7,122.8,123.2,.05,Y);stueck(-600,600,40,(a,b)=>{for(const z of[111,134.6])flat(a,b,z,z+.35,.05,Y)});for(let x=-520;x<520;x+=14)flat(x,x+7,257.8,258.2,.05,Y);for(let x=-420;x<330;x+=13)flat(x,x+7,-112.2,-111.8,.05,G);
  for(const q of P.PLANES){for(let i=0;i<9;i++)flat(q.x-.25,q.x+.25,-56+i*6,-52+i*6,.05,G);for(const s of[-1,1])flat(q.x+s*26-.2,q.x+s*26+.2,-104,-40,.05,'#e02b20')}
  /* ----- Flugzeuge ----- */
  P.PLANES.forEach((q,i)=>{const f=place(q.x,q.z,0);flieger(f,cols[i]);for(const s of[-1,1])board(AIR[i],q.x+s*2.5,7.55,q.z+4,11,1.05,'#f7f4ee',cols[i],s*PI/2);
    // Fluggastbrücke hoch über dem Boden
    const g=place(q.x+7,q.z+42,0);g('box',[0,6.4,12],[3,2.8,24],'#cfd6da');g('box',[-3,6.4,.5],[8,2.9,3.2],'#b9c2c7');for(let j=0;j<6;j++)for(const s of[-1,1])g('box',[s*1.52,6.7,3+j*3.8],[.06,1.2,2.6],'#8fd0e2');g('cyl',[1.2,2.5,4],[.7,5,.7],'#8b949c')});
  { const {x0,x1,z}=P.JUMBO,f=place((x0+x1)/2,z,0),c='#7c4f86';f('box',[0,7.4,0],[68,3.2,6],'#f7f4ee');f('cyl',[0,6.1,0],[6.1,68,6.1],'#f7f4ee',FLAT);f('ball',[-34,6,0],[18,5.6,6],'#f7f4ee');f('taper',[40,6.7,0],[5.6,13,5.6],'#f7f4ee',[0,0,-PI/2]);
    for(const s of[-1,1]){f('box',[0,7.7,s*3.03],[60,.5,.1],'#33404e');f('box',[0,6.4,s*3.04],[68,.6,.1],c);f('box',[4,4.8,s*20],[15,.6,29],'#dfe3e6',[0,s*-.1,0]);f('cyl',[-3,2.2,s*18],[2.7,7,2.7],c,FLAT);f('cyl',[-6.6,2.2,s*18],[2.2,.12,2.2],'#2a2433',FLAT);f('box',[41,11,s*8.2],[6,9,.5],c,[0,0,-.3]);f('cyl',[-12,1.9,s*5],[1.6,2.4,1.6],'#231a28',[PI/2,0,0])}
    f('box',[41,8.2,0],[5,.4,17],'#dfe3e6');f('box',[-39,7.6,0],[1.4,.6,3],'#2a2433',[0,0,.5]);f('cyl',[20,2,0],[.6,4,.6],'#8b949c');f('cyl',[20,.8,0],[1.6,1.4,1.6],'#231a28',[PI/2,0,0]);
    for(let i=0;i<8;i++)flat(x0+3+i*8,x0+7+i*8,z-.25,z+.25,9.03,G);for(const s of[-1,1])board('SCHLAFWAGEN 365',206,7.2+1.2,z+s*3.12,16,1.1,'#f7f4ee',c,s>0?0:PI)}
  /* ----- Gebäude ----- */
  const wand=(b,w,d,h)=>{const lx=w>d,L=Math.max(w,d);stueck(-L/2,L/2,12,(a,e)=>{const m=(a+e)/2,l=e-a,f=place((b.x0+b.x1)/2+(lx?m:0),(b.z0+b.z1)/2+(lx?0:m),0),q=(y,hh,t,c,g)=>f('box',[0,y,0],lx?[g?l-.7:l,hh,t]:[t,hh,g?l-.7:l],c,[0,0,0],g);q(.6,1.2,.8,'#c9d0d4');q(h-.5,1,.8,'#e8622a');q(h/2+.1,h-2.3,.3,'#8fc6d8',1);f('box',lx?[-l/2,h/2,0]:[0,h/2,-l/2],[.5,h,.5],'#f7f4ee')})};
  for(const b of S.SOLID){const w=b.x1-b.x0,d=b.z1-b.z0,x=(b.x0+b.x1)/2,z=(b.z0+b.z1)/2,h=b.y1,f=place(x,z,0);if(B.kasten(b,f,w,d,h,x,z))continue;
    if(b.k==='halle'){if(b.z0>91){stueck(b.x0,b.x1,24,(a,e)=>{const g=place((a+e)/2,z,0);g('box',[0,h/2,0],[e-a,h,.8],'#d8cfc0');g('box',[0,.6,-.42],[e-a,.5,.06],'#e8622a')})}else wand(b,w,d,h)}
    else if(b.k==='dach')stueck(b.x0,b.x1,30,(a,e,i)=>{const g=place((a+e)/2,z,0),L=e-a;g('box',[0,h-(h-b.y0)/2,0],[L,h-b.y0,d],h>12?'#5b7fa6':h<7?'#c4b8a6':'#eef1f2');if(h>8)g('box',[0,h+.05,0],[L,.12,2.4],h>12?'#f3c23c':'#9fb3bd');for(const m of h>12?[-20,0,20]:h<7?[-5,5]:[-24,-8,8,24])for(const u of[-L/4,L/4])g('box',[u,b.y0-.06,m],[h<7?6:9,.1,h<7?.5:1.2],'#fffbe9',[0,0,0],1)});
    else if(b.k==='schleuse'){f('box',[0,h/2,0],[w,h,d],'#4a5a78');f('box',[0,h+.05,0],[w+.2,.2,d+.1],G);for(let t=-d/2+1;t<d/2-1;t+=2.2)f('box',[-w/2-.03,1.4,t],[.08,1.6,1.4],'#7fe0c8',[0,0,0],1)}
    else if(b.k==='glas'){f('box',[0,h/2,0],[.2,h,d],'#a9dcea',[0,0,0],1);for(const s of[-1,1])f('box',[0,h/2,s*(d/2-.15)],[w,h,.3],'#e8622a');f('box',[0,h,0],[w,.3,d],'#e8622a')}
    else if(b.k==='schalter'){f('box',[0,.55,0],[w,1.1,d],'#2f5f8a');f('box',[0,1.15,0],[w+.1,.1,d+.2],'#fff6e6');for(let t=-w/2+1.6;t<w/2-1;t+=2.8){f('box',[t,1.55,.4],[.7,.5,.08],'#2a2433');f('box',[t,1.55,.35],[.6,.4,.02],'#a8e4ef',[0,0,0],1)}f('box',[-w/2-.02,.6,0],[.06,.5,d-.4],G)}
    else if(b.k==='regal'){f('box',[0,h/2,0],[w,h,d],'#5b2f4d');for(let j=0;j<3;j++)for(let t=-d/2+.4;t<d/2-.3;t+=.62)for(const s of[-1,1])f('box',[s*(w/2+.05),.45+j*.68,t],[.3,.44,.4],pick(R,['#e02b20','#f3c23c','#5fae57','#f29ac0','#fff6e6','#4a6fb5']))}
    else if(b.k==='sitze'){for(let t=-w/2+.6;t<w/2;t+=1.2){const c=(t|0)%2?'#2f7fa3':'#39889f';f('box',[t,.42,0],[1,.14,1.7],c);f('box',[t,.72,0],[1,.6,.16],c)}f('box',[0,.2,0],[w,.12,.2],'#8b949c')}
    else if(b.k==='kiosk'){f('box',[0,h/2,0],[w,h,d],'#8a5a34');f('box',[0,h+.2,0],[w+1.4,.4,d+1.4],'#e02b20');for(const s of[-1,1])f('box',[0,1.7,s*(d/2+.04)],[w-2,1.3,.06],'#ffe39c',[0,0,0],1);f('box',[-w/2-.04,1.7,0],[.06,1.3,d-2],'#ffe39c',[0,0,0],1);board('BREZELN',b.x0-.8,h+.9,z,7,1.2,'#fff6e6','#8a5a34',EAST)}
    else if(b.k==='maschine'){f('box',[0,h/2,0],[w,h,d],b.z0<0?'#d9772e':'#5a6b80');f('box',[0,h+.06,0],[w+.2,.2,d+.2],G);if(b.z0>0){f('box',[-w/2-.05,1.2,0],[.12,1.6,d-1.6],'#1c1720');f('box',[-w/2-.1,2.4,0],[.1,.4,d-1],'#ff5a3a',[0,0,0],1)}else for(let t=-w/2+2;t<w/2;t+=4)f('box',[t,1.5,-d/2-.04],[2.4,1.8,.08],'#7a4024')}
    else if(b.k==='hangar'){stueck(b.x0,b.x1,15,(a,e)=>{const g=place((a+e)/2,z,0);g('box',[0,h/2,0],[e-a,h,d],'#6f93b5');g('box',[-(e-a)/2,h/2,0],[.6,h,1.5],'#4f7396')});}
    else if(b.k==='stapel'){for(let i=0;i<6;i++)for(let j=0;j<5;j++)for(let l=0;l<2;l++){const c=pick(R,['#4a7fa5','#d9593a','#3f8f86','#e0a32e','#8a6fa5']);f('box',[-w/2+(i+.5)*w/6,1.3+l*2.6,-d/2+(j+.5)*d/5],[w/6-.15,2.52,d/5-.12],c)}}
    else if(b.k==='hotel'){house(b.x0,b.x1,b.z0,b.z1,h,pick(R,['#e8d9b8','#d98f6a']),{gable:false,roof:'#8f3f30',shop:true});board(b.x0<0?'HOTEL GUTE NACHT':'FRACHT & CO',x,h-1.6,b.z0-.2,b.x0<0?26:20,2.4,'#2a1c2b','#ffd98a',PI)}
    else if(b.k==='tanke'){f('box',[0,h-.3,0],[w,.6,d],'#e02b20');for(const s of[-1,1])for(const t of[-1,1])f('cyl',[s*(w/2-2),2,t*(d/2-2)],[.5,4,.5],'#fff6e6');for(const s of[-6,6])f('box',[s,.9,0],[1.2,1.8,.8],'#f3c23c');board('KEROSIN',x,h-.3,b.z0-.1,9,.62,'#e02b20','#fff6e6',PI)}}
  // Startplatz: Boardingtür mit verpasstem Flug
  { const f=place(-606,0,0);f('box',[0,6,0],[4,12,30],'#e8dcc6');for(let i=0;i<5;i++)f('box',[2.04,7.6,-11+i*5.5],[.06,3,4],'#8fc6d8',[0,0,0],1);board('BOARDING GESCHLOSSEN',-603.8,5,0,17,1.7,'#2a2433','#ffb02e',WEST)}
  B.ramps({deck:['#e8dcc6','#b9ad98'],treppe:['#cfd6da','#8b949c'],rampe:['#d98a45','#a5663a']},{rampe:'#fff6e6',treppe:'#e8622a'});
  for(const o of S.ROUND){const f=place(o.x,o.z),s=o.s||1;if(o.k==='rad'||B.rund(o,f,s))continue;
    if(o.k==='pfeiler'){f('cyl',[0,4.5,0],[1.4,9,1.4],'#eef1f2');f('cyl',[0,1,0],[1.5,.7,1.5],'#e8622a');f('cone',[0,8.2,0],[4.5,1.8,4.5],'#dfe6ea',[PI,0,0])}
    if(o.k==='tower'){f('taper',[0,18,0],[9,36,9],'#e8dcc6');for(let i=0;i<5;i++)f('box',[-4.1+i*.16,6+i*6,0],[.3,2.4,1.6],'#8fc6d8',[0,0,0],1);f('cyl',[0,37.5,0],[13,3,13],'#e8622a');f('cyl',[0,40.6,0],[12.4,3.4,12.4],'#8fd0e2',[0,0,0],1);f('cyl',[0,42.8,0],[13.6,1,13.6],'#fff6e6');f('cyl',[0,46,0],[.3,6,.3],'#e02b20');f('ball',[0,49.2,0],[1,1,1],'#ff5a3a',[0,0,0],1)}}
  // Parkplatz
  for(let r=0;r<4;r++)for(let i=0;i<23;i++)flat(-418.1+i*12-.1,-417.9+i*12+.1,157+r*22,163+r*22,.05,Y);board('P  LANGZEIT',-436,5,190,9,2.2,'#2a5a8a','#fff',EAST);{const f=place(-435.7,190,0);for(const s of[-1,1])f('box',[0,2,s*3.6],[.3,4,.3],'#8b949c')}
  /* ----- Zaun am Rand ----- */
  { const pts=[],r=90,X=640,Z=335;const bogen=(cx,cz,a0)=>{for(let i=0;i<=8;i++){const a=a0+i/8*PI/2;pts.push([cx+Math.cos(a)*r,cz+Math.sin(a)*r])}};bogen(X-r,Z-r,0);bogen(-X+r,Z-r,PI/2);bogen(-X+r,-Z+r,PI);bogen(X-r,-Z+r,PI*1.5);
    pts.forEach((a,i)=>{const b=pts[(i+1)%pts.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l<.1)return;const n=Math.max(1,Math.round(l/14)),yaw=Math.atan2(b[0]-a[0],b[1]-a[1]);for(let j=0;j<n;j++){const t=(j+.5)/n,f=place(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,0,yaw);f('box',[0,1.1,0],[.16,1.8,l/n-.4],j&1?'#e8622a':'#fff6e6');f('box',[0,1.4,l/n/2],[.3,2.8,.3],'#6d6570')}}) }
  B.tor();
  // Wegweiser und Schilder in der Halle
  post(-546,-15,[['◀ Startbahn'],['▲ Terminal'],['Zubringer ▶']]);post(-500,-126,[['◀ Startbahn'],['▲ Vorfeld']]);post(-500,60,[['▲ Gepäckband'],['Parkplatz ▶']]);post(496,-60,[['Zuhause ▶','#e02b20']]);post(496,64,[['◀ Zuhause','#e02b20']]);post(345,46,[['Zuhause ▲','#e02b20']]);
  const haenge=(t,x,z,bg='#2a2433',fg='#ffd23f')=>{board(t,x-.2,7.4,z,11,1.4,bg,fg,EAST);const f=place(x,z,0);f('box',[0,7.4,0],[.24,1.5,11.2],bg);for(const s of[-1,1])f('box',[0,8.6,s*4],[.1,1.2,.1],'#8b949c')};
  haenge('Alle Gates ▲',-398,33);haenge('Sicherheitskontrolle',-316,21);haenge('Duty-free ▲',-272,36,'#5b2f4d','#fff6e6');haenge('Gates A1 bis A9 ▲',-150,20);haenge('Gates B1 bis B9 ▲',-150,50);haenge('Zuhause ▲',30,20,'#e02b20','#fff6e6');haenge('Ausgang ▲',160,31);haenge('Ausgang ▲',300,34,'#e02b20','#fff6e6');
  board('FLUGHAFEN FEIERABEND',-431,12.4,35,40,4,'#2a5a8a','#fff6e6',EAST);board('FLUGHAFEN FEIERABEND',-50,12.4,71.4,52,4,'#2a5a8a','#fff6e6',0);board('GEPÄCK',-332,4.6,82,9,1.2,'#f3c23c','#2a1c2b',EAST);board('HANGAR 365',375,10,-100,24,3,'#2a5a8a','#fff6e6',EAST);
  // Förderband: Querstreifen, damit man das Tempo sieht
  for(let x=-329;x<262;x+=6)flat(x,x+.5,72.4,91.6,.06,'#6a6274');for(let x=-428;x<330;x+=9)if(S.soil(x,35)==='fliesen')flat(x,x+4.5,34.6,35.4,.05,'#e8622a');
  for(let x=-424;x<330;x+=8)flat(x,x+.35,.6,69.6,.03,'#cfc4b0');
  let grollen=0;
  return{menu:t=>[[-612+Math.sin(t)*8,26,40+Math.cos(t)*10],[-470,-6,-14]],
    props:{koffer,schild:f=>{f('cyl',[0,.05,0],[.5,.1,.5],'#2a2433');f('cyl',[0,.55,0],[.09,1,.09],'#8b949c');f('box',[0,1.02,0],[.12,.1,1.6],'#e02b20')}},
    mover:{leer:f=>f('box',[0,-4,0],[.1,.1,.1],'#59545f'),jet:f=>flieger((g,p,s,c,r)=>f(g,p,s,c,r),'#e02b20'),
      schlepper:f=>{f('box',[0,.75,0],[1.7,.8,2.6],'#f3c23c');f('box',[0,1.5,-.5],[1.5,.9,.2],'#2a2433');f('box',[0,1.95,-.3],[1.6,.1,1.5],'#fff6e6');for(const q of[-2.9,-5.8]){f('box',[0,.6,q],[1.7,.16,2.4],'#5a6b80');for(let i=0;i<5;i++)f('box',[(i%2-.5)*.8,1+(i>3?.55:0),q-.8+(i%3)*.75],[.75,.6,.6],['#e02b20','#3f8f86','#4a6fb5','#7c4f86','#e0793f'][i])}for(const q of[.8,-.8,-2.2,-3.6,-5.1,-6.5])for(const s of[-1,1])f('cyl',[s*.8,.32,q],[.6,.2,.6],'#231a28',FLAT)}},
    // Die startende Maschine hört man, bevor man sie sieht
    tick(t,p,snd){if(t<grollen)return;grollen=t+.22;const q=S.CARS[0].at(p.t),d=Math.hypot(q.x-p.x,q.z-p.z,(q.y||0)-p.y);if(p.n&&d<230)snd.noise(260+400*(1-d/230),.5,.7*(1-d/230)**1.5)},
    plan(c,{sx,sz,k,rc,MW,MH}){c.fillStyle='#fff6e6';c.beginPath();c.roundRect(4,4,MW-8,MH-8,46);c.fill();c.save();c.beginPath();c.roundRect(10,10,MW-20,MH-20,42);c.clip();c.fillStyle='#8db668';c.fillRect(0,0,MW,MH);
      const M={asphalt:'#7a7284',bahn:'#4f4a56',beton:'#c3bbae',fliesen:'#f4efe6',band:'#423c4b'};for(const r of P.ROAD)rc(r,M[r[4]]);for(let x=-570;x<590;x+=30)rc([x,x+16,-231.5,-228.5],'#fff');
      for(const [a,b,r] of P.HILLS){const g=c.createRadialGradient(sx(a),sz(b),2,sx(a),sz(b),r*k);g.addColorStop(0,'rgba(255,246,230,.6)');g.addColorStop(1,'rgba(255,246,230,0)');c.fillStyle=g;c.beginPath();c.arc(sx(a),sz(b),r*k,0,7);c.fill()}
      for(const o of S.ROUND)if(o.k==='baum'||o.k==='tower'){c.fillStyle=o.k==='baum'?'#4f7f4a':'#e8622a';c.beginPath();c.arc(sx(o.x),sz(o.z),o.k==='baum'?2.2:6,0,7);c.fill()}
      const C={rumpf:'#fff',fluegel:'#fff',jumbo:'#fff',jfluegel:'#fff',halle:'#2f7fa3',schleuse:'#4a5a78',hangar:'#4f7396',container:'#d9593a',stapel:'#d9593a',hotel:'#c9694f',auto:'#5b2f4d',heim:'#e02b20',maschine:'#d9772e',deck:'#e8dcc6',regal:'#5b2f4d',glas:'#e8622a'};for(const b of S.SOLID)if(C[b.k])rc([b.x0-.6,b.x1+.6,b.z0-.6,b.z1+.6],C[b.k]);for(const r of S.RAMP)if(r.k!=='deck')rc([r.x0,r.x1,r.z0,r.z1],'#f3a13c')}}
}
