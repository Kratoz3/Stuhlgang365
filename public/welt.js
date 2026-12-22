// Baut die Welt des Tages: Räume, Hindernisse, Straße, Himmel und das Zuhause am Ende. Nur Darstellung, keine Physik.
import {MAP,ROOMS,LEN,GLASS,FINISH,at,roomAt,blend,hwAt,yAt,BR,outer,deckH,C,ch,clamp,lerp,rng} from './sim.js';
import {CHEFS} from './maps.js';
import {zuhause} from './zuhause.js';
export const human=(f,x,z,suit,shirt,hair,arms=1,tie='#e02b20')=>{f('box',[x-.14,.42,z],[.2,.84,.24],suit);f('box',[x+.14,.42,z],[.2,.84,.24],suit);f('box',[x,1.13,z],[.54,.62,.3],suit);f('box',[x,1.2,z-.16],[.18,.46,.02],shirt);if(tie)f('box',[x,1.14,z-.18],[.07,.4,.02],tie);f('box',[x,1.62,z],[.28,.32,.28],'#f0b48c');for(const d of[-1,1])f('box',[x+d*.07,1.66,z-.145],[.05,.05,.01],'#2a1c2b');f('box',[x,1.8,z+.02],[.32,.12,.32],hair);if(arms){f('box',[x,1.16,z-.22],[.7,.15,.16],suit);for(const d of[-1,1])f('box',[x+d*.33,1.28,z-.06],[.15,.34,.2],suit)}};
const pick=(R,L)=>L[R()*L.length|0],FLAT=[0,0,Math.PI/2],LAY=[Math.PI/2,0,0];
const palette=(f)=>{for(const x of[-.55,0,.55])f('box',[x,.07,0],[.14,.14,1.3],'#a8743f');for(let i=0;i<4;i++)f('box',[0,.16,-.5+i*.33],[1.4,.05,.24],'#c98b52')};
// f(Form, Ort, Größe, Farbe, Drehung, leuchtet). x = links, z = vorn; der Fahrer kommt von z = -1
export const DRAW={
 desk(f,R){f('box',[0,.74,0],[2.3,.09,1.2],'#e9b878');for(const d of[-1,1])f('box',[d*1.05,.36,0],[.08,.72,1.1],'#fff4e2');f('box',[0,.95,.58],[2.3,.75,.06],R()<.5?'#e0793f':'#5b7fa6');f('box',[.3,1.03,.2],[.72,.44,.05],'#2a2433');f('box',[.3,1.03,.17],[.64,.36,.02],'#a8e4ef',[0,0,0],1);f('box',[.3,.82,.2],[.1,.12,.1],'#2a2433');f('box',[.3,.8,-.18],[.6,.03,.2],'#fff4e2');f('cyl',[-.6,.86,-.1],[.14,.16,.14],'#e02b20');f('box',[-.7,.82,.25],[.4,.08,.3],'#fff')},
 plant(f){f('taper',[0,.3,0],[.75,.6,.75],'#fff1dc',[Math.PI,0,0]);f('cyl',[0,.8,0],[.1,.6,.1],'#7a4b32');for(let i=0;i<7;i++){const a=i*.9;f('cone',[Math.cos(a)*.3,1.15+i%3*.2,Math.sin(a)*.3],[.36,.95,.14],i%2?'#4f8f56':'#3c7a4c',[Math.sin(a)*.7,a,-Math.cos(a)*.7])}},
 copier(f){f('box',[0,.5,0],[1.35,1,1.05],'#f4ece0');f('box',[0,1.08,0],[1.4,.16,1.1],'#8b8494');f('box',[0,1.2,.1],[1.2,.1,.8],'#f4ece0');f('box',[-.45,1.19,-.42],[.4,.06,.2],'#7fe0c8',[0,0,0],1);f('box',[0,.35,-.54],[1.1,.2,.03],'#c9bfb6');f('box',[0,.68,-.54],[1.1,.2,.03],'#c9bfb6');f('box',[.85,.8,0],[.45,.05,.6],'#c9bfb6');f('box',[.85,.85,0],[.32,.05,.44],'#fff')},
 cooler(f){f('box',[0,.5,0],[.62,1,.62],'#fff4e6');f('box',[0,.72,-.32],[.36,.3,.03],'#8b8494');f('cyl',[0,1.32,0],[.54,.6,.54],'#7cc7e8');f('cyl',[0,1.02,0],[.3,.08,.3],'#4a9cc4')},
 cart(f){f('box',[0,.35,0],[.85,.5,1.5],'#f3c23c');f('box',[0,.95,.45],[.8,.7,.5],'#4a7fb5');f('cyl',[-.2,.85,-.35],[.42,.5,.42],'#e02b20');f('cyl',[.15,1.05,-.3],[.05,1.5,.05],'#c98b52',[.2,0,.1]);f('box',[.02,1.75,-.45],[.5,.16,.14],'#fff')},
 boss(f){human(f,0,0,'#3b3350','#fff6e6','#9a8f9c')},
 table(f,R){f('cyl',[0,.76,0],[1.9,.08,1.9],'#fff8ea');f('cyl',[0,.38,0],[.16,.76,.16],'#6d5d70');f('cyl',[0,.04,0],[.9,.06,.9],'#6d5d70');f('box',[.3,.83,-.2],[.62,.05,.42],'#e0793f');f('cyl',[.3,.88,-.2],[.32,.05,.32],'#fff');f('cyl',[-.4,.92,.2],[.15,.24,.15],'#7cc7e8');for(const a of[.6,2.6,4.6])f('cyl',[Math.cos(a)*.95,.25,Math.sin(a)*.95],[.42,.5,.42],'#e02b20')},
 trolley(f){for(const d of[-1,1])f('box',[d*.75,.95,0],[.08,1.7,1],'#a9a3b0');for(let i=0;i<4;i++){f('box',[0,.4+i*.42,0],[1.5,.05,1],'#cfc8d2');f('box',[0,.47+i*.42,-.1],[1.1,.08,.7],i%2?'#e0793f':'#3f8f86')}},
 rack(f,R){f('box',[0,1.2,0],[2,2.4,1.2],'#101a31');for(let i=0;i<6;i++){f('box',[0,.35+i*.34,-.61],[1.8,.24,.04],'#273a61');for(let j=0;j<4;j++)f('box',[-.7+j*.24,.35+i*.34,-.64],[.1,.07,.02],R()<.7?'#59f0d2':'#ffb04a',[0,0,0],1)}},
 box(f){f('box',[0,.36,0],[1.2,.72,1.1],'#d39a5c');f('box',[0,.73,0],[.2,.02,1.12],'#f0d3a0');f('box',[.1,1,.05],[.9,.55,.8],'#c4884b',[0,.3,0]);f('box',[-.1,.4,-.56],[.5,.2,.02],'#8a5a2f')},
 sofa(f){f('box',[0,.35,0],[2.6,.42,1.1],'#3f8f86');f('box',[0,.72,.42],[2.6,.6,.3],'#347a72');for(const d of[-1,1])f('box',[d*1.2,.5,0],[.25,.6,1.1],'#347a72');f('box',[.5,.68,.1],[.5,.4,.2],'#f3c23c',[.3,0,.2])},
 desk2(f){f('box',[0,.55,0],[3.1,1.1,1.1],'#5b2436');f('box',[0,1.13,0],[3.3,.1,1.35],'#fff4e2');f('box',[0,.6,-.57],[2.4,.12,.03],'#ffb35c');f('box',[-.8,1.4,.1],[.6,.42,.05],'#2a2433');f('cyl',[.9,1.25,-.2],[.2,.1,.2],'#f3c23c')},
 car(f,R){const c=['#e7b13a','#4a8f9c','#f4ece0','#7c4f86'][R()*4|0];f('box',[0,.58,0],[1.9,.55,4.2],c);f('box',[0,1.08,.15],[1.6,.55,2.1],'#3a3048');f('box',[0,1.38,.15],[1.62,.08,1.9],c);for(const d of[-1,1])for(const e of[-1.3,1.3])f('cyl',[d*.88,.33,e],[.66,.24,.66],'#231a28',[0,0,Math.PI/2]);for(const d of[-1,1])f('box',[d*.68,.66,-2.12],[.4,.16,.04],'#ff4a3a',[0,0,0],1);f('box',[0,.5,-2.12],[.55,.16,.04],'#fff')},
 bin(f){f('cyl',[0,.5,0],[.72,1,.72],'#3f8f86');f('cyl',[0,1.04,0],[.8,.12,.8],'#2f6f68');f('box',[0,.75,-.35],[.4,.14,.06],'#1d3b39')},
 scooter(f){f('box',[0,.2,0],[.2,.08,1.2],'#59c77a');for(const e of[-.65,.65])f('cyl',[0,.15,e],[.3,.09,.3],'#231a28',[0,0,Math.PI/2]);f('cyl',[0,.7,.62],[.07,1.1,.07],'#231a28');f('box',[0,1.22,.6],[.6,.06,.06],'#231a28')},
 bricks(f){palette(f);for(let j=0;j<3;j++)for(let i=0;i<4;i++)f('box',[-.54+i*.36,.34+j*.29,0],[.34,.27,1.1],['#c4553a','#b34a31','#d0684a'][(i+j)%3]);f('box',[-.36,1.13,-.2],[.34,.14,.5],'#c4553a',[0,.5,0])},
 cement(f){palette(f);for(let j=0;j<3;j++)for(const d of[-1,1])f('box',[d*.33,.32+j*.24,0],[.62,.22,1],j%2?'#d8d2c6':'#c9c2b4',[0,j*.06*d,0]);f('box',[.33,.94,-.1],[.6,.03,.34],'#4a7fb5',[0,.1,0])},
 mixer(f){for(const d of[-1,1]){f('box',[d*.5,.55,0],[.08,1.1,.1],'#3b3340');f('box',[d*.3,.08,0],[.5,.08,1.1],'#3b3340');f('cyl',[d*.56,.2,.45],[.4,.1,.4],'#231a28',FLAT)}f('taper',[0,1.02,-.05],[1.15,.75,1.15],'#e8622a',[-.75,0,0]);f('taper',[0,.72,.24],[.95,.4,.95],'#c94f1f',[2.4,0,0]);f('cyl',[0,1.27,-.29],[.7,.06,.7],'#5a5450',[-.75,0,0]);f('box',[.62,.85,.1],[.24,.4,.4],'#f3c23c')},
 barrow(f){f('taper',[0,.66,-.1],[1.05,.5,1.25],'#3f8f86',[Math.PI,0,0]);f('ball',[0,.86,-.1],[.85,.36,1],'#b98455');f('cyl',[0,.24,-.72],[.48,.14,.48],'#231a28',FLAT);for(const d of[-1,1]){f('cyl',[d*.3,.5,.45],[.06,1.1,.06],'#8b8494',[1.35,0,0]);f('box',[d*.32,.2,.3],[.07,.4,.07],'#8b8494')}},
 foreman(f){human(f,0,0,'#4a5a78','#f0702f','#fff6e6',1,'');f('box',[0,1.13,0],[.57,.58,.33],'#f0702f');for(const y of[.96,1.2])f('box',[0,y,0],[.585,.07,.345],'#fff3a8');f('ball',[0,1.83,0],[.42,.3,.44],'#fffdf6');f('box',[0,1.79,-.2],[.36,.04,.16],'#fffdf6');f('box',[0,1.52,-.155],[.2,.05,.03],'#6b4a32');f('box',[.18,1.18,-.36],[.34,.42,.03],'#c98b52',[.4,0,0]);f('box',[.18,1.2,-.385],[.28,.34,.01],'#fff',[.4,0,0])},
 tools(f){f('box',[0,.4,0],[1.6,.8,.85],'#e8622a');f('box',[0,.84,0],[1.66,.1,.9],'#c94f1f');f('box',[0,.5,-.44],[1.3,.12,.03],'#fff6e6');for(const d of[-1,1])f('box',[d*.5,.72,-.45],[.14,.16,.04],'#2a2433');f('cyl',[.3,.95,0],[.06,.9,.06],'#c98b52',[0,.5,1.5]);f('box',[.72,.96,.1],[.12,.12,.3],'#8b949c')},
 cone(f){f('box',[0,.04,0],[.66,.07,.66],'#2a2433');f('cone',[0,.5,0],[.5,.92,.5],'#f0702f');f('cyl',[0,.44,0],[.33,.14,.33],'#fff')},
 pipes(f){for(const [z,y] of[[-.44,.25],[0,.25],[.44,.25],[-.22,.64],[.22,.64]]){f('cyl',[0,y,z],[.44,2.1,.44],'#d58a45',FLAT);for(const d of[-1,1])f('cyl',[d*1.03,y,z],[.32,.06,.32],'#5a3a22',FLAT)}for(const d of[-1,1])f('box',[d*.7,.44,0],[.07,.9,1.32],'#3f8f86')},
 sand(f){f('cone',[0,.45,0],[2.6,.95,2.3],'#e6bd77');f('cone',[.55,.3,.35],[1.5,.62,1.3],'#dcb069');f('cyl',[-.3,.95,-.1],[.06,1.1,.06],'#a8743f',[.35,0,.35]);f('box',[-.12,1.46,-.28],[.3,.07,.07],'#a8743f',[.35,0,.35])},
 gen(f){f('box',[0,.72,0],[1.75,1.05,1.1],'#f0b23c');f('box',[0,1.28,0],[1.6,.1,1],'#2a2433');for(const d of[-1,1])f('cyl',[d*.62,.22,-.5],[.44,.16,.44],'#231a28',FLAT);for(let i=0;i<5;i++)f('box',[-.4,.5+i*.12,-.56],[.8,.05,.03],'#a8741c');f('box',[.5,.85,-.57],[.5,.36,.03],'#2a2433');f('box',[.5,.9,-.59],[.34,.14,.02],'#7fe0c8',[0,0,0],1);f('cyl',[.6,1.45,.3],[.12,.3,.12],'#8b949c')},
 dixi(f){f('box',[0,1.12,0],[1.24,2.2,1.24],'#3f7fc4');f('box',[0,1.08,-.63],[.86,1.9,.05],'#5b97d6');f('box',[.28,1.1,-.67],[.09,.24,.04],'#fff');f('box',[0,1.78,-.67],[.5,.24,.03],'#fff6e6');f('box',[0,2.28,0],[1.34,.14,1.34],'#e8eef4');f('box',[0,2.4,0],[1,.12,1],'#e8eef4');f('cyl',[.45,2.5,.4],[.1,.4,.1],'#e8eef4')},
 basket(f){for(let i=0;i<5;i++){f('box',[0,.14+i*.19,0],[.8-i*.02,.15,.62],i%2?'#d9382c':'#c02a20');}f('box',[0,1.06,0],[.5,.05,.05],'#2a2433');f('box',[0,1,.22],[.05,.12,.05],'#2a2433')},
 cart2(f){const G='#b4bcc4';for(const y of[.5,.7,.92])for(const d of[-1,1]){f('box',[d*.4,y,-.05],[.04,.04,1.35],G);f('box',[0,y,d*.68-.05],[.8,.04,.04],G)}for(let i=0;i<7;i++)for(const d of[-1,1])f('box',[d*.4,.7,-.7+i*.22],[.03,.46,.03],G);f('box',[0,.47,-.05],[.8,.04,1.35],G);for(const d of[-1,1])for(const e of[-.6,.55])f('ball',[d*.34,.1,e],[.17,.17,.17],'#231a28');for(const d of[-1,1])f('box',[d*.36,.3,-.03],[.05,.36,1.1],G);f('cyl',[0,1.08,.72],[.08,.86,.08],'#d9382c',FLAT);f('box',[.1,.68,-.2],[.4,.34,.5],'#f3c23c');f('cyl',[-.2,.78,.2],[.24,.5,.24],'#5fae57')},
 customer(f,R){const s=pick(R,['#7c4f86','#3f8f86','#c9693f','#4a6fb5']),h=pick(R,['#a39ca8','#8a4a22','#e8b84a','#2b1d1a']);human(f,0,0,s,'#fff6e6',h,0,'');f('ball',[0,1.86,.06],[.4,.3,.4],h);for(const d of[-1,1]){f('box',[d*.36,1.08,-.02],[.14,.56,.16],s);f('box',[d*.4,.52,-.02],[.26,.42,.34],d>0?'#fff6e6':'#f3c23c')}f('cone',[.4,.86,-.02],[.16,.4,.16],'#5fae57')},
 stand(f,R){const c=pick(R,['#e02b20','#4a6fb5','#3f8f86']);f('box',[0,.75,0],[1.3,1.5,.7],c);for(let j=0;j<3;j++){f('box',[0,.3+j*.42,-.3],[1.16,.05,.2],'#fff6e6');for(let i=0;i<4;i++)f('box',[-.42+i*.28,.46+j*.42,-.32],[.2,.26,.12],['#f3c23c','#fff6e6','#f29ac0'][(i+j)%3])}f('box',[0,1.7,.1],[1.36,.5,.06],'#f3c23c');f('box',[0,1.7,.06],[.9,.2,.02],c)},
 pyramid(f){for(let j=0;j<4;j++){const n=4-j;for(let i=0;i<n;i++)for(let l=0;l<n;l++)if(!(i&&l&&i<n-1&&l<n-1))f('cyl',[(i-(n-1)/2)*.4,.21+j*.42,(l-(n-1)/2)*.4],[.38,.4,.38],(i+l+j)%2?'#e02b20':'#f3c23c')}},
 pallet(f,R){palette(f);const c=pick(R,['#d39a5c','#c4884b','#d8b07a']);for(let j=0;j<2;j++)for(const d of[-1,1])f('box',[d*.33,.46+j*.54,0],[.64,.52,1.16],c);for(let j=0;j<2;j++)for(const d of[-1,1])f('box',[d*.33,.46+j*.54,-.59],[.4,.14,.02],j?'#e02b20':'#3f8f86')},
 manager(f){human(f,0,0,'#2f5a8a','#fff6e6','#5a3b2a',1);f('box',[-.17,1.28,-.17],[.16,.09,.03],'#f3c23c');f('box',[.18,1.18,-.36],[.34,.42,.03],'#c98b52',[.4,0,0]);f('box',[.18,1.2,-.385],[.28,.34,.01],'#fff',[.4,0,0])},
 freezer(f){f('box',[0,.4,0],[1.85,.8,1.15],'#f4f8fa');f('box',[0,.12,0],[1.88,.2,1.18],'#2f7fa3');f('box',[0,.84,0],[1.86,.08,1.16],'#8fa3ad');for(let i=0;i<6;i++)f('box',[-.72+i*.29,.86,(i%2-.5)*.4],[.26,.08,.5],['#e02b20','#f3c23c','#5fae57','#f29ac0'][i%4]);f('box',[0,.91,0],[1.7,.02,1],'#bfe9f7',[0,0,0],1);f('box',[0,.5,-.59],[1.2,.24,.02],'#2f7fa3')},
 forklift(f){f('box',[0,.62,.35],[1.2,.8,1.5],'#f0b23c');f('box',[0,1.1,.85],[1.2,.4,.5],'#e6a62e');for(const d of[-1,1]){f('box',[d*.5,1.5,-.2],[.08,1.2,.08],'#2a2433');f('box',[d*.5,1.5,.75],[.08,1.2,.08],'#2a2433');for(const e of[-.15,.8])f('cyl',[d*.6,.28,e],[.56,.2,.56],'#231a28',FLAT);f('box',[d*.32,1.05,-.5],[.1,2.1,.1],'#5a5450');f('box',[d*.32,.1,-.85],[.14,.06,.8],'#8b949c')}f('box',[0,2.1,.28],[1.2,.08,1.2],'#2a2433');f('box',[0,.95,.35],[.5,.5,.4],'#2a2433');f('box',[0,.42,-.85],[1.1,.6,.7],'#c98b52')}
};
const TALK={boss:['Kurz Zeit?','Meeting?','Schon weg?','Nur 5 Minuten!'],foreman:['Helm auf!','Feierabend? Jetzt?','Das hält noch!','Wo ist dein Helm?'],manager:['Kasse 3, bitte!','Heute ist Inventur!','Nur noch kurz …','Wer räumt das auf?'],customer:['Darf ich kurz vor?','Wo ist die Hefe?','Ist das im Angebot?','Haben Sie das in Blau?']};
export const GOODS=['#e02b20','#f3c23c','#3f8f86','#4a6fb5','#f29ac0','#5fae57','#fff6e6','#e0793f','#7c4f86'];

export function welt(K){
  const {T,scene,part,solid,rgb,Acc,acc,quad,placer,text,sign,chev,P,DAY}=K,D=MAP.def,R=rng(DAY),PI=Math.PI;
  // Deckenhöhe an der Stelle; Räume ohne Dach liefern 0
  const topAt=s=>{const r=roomAt(s);if(!r.top)return 0;for(let i=1;i<ROOMS.length;i++){const d=s-ROOMS[i].s0;if(Math.abs(d)<7&&!(ROOMS[i-1].top&&ROOMS[i].top))return r.top}return blend(s,'top')};
  const front=(s,d,off,z0,z1,h0,h1,c,g,c2)=>{const w=hwAt(s)-off;quad(acc(s,g),P(s+z0,d*w,yAt(s)+h0),P(s+z1,d*w,yAt(s+z1)+h0),P(s+z1,d*w,yAt(s+z1)+h1),P(s+z0,d*w,yAt(s)+h1),c,c2)};
  /* ----- Räume ----- */
  for(const r of ROOMS){const out=r.out,st=r.steps,V=r.open;
    for(let s=r.s0;s<Math.min(r.s1,LEN-3);s+=2){const e=Math.min(s+2,r.s1),w0=hwAt(s),w1=hwAt(e),y0=yAt(s),y1=yAt(e),A=acc(s),mid=s>r.s0+8&&e<r.s1-6;
      const n=out?1:Math.max(4,Math.round(r.hw)),flat=y0===y1;
      if(st&&!flat||out&&!flat){ if(!out)for(let q=s;q<e;q++){const t=yAt(q+.5)+.02;quad(A,P(q,-w0,t),P(q,w0,t),P(q+1,w0,t),P(q+1,-w0,t),r.a);quad(A,P(q+1,-w0,t),P(q+1,w0,t),P(q+1,w0,yAt(q+1.5)),P(q+1,-w0,yAt(q+1.5)),MAP.name==='market'?'#3b4a55':'#7d6a63');quad(A,P(q+.82,-w0,t+.01),P(q+.82,w0,t+.01),P(q+1,w0,t+.01),P(q+1,-w0,t+.01),'#f3c23c')} }
      else for(let i=0;i<n;i++){const a=-1+2*i/n,b=-1+2*(i+1)/n,plank=V==='scaffold',c=(plank?i:i+(s>>1))%2?r.a:r.b;
        quad(A,P(s,a*w0,y0),P(s,b*w0,y0),P(e,b*w1,y1),P(e,a*w1,y1),V==='earth'&&R()<.18?r.base:c)}
      if(V==='scaffold'&&(s-r.s0)%6===2)quad(A,P(s,-w0,y0+.012),P(s,w0,y0+.012),P(s+.12,w0,y0+.012),P(s+.12,-w0,y0+.012),'#8a6238');
      if(out){ if(!flat)continue;
        for(const d of[-1,1]){quad(A,P(s,d*w0,y0),P(s,d*w0,y0+.22),P(e,d*w1,y1+.22),P(e,d*w1,y1),'#cdbbae');quad(A,P(s,d*w0,y0+.22),P(s,d*(w0+34),y0+.22),P(e,d*(w1+34),y1+.22),P(e,d*w1,y1+.22),D.ground||'#c9a793')}
        if((s>>1)%4<2&&s<FINISH+4)for(const d of[-1,1])quad(A,P(s,d*2.5-.09,y0+.02),P(s,d*2.5+.09,y0+.02),P(e,d*2.5+.09,y1+.02),P(e,d*2.5-.09,y1+.02),'#f6e6d2');
        if(MAP.name==='market'&&s<r.s0+74&&(s-r.s0)%4===0)for(const d of[-1,1])quad(A,P(s,d*4.2,y0+.02),P(s,d*w0,y0+.02),P(s+.14,d*w0,y0+.02),P(s+.14,d*4.2,y0+.02),'#f6e6d2');
        continue}
      const h0=topAt(s),h1=topAt(Math.min(e,r.s1-.01)),wt=V==='scaffold'?0:V==='container'?0:3.3;
      for(const d of[-1,1]){
        const br=BR.find(b=>b.side===d&&s>=b.s0&&s<b.s1),open=br&&(s<br.a||s>=br.b);
        if(V){ // Räume unter freiem Himmel
          if(V==='scaffold'){if(d<0){ // Hauswand mit Fensterlöchern
              if(open){quad(A,P(s,d*w0,y0+br.top),P(e,d*w1,y1+br.top),P(e,d*w1,y1+9),P(s,d*w0,y0+9),'#c98f6b');continue}
              quad(A,P(s,d*w0,y0),P(e,d*w1,y1),P(e,d*w1,y1+9),P(s,d*w0,y0+9),(s>>1)%2?'#c98f6b':'#c48863');if(!br&&mid&&(s-r.s0)%8===0){front(s,d,.05,.1,1.9,1,2.7,'#4a3a44');front(s,d,.08,0,2,.86,1,'#fff6e6');front(s,d,.05,.1,1.9,4.6,6.3,'#4a3a44');front(s,d,.08,0,2,4.46,4.6,'#fff6e6')}}
            else if(!open&&!br){front(s,d,0,0,2,0,.24,'#e8622a');for(const h of[1.05,2.05])front(s,d,.02,0,2,h,h+.07,'#c9ced3');}
            if((s-r.s0)%4===0&&!br){const f=placer(s,d*(w0-.06),y0);f('cyl',[0,2.1,0],[.1,4.2,.1],'#b4bcc4');if(d>0){f('cyl',[-w0+.06,4.15,0],[.09,2*w0,.09],'#b4bcc4',FLAT)}}
            continue}
          if(open)continue;
          if(V==='earth'){const L=P(s,d*(w0+2.4),y0+wt),M=P(e,d*(w1+2.4),y1+wt);if(!br)quad(A,P(s,d*w0,y0),P(e,d*w1,y1),M,L,(s>>1)%2?r.wall:r.base,r.wall);
            const i=br?w0+outer(br,s)+.3:w0+2.4,j=br?w1+outer(br,Math.min(e,br.s1-.1))+.3:w1+2.4;quad(A,P(s,d*i,y0+wt),P(e,d*j,y1+wt),P(e,d*(j+26),y1+wt),P(s,d*(i+26),y0+wt),'#c69a62');
            if((s-r.s0)%4===0){const f=placer(s,d*(i+.5),y0+wt);f('box',[0,.55,0],[.09,1.1,.09],'#a8743f')}
            for(let q=0;q<2;q++)quad(A,P(s+q,d*(i+.5),y0+wt+.85),P(s+q+1,d*(i+.5),y0+wt+.85),P(s+q+1,d*(i+.5),y0+wt+1.02),P(s+q,d*(i+.5),y0+wt+1.02),q?'#fff':'#e02b20');continue}
          continue}
        if(open){quad(A,P(s,d*w0,y0+br.top),P(e,d*w1,y1+br.top),P(e,d*w1,y1+h1),P(s,d*w0,y0+h0),r.wall);continue}
        quad(A,P(s,d*w0,y0),P(e,d*w1,y1),P(e,d*w1,y1+.55),P(s,d*w0,y0+.55),r.base);
        quad(A,P(s,d*w0,y0+.55),P(e,d*w1,y1+.55),P(e,d*w1,y1+h1),P(s,d*w0,y0+h0),r.wall);
        if(br)continue;
        if(r.win?.includes(d)&&(s-r.s0)%6<4&&mid){const i=.05,lo=.9,hi=r.top-.7,g=acc(s,1),raw=r.deco==='pillars';
          quad(g,P(s,d*(w0-i),y0+lo),P(e,d*(w1-i),y1+lo),P(e,d*(w1-i),y1+hi),P(s,d*(w0-i),y0+hi),D.sky[0],D.sky[1]);
          const b=lo+.5+R()*(hi-lo)*.5,i2=.08;quad(g,P(s+.2,d*(w0-i2),y0+lo),P(s+1.5,d*(w0-i2),y0+lo),P(s+1.5,d*(w0-i2),y0+b),P(s+.2,d*(w0-i2),y0+b),D.houses[0]);
          if(raw){front(s,d,.12,0,2,.78,.9,'#8d877e');front(s,d,.12,0,2,hi,hi+.14,'#8d877e')}}
        if(!mid)continue;
        if(r.deco==='led'){const g=acc(s,1);front(s,d,.12,.1,1.9,.1,3.2,'#16223d');
          for(let j=0;j<5;j++){const q=.3+R()*1.2,h=.5+j*.55;front(s,d,.16,q,q+.35,h,h+.08,R()<.75?'#59f0d2':'#ff6a4a',1)}}
        if(r.deco==='pillars'&&(s-r.s0)%6===4){const f=placer(s+1,d*(w0-.25),y0);f('box',[0,r.top/2,0],[.7,r.top,.8],'#a39d93');f('cyl',[-d*.8,r.top/2,0],[.12,r.top,.12],'#d9382c');f('box',[-d*.8,.03,0],[.3,.06,.3],'#8a2f22')}
        if(r.deco==='ribs'){if((s-r.s0)%6===0){front(s,d,.14,0,.7,0,h0,'#7d746f');front(s,d,.2,.2,.5,1.2,1.5,'#f3c23c')}if((s-r.s0)%6===2){front(s,d,.12,.5,1.1,2.4,2.65,'#ffcf7a',1)}front(s,d,.08,0,2,2.95,3.03,'#2a2433')}
        if(r.deco==='shelves'||r.deco==='storage'){const big=r.deco==='storage',n=big?3:4,H=big?1.55:.66;front(s,d,.1,0,2,.12,big?5:3,big?'#4d4036':'#8a7b6c');
          for(let j=0;j<n;j++){const b=.18+j*H;front(s,d,.34,0,2,b,b+(big?.14:.07),big?'#3f6fb0':'#fff6e6');let q=.05;while(q<1.9){const w=big?.8+R()*.15:.16+R()*.22,h=(big?.7+R()*.55:.28+R()*.26);front(s,d,.3,q,Math.min(1.97,q+w),b+(big?.14:.07),b+h,big?pick(R,['#d39a5c','#c4884b','#b87a42','#d8b07a']):pick(R,GOODS));q+=w+.03}}
          if((s-r.s0)%(big?4:8)===0)front(s,d,.37,0,big?.16:.1,0,big?5.2:3.05,big?'#f0702f':'#d9382c')}
        if(r.deco==='fridge'){const g=acc(s,1);front(s,d,.1,0,2,.25,3.1,'#d9f3fb',1);for(let j=0;j<5;j++){let q=.12;while(q<1.75){const w=.14+R()*.2;front(s,d,.14,q,q+w,.34+j*.54,.34+j*.54+.22+R()*.2,pick(R,GOODS));q+=w+.03}front(s,d,.16,.06,1.94,.3+j*.54,.34+j*.54,'#8fb4c4')}for(const q of[0,.96])front(s,d,.2,q,q+.09,.1,3.2,'#4a6a7a');front(s,d,.2,0,2,3.1,3.45,'#2f7fa3')}
        if(r.doors&&(s-r.s0)%14===6){front(s,d,.05,0,1.9,0,2.7,'#c98b52');front(s,d,.08,.15,1.75,0,2.55,'#e2a566');front(s,d,.1,.3,.45,0,1.25,'#5b3a26')}
        if(r.id==='dock'&&(s-r.s0)%14<8&&(s-r.s0)%14>=2){for(let j=0;j<8;j++)front(s,d,.08,0,2,.3+j*.5,.76+j*.5,j%2?'#c9d3d6':'#bcc7cb');if((s-r.s0)%14===2)front(s,d,.12,0,.2,0,4.6,'#f3c23c');if((s-r.s0)%14===6)front(s,d,.12,1.8,2,0,4.6,'#f3c23c')}
        if(st)quad(A,P(s,d*(w0-.12),y0+1.1),P(e,d*(w1-.12),y1+1.1),P(e,d*(w1-.12),y1+1.25),P(s,d*(w0-.12),y0+1.25),MAP.name==='market'?'#2a2433':'#fff1d8')}
      if(V)continue;
      quad(A,P(s,-w0,y0+h0),P(s,w0,y0+h0),P(e,w1,y1+h1),P(e,-w1,y1+h1),r.ceil||'#e8d8c4');
      if((s-r.s0)%8===2){const g=acc(s,1),c=r.lamp||'#fffbe9';for(const d of r.hw>5?[-.5,.5]:[0])quad(g,P(s,d*w0-1,y0+h0-.04),P(s,d*w0+1,y0+h0-.04),P(e,d*w1+1,y1+h1-.04),P(e,d*w1-1,y1+h1-.04),c)}
    }
    // Türrahmen und Raumschild
    if(r.s0>0&&!out){const s=r.s0,prev=ROOMS[ROOMS.indexOf(r)-1],w=Math.min(hwAt(s),Math.max(r.hw,prev.hw)),t=Math.max(3.9,Math.min(r.top||9,prev.top||9)>8?4.4:Math.min(r.top||9,prev.top||9)),f=placer(s,0,yAt(s));f('box',[w-.1,t/2,0],[.35,t,.5],r.base);f('box',[-w+.1,t/2,0],[.35,t,.5],r.base);f('box',[0,t-.35,0],[2*w,.7,.5],r.base);const dark=['#f3c23c','#fff6e6','#48d6c2','#f0b23c','#e9f1ee'].includes(r.base);sign(r.name,s-.3,0,yAt(s)+t-.36,3.4,.56,r.base,dark?'#2a1c2b':'#fff6e6');
      // Zwischen Dach und freiem Himmel: Wand über und neben der Öffnung schließen
      if(!!r.top!==!!prev.top){const h=(r.top||prev.top)+1.2,c=r.top?r.wall:prev.wall;f('box',[0,t+(h-t)/2,r.top?.1:-.1],[2*w+3,Math.max(.1,h-t),.4],c);for(const d of[-1,1])f('box',[d*(w+4),h/2-.4,r.top?.1:-.1],[8,h+.8,.4],c)}}
    // Container am Rand
    if(V==='container'){for(const d of[-1,1])for(let s=r.s0+3.2,i=0;s<r.s1-2;s+=6.3,i++)for(let j=0;j<2;j++){if(j&&(i*7+d)%5===0)continue;const c=pick(R,['#4a7fa5','#d9593a','#3f8f86','#e0a83a','#8a5a7a']),f=placer(s,d*(hwAt(s)+1.25),yAt(s)+j*2.6);f('box',[0,1.3,0],[2.4,2.55,6.1],c);for(let q=0;q<9;q++)f('box',[-d*1.21,1.3,-2.7+q*.68],[.05,2.3,.2],'#2a2433'===c?c:shade2(c));if((i+j)%3===1){f('box',[-d*1.25,1.45,.8],[.06,1,1.5],'#ffe39c',[0,0,0],1);f('box',[-d*1.26,1.05,-1.5],[.06,2,.9],'#fff6e6')}}
      for(let s=r.s0;s<r.s1-2;s+=2)for(const d of[-1,1])quad(acc(s),P(s,d*hwAt(s),yAt(s)),P(s+2,d*hwAt(s+2),yAt(s+2)),P(s+2,d*(hwAt(s+2)+30),yAt(s+2)),P(s,d*(hwAt(s)+30),yAt(s)),r.b)}
  }
  function shade2(c){const q=rgb(c);return'#'+[q.r,q.g,q.b].map(v=>Math.round(Math.pow(v*.62,1/2.2)*255).toString(16).padStart(2,'0')).join('')}
  /* ----- Seitenräume ----- */
  for(const b of BR){const d=b.side,w=hwAt(b.a),mid=w+.2+b.W/2;
    for(let s=b.s0;s<b.s1;s+=2){const e=s+2,A=acc(s),y0=yAt(s),y1=yAt(e),sep=s>=b.a&&s<b.b,i=sep?w+.4:w,o0=w+outer(b,s),o1=w+(e>=b.s1?0:outer(b,e)),n=3;
      for(let j=0;j<n;j++){const u=j/n,v=(j+1)/n,X=(o,t)=>d*lerp(i,Math.max(i,o),t);quad(A,P(s,X(o0,u),y0),P(s,X(o0,v),y0),P(e,X(o1,v),y1),P(e,X(o1,u),y1),(j+(s>>1))%2?b.fa:b.fb)}
      quad(A,P(s,d*o0,y0),P(e,d*o1,y1),P(e,d*o1,y1+.5),P(s,d*o0,y0+.5),b.base);quad(A,P(s,d*o0,y0+.5),P(e,d*o1,y1+.5),P(e,d*o1,y1+b.top),P(s,d*o0,y0+b.top),b.wall);
      quad(A,P(s,d*i,y0+b.top),P(s,d*o0,y0+b.top),P(e,d*o1,y1+b.top),P(e,d*i,y1+b.top),'#d9c6b2');
      if(sep){quad(A,P(s,d*i,y0),P(e,d*i,y1),P(e,d*i,y1+b.top),P(s,d*i,y0+b.top),b.wall);if((s-b.a)%8===4)quad(acc(s,1),P(s,d*mid-.8,y0+b.top-.04),P(s,d*mid+.8,y0+b.top-.04),P(e,d*mid+.8,y1+b.top-.04),P(e,d*mid-.8,y1+b.top-.04),'#fffbe9');
        if(b.boost&&(s-b.a)%4===0)chev(s+1,d*mid,q=>yAt(q)+.04,'#f39a2c',.9)}}
    for(const q of[b.a,b.b]){const y=yAt(q);quad(acc(q),P(q,d*w,y),P(q,d*(w+.4),y),P(q,d*(w+.4),y+b.top),P(q,d*w,y+b.top),'#f3c23c')}
    const q=b.s0+9;sign(b.name,q,d*(w+outer(b,q)/2),yAt(q)+b.top-.32,Math.min(3,b.W-.5),.56,'#f3c23c','#2a1c2b');
    for(const k of[15,10,5]){const q=b.s0-k,A=acc(q),y=yAt(q)+.03,x=w-1.5;for(const m of[-1,1])quad(A,P(q,d*(x+.9),y),P(q,d*(x+.45),y),P(q+m*.9,d*(x-.45),y),P(q+m*.9,d*x,y),'#e02b20')}}
  /* ----- Rückwand am Start und Schilder ----- */
  { const w=hwAt(0),f=placer(0,0,0),t=ROOMS[0].top;quad(acc(0),P(0,-w,0),P(0,w,0),P(0,w,t),P(0,-w,t),D.back||'#f0a05f');
    if(MAP.name==='office'){f('box',[0,1.5,.1],[5,2.2,.1],'#fffaf0');f('box',[-1.2,1.7,.17],[1.6,.9,.04],'#8fc7b0');f('box',[1,1.9,.17],[1.4,.12,.04],'#e02b20');f('box',[1,1.6,.17],[1.4,.12,.04],'#5b2436');f('box',[1,1.3,.17],[.9,.12,.04],'#5b2436');
      const g=placer(BR[0].a+31,ROOMS[1].hw+BR[0].W-.3,0);g('box',[0,1.9,0],[.1,1.1,2.4],'#fff6e6');g('box',[.06,1.9,0],[.06,.8,2],'#e0793f')}
    if(MAP.name==='site'){for(const x of[-3.4,3.4]){f('box',[x,1.2,.5],[1.6,2.4,.8],'#e8622a');f('box',[x,1.2,.92],[1.3,2.1,.04],'#c94f1f')}f('box',[0,1.7,.1],[3.2,1.6,.08],'#f3c23c');for(let i=0;i<5;i++)f('box',[-1.3+i*.65,.75,.12],[.3,.24,.1],'#2a2433',[0,0,.5]);for(let i=0;i<4;i++)f('ball',[-.9+i*.6,3,.2],[.4,.3,.4],['#f3c23c','#fff','#e02b20','#4a6fb5'][i])}
    if(MAP.name==='market'){for(const x of[-2.6,2.6]){f('box',[x,1.4,.4],[3.4,2.8,.7],'#8a2f3a');for(let j=0;j<4;j++)for(let i=0;i<9;i++)f('box',[x-1.45+i*.36,.55+j*.62,.76],[.3,.44,.1],GOODS[(i*5+j*3)%9])}} }
  for(const [t,room,off,d,h,w,hh,bg,fg] of D.signs){const s=ROOMS[room].s0+off;if(d)sign(t,s,d*(hwAt(s)-.24),yAt(s)+h,w,hh,bg,fg,d>0?'wallR':'wallL');else sign(t,s,0,yAt(s)+h,w,hh,bg,fg)}
  /* ----- Ausgang zur Straße ----- */
  const S=ROOMS[6],y=yAt(S.s0+10);
  { const s=GLASS+1.2,yy=yAt(GLASS),w=ROOMS[5].hw,f=placer(s,0,yy),c=D.front;
    if(MAP.name==='site'){for(const d of[-1,1])for(let i=0;i<7;i++){f('box',[d*(w+1.8+i*3.5),1.2,0],[3.3,2.3,.1],i%2?'#d9a441':'#e9e2d3');f('box',[d*(w+3.6+i*3.5),1.2,0],[.12,2.6,.16],'#8b949c')}for(const d of[-1,1])f('box',[d*w,2.2,0],[.4,4.4,.5],'#e8622a');f('box',[0,4.4,0],[2*w+.4,.9,.4],'#f3c23c');sign('Ausfahrt',s-.3,0,yy+4.4,5,.8,'#f3c23c','#2a1c2b')}
    else{f('box',[0,20,0],[60,24,.6],c.col);for(const d of[-1,1])f('box',[d*(w+11.6),4,0],[23,8,.6],c.col);
      for(let i=-5;i<6;i++)for(let j=0;j<4;j++)f('box',[i*4.6,11+j*4,.35],[2.6,2.2,.1],(i*j)%3?'#ffd98f':'#7d3f4c',[0,0,0],1)}
    for(const d of[-1,1])f('box',[d*18.5,-4,0],[23,9,.6],c.low);f('box',[0,-3.6,0],[60,7.2,.5],c.low) }
  // Turmkran über der Baugrube
  if(MAP.name==='site'){const q=ROOMS[3].s0+60,f=placer(q,-24,yAt(q)+3),Yc='#f3b21c';f('box',[0,1,0],[4,2,4],'#a39d93');for(let i=0;i<14;i++){for(const a of[-1,1])for(const b of[-1,1])f('box',[a*.8,3+i*2.4,b*.8],[.2,2.4,.2],Yc);f('box',[0,3+i*2.4,.8],[.14,2.7,.14],Yc,[0,0,i%2?.6:-.6]);f('box',[0,3+i*2.4,-.8],[.14,2.7,.14],Yc,[0,0,i%2?-.6:.6]);f('box',[.8,3+i*2.4,0],[.14,2.7,.14],Yc,[i%2?.6:-.6,0,0])}
    f('box',[1.3,35,0],[1.6,2,1.6],'#fff6e6');f('box',[-10,37,0],[36,.5,1.2],Yc);f('box',[-10,38.6,0],[30,.24,.24],Yc);for(let i=0;i<12;i++)f('box',[-23+i*2.4,37.8,0],[.16,2,.16],Yc,[0,0,i%2?.7:-.7]);f('box',[7,36.2,0],[3,1.8,1.8],'#8b8494');f('box',[-20,30,0],[.08,14,.08],'#2a2433');f('box',[-20,22.4,0],[3,.4,1],'#c4553a')}
  /* ----- Straße ----- */
  for(const d of[-1,1])for(let s=S.s0+6;s<LEN-6;){const w=11+R()*9,h=10+R()*18,c=pick(R,D.houses),f=placer(s+w/2,d*(20+R()*3),y);f('box',[0,h/2,0],[12,h,w-1],c);f('box',[0,h+.3,0],[12.8,.6,w-.4],'#5b2f4d');
    for(let a=0;a<(w/3.2|0);a++)for(let b=0;b<(h/3.4|0);b++)f('box',[d*6.05,2.2+b*3.2,-w/2+2.2+a*3],[.1,1.5,1.3],R()<.45?'#ffe39c':D.dark||'#5f3558',[0,0,0],1);s+=w}
  for(let s=S.s0+20;s<FINISH+8;s+=24)for(const d of[-1,1]){const f=placer(s,d*9.2,y+.2);f('cyl',[0,2.6,0],[.16,5.2,.16],'#4a3550');f('box',[d*.8,5.2,0],[1.7,.14,.2],'#4a3550');f('box',[d*1.4,5.08,0],[.7,.12,.3],'#fff3c4',[0,0,0],1);
    const g=placer(s+12,d*10,y+.2);g('cyl',[0,1,0],[.3,2,.3],'#6b4038');g('ball',[0,3.1,0],[2.8,3,2.8],'#5d8a5a');g('ball',[.6,3.9,.3],[1.8,1.8,1.8],'#78a566')}
  { const f=placer(FINISH,0,y);for(const d of[-1,1])f('box',[d*8,3.2,0],[.8,6.4,.8],'#e02b20');f('box',[0,6,0],[17,1.9,.5],'#e02b20');sign('FEIERABEND',FINISH-.3,0,y+6,11,1.7,'#e02b20','#fff6e6');
    for(let i=0;i<16;i++)for(let j=0;j<2;j++){const x=-7.6+i*.95;quad(acc(FINISH),P(FINISH+j,x,y+.03),P(FINISH+j,x+.95,y+.03),P(FINISH+j+1,x+.95,y+.03),P(FINISH+j+1,x,y+.03),(i+j)%2?'#fff6e6':'#2a1c2b')} }
  /* ----- Himmel mit Sonne und ferner Stadt ----- */
  const g=new T.SphereGeometry(390,24,18),col=[],q=g.attributes.position,[ca,cb,ct,cs]=D.sky.map(rgb);for(let i=0;i<q.count;i++){const h=clamp(q.getY(i)/390,0,1),k=h<.16?ca.clone().lerp(cb,h/.16):cb.clone().lerp(ct,clamp((h-.16)/.6,0,1));col.push(k.r,k.g,k.b)}
  g.setAttribute('color',new T.Float32BufferAttribute(col,3));const flat=o=>new T.MeshBasicMaterial({side:T.DoubleSide,fog:false,depthWrite:false,...o}),sky=new T.Mesh(g,flat({vertexColors:true,side:T.BackSide}));sky.renderOrder=-3;scene.add(sky);
  { const d=new T.Mesh(new T.CircleGeometry(D.sun?.[0]||26,28),flat({color:cs})),h=at(ch,FINISH)+(D.sun?.[2]||0);d.position.set(Math.sin(h)*370,D.sun?.[1]||52,Math.cos(h)*370);d.rotation.y=h+PI;d.renderOrder=-2;sky.add(d);
    const A=new Acc,c1=ca.clone().lerp(rgb(D.houses[2]),.34),c2=ca.clone().lerp(rgb(D.houses[2]),.2);for(let l=0;l<2;l++)for(let a=0;a<6.28;){const w=.03+R()*.06,h=(l?16:34)+R()*(l?22:34),r=l?300:340,p=(t,yy)=>new T.Vector3(Math.sin(t)*r,yy,Math.cos(t)*r),k=l?c1:c2;A.tri(p(a,-60),p(a+w,-60),p(a+w,h),k);A.tri(p(a,-60),p(a+w,h),p(a,h),k);a+=w}
    const m=A.mesh(flat({vertexColors:true}));m.renderOrder=-2;m.frustumCulled=false;sky.add(m) }

  /* ----- Hindernisse, Bahnen, Pfützen ----- */
  const shade='#2b2030';
  { const R=rng(DAY+7),dark=new Acc,crooked=['desk','table','plant','boss','copier','box','bricks','cement','mixer','barrow','foreman','cone','basket','cart2','customer','manager','pallet','stand'];
    for(const o of C.obs){const y=yAt(o.s),yaw=crooked.includes(o.k)&&!o.keep?(R()-.5)*.25:0;DRAW[o.k](placer(o.s,o.x,y,yaw),R);
      const a=o.hs+.22,b=o.hx+.18,h=y+.012;quad(dark,P(o.s-a,o.x-b,h),P(o.s-a,o.x+b,h),P(o.s+a,o.x+b,h),P(o.s+a,o.x-b,h),shade);
      if(TALK[o.k]&&R()<(CHEFS.includes(o.k)?.75:.3)){const m=text(pick(R,TALK[o.k]),1.9,.52,'#fff',"#2a1c2b",.7);P(o.s,o.x,y+2.35,m.position);m.rotation.y=at(ch,o.s)+PI;scene.add(m)}}
    scene.add(dark.mesh(new T.MeshBasicMaterial({color:shade,transparent:true,opacity:.28,side:T.DoubleSide,depthWrite:false})));
    const ST={table:['#d49a5e','#8a5a34'],racks:['#48689f','#1a2947'],truck:['#d3dadd','#2f7f8f'],ramp:['#d98a45','#a5663a'],rail:['#f3c23c','#c08d1c'],beam:['#c4553a','#8a3320'],belt:['#4a4452','#9aa3ab'],pallets:['#d39a5c','#8a5a2f']};
    for(const d of C.decks){const w=Math.min(d.hw,hwAt(d.s0)),[ct,cs]=ST[d.style],rail=d.style==='rail',H=q=>yAt(q)+deckH(d,Math.min(q,d.s1))+.02;
      for(let q=d.s0;q<d.s1-.01;q+=1){const e=Math.min(q+1,d.s1),A=acc(q),thin=rail&&q>=d.s0+d.r,i=thin?.3:w,lo=(t,h)=>thin?h-.16:yAt(t);
        quad(A,P(q,d.x-i,H(q)),P(q,d.x+i,H(q)),P(e,d.x+i,H(e)),P(e,d.x-i,H(e)),d.style==='pallets'&&(q-d.s0|0)%2?'#c4884b':ct);
        for(const m of[-1,1])quad(A,P(q,d.x+m*i,lo(q,H(q))),P(e,d.x+m*i,lo(e,H(e))),P(e,d.x+m*i,H(e)),P(q,d.x+m*i,H(q)),cs);
        if(thin&&(q-d.s0)%4===2)placer(q,d.x,yAt(q))('cyl',[0,.4,0],[.12,.8,.12],'#8b8494');
        const sx=d.x-d.side*(w+.02),run=q>=d.s0+d.r;
        if(d.style==='racks'&&d.side)for(let j=0;j<2;j++){const z=q+R()*.6,h=yAt(q)+.25+R()*.6;quad(acc(q,1),P(z,sx,h),P(z+.3,sx,h),P(z+.3,sx,h+.08),P(z,sx,h+.08),R()<.7?'#59f0d2':'#ffb04a')}
        if(d.style==='truck'&&run&&(q-d.s0)%5===2)placer(q,sx,yAt(q))('cyl',[0,.45,0],[.9,.2,.9],'#231a28',FLAT);
        if(d.style==='belt'&&run){if((q-d.s0|0)%2)placer(q,d.x,H(q)-.06)('cyl',[0,.045,0],[.07,2*w+.1,.07],'#2a2433',FLAT);if((q-d.s0|0)%4===0)chev(q+.5,d.x,t=>H(t)+.02,'#f39a2c',.8)}
        if(d.style==='beam'&&run){quad(A,P(q,sx,yAt(q)+.18),P(e,sx,yAt(e)+.18),P(e,sx,H(e)-.18),P(q,sx,H(q)-.18),'#6b2618');if((q-d.s0|0)%3===0)placer(q,sx,yAt(q))('box',[0,.55,0],[.12,.9,.1],'#c4553a')}
        if(d.style==='pallets'&&run)quad(A,P(q+.1,sx-d.side*.01,yAt(q)+.3),P(q+.9,sx-d.side*.01,yAt(q)+.3),P(q+.9,sx-d.side*.01,yAt(q)+.7),P(q+.1,sx-d.side*.01,yAt(q)+.7),'#5b3a26')}
      const e=d.s1;if(!rail)quad(acc(e),P(e,d.x-w,H(e)),P(e,d.x+w,H(e)),P(e,d.x+w,yAt(e)),P(e,d.x-w,yAt(e)),cs);
      for(let q=d.s0+.8;q<d.s0+d.r-.4;q+=1.5)chev(q,d.x,t=>H(Math.max(d.s0,t))+.02,'#fff6e6',Math.min(1.1,w*.8));
      if(d.k)chev(d.s1-1.2,d.x,t=>H(t)+.02,'#e02b20',Math.min(1.1,w*.8))}
    for(const q of C.puddles){const y=yAt(q.s)+.02,A=acc(q.s,1),n=14;for(let i=0;i<n;i++){const a=i/n*6.283,b=(i+1)/n*6.283,w=t=>1+.12*Math.sin(t*3);A.tri(P(q.s,q.x,y),P(q.s+Math.cos(a)*q.hs*w(a),q.x+Math.sin(a)*q.hx*w(a),y),P(q.s+Math.cos(b)*q.hs*w(b),q.x+Math.sin(b)*q.hx*w(b),y),rgb('#c4ecf5'),rgb('#7cc7e8'),rgb('#7cc7e8'))}
      const f=placer(q.s-q.hs-.4,q.x+q.hx*.9,y);f('box',[0,.35,-.1],[.42,.75,.04],'#f3c23c',[.25,0,0]);f('box',[0,.35,.1],[.42,.75,.04],'#e0ac2a',[-.25,0,0])} }
  const home=zuhause(K);
  /* ----- Türen, Glas und Tore, durch die man kracht ----- */
  const KINDS={glass:{fill:['#cfeef2',.34],bar:'#5b2436',bits:['#ffe9c9','#cfeef2','#ffffff']},board:{fill:['#c98b52',1],bar:'#8a5a34',bits:['#c98b52','#a8743f','#e2a566']},fence:{fill:['#e8eef4',.16],bar:'#8b949c',bits:['#c9d3d6','#8b949c','#f3c23c']},strips:{fill:['#d7f0dc',.36],bar:'#7fae9a',bits:['#d7f0dc','#ffffff','#bfe0c8']}};
  const panes=K.PANES.map(g=>{const G=new T.Group,w=g.w,big=g.h>5||g===K.PANES[0],h=g.kind==='fence'?4:g.h,q=KINDS[g.kind],a=new T.Mesh(new T.PlaneGeometry(2*w,h),new T.MeshBasicMaterial({color:big&&g.kind==='glass'?'#ffd9a8':q.fill[0],transparent:q.fill[1]<1,opacity:q.fill[1],side:T.DoubleSide,depthWrite:q.fill[1]===1}));a.position.y=h/2;G.add(a);const L=[];
    if(g.kind==='strips')for(let i=0;i<=22;i++)L.push(['box',[-w+i*w/11,h/2,(i%2)*.06],[w/11*.86,h,.02],i%2?'#cfe9d6':'#e4f6e8']);
    else if(g.kind==='fence'){for(let i=0;i<=26;i++)L.push(['box',[-w+i*w/13,1.35,0],[.05,2.7,.05],q.bar]);for(const y of[.2,1.4,2.7])L.push(['box',[0,y,0],[2*w,.07,.07],q.bar]);L.push(['box',[0,1.8,-.06],[3.4,.9,.04],'#f3c23c'],['box',[0,1.8,-.09],[2.6,.16,.02],'#2a2433'])}
    else if(g.kind==='board'){for(let i=0;i<6;i++)L.push(['box',[-w+(i+.5)*w/3,h/2,-.05],[w/3-.06,h,.05],i%2?'#c98b52':'#b87a42']);for(const y of[.8,2.6])L.push(['box',[0,y,-.1],[2*w,.2,.06],q.bar]);for(const d of[-1,1])L.push(['box',[0,h/2,-.12],[.3,Math.hypot(2*w,h)*.94,.04],'#e02b20',[0,0,d*Math.atan2(2*w,h)]])}
    else{for(let i=-2;i<3;i+=big?1:2)L.push(['box',[i*w/2,h/2,0],[.12,h,.12],q.bar]);for(const y of big?[2.7,5.4]:[1.1])L.push(['box',[0,y,0],[2*w,.12,.12],q.bar])}
    if(g.kind==='strips'||g.kind==='fence')a.visible=false;part(G,L);P(g.s,g.x,yAt(g.s),G.position);G.rotation.y=at(ch,g.s);G.bits=q.bits;G.wood=g.kind==='board';scene.add(G);return G});
  return{sky,topAt,home,panes,D}}
