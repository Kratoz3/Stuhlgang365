// Offene Karte „Skigebiet“: nur der Plan, das Bild dazu macht offen/ski-bild.js
import {PI,TAU,sin,clamp,ease,rng,box,ramp,pick,prop,frame,loop,mover} from '../offen-sim.js';
export const name='ski',titel='Skigebiet',claim='Von der Bergstation ins Tal, 210 Höhenmeter Vollgas.',size=[1480,640],mitte=[-55,0],los='Ab ins Tal';
export const PHYS={thrust:20,jet:12,push:13,cruise:14,vmax:66,pad:60,kick:42,slope:.62,side:.7,turn:[1.2,2.4,12],hard:17.5,down:1.7,use:19,regen:28,bend:26,climb:.4,wind:.0042};
export const GRIP={piste:.85,buckel:.85,tief:.8,eis:.32,hof:1},DRAG={piste:.0086,buckel:.0135,tief:.0175,eis:.006,hof:.0105,dach:.0086};
export const HOME={x:600,gate:575,w:8.6};
export const edge=frame(-775,665,-300,300,60);
const S=(x,a,b,h)=>h*(1-ease(clamp((x-a)/(b-a),0,1))),win=(x,a,b,m)=>ease(clamp((x-a)/m,0,1))*ease(clamp((b-x)/m,0,1));
export const slopeY=x=>S(x,-705,-240,96)+S(x,-280,190,60)+S(x,140,480,54);
export const PIPE={z:-165,x0:-160,x1:110,w:14},BOB={x0:-580,x1:130},bobZ=x=>150+36*sin((x+580)/92),LAKE={x:548,z:150,a:66,b:50};
export function ground(x,z){let y=slopeY(x);
  const m=Math.abs(z);if(m<40&&x>-650&&x<-280)y+=.72*sin(x/7.6)*sin(z/6.2+x/40)*win(x,-650,-280,40)*(1-ease(clamp((m-24)/16,0,1)));       // Buckelpiste
  const d=Math.abs(z-PIPE.z);if(d<PIPE.w&&x>PIPE.x0&&x<PIPE.x1)y-=3.4*(1-(d/PIPE.w)*(d/PIPE.w))*win(x,PIPE.x0,PIPE.x1,28);                       // Halfpipe
  if(x>BOB.x0&&x<BOB.x1){const e=Math.abs(z-bobZ(x));if(e<6)y-=2.7*(1-(e/6)*(e/6))*win(x,BOB.x0,BOB.x1,30)}                                     // Bobbahn
  if(x>180&&x<430&&z<-20)y+=1.6*sin(x/15)*win(x,180,430,40)*ease(clamp((-20-z)/40,0,1));                                                          // Wellenbahn
  return y}
export const START={x:-742,z:0,y:ground(-742,0)+2.4,h:PI/2};
// Abfahrten: Punkte mit halber Breite
export const RUNS=[[17,[-740,0],[-640,0],[-280,0],[60,-4],[300,0],[575,0]],[16,[-690,-20],[-610,-120],[-520,-205],[-390,-245],[-250,-222],[-120,-240],[30,-225],[170,-190],[290,-120],[400,-50],[500,-6]],[15,[-690,20],[-620,110],[-580,150]],[18,[130,178],[230,120],[330,110],[430,130],[490,150]],[16,[-560,-60],[-440,-66],[-250,-66],[-60,-70],[60,-110],[180,-120],[290,-110]],[14,[-470,30],[-380,70],[-260,84],[-120,72],[-20,72],[90,64],[200,40],[310,20]],[15,[-330,-150],[-200,-165],[120,-165],[210,-140]],[15,[-690,-8],[-630,-34],[-550,-62]],[10,[478,146],[528,100],[535,46]],[11,[-440,-240],[-330,-150]],[12,[-640,0],[-540,8],[-470,30]]];
const near=(x,z,m=0)=>{for(const [w,...P] of RUNS)for(let i=1;i<P.length;i++){const [ax,az]=P[i-1],dx=P[i][0]-ax,dz=P[i][1]-az,t=clamp(((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz),0,1),ex=x-ax-dx*t,ez=z-az-dz*t;if(ex*ex+ez*ez<(w+m)*(w+m))return true}return false};
export const onLake=(x,z)=>((x-LAKE.x)/LAKE.a)**2+((z-LAKE.z)/LAKE.b)**2<1;
export function soil(x,z){if(x>BOB.x0+10&&x<BOB.x1&&Math.abs(z-bobZ(x))<5.6)return'eis';if(onLake(x,z))return'eis';if(x>488&&Math.abs(z)<62)return'hof';if(Math.abs(z)<30&&x>-640&&x<-290)return'buckel';return near(x,z)?'piste':'tief'}
const G=(x,z)=>ground(x,z),on=(x0,x1,z0,z1,h,k,y0)=>{const g=G((x0+x1)/2,(z0+z1)/2);return{...box(x0,x1,z0,z1,g+h,k,y0===undefined?g-8:g+y0),g}};
const SX=-238,SY=G(SX,-66);
export const SOLID=[on(-756,-728,-8,8,2.4,'deck'),on(-770,-756,-26,26,11,'station'),
 // Skihütte zum Durchfahren
 on(-96,-95.2,54,61,5,'huette'),on(-96,-95.2,84,92,5,'huette'),on(-40.8,-40,54,61,8,'huette',-6),on(-40.8,-40,84,92,8,'huette',-6),on(-96,-40,53.2,54,7,'huette',-8),on(-96,-40,92,92.8,7,'huette',-8),
 // Dorf im Tal
 ...[[500,524,-54,-30],[500,524,30,54],[544,568,-62,-36],[544,568,36,62],[470,486,-84,-64],[610,640,-60,-30],[610,640,30,60]].map(([a,b,c,d],i)=>on(a,b,c,d,7+i%3,'chalet')),
 on(300,318,-44,-28,7,'chalet'),on(330,346,44,60,7,'chalet'),on(-20,0,-30,-14,6,'chalet'),on(-420,-404,88,102,6,'chalet'),
 box(600,612.4,-7.9,7.9,8,'heim'),box(580,614,-10.6,-9.3,1.5,'hecke'),box(580,614,9.3,10.6,1.5,'hecke')];
export const RAMP=[ramp(-728,-716,-8,8,START.y,G(-716,0),'x','deck'),ramp(SX,SX+44,-74,-58,SY,SY+3,'x','schanze'),
 ...[[-60,-70],[40,-104],[150,-120],[-420,-242],[90,-210],[360,-78],[250,118],[-150,6],[-330,74]].map(([x,z])=>{const a=G(x,z);return ramp(x,x+13,z-6,z+6,a-.1,a+1.6,'x','kicker')})];
export const ROUND=[{x:575,z:-9.4,r:.6,h:6,k:'tor'},{x:575,z:9.4,r:.6,h:6,k:'tor'},
 // Felsen mitten in der Talabfahrt: links oder rechts vorbei, oder drüber
 ...[[-232,-3,4.6],[-128,6,4],[-30,-7,4.4],[66,5,4.6],[168,-5,4],[262,6,4.4],[368,-4,4.6]].map(([x,z,r])=>({x,z,r,h:4.4,k:'fels'}))];
{ const R=rng(2026),free=(x,z,m)=>!near(x,z,m)&&!SOLID.some(b=>x>b.x0-m-2&&x<b.x1+m+2&&z>b.z0-m-2&&z<b.z1+m+2)&&!RAMP.some(b=>x>b.x0-8&&x<b.x1+30&&z>b.z0-3&&z<b.z1+3)&&!(x>BOB.x0-20&&x<BOB.x1+30&&Math.abs(z-bobZ(x))<11)&&!(Math.abs(z-PIPE.z)<PIPE.w+5&&x>PIPE.x0-20&&x<PIPE.x1+20)&&((x-LAKE.x)/(LAKE.a+6))**2+((z-LAKE.z)/(LAKE.b+6))**2>1&&!edge(x,z);
  const baum=(x,z,m)=>{if(!(x>470&&Math.abs(z)<70)&&x<640&&free(x,z,m)&&!ROUND.some(q=>(q.x-x)**2+(q.z-z)**2<34))ROUND.push({x,z,r:.45,h:7,k:'tanne',s:.8+R()*.7})};
  // Dichter Waldrand entlang der Abfahrten: daran fliegt man vorbei
  for(const [w,...P] of RUNS)for(let i=1;i<P.length;i++){const [ax,az]=P[i-1],dx=P[i][0]-ax,dz=P[i][1]-az,l=Math.sqrt(dx*dx+dz*dz);for(let s=5;s<l;s+=17)for(const d of[-1,1]){const o=d*(w+7+R()*9),t=(s+R()*5)/l;baum(ax+dx*t-dz/l*o,az+dz*t+dx/l*o,6)}}
  for(let i=0;i<900&&ROUND.length<460;i++){const x=-745+R()*1390,z=-292+R()*584;if(x>470&&Math.abs(z)<70)continue;if(free(x,z,6)&&!ROUND.some(q=>(q.x-x)**2+(q.z-z)**2<70))ROUND.push({x,z,r:.45,h:7,k:'tanne',s:.8+R()*.7})}
  for(let x=-700;x<470;x+=78){const z=26+(x+700)*.012;ROUND.push({x,z,r:.5,h:14,k:'lift'})} }
export const PROP=[];{ const R=rng(31),put=(k,x,z)=>PROP.push(prop(k,x,z,R()*TAU));
  for(const [w,...P] of RUNS)for(let i=1;i<P.length;i++){const [ax,az]=P[i-1],[bx,bz]=P[i],n=Math.floor(Math.hypot(bx-ax,bz-az)/46);for(let j=1;j<=n;j++){const t=(j-.3)/n,s=R()<.5?-1:1;put(pick(R,['skier','skier','schneemann','schlitten','schild']),ax+(bx-ax)*t+R()*6,az+(bz-az)*t+s*(w*.35+R()*w*.6))}}
  for(const [x,z] of[[-84,66],[-76,82],[-66,64],[-60,84],[-52,68],[-88,76]])put('table',x,z);for(const [x,z] of[[-70,74],[-56,76],[-90,86]])put('customer',x,z);
  for(let i=0;i<9;i++)for(const s of[-1,1])if((i+s)%3)put(i%3?'stand':'schneemann',494+i*8,s*(15+R()*5));for(let i=0;i<8;i++)put('customer',496+R()*70,(R()<.5?-1:1)*(10+R()*8));
  for(let i=0;i<14;i++)put(pick(R,['skier','schneemann','schlitten']),500+R()*96,118+R()*64);for(const [x,z] of[[587,5.8],[588.6,-6],[591,6.8]])put('zwerg',x,z) }
export const CAN=[[-600,0],[-480,6],[-340,-4],[-150,-8],[20,0],[170,6],[330,0],[450,0],[-610,-120],[-455,-230],[-190,-232],[-20,-232],[170,-190],[330,-94],[-500,-64],[-330,-66],[SX+36,-66,SY+2.6],[-100,-70],[20,-94],[-70,-165],[60,-165],[-580,150],[-430,bobZ(-430)],[-250,bobZ(-250)],[-70,bobZ(-70)],[100,bobZ(100)],[230,120],[400,122],[548,150],[-300,82],[-68,73],[110,60]].map(([x,z,y])=>({x,z,y:y??ground(x,z)}));
export const PAD=[];for(const [w,...P] of RUNS)for(let i=1;i<P.length;i++){const [ax,az]=P[i-1],[bx,bz]=P[i],l=Math.sqrt((bx-ax)**2+(bz-az)**2),n=Math.floor(l/(w===17?380:w===14?190:78));for(let j=0;j<=n;j++){const t=(j+.5)/(n+1),x=ax+(bx-ax)*t,z=az+(bz-az)*t;if(x>-690&&x<470&&!RAMP.some(r=>x>r.x0-16&&x<r.x1+4&&Math.abs(z-(r.z0+r.z1)/2)<8))PAD.push({x,z,r:4.4,dx:(bx-ax)/l,dz:(bz-az)/l})}}
export const PLACE={buckel:'Buckelpiste',schanze:'Sprungschanze',pipe:'Halfpipe',bob:'Bobbahn',huette:'Skihütte',blau:'Panoramaabfahrt',welle:'Wellenbahn',see:'Zugefrorener See',dorf:'Bergdorf',wald:'Tiefschnee',flug:'Weiter Flug',lift:'Unterm Lift'};
export const CARS=[];{ const cat=(pts,v,o)=>{const f=loop(pts,v,o);return mover('raupe',t=>{const q=f(t);q.y=ground(q.x,q.z);return q},2.6,[-1.8,0,1.8],1.7)};CARS.push(cat([[-170,-40],[-170,40]],7,0),cat([[120,-60],[120,50]],8,.3),cat([[-380,-262],[-380,-100]],8,.6),cat([[400,-90],[400,90]],9,.2)) }
export function place(p){const {x,z,y}=p,g=ground(x,z);if(p.air&&y-g>7)return x<-60&&z<-40&&z>-95?'schanze':'flug';if(x>-600&&x<-330&&Math.abs(z)<24)return'buckel';if(x>-100&&x<60&&Math.abs(z-PIPE.z)<10)return'pipe';if(x>-480&&x<60&&Math.abs(z-bobZ(x))<5)return'bob';if(x>-90&&x<-46&&z>54&&z<92&&y<g+4)return'huette';if(z<-215&&x>-400&&x<0)return'blau';if(x>230&&x<400&&z<-60&&z>-150)return'welle';if(onLake(x,z))return'see';if(x>505&&Math.abs(z)<28)return'dorf';if(Math.abs(z-26-(x+700)*.012)<4&&x>-300&&x<300)return'lift';if(p.t>4&&soil(x,z)==='tief'&&x>-600&&x<400)return'wald';return''}
export const area=(x,z)=>{if(x<-700)return'Bergstation';if(x>488)return onLake(x,z)?'Zugefrorener See':'Bergdorf';if(x>BOB.x0&&x<BOB.x1&&Math.abs(z-bobZ(x))<7)return'Bobbahn';if(Math.abs(z)<20)return x<-280?'Schwarze Piste':'Talabfahrt';if(z<-200)return'Panoramaabfahrt';if(Math.abs(z-PIPE.z)<14&&x>-160&&x<110)return'Snowpark';if(z>50&&z<94&&x>-110&&x<-30)return'Skihütte';return''};
export const LABEL=[['Bergstation',-655,-22],['Zuhause',590,-36],['Schwarze Piste',-440,10],['Bobbahn',-260,190],['Schanze',-225,-62],['Halfpipe',-10,-146],['Panorama',-330,-262],['Hütte',-68,82],['See',548,160]];
