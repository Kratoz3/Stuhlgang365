// Bild der Bergstadt. Der Plan dazu steht in bergstadt.js
import * as P from './bergstadt.js';
export const LOOK={sky:['#d6ecec','#a6dbe6','#3f9fce','#fff7dc'],sun:[70,420,2.3],range:[230,1000],fog:'#cfe8ea',light:[1.85,1.75],farben:['#fdf8ee','#b7a7ae','#ffe9c4'],low:1e9,pad:'#ffb02e',kachel:128,hang:.8,weit:150};
const PI=Math.PI,TAU=2*PI,FARBEN=['#f6c9a8','#f3a59a','#f7e3a6','#a9d8c6','#9fc8e0','#f4efe2','#e9b7c6','#c9b6e0','#f0b06a'],DACH=['#d0714c','#c9c0b2','#a8584a','#8fa3a6','#dbc4a0','#b8866a'],TURM=['#6fa3bd','#8fb4c4','#5f8aa8','#b9c9cf','#7f8fb0'];
// Horizont: Inseln in der Bucht, eine rote Hängebrücke, Wolken
export function horizont(f,R){for(let i=0;i<26;i++){const a=PI/2+(i-13)*.14+R()*.05,r=900,h=26+R()*66*(1-Math.abs(i-13)/22);f('cone',[Math.sin(a)*r,h/2-34,Math.cos(a)*r],[230+R()*150,h,80],i&1?'#93bcc6':'#a2c7cd',[0,a,0])}
  for(let i=0;i<20;i++){const a=-PI/2+(i-10)*.17,r=905,h=40+R()*70;f('cone',[Math.sin(a)*r,h/2-34,Math.cos(a)*r],[260+R()*120,h,80],i&1?'#9cc2a8':'#8db79f',[0,a,0])}
  const c='#d2502f',X=a=>[Math.sin(a)*840,Math.cos(a)*840],T=[1.98,2.22];for(const a of T){const [x,z]=X(a);for(const d of[-1,1]){const [x2,z2]=X(a+d*.004);f('box',[x2,26,z2],[4,120,4],c,[0,a,0])}for(const y of[20,46,72])f('box',[x,y,z],[10,4,4],c,[0,a,0])}for(let i=0;i<34;i++){const a=1.78+i*.0194,[x,z]=X(a+.0097);f('box',[x,2,z],[17.4,3.4,5],c,[0,a+.0097,0]);const u=a<T[0]?1-(T[0]-a)/.2:a>T[1]?1-(a-T[1])/.2:(2*(a-T[0])/(T[1]-T[0])-1)**2,y=6+76*Math.max(0,u)**1.6;f('box',[x,y,z],[17.4,1.4,1.4],c,[0,a,0]);f('box',[x,(y+2)/2,z],[.8,y-2,.8],c)}
  for(let i=0;i<15;i++){const a=R()*TAU,h=190+R()*260;for(let j=0;j<4;j++)f('ball',[Math.sin(a+j*.05)*880,h+R()*12,Math.cos(a+j*.05)*880],[80+R()*50,20+R()*14,40],j&1?'#ffffff':'#f2fafa',[0,a,0])}}
export function bild(B){
  const {S,K,R,W,T,acc,place,flat,board,quad,gy,shade,pick,DRAW,EAST,WEST,FLAT,LAY,gelaende,post,rgb,mat4,base,scene,human,boden,teile}=B,G=B.rng(77),{X0,Z0,PX,PZ,NX,NZ,BX,BZ,nodeX,nodeZ,TOP}=P;
  const TONE={asphalt:['#716a7a','#686171'],gehweg:['#d2c8ba','#c7bdaf'],pflaster:['#c9b196','#bda58a'],treppe:['#d9cfbf','#b7ab99'],gras:['#8cbb68','#80af5e'],hafen:['#b9ac9c','#aea191']};
  const nahe=(x,z,y)=>{const f=y===undefined?place(x,z):place(x,z,y);return(g,p,s,c,r)=>f(g,p,s,c,r,'d')};
  // Streifen auf dem Boden, folgt dem Gelände
  const dec=(x0,x1,z0,z1,c,h=.05)=>{const q=x1-x0>z1-z0,L=q?teile(x0,z0,x1,z0,x1-x0):teile(x0,z0,x0,z1,z1-z0),y=(a,b)=>W(a,boden(a,b)+h,b);for(let i=1;i<L.length;i++){const [a,b,c0,d]=q?[x0+L[i-1],x0+L[i],z0,z1]:[x0,x1,z0+L[i-1],z0+L[i]];quad(acc((a+b)/2,(c0+d)/2,'d'),y(a,c0),y(a,d),y(b,d),y(b,c0),c)}};
  // Teil, das mit dem Hang kippt (Autos)
  const kipp=(x,z,yaw)=>{const e=1.8,s=Math.sin(yaw),c=Math.cos(yaw),p=-Math.atan((gy(x+s*e,z+c*e)-gy(x-s*e,z-c*e))/(2*e)),F=new T.Matrix4().makeRotationFromEuler(new T.Euler(p,yaw,0,'YXZ')).setPosition(x,gy(x,z),z);return(g,q,sz,col,r,gl)=>acc(x,z,gl).geo(base[g],F.clone().multiply(mat4(q,sz,r)),col)};
  /* ----- Boden ----- */
  { const X=[],Z=[];for(let x=-820;x<X0-BX-1;x+=28)X.push(x);X.push(X0-BX,X0-5);for(let i=0;i<=NX;i++)for(const d of[0,5,8,13,19,25,31,37,43,49,54,57])if(i<NX||d<=8)X.push(nodeX(i)+d);for(let x=566;x<=650;x+=21)X.push(x);
    Z.push(-440,-400,-366,-341,-336);for(let j=0;j<=NZ;j++)for(const d of[0,6,9,20,30.5,35.5,46,57,60])if(j<NZ||d<=9)Z.push(nodeZ(j)+d);Z.push(366,400,440);const s=q=>[...new Set(q)].sort((a,b)=>a-b);
    gelaende(s(X),s(Z),()=>1,(x,z)=>{const k=S.soil(x,z);return TONE[k][k==='treppe'?Math.floor(x/2)&1:Math.floor(x/6)&1]},(a,b,c,d)=>{const x=(a+b)/2,z=(c+d)/2;return S.nah(x,z).s.some(q=>q.k==='haus'&&a>=q.x0-.1&&b<=q.x1+.1&&c>=q.z0-.1&&d<=q.z1+.1&&q.y0<gy(x,z)-1&&q.y1>Math.max(gy(a,c),gy(b,c),gy(a,d),gy(b,d))+.1)}) }
  /* ----- Straßen: Mittelstreifen, Zebrastreifen, Kabelbahngleise ----- */
  const Y='#f4ead6',sperr=(i,j)=>P.riegel(i,j)||j===5&&(i===P.DOM||i===P.MARKT);
  for(let j=0;j<=NZ;j++){const z=nodeZ(j),bahn=j===3||j===7;for(let i=0;i<NX;i++){const x=nodeX(i);if(sperr(i,j))continue;if(bahn)for(const q of[-3,-1.6,1.6,3])for(let k=0;k<6;k++)dec(x+k*PX/6,x+(k+1)*PX/6,z+q-.09,z+q+.09,'#4a4452',.075);else for(let k=0;k<5;k++)dec(x+11+k*9,x+15+k*9,z-.14,z+.14,Y);if((i+j)%2)for(let k=0;k<6;k++)dec(x+6,x+8.6,z-5+k*1.8,z-4.1+k*1.8,Y)}
    if(bahn)for(const q of[-3,-1.6,1.6,3])dec(nodeX(18),nodeX(19)+6,z+q-.09,z+q+.09,'#4a4452',.075)}
  for(let i=0;i<=NX;i++)for(let j=0;j<NZ;j++)for(let k=0;k<4;k++)dec(nodeX(i)-.13,nodeX(i)+.13,nodeZ(j)+13+k*11,nodeZ(j)+17.5+k*11,Y);
  for(const j of[1,5,9])for(const i of[0,3,8,13,16])if(!sperr(i,j))for(let q=0;q<3;q++){const x=nodeX(i)+20+q*3,z=nodeZ(j)+3;for(const m of[-1,1]){const A=acc(x,z),y=(a,b)=>W(a,gy(a,b)+.08,b);quad(A,y(x+1,z),y(x+.3,z),y(x-1,z+m*1.4),y(x-.3,z+m*1.4),Y)}}
  // Bordsteine rund um jeden Block
  for(let i=0;i<NX;i++)for(let j=0;j<NZ;j++){const a=nodeX(i)+5,b=nodeX(i+1)-5,c=nodeZ(j)+6,d=nodeZ(j+1)-6,o=sperr(i,j),u=sperr(i,j+1),K1='#ece3d5';if(!o)dec(a,b,c,c+.3,K1,.09);if(!u)dec(a,b,d-.3,d,K1,.09);dec(a,a+.3,c,d,K1,.09);dec(b-.3,b,c,d,K1,.09)}
  /* ----- Häuser ----- */
  const D=P.DAECHER;
  D.forEach((b,i)=>{if(b.art==='markt')return;const n=D[i+1],folgt=n&&Math.abs(n.x0-b.x1)<.05&&Math.abs(n.z0-b.z0)<.05&&!n.erst,turm=b.art==='turm',t=turm?'h':'f',lager=b.art==='lager',riegel=b.art==='riegel',c=lager?['#d9593a','#3f8f86','#e0a32e','#4a7fa5','#c9694f'][b.c%5]:turm?TURM[b.f%5]:riegel?'#cfc3b4':FARBEN[(b.f+(b.erst?0:i))%9],{x0,x1,z0,z1,y1}=b,x=(x0+x1)/2,z=(z0+z1)/2,u=b.y0+1.5;
    // Straßenseite ist die, die am Gehweg steht. Jedes Haus hat eine Fensterart, manche einen Laden
    const jr=Math.round((z-Z0)/PZ),vorn=z<nodeZ(jr)?1:-1,anStr=Math.abs(Math.abs((vorn>0?z1:z0)-nodeZ(jr))-BZ)<.1,o={R:G,turm,stil:lager?3:(b.f*5+(b.erst?0:i)*3)%7%4,du:G()*8|0,farbe:i,laden:!turm&&!lager&&i%4===1?(i>>2)%3:undefined},str=q=>anStr&&vorn===q;
    const N=B.wand(x1,z0,x0,z0,u,y1,c,{...o,strasse:str(-1)}),Sd=B.wand(x0,z1,x1,z1,u,y1,c,{...o,strasse:str(1)});if(b.erst||turm)B.wand(x0,z0,x0,z1,u,y1,c,{...o,laden:undefined});B.wand(x1,z1,x1,z0,folgt?n.y1-.2:u,y1,c,folgt?{...o,auf:n.y1,eg:false}:{...o,laden:undefined});
    const f=place(x,z,y1),w=x1-x0,d=z1-z0,rand=lager?'#fff6e6':turm?'#e8eef0':riegel?'#8d8794':'#fffaf0';{const A=acc(x,z),a=x0-.12,e=x1+.12,o=z0-.12,q=z1+.12,h=y1-.34,V=(m,n,l)=>W(m,n,l);quad(A,V(a,h,o),V(e,h,o),V(e,y1,o),V(a,y1,o),rand);quad(A,V(e,h,q),V(a,h,q),V(a,y1,q),V(e,y1,q),rand);if(b.erst||turm)quad(A,V(a,h,q),V(a,h,o),V(a,y1,o),V(a,y1,q),rand);quad(A,V(e,h,o),V(e,h,q),V(e,y1,q),V(e,y1,o),rand);quad(A,V(a,y1,o),V(e,y1,o),V(e,y1,q),V(a,y1,q),rand)}
    const dach=riegel?'#716a7a':turm?'#9fb0b8':lager?'#b9b3a8':DACH[(b.f*7+i)%6];quad(acc(x,z),W(x0+.35,y1+.02,z0+.35),W(x0+.35,y1+.02,z1-.35),W(x1-.35,y1+.02,z1-.35),W(x1-.35,y1+.02,z0+.35),dach);
    // Querfugen auf jedem Dach: daran sieht man das Tempo
    for(let q=x0+3.5;q<x1-1;q+=4)quad(acc(x,z,'d'),W(q,y1+.03,z0+.4),W(q,y1+.03,z1-.4),W(q+.22,y1+.03,z1-.4),W(q+.22,y1+.03,z0+.4),shade(dach,.86));
    if(b.erst&&!turm&&!riegel){if(b.auf<.6)for(let q=0;q<2;q++)for(const m of[-1,1])quad(acc(x,z,'d'),W(x0+3+q*2.4,y1+.05,z),W(x0+2.3+q*2.4,y1+.05,z),W(x0+1+q*2.4,y1+.05,z+m*2.2),W(x0+1.7+q*2.4,y1+.05,z+m*2.2),'#fffaf0');else if(b.auf<3.8){const o=place(x0,z,y1);o('box',[-.12,-.2,0],[.3,.44,d+.2],'#ffb02e')}} // orange Kante: mit einem Sprung zu schaffen
    if(riegel)for(let q=x0+1;q<x1-2;q+=5)quad(acc(x,z,'d'),W(q,y1+.05,z-.14),W(q,y1+.05,z+.14),W(q+2.6,y1+.05,z+.14),W(q+2.6,y1+.05,z-.14),Y);
    // Erker zur Straße: hängt über dem Gehweg und hört auf, bevor er im Weg wäre
    if(!turm&&!lager&&!riegel&&anStr&&i%3){const q=vorn>0?Sd:N;if(q){const L=vorn>0?.3:.7,t=w*L,bw=Math.min(2.7,w*.26),e=Math.floor((q.oben-q.hoch(t-1.5,t+1.5)-2.7)/q.ETAGE);if(e>0){const h=e*q.ETAGE+.25,m=q.at(t,0,.45),k=place(m.x,m.z,y1);k('box',[0,-.3-h/2,0],[bw,h,.9],shade(c,1.07));k('box',[0,-.2,0],[bw+.3,.26,1.2],'#fffaf0');k('box',[0,-.3-h-.12,0],[bw-.3,.3,.7],shade(c,.8));for(let r=0;r<e;r++)q.teil(t,bw-.1,.92,r,(o.du+3)&7)}}}
    if(lager){const e=place(x0,z,0);e('box',[-.08,1.7,0],[.2,3.4,6],shade(c,.7));board(['FISCH','SEGEL','KOFFER','TAUE','KAFFEE'][b.c%5],x0-.14,4.6,z,12,1.5,'#fff6e6',c,EAST)}
    if(turm&&!b.sky){if(b.f%3===0){f('box',[w*.1,1.6,0],[w*.4,3.2,d*.4],'#c9d3d6');f('cyl',[w*.1,6.2,0],[.24,6,.24],'#d2502f')}}});
  /* ----- Übrige Kästen ----- */
  for(const b of S.SOLID){if(b.k==='haus')continue;const w=b.x1-b.x0,d=b.z1-b.z0,x=(b.x0+b.x1)/2,z=(b.z0+b.z1)/2,h=b.y1-b.y0;
    if(b.k==='auto'){const k=kipp(x,z,b.q?PI/2:0),f=(g,p,s,c,r)=>k(g,p,s,c,r,'d'),c=pick(R,['#e7b13a','#4a8f9c','#f4ece0','#7c4f86','#c9382c','#3f6f5f']);f('box',[0,.62,0],[1.9,.6,4.2],c);f('box',[0,1.14,-.15],[1.6,.5,2.1],'#3a3048');f('box',[0,1.42,-.15],[1.62,.08,1.9],c);for(const a of[-1.3,1.3])f('box',[0,.3,a],[1.98,.6,.62],'#231a28');for(const a of[-1,1])f('box',[0,.68,a*2.12],[1.7,.16,.04],a>0?'#fff6d0':'#ff4a3a');continue}
    if(b.k==='container'){B.kasten({...b,y1:b.y1},place(x,z,0),w,d,b.y1,x,z);continue}
    const f=place(x,z,b.y0);if(B.kasten(b,place(x,z,0),w,d,b.y1,x,z)&&b.k!=='deck')continue;
    if(b.k==='office'){const g=place(x,z,TOP),H=b.y1-TOP,o={turm:true,R:G},c='#8fc3cf';B.wand(b.x1,b.z1,b.x1,b.z0,TOP+17,b.y1,c,{...o,auf:TOP+14.6,eg:false,schatten:false});B.wand(b.x1,b.z0,b.x0,b.z0,TOP-2,b.y1,c,o);B.wand(b.x0,b.z1,b.x1,b.z1,TOP-2,b.y1,c,o);B.wand(b.x0,b.z0,b.x0,b.z1,TOP-2,b.y1,c,o);for(const s of[-1,1])g('box',[w/2-.5,8.5,s*(d/4+4.6)],[1.4,17,d/2-9],'#e8dcc6');g('box',[0,H+.5,0],[w+1,1,d+1],'#e8dcc6');g('box',[w/2,17.6,0],[1.2,1.2,d+1],'#e8dcc6');board('BÜRO',b.x1+.2,TOP+H-6,0,22,7,'#e02b20','#fff6e6',WEST);g('cyl',[0,H+7,0],[.5,13,.5],'#d2502f')}
    else if(b.k==='dom'){f('box',[0,h/2,0],[w,h,d-.6],'#f0e4cc');for(const s of[-1,1]){const y=boden(s<0?b.x0-1:b.x1+1,z)-b.y0;for(const [r,c,e] of[[5.4,'#dccdb0',.06],[4.6,'#46697f',.1],[2.6,'#e0a34a',.14],[1.1,'#c9694f',.18]])f('cyl',[s*(w/2+e),h*.72,0],[r,.12,r],c,[0,0,PI/2]);f('box',[s*(w/2+.08),y+2.6,0],[.2,5.6,4.4],'#dccdb0');f('box',[s*(w/2+.16),y+2.3,0],[.2,4.8,3.4],'#7a4b32');f('box',[s*(w/2+.24),y+2.3,0],[.12,4.8,.16],'#5b3a26')}for(const s of[-1,1]){f('box',[0,h/2,s*(d/2-.2)],[w,h,.4],'#f0e4cc');for(let i=0;i<5;i++){f('box',[-w/2+4+i*6.5,h*.62,s*(d/2+.04)],[2.2,6.4,.1],['#7fb6d6','#e0a34a','#c9694f','#6fae8a','#9a7fc0'][i]);f('box',[-w/2+.8+i*6.5,h*.45,s*(d/2+.5)],[.9,h*.9,1.2],'#dccdb0')}}const A=acc(x,z),y=b.y1,r=8;for(const s of[-1,1])quad(A,W(b.x0-.5,y,z+s*(d/2+.7)),W(b.x1+.5,y,z+s*(d/2+.7)),W(b.x1+.5,y+r,z),W(b.x0-.5,y+r,z),'#5f8f80');for(const q of[b.x0,b.x1])A.tri(W(q,y,b.z0),W(q,y,b.z1),W(q,y+r,z),rgb('#f0e4cc'))}
    else if(b.k==='domturm'){f('box',[0,h/2,0],[w,h,d],'#f4ead6');for(const q of[.42,.66,.86])f('box',[0,h*q,0],[w+.5,.6,d+.5],'#dccdb0');f('box',[-w/2-.04,h*.76,0],[.1,4,2.4],'#46697f');f('box',[-w/2-.04,h*.54,0],[.1,4,2.4],'#46697f');f('cone',[0,h+6,0],[w*1.35,12,d*1.35],'#5f8f80');f('ball',[0,h+12.4,0],[1,1,1],'#f3c23c')}
    else if(b.k==='marktdach'){for(let i=0;i<9;i++){const q=place(b.x0+(i+.5)*w/9,z,b.y1);q('box',[0,-.35,0],[w/9,.7,d],i&1?'#fff6e6':'#e0553a');q('box',[0,-.72,0],[w/9-1,.06,d-2],i&1?'#fff1d0':'#f7c9a0')}for(const [xx,yaw] of[[b.x0-.1,EAST],[b.x1+.1,WEST]])board('MARKTHALLE',xx,b.y1-1.6,z,26,2.2,'#e0553a','#fff6e6',yaw)}
    else if(b.k==='torbogen'){f('box',[0,h/2,0],[w,h,d],'#d2502f');f('box',[0,h+.2,0],[w+1,.5,d],'#fff6e6');board('ZUM HAFEN',b.x0-.1,b.y0+h/2,z,8.6,2,'#d2502f','#fff6e6',EAST)}
    else if(b.k==='bogen'){f('box',[0,h/2,0],[w,h,d],'#e9dcc6');f('box',[0,h+.03,0],[w-.6,.06,d],'#c98b52')}
    else if(b.k==='beet'){const g=b.y1-1;const q=place(x,z,g);q('box',[0,.3,0],[w,1.4,d],'#4f8a4c');for(let i=0;i<4;i++)q('ball',[0,1.06,-d/2+.8+i*(d-1.6)/3],[.9,.6,1],['#f06a8a','#fff6e6','#f3a53c','#b388e0'][i])}
    else if(b.k==='decke'){f('box',[0,h-.35,0],[w,.7,d],'#c3bbae');for(let i=0;i<4;i++)f('box',[-w/2+2+i*(w-4)/3,h+.03,0],[.3,.06,d-1],'#a89f91')}
    else if(b.k==='balken'){f('box',[0,h-.12,0],[w,.24,d],'#f3b21c');f('box',[0,h-.7,0],[w,.8,.6],'#c98b12');for(let i=0;i<11;i++)f('box',[-w/2+2+i*4.4,h+.02,0],[.5,.05,d-.4],'#2a2433')}}
  // Hochbahn: Gleise auf Stelzen, folgt der leichten Neigung
  for(const r of S.RAMP)if(r.k==='gleis'||r.k==='schanze'){const x=(r.x0+r.x1)/2,z=(r.z0+r.z1)/2,l=r.x1-r.x0,m=(r.a+r.b)/2,n=Math.atan2(r.b-r.a,l),F=new T.Matrix4().makeRotationZ(n).setPosition(x,m,z),f=(g,p,q,c,d)=>acc(x,z,d).geo(base[g],F.clone().multiply(mat4(p,q)),c),w=r.z1-r.z0;if(r.k==='schanze'){f('box',[0,-.1,0],[l+.3,.24,w],'#c98b52');for(let i=0;i<3;i++)f('box',[-3+i*3,.04,0],[.7,.06,w-1],'#ffb02e','d');continue}
    f('box',[0,-.55,0],[l+.06,1.1,w],'#c9553a');for(const s of[-1,1]){f('box',[0,.08,s*1.2],[l+.06,.16,.16],'#5b6b7c');f('box',[0,.02,s*(w/2-.3)],[l+.06,.06,.5],'#fff6e6')}for(let i=0;i<8;i++)f('box',[-l/2+1+i*l/8,.03,0],[.6,.07,4.4],'#7a4b32','d')}
  // Endhaltestelle der Hochbahn
  { const e=P.GLEIS.at(-1),a=P.GLEIS[0];board('GLEISENDE',e.x1-4,e.y1+7.2,e.z0+3.4,12,2,'#e02b20','#fff6e6',EAST);const f=place(e.x1-3.6,(e.z0+e.z1)/2,e.y1);for(const s of[-1,1])f('box',[0,4,s*6.4],[.4,9,.4],'#8b949c');f('box',[0,7.2,0],[.3,2.3,13],'#e02b20');board('HOCHBAHN ▲',a.x0-10,a.y1+5.4,(a.z0+a.z1)/2,11,1.7,'#c9553a','#fff6e6',EAST);const g=place(a.x0-9.6,(a.z0+a.z1)/2);for(const s of[-1,1])g('box',[0,3,s*5.6],[.4,7,.4],'#8b949c')}
  B.ramps({deck:['#e8dcc6','#b9ad98'],kicker:['#d98a45','#a5663a'],brett:['#c98b52','#8a5a34']},{kicker:'#fff6e6',deck:'#e8622a',brett:'#ffb02e'});
  /* ----- Rundes ----- */
  for(const o of S.ROUND){const s=o.s||1,f=o.y===undefined?place(o.x,o.z):place(o.x,o.z,o.y);if(o.k==='strassenbaum'){B.rund({...o,k:'baum'},f,s);continue}if(B.rund(o,f,s))continue;
    if(o.k==='schorn'){const f=nahe(o.x,o.z,o.y);f('box',[0,.95,0],[.95,1.9,.95],'#b5553f');f('box',[0,1.95,0],[1.2,.24,1.2],'#fff6e6')}
    if(o.k==='tank'){for(const a of[-1,1])f('box',[a*.95,.7,0],[.16,1.4,2],'#5b3a26');f('taper',[0,2.6,0],[3.4,2.6,3.4],'#a5663a');f('cone',[0,4.5,0],[3.5,1.3,3.5],'#8b949c')}
    if(o.k==='saeule'){f('cyl',[0,o.h/2-1,0],[.9,o.h+2,.9],'#3f8f86');f('cone',[0,o.h-.8,0],[3.4,1.8,3.4],'#3f8f86',[PI,0,0])}
    if(o.k==='traeger')f('box',[0,o.h/2-1,0],[.6,o.h+2,.6],'#8b949c');
    if(o.k==='stelze'){f('box',[0,o.h/2-1,0],[.8,o.h+2,.8],'#c9553a');const q=o.z>P.nodeZ(8)?-1:1;f('box',[0,o.h-.4,q*1.4],[.7,.8,3.4],'#c9553a')}
    if(o.k==='riesenrad'){for(const s2 of[-1,1])for(const t of[-1,1])f('box',[s2*1.6,8.4,t*4.6],[.6,18.6,.6],'#fff6e6',[t*.5,0,0])}}
  // Trampoline: Matratze mit Schild
  for(const [x,z,y] of P.FEDER){const f=kipp(x+4.6,z,0);f('box',[0,.32,0],[3.4,.5,3.4],'#fff6e6');f('box',[0,.6,0],[3.1,.1,3.1],'#4a90d9');for(const a of[-1,1])f('box',[a*1.72,.34,0],[.1,.4,3.4],'#e02b20');for(const m of[-1,1])f('box',[m*.55,.67,.1],[.36,.04,1.6],'#ffffff',[0,m*.75,0]);f('cyl',[0,2.4,2.4],[.14,4.8,.14],'#8b949c');board('MATRATZEN-MEYER',x+4.4,y+5,z+2.4,4.6,.8,'#4a90d9','#fff6e6',EAST)}
  /* ----- Ränder: Häuserzeilen außerhalb, Hafenkante, Meer ----- */
  const aussen=(x0,x1,z0,z1,h,i)=>{const y0=Math.min(gy(x0,z0),gy(x1,z0))-3,y1=Math.max(gy(x0,z0),gy(x1,z0))+h,c=FARBEN[i%9],f=place((x0+x1)/2,(z0+z1)/2,y1);const o={R:G,stil:i%4,du:i&7,farbe:i};B.wand(x1,z0,x0,z0,y0,y1,c,{...o,strasse:z0>0});B.wand(x0,z1,x1,z1,y0,y1,c,{...o,strasse:z1<0});B.wand(x0,z0,x0,z1,y0,y1,c,o);B.wand(x1,z1,x1,z0,y0,y1,c,o);f('box',[0,-.1,0],[x1-x0+.4,.4,z1-z0+.4],DACH[i%6])};
  for(const s of[-1,1])for(let r=0;r<2;r++)for(let x=-760,i=0;x<560;i++){const w=13+R()*9,a=341.6+r*30,b=a+17;aussen(x,x+w,s>0?a:-b,s>0?b:-a,(r?12:7.5)+R()*7,i*5+r+(R()*9|0));x+=w+(R()<.2?5:0)}
  { const x=650;for(let z=-440;z<440;z+=20){const f=place(x+.6,z+10,0);f('box',[0,-1.4,0],[1.6,3.4,20],'#8d8794');f('box',[0,.42,0],[1.2,.5,19.6],z/20&1?'#fff6e6':'#e02b20');if((z/20)%3===0){f('cyl',[-1.8,.4,0],[.6,.9,.6],'#2a2433');f('ball',[-1.8,.9,0],[.8,.5,.8],'#2a2433')}}
    const A='#4fb6c8',C='#58bfcf';for(let i=0;i<13;i++)for(let j=0;j<26;j++){const a=652+i*46,b=-598+j*46;quad(acc(a+23,b+23),W(a,-2.4,b),W(a,-2.4,b+46),W(a+46,-2.4,b+46),W(a+46,-2.4,b),(i+j)&1?A:C)}
    const schiff=(x,z,l,c,seg)=>{const f=place(x,z,-2.4,.3);f('box',[0,1.4,0],[l*.3,2.8,l],c);f('cone',[0,1.4,l*.62],[l*.3,l*.3,2.8],c,LAY);f('box',[0,3,0],[l*.32,.4,l*1.02],'#fff6e6');if(seg){f('cyl',[0,l*.55,0],[.3,l,.3],'#7a4b32');const q=acc(x,z);q.tri(W(x,2,z+.4),W(x,l*.95,z+.4),W(x+.6,2,z+l*.5),rgb('#fffaf0'));q.tri(W(x,2,z-.6),W(x,l*.8,z-.6),W(x+.4,2,z-l*.42),rgb('#f6d8c0'))}else{f('box',[0,5,-l*.2],[l*.24,4,l*.3],'#fff6e6');f('cyl',[0,8.6,-l*.2],[l*.09,4,l*.09],'#e02b20')}};
    schiff(678,-60,34,'#2f5f8a',0);schiff(684,140,40,'#a83322',0);for(const [a,b,l] of[[672,40,12],[690,-150,14],[720,60,16],[760,-40,15],[742,190,14],[700,-250,12],[810,110,18],[860,-160,18]])schiff(a,b,l,pick(R,['#fff6e6','#e02b20','#3f8f86','#4a6fb5']),1);
    // Leuchtturm auf der Mole
    const L=place(700,-20,-2.4);L('cyl',[0,1,0],[18,3.4,18],'#a39d93');for(let i=0;i<5;i++)L('cyl',[0,5.4+i*4.6,0],[7-i*.8,4.6,7-i*.8],i&1?'#fff6e6':'#e02b20');L('cyl',[0,28.6,0],[4.6,.6,4.6],'#2a2433');L('cyl',[0,30.4,0],[2.8,3,2.8],'#ffe9a8',[0,0,0],1);L('cone',[0,33,0],[4,2.4,4],'#e02b20') }
  // Rückseite des Berges: Bäume und Wasserturm
  for(let i=0;i<46;i++){const x=-812+R()*42,z=-330+R()*660;B.rund({k:'baum'},place(x,z,TOP),.9+R()*.6)}
  /* ----- Ziel und Wegweiser ----- */
  B.einfahrt();
  // Gepflasterter Weg über den Hafenplatz bis zur Einfahrt
  for(let i=0;i<22;i++)for(let k=0;k<5;k++)dec(nodeX(19)+8.2+i*2,nodeX(19)+10.1+i*2,-4.9+k*2,-3.05+k*2,['#cdbfa9','#d8cbb6','#c4b59e'][(i*2+k*4+(i*k)%2)%3],.045);
  post(-652,-13,[['◀ Dächer, Aussicht'],['▼ Hauptstraße'],['Zickzack, Hochbahn ▶']]);post(nodeX(4)-9,13,[['◀ Domplatz ▶'],['Zuhause ▼','#e02b20']]);post(nodeX(9)-9,-13,[['◀ Downtown'],['▼ Markthalle']]);post(nodeX(4)-9,nodeZ(8)-11,[['▲ Hochbahn']]);post(nodeX(8)+9,nodeZ(2)+11,[['▲ Skyline: Anlauf nehmen!']]);post(nodeX(19)+2,nodeZ(3)+11,[['Zuhause ▶','#e02b20']]);post(nodeX(19)+2,nodeZ(7)-11,[['◀ Zuhause','#e02b20']]);
  // Lichterketten über den oberen Gassen
  for(const [i,j] of[[1,5],[2,4],[3,8],[6,5],[7,2],[8,7],[11,6],[15,5]]){const x=nodeX(i)+31,z=nodeZ(j)+33,y=gy(x,z)+5;for(let k=0;k<7;k++)place(x+(k%2)*.4,z-2.4+k*.8,y-Math.sin(k/6*PI)*.7)('ball',[0,0,0],[.26,.26,.26],['#ff5a3a','#ffd23f','#59c77a','#6fb6ff'][k%4],[0,0,0],1)}
  // Riesenrad dreht sich
  const rad=new T.Group;{ const A=new K.Acc,add=(g,p,s,c,r=[0,0,0])=>A.geo(base[g],mat4(p,s,r),c);for(let i=0;i<14;i++){const a=i/14*TAU,b=(i+.5)/14*TAU;add('box',[0,Math.cos(a)*7,Math.sin(a)*7],[.2,14,.2],'#fff6e6',[a,0,0]);for(const s of[-1,1])add('box',[s*.9,Math.cos(b)*13.6,Math.sin(b)*13.6],[.24,.3,6.3],'#e02b20',[b,0,0]);add('ball',[0,Math.cos(a)*14.4,Math.sin(a)*14.4],[2.2,2,2.2],['#f3c23c','#3f8f86','#4a6fb5','#f06a8a'][i%4])}add('cyl',[0,0,0],[1.6,3.4,1.6],'#e02b20',FLAT);rad.add(A.mesh(K.solid));rad.position.set(624,16.6,242);scene.add(rad)}
  const licht=['#e02b20','#3f8f86','#f3c23c','#4a6fb5','#f06a8a','#fff6e6'];
  return{menu:t=>[[-720+Math.sin(t)*6,TOP+34,40+Math.cos(t)*10],[-560,TOP-26,-20]],
    props:{koffer:(f,R)=>{const c=pick(R,licht);f('box',[0,.5,0],[.62,.86,.36],c);f('box',[0,1.14,.08],[.32,.05,.05],'#2a2433');for(const s of[-1,1])f('box',[s*.14,1.03,.08],[.04,.24,.04],'#2a2433')},
      lampe:f=>{f('cyl',[0,2.5,0],[.16,5,.16],'#2f4a5a');f('box',[0,4.9,0],[.9,.1,.1],'#2f4a5a');for(const s of[-1,1])f('ball',[s*.45,4.7,0],[.42,.42,.42],'#fff3c4',[0,0,0],1);f('cyl',[0,.2,0],[.4,.4,.4],'#2f4a5a')},
      waesche:(f,R)=>{for(const s of[-1,1])f('cyl',[s*1.7,1,0],[.08,2,.08],'#7a4b32');f('box',[0,1.9,0],[3.4,.04,.04],'#fff');for(let i=0;i<4;i++)f('box',[-1.2+i*.8,1.5-(i%2)*.1,0],[.6,.76+(i%2)*.2,.05],pick(R,licht))}},
    mover:{kabelbahn:(f,i)=>{const c=i&1?'#c9382c':'#2f6f68';f('box',[0,.7,0],[2.3,.7,8],c);f('box',[0,2.85,0],[2.5,.24,8.4],'#fff6e6');f('box',[0,1.75,0],[1.9,1.7,4],'#f3dca8');for(const s of[-1,1]){for(const z of[-3.7,-1.9,1.9,3.7])f('box',[s*1.05,1.8,z],[.12,2,.12],'#7a4b32');for(let k=0;k<3;k++)f('box',[s*.97,1.95,-1.2+k*1.2],[.04,.9,.9],'#46697f');human((g,p,q,c2,r)=>f(g,[p[0],p[1]+.6,p[2]],q,c2,r),s*1.1,s*3,pick(R,licht),'#fff6e6','#5a3b2a',0,'')}f('box',[0,2.3,4.1],[1.5,.5,.06],'#2a1c2b');f('ball',[0,1.2,4.1],[.5,.5,.2],'#fff3c4')}},
    tick(t){rad.rotation.x=t*.12},
    // Treppen rütteln
    fahrt(dt,p,{bits,rnd,tmp,V}){if(p.air||p.soil!=='treppe'||S.speed(p)<10)return;if(Math.random()<dt*22)bits.add(tmp.set(p.x+rnd(.5),p.y+.1,p.z+rnd(.5)),new V(p.vx*.6+rnd(2),1.4,p.vz*.6+rnd(2)),.5,.12,.06,9,'#e8dcc6')},
    plan(c,{sx,sz,k,rc,MW,MH}){c.fillStyle='#fff6e6';c.beginPath();c.roundRect(4,4,MW-8,MH-8,40);c.fill();c.save();c.beginPath();c.roundRect(10,10,MW-20,MH-20,36);c.clip();c.fillStyle='#58bfcf';c.fillRect(0,0,MW,MH);rc([-800,618,-400,400],'#fffaf0');
      const hell=(col,y)=>shade(col,.62+.5*y/TOP);for(let i=0;i<NX;i++)for(let j=0;j<NZ;j++){const a=nodeX(i)+BX-2,b=nodeX(i+1)-BX+2,m=nodeZ(j)+PZ/2,c1=hell('#dc9c70',P.H[i][j]);rc([a,b,nodeZ(j)+BZ-2,m-2],c1);rc([a,b,m+2,nodeZ(j+1)-BZ+2],c1)}
      for(const b of P.DAECHER)if(['turm','riegel','markt','lager'].includes(b.art)||b.x0<-650)rc([b.x0-.2,b.x1+.2,b.z0-.2,b.z1+.2],b.art==='turm'?'#5b6f94':b.art==='riegel'?'#ffb02e':b.art==='markt'?'#e0553a':b.art==='lager'?'#3f8f86':'#dc9c70');
      for(const q of P.HOEFE)if(q[4]!=='markt')rc(q,{park:'#7fb35c',hof:'#9cc47c',treppe:'#c9b79c',zick:'#b5653f',platz:'#e6d3b0',bau:'#b98455'}[q[4]]);
      for(const g of P.GLEIS)rc([g.x0,g.x1,g.z0,g.z1],'#e02b20');
      const C={dom:'#fff6e6',domturm:'#5f8f80',office:'#2a5a8a',heim:'#e02b20',balken:'#f3b21c',beet:'#4f8a4c',container:'#d9593a',marktdach:'#e0553a'};for(const b of S.SOLID)if(C[b.k])rc([b.x0,b.x1,b.z0,b.z1],C[b.k])}}
}
